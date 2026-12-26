
import logging
import re

from fastapi import FastAPI, Depends, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field, field_validator

from . import auth, bio, config, db, services

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("omicsdb")

app = FastAPI(
    title="OmicsDB API",
    version="1.0.0",
    description="Bioinformatics and research services for the OmicsDB platform. Docs at /docs.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

db.init_db()
app.include_router(auth.router)


def _save_external_job(provider: str, job_id: str, user_id: int):
    with db.conn() as c:
        c.execute(
            """INSERT OR REPLACE INTO external_jobs (provider, job_id, user_id)
               VALUES (?, ?, ?)""",
            (provider, job_id, user_id),
        )


def _require_external_job_owner(provider: str, job_id: str, user_id: int):
    with db.conn() as c:
        job = c.execute(
            "SELECT user_id FROM external_jobs WHERE provider = ? AND job_id = ?",
            (provider, job_id),
        ).fetchone()

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    if job["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="You do not have access to this job.")


@app.exception_handler(bio.SequenceError)
async def seq_error(_: Request, exc: bio.SequenceError):
    return JSONResponse(status_code=422, content={"detail": str(exc)})


@app.exception_handler(services.ServiceError)
async def svc_error(_: Request, exc: services.ServiceError):
    log.warning("service error: %s", exc)
    return JSONResponse(status_code=exc.status, content={"detail": str(exc)})


# ---------- health / status ----------
@app.get("/api/health", tags=["system"])
def health():
    return {"status": "ok"}


@app.get("/api/status", tags=["system"])
def status():
    """Which services are configured (keys are never returned)."""
    return {
        "plant_id": bool(config.PLANT_ID_API_KEY),
        "ncbi_api_key": bool(config.NCBI_API_KEY),
        "ncbi_email": bool(config.NCBI_EMAIL),
        "ebi_email": bool(config.EBI_EMAIL),
        "blast": True,
        "pubmed": True,
        "clustalo": bool(config.EBI_EMAIL),
    }


# ---------- local tools ----------
class SeqIn(BaseModel):
    sequence: str = Field(min_length=1, max_length=2_000_000)


@app.post("/api/dna/analyze", tags=["tools"])
def dna_analyze(body: SeqIn, user: dict = Depends(auth.get_current_user)):
    recs = bio.parse_fasta(body.sequence)
    if len(recs) != 1:
        raise bio.SequenceError("Provide exactly one sequence for analysis.")
    return {"header": recs[0][0], **bio.analyze_dna(recs[0][1])}


class OrfIn(SeqIn):
    min_length_aa: int = Field(30, ge=1, le=10000)
    alternative_starts: bool = False
    table: int = Field(1, ge=1, le=33)


@app.post("/api/orf/find", tags=["tools"])
def orf_find(body: OrfIn, user: dict = Depends(auth.get_current_user)):
    recs = bio.parse_fasta(body.sequence)
    seq = recs[0][1]
    starts = ("ATG", "GTG", "TTG") if body.alternative_starts else ("ATG",)
    orfs = bio.find_orfs(seq, body.min_length_aa, starts, body.table)
    return {"sequence_length": len(bio.clean_dna(seq)), "count": len(orfs), "orfs": orfs[:500]}


@app.post("/api/protein/analyze", tags=["tools"])
def protein_analyze(body: SeqIn, user: dict = Depends(auth.get_current_user)):
    recs = bio.parse_fasta(body.sequence)
    return {"header": recs[0][0], **bio.analyze_protein(recs[0][1])}


class AlignIn(BaseModel):
    sequence_a: str = Field(min_length=1, max_length=20000)
    sequence_b: str = Field(min_length=1, max_length=20000)
    mode: str = "global"
    kind: str = Field("dna", pattern="^(dna|protein)$")
    match: float = 2
    mismatch: float = -1
    gap_open: float = -2
    gap_extend: float = -0.5


@app.post("/api/align/pairwise", tags=["tools"])
def align(body: AlignIn, user: dict = Depends(auth.get_current_user)):
    a = bio.parse_fasta(body.sequence_a)[0][1]
    b = bio.parse_fasta(body.sequence_b)[0][1]
    return bio.pairwise_align(a, b, body.mode, body.match, body.mismatch, body.gap_open, body.gap_extend, body.kind)


# ---------- NCBI BLAST ----------
class BlastIn(BaseModel):
    program: str
    database: str
    sequence: str = Field(min_length=10, max_length=100000)
    evalue: float = Field(10, gt=0)
    hitlist_size: int = Field(10, ge=1, le=50)


@app.get("/api/blast/options", tags=["blast"])
def blast_options(user: dict = Depends(auth.get_current_user)):
    return services.BLAST_DBS


@app.post("/api/blast/submit", tags=["blast"])
def blast_submit(body: BlastIn, user: dict = Depends(auth.get_current_user)):
    seq = bio.parse_fasta(body.sequence)[0][1]
    if body.program in ("blastp", "tblastn"):
        bio.clean_protein(seq)
    else:
        bio.clean_dna(seq)
    result = services.blast_submit(
        body.program, body.database, body.sequence.strip(),
        body.evalue, body.hitlist_size
    )
    _save_external_job("blast", result["rid"], user["id"])
    return result


@app.get("/api/blast/{rid}/status", tags=["blast"])
def blast_status(rid: str, user: dict = Depends(auth.get_current_user)):
    if not re.fullmatch(r"[A-Za-z0-9]{6,20}", rid):
        raise HTTPException(422, "Invalid RID.")
    _require_external_job_owner("blast", rid, user["id"])
    return {"rid": rid, "status": services.blast_status(rid)}


@app.get("/api/blast/{rid}/results", tags=["blast"])
def blast_results(rid: str, user: dict = Depends(auth.get_current_user)):
    if not re.fullmatch(r"[A-Za-z0-9]{6,20}", rid):
        raise HTTPException(422, "Invalid RID.")
    _require_external_job_owner("blast", rid, user["id"])
    return services.blast_results(rid)


# ---------- Clustal Omega ----------
class ClustalIn(BaseModel):
    fasta: str = Field(min_length=5, max_length=500000)
    seq_type: str = Field("dna", pattern="^(dna|protein)$")


@app.post("/api/clustalo/submit", tags=["clustalo"])
def clustalo_submit(body: ClustalIn, user: dict = Depends(auth.get_current_user)):
    recs = bio.parse_fasta(body.fasta)
    if len(recs) < 2:
        raise bio.SequenceError("Clustal Omega needs at least two FASTA records.")
    cleaner = bio.clean_dna if body.seq_type == "dna" else bio.clean_protein
    for h, s in recs:
        cleaner(s)
    fasta = "\n".join(f">{h}\n{s}" for h, s in recs)
    job_id = services.clustalo_submit(fasta, body.seq_type)
    _save_external_job("clustalo", job_id, user["id"])
    return {"job_id": job_id}


@app.get("/api/clustalo/{job_id}/status", tags=["clustalo"])
def clustalo_status(job_id: str, user: dict = Depends(auth.get_current_user)):
    if not re.fullmatch(r"[\w-]{10,80}", job_id):
        raise HTTPException(422, "Invalid job ID.")
    _require_external_job_owner("clustalo", job_id, user["id"])
    return {"job_id": job_id, "status": services.clustalo_status(job_id)}


@app.get("/api/clustalo/{job_id}/result", tags=["clustalo"])
def clustalo_result(job_id: str, user: dict = Depends(auth.get_current_user)):
    if not re.fullmatch(r"[\w-]{10,80}", job_id):
        raise HTTPException(422, "Invalid job ID.")
    _require_external_job_owner("clustalo", job_id, user["id"])
    return {"job_id": job_id, "alignment": services.clustalo_result(job_id)}


# ---------- PubMed ----------
@app.get("/api/pubmed/search", tags=["pubmed"])
def pubmed_search(q: str = "", author: str = "", year_from: int | None = None, year_to: int | None = None,
                  page: int = 1, page_size: int = 10,
                  user: dict = Depends(auth.get_current_user)):
    if page < 1 or not 1 <= page_size <= 50:
        raise HTTPException(422, "page must be >= 1 and page_size between 1 and 50.")
    return services.pubmed_search(q.strip(), author.strip() or None, year_from, year_to, page, page_size)


@app.get("/api/pubmed/article/{pmid}", tags=["pubmed"])
def pubmed_article(pmid: str, user: dict = Depends(auth.get_current_user)):
    if not pmid.isdigit():
        raise HTTPException(422, "PMID must be numeric.")
    arts = services.pubmed_details([pmid])
    if not arts:
        raise HTTPException(404, "Article not found.")
    return arts[0]


# ---------- Plant disease scanner ----------
@app.post("/api/plant/phenotype", tags=["plant"])
async def plant_phenotype(plant_part: str, image: UploadFile = File(...), user: dict = Depends(auth.get_current_user)):
    """Return transparent, image-derived phenotype descriptors without an API key."""
    if image.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(422, "Upload a JPEG, PNG or WebP image.")
    data = await image.read()
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(413, "Image must be 8 MB or smaller.")
    from .phenotype import analyze_phenotype
    import asyncio
    try:
        return await asyncio.to_thread(analyze_phenotype, data, plant_part)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc


@app.post("/api/plant/scan", tags=["plant"])
async def plant_scan(image: UploadFile = File(...), user: dict = Depends(auth.get_current_user)):
    if image.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(422, "Upload a JPEG, PNG or WebP image.")
    data = await image.read()
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(413, "Image must be 8 MB or smaller.")
    import asyncio
    return await asyncio.to_thread(services.plant_scan, data, image.content_type)


# ---------- contact ----------
class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=150)
    message: str = Field(min_length=10, max_length=3000)

    @field_validator("name", "subject", "message")
    @classmethod
    def strip(cls, v: str):
        return v.strip()


@app.post("/api/contact", status_code=201, tags=["contact"])
def contact(body: ContactIn):
    with db.conn() as c:
        c.execute("INSERT INTO contact_messages (name,email,subject,message) VALUES (?,?,?,?)",
                  (body.name, body.email, body.subject, body.message))
    log.info("contact message stored from %s", body.email)
    return {"ok": True, "message": "Thanks — your message has been saved."}
