# AgriNext API

Interactive docs (Swagger UI) are served by FastAPI at `http://localhost:8000/docs` (ReDoc at `/redoc`).

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health, /api/status | Liveness; which services are configured (no secrets) |
| POST | /api/dna/analyze | Validation, GC/AT, composition, complement, reverse complement, transcription |
| POST | /api/orf/find | Six-frame ORFs, translation |
| POST | /api/protein/analyze | MW, pI, instability, GRAVY, aromaticity, composition |
| POST | /api/align/pairwise | Global / local alignment |
| GET/POST | /api/blast/options, /submit, /{rid}/status, /{rid}/results | NCBI BLAST URL API proxy |
| POST/GET | /api/clustalo/submit, /{id}/status, /{id}/result | EBI Clustal Omega REST |
| GET | /api/pubmed/search, /api/pubmed/article/{pmid} | NCBI E-utilities |
| POST | /api/plant/scan | Plant.id identification + health assessment |
| POST | /api/contact | Validated contact form stored in SQLite |

Errors are JSON: `{"detail": "..."}`. 422 = invalid input, 503 = server key missing, 502 = upstream service unreachable/failed.
No endpoint ever fabricates results: if an upstream service cannot be reached, you get an error.
