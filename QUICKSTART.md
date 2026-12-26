# QUICKSTART — Windows + VS Code

## 0. Install once
1. **Node.js 20 LTS** — https://nodejs.org (tick "Add to PATH").
2. **Python 3.11 or 3.12** — https://www.python.org/downloads/ (tick **Add python.exe to PATH**).
3. **VS Code** — https://code.visualstudio.com/

## 1. Open the project
1. Right-click `agrinext-project.zip` → **Extract All…**
2. VS Code → **File → Open Folder…** → choose the extracted `agrinext` folder.
3. Open a terminal: **Terminal → New Terminal** (PowerShell).

## 2. Start the backend (terminal 1)
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
- If activation is blocked: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then retry.
- Check it: open http://localhost:8000/docs
- Edit `backend\.env` to add keys (restart uvicorn afterwards):
  - `PLANT_ID_API_KEY` → optional Plant.id species identification and health assessment. The phenotype scanner also works without this key using transparent, approximate image-based measurements; it does not diagnose disease or identify species without Plant.id.
  - `EBI_EMAIL` → Clustal Omega (any real email you own)
  - `NCBI_API_KEY`, `NCBI_EMAIL` → optional, better PubMed/BLAST limits

## 3. Start the frontend (terminal 2: click **+** in the terminal panel)
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
Open http://localhost:5173

## 4. Plant phenotype scanner
The scanner supports leaf, stem, flower, fruit and root photos. It reports image-derived colour, approximate foreground area, bounding-box dimensions and 2-D aspect ratio. These are pixel-based estimates, not calibrated physical measurements or a trained phenotype classifier. For reliable size measurements, include a ruler/reference scale and use consistent lighting/background. Plant.id species identification and health assessment require `PLANT_ID_API_KEY`.

## 5. Run the tests
```powershell
cd backend; python -m pytest        # with the venv active
cd ..\frontend; npm run test
npm run build
```

## Troubleshooting
- **"Cannot reach the AgriNext API"** — backend isn't running, or `VITE_API_URL` in `frontend\.env` is wrong.
- **PubMed/BLAST error 502** — no internet or NCBI is temporarily down.
- **Clustal / Plant scanner 503** — the key/email in `backend\.env` is missing.
- **Port already in use** — change `--port 8000` and update `VITE_API_URL`.
