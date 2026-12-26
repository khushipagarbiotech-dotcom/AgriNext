
import os
import tempfile
import uuid
from pathlib import Path

test_db = Path(tempfile.gettempdir()) / f"omicsdb_test_{uuid.uuid4().hex}.db"
os.environ["DATABASE_URL"] = "sqlite:///" + str(test_db)
os.environ["JWT_SECRET_KEY"] = "omicsdb-pytest-secret-key-2026-very-long"

from fastapi.testclient import TestClient
from app.main import app
from app import auth, db

with db.conn() as conn:
    conn.execute(
        """INSERT INTO users
        (name, email, password_hash, institution, research_field, is_verified)
        VALUES (?, ?, ?, ?, ?, 1)""",
        ("Test User", "pytest@omicsdb.test", "unused", "Test Institute", "Bioinformatics"),
    )
    user = conn.execute(
        "SELECT id, email FROM users WHERE email = ?",
        ("pytest@omicsdb.test",),
    ).fetchone()

token = auth.create_access_token(user["id"], user["email"])
c = TestClient(app, headers={"Authorization": f"Bearer {token}"})
unauthenticated_client = TestClient(app)

def test_health():
    assert c.get("/api/health").json() == {"status": "ok"}


def test_dna_endpoint_and_errors():
    assert c.post("/api/dna/analyze", json={"sequence": ">x\nATGC"}).json()["gc_content"] == 50
    r = c.post("/api/dna/analyze", json={"sequence": "ATGZ"})
    assert r.status_code == 422 and "Invalid DNA" in r.json()["detail"]
    assert c.post("/api/dna/analyze", json={"sequence": ""}).status_code == 422


def test_orf_protein_align():
    assert c.post("/api/orf/find", json={"sequence": "ATG" + "GCT" * 40 + "TAA"}).json()["count"] >= 1
    assert c.post("/api/protein/analyze", json={"sequence": "MKTAYIAKQR"}).json()["length"] == 10
    r = c.post("/api/align/pairwise", json={"sequence_a": "ACGT", "sequence_b": "ACGT", "mode": "global"})
    assert r.json()["score"] == 8


def test_contact_validation_and_store():
    assert c.post("/api/contact", json={"name": "A", "email": "bad", "subject": "x", "message": "short"}).status_code == 422
    r = c.post("/api/contact", json={"name": "Test User", "email": "t@example.com", "subject": "Hello", "message": "A valid message body."})
    assert r.status_code == 201


def test_missing_keys_are_reported_not_faked():
    r = c.post("/api/clustalo/submit", json={"fasta": ">a\nACGT\n>b\nACGA", "seq_type": "dna"})
    assert r.status_code in (503, 502)
    r = c.post("/api/plant/scan", files={"image": ("a.jpg", b"123", "image/jpeg")})
    assert r.status_code in (503, 502)


def test_input_validation_blast_pubmed():
    assert c.post("/api/blast/submit", json={"program": "blastn", "database": "nt", "sequence": "ATGXXXXXXXXXXXX"}).status_code == 422
    assert c.get("/api/blast/../results").status_code in (404, 422)
    assert c.get("/api/pubmed/article/abc").status_code == 422


def test_phenotype_endpoint_without_plant_id_key():
    from io import BytesIO
    from PIL import Image
    image = Image.new("RGB", (120, 100), (245, 245, 245))
    for x in range(30, 90):
        for y in range(20, 80):
            image.putpixel((x, y), (40, 150, 55))
    buf = BytesIO()
    image.save(buf, format="PNG")
    response = c.post("/api/plant/phenotype?plant_part=leaf", files={"image": ("leaf.png", buf.getvalue(), "image/png")})
    assert response.status_code == 200
    body = response.json()
    assert body["plant_part"] == "leaf"
    assert body["analysis_type"] == "classical_computer_vision_heuristic"
    assert body["traits"]["image_width_px"] == 120
    assert body["traits"]["dominant_colour"] == "green"
    assert body["limitations"]


def test_phenotype_accepts_each_visible_plant_part():
    from io import BytesIO
    from PIL import Image, ImageDraw
    image = Image.new("RGB", (160, 120), (245, 245, 245))
    draw = ImageDraw.Draw(image)
    draw.ellipse((35, 20, 125, 100), fill=(45, 155, 65))
    buf = BytesIO()
    image.save(buf, format="PNG")
    for part in ("leaf", "stem", "flower", "fruit", "root"):
        response = c.post(f"/api/plant/phenotype?plant_part={part}",
                          files={"image": ("plant.png", buf.getvalue(), "image/png")})
        assert response.status_code == 200, (part, response.text)
        assert response.json()["plant_part"] == part


def test_phenotype_rejects_unknown_part_and_invalid_image():
    assert c.post("/api/plant/phenotype?plant_part=seed", files={"image": ("x.png", b"bad", "image/png")}).status_code == 422
    assert c.post("/api/plant/phenotype?plant_part=leaf", files={"image": ("x.png", b"bad", "image/png")}).status_code == 422


def test_protected_endpoint_rejects_unauthenticated_request():
    response = unauthenticated_client.post(
        "/api/dna/analyze",
        json={"sequence": "ATGC"},
    )
    assert response.status_code == 401
