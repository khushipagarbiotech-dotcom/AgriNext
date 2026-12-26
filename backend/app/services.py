"""Wrappers around real external services. No results are ever fabricated:
if a service is unreachable or a key is missing, a ServiceError is raised."""
from __future__ import annotations

import base64
import re
import xml.etree.ElementTree as ET

import requests

from . import config

NCBI_EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"
BLAST_URL = "https://blast.ncbi.nlm.nih.gov/Blast.cgi"
EBI_CLUSTALO = "https://www.ebi.ac.uk/Tools/services/rest/clustalo"
PLANT_ID = "https://plant.id/api/v3"

BLAST_PROGRAMS = {"blastn", "blastp", "blastx", "tblastn", "tblastx"}
BLAST_DBS = {
    "blastn": ["nt", "core_nt", "refseq_rna"],
    "blastp": ["nr", "swissprot", "refseq_protein", "pdb"],
    "blastx": ["nr", "swissprot", "refseq_protein", "pdb"],
    "tblastn": ["nt", "core_nt", "refseq_rna"],
    "tblastx": ["nt", "core_nt", "refseq_rna"],}


class ServiceError(Exception):
    def __init__(self, message: str, status: int = 502):
        super().__init__(message)
        self.status = status


def _req(method: str, url: str, **kw):
    try:
        r = requests.request(method, url, timeout=config.HTTP_TIMEOUT, **kw)
    except requests.RequestException as e:
        raise ServiceError(f"Could not reach {url.split('/')[2]}: {e.__class__.__name__}") from e
    return r


# ---------------- BLAST ----------------
def blast_submit(program: str, database: str, sequence: str, evalue: float, hitlist_size: int) -> dict:
    if program not in BLAST_PROGRAMS:
        raise ServiceError("Unknown BLAST program.", 422)
    if database not in BLAST_DBS[program]:
        raise ServiceError(f"Database '{database}' is not offered for {program}.", 422)
    params = {"CMD": "Put", "PROGRAM": program, "DATABASE": database, "QUERY": sequence,
              "EXPECT": evalue, "HITLIST_SIZE": hitlist_size, "FORMAT_TYPE": "XML"}
    if config.NCBI_EMAIL:
        params["EMAIL"] = config.NCBI_EMAIL
    r = _req("POST", BLAST_URL, data=params, headers={"User-Agent": "AgriNext/1.0"})
    if r.status_code != 200:
        raise ServiceError(f"NCBI BLAST returned HTTP {r.status_code}.")
    rid = re.search(r"RID = (\S+)", r.text)
    rtoe = re.search(r"RTOE = (\d+)", r.text)
    if not rid:
        raise ServiceError("NCBI BLAST did not return a job ID (RID). The query may have been rejected.")
    return {"rid": rid.group(1), "estimated_seconds": int(rtoe.group(1)) if rtoe else None}


def blast_status(rid: str) -> str:
    r = _req("GET", BLAST_URL, params={"CMD": "Get", "FORMAT_OBJECT": "SearchInfo", "RID": rid},
             headers={"User-Agent": "AgriNext/1.0"})
    m = re.search(r"Status=(\w+)", r.text)
    if not m:
        raise ServiceError("Could not read BLAST status.")
    status = m.group(1)
    if status == "READY":
        return "READY" if "ThereAreHits=yes" in r.text else "NO_HITS"
    return status  # WAITING, FAILED, UNKNOWN


def blast_results(rid: str) -> dict:
    r = _req("GET", BLAST_URL, params={"CMD": "Get", "FORMAT_TYPE": "XML", "RID": rid},
             headers={"User-Agent": "AgriNext/1.0"})
    if r.status_code != 200:
        raise ServiceError(f"NCBI BLAST returned HTTP {r.status_code}.")
    try:
        root = ET.fromstring(r.text)
    except ET.ParseError as e:
        raise ServiceError("Results are not ready or could not be parsed.") from e
    hits = []
    for h in root.iter("Hit"):
        hsps = []
        for p in h.iter("Hsp"):
            g = lambda t: (p.findtext(t) or "").strip()
            aln = int(g("Hsp_align-len") or 0)
            ident = int(g("Hsp_identity") or 0)
            hsps.append({"bit_score": float(g("Hsp_bit-score") or 0), "evalue": float(g("Hsp_evalue") or 0),
                         "identity": ident, "align_len": aln, "identity_percent": round(ident / aln * 100, 1) if aln else 0,
                         "gaps": int(g("Hsp_gaps") or 0), "query": g("Hsp_qseq"), "midline": g("Hsp_midline"), "subject": g("Hsp_hseq"),
                         "query_from": int(g("Hsp_query-from") or 0), "query_to": int(g("Hsp_query-to") or 0),
                         "hit_from": int(g("Hsp_hit-from") or 0), "hit_to": int(g("Hsp_hit-to") or 0)})
        acc = (h.findtext("Hit_accession") or "").strip()
        hits.append({"id": (h.findtext("Hit_id") or "").strip(), "accession": acc,
                     "description": (h.findtext("Hit_def") or "").strip(), "length": int(h.findtext("Hit_len") or 0),
                     "url": f"https://www.ncbi.nlm.nih.gov/nuccore/{acc}" if acc else None, "hsps": hsps})
    return {"program": root.findtext(".//BlastOutput_program"), "database": root.findtext(".//BlastOutput_db"),
            "query_length": int(root.findtext(".//BlastOutput_query-len") or 0), "hit_count": len(hits), "hits": hits}


# ---------------- Clustal Omega (EBI) ----------------
def clustalo_submit(fasta: str, seq_type: str) -> str:
    if not config.EBI_EMAIL:
        raise ServiceError("EBI_EMAIL is not configured on the server (EBI requires a contact e-mail).", 503)
    r = _req("POST", f"{EBI_CLUSTALO}/run", data={"email": config.EBI_EMAIL, "sequence": fasta, "stype": seq_type,
                                                  "outfmt": "clustal_num", "title": "AgriNext"})
    if r.status_code != 200:
        raise ServiceError(f"EBI Clustal Omega rejected the job (HTTP {r.status_code}): {r.text[:200]}")
    return r.text.strip()


def clustalo_status(job_id: str) -> str:
    r = _req("GET", f"{EBI_CLUSTALO}/status/{job_id}")
    if r.status_code != 200:
        raise ServiceError(f"EBI status check failed (HTTP {r.status_code}).")
    return r.text.strip()  # RUNNING / FINISHED / FAILED / NOT_FOUND / QUEUED


def clustalo_result(job_id: str, fmt: str = "aln-clustal_num") -> str:
    r = _req("GET", f"{EBI_CLUSTALO}/result/{job_id}/{fmt}")
    if r.status_code != 200:
        raise ServiceError(f"EBI result fetch failed (HTTP {r.status_code}).")
    return r.text


# ---------------- PubMed ----------------
def _ncbi_params(extra: dict) -> dict:
    p = {"tool": "AgriNext", **extra}
    if config.NCBI_API_KEY:
        p["api_key"] = config.NCBI_API_KEY
    if config.NCBI_EMAIL:
        p["email"] = config.NCBI_EMAIL
    return p


def pubmed_search(term: str, author: str | None, year_from: int | None, year_to: int | None,
                  page: int, page_size: int) -> dict:
    parts = []
    if term:
        parts.append(f"({term})")
    if author:
        parts.append(f"({author}[Author])")
    if not parts:
        raise ServiceError("Provide a keyword or an author.", 422)
    q = " AND ".join(parts)
    params = _ncbi_params({"db": "pubmed", "term": q, "retmode": "json", "retmax": page_size,
                           "retstart": (page - 1) * page_size, "sort": "relevance"})
    if year_from or year_to:
        params.update({"datetype": "pdat", "mindate": str(year_from or 1900), "maxdate": str(year_to or 3000)})
    r = _req("GET", f"{NCBI_EUTILS}/esearch.fcgi", params=params)
    if r.status_code != 200:
        raise ServiceError(f"PubMed search failed (HTTP {r.status_code}).")
    data = r.json().get("esearchresult", {})
    ids = data.get("idlist", [])
    total = int(data.get("count", 0))
    return {"total": total, "page": page, "page_size": page_size, "articles": pubmed_details(ids) if ids else []}


def pubmed_details(pmids: list[str]) -> list[dict]:
    r = _req("GET", f"{NCBI_EUTILS}/efetch.fcgi", params=_ncbi_params({"db": "pubmed", "id": ",".join(pmids), "retmode": "xml"}))
    if r.status_code != 200:
        raise ServiceError(f"PubMed fetch failed (HTTP {r.status_code}).")
    root = ET.fromstring(r.content)
    out = []
    for art in root.iter("PubmedArticle"):
        pmid = art.findtext(".//MedlineCitation/PMID") or ""
        a = art.find(".//Article")
        title = "".join(a.find("ArticleTitle").itertext()) if a is not None and a.find("ArticleTitle") is not None else ""
        abstract = "\n\n".join(
            ((t.get("Label") + ": ") if t.get("Label") else "") + "".join(t.itertext())
            for t in art.findall(".//Abstract/AbstractText"))
        authors = []
        for au in art.findall(".//AuthorList/Author"):
            ln, ini = au.findtext("LastName"), au.findtext("Initials")
            authors.append(f"{ln} {ini}".strip() if ln else (au.findtext("CollectiveName") or ""))
        year = art.findtext(".//JournalIssue/PubDate/Year") or (art.findtext(".//JournalIssue/PubDate/MedlineDate") or "")[:4]
        doi = next((i.text for i in art.findall(".//ArticleIdList/ArticleId") if i.get("IdType") == "doi"), None)
        out.append({"pmid": pmid, "title": title, "abstract": abstract, "authors": [x for x in authors if x],
                    "journal": art.findtext(".//Journal/Title") or "", "year": year, "doi": doi,
                    "volume": art.findtext(".//JournalIssue/Volume"), "issue": art.findtext(".//JournalIssue/Issue"),
                    "pages": art.findtext(".//Pagination/MedlinePgn"),
                    "pubmed_url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                    "doi_url": f"https://doi.org/{doi}" if doi else None})
    return out


# ---------------- Plant.id ----------------
def plant_scan(image_bytes: bytes, mime: str) -> dict:
    if not config.PLANT_ID_API_KEY:
        raise ServiceError("PLANT_ID_API_KEY is not configured on the server.", 503)
    b64 = f"data:{mime};base64," + base64.b64encode(image_bytes).decode()
    headers = {"Api-Key": config.PLANT_ID_API_KEY, "Content-Type": "application/json"}
    ident = _req("POST", f"{PLANT_ID}/identification", headers=headers,
                 params={"details": "common_names,url,description,taxonomy"}, json={"images": [b64], "similar_images": True})
    if ident.status_code not in (200, 201):
        raise ServiceError(f"Plant.id identification failed (HTTP {ident.status_code}): {ident.text[:200]}")
    health = _req("POST", f"{PLANT_ID}/health_assessment", headers=headers,
                  params={"details": "common_names,description,treatment,cause,url"}, json={"images": [b64], "similar_images": True})
    if health.status_code not in (200, 201):
        raise ServiceError(f"Plant.id health assessment failed (HTTP {health.status_code}): {health.text[:200]}")
    i = ident.json().get("result", {})
    h = health.json().get("result", {})
    return {
        "is_plant": (i.get("is_plant") or {}).get("probability"),
        "plants": [{"name": s.get("name"), "probability": s.get("probability"),
                    "common_names": (s.get("details") or {}).get("common_names"),
                    "description": ((s.get("details") or {}).get("description") or {}).get("value"),
                    "url": (s.get("details") or {}).get("url")} for s in (i.get("classification") or {}).get("suggestions", [])[:3]],
        "is_healthy": (h.get("is_healthy") or {}).get("probability"),
        "diseases": [{"name": d.get("name"), "probability": d.get("probability"),
                      "common_names": (d.get("details") or {}).get("common_names"),
                      "description": (d.get("details") or {}).get("description"),
                      "cause": (d.get("details") or {}).get("cause"),
                      "treatment": (d.get("details") or {}).get("treatment"),
                      "url": (d.get("details") or {}).get("url")} for d in (h.get("disease") or {}).get("suggestions", [])[:4]],
    }
