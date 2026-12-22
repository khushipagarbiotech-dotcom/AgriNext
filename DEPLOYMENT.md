# AgriNext — public deployment guide

This project has two services: a Vite/React frontend (Netlify) and a FastAPI backend (Render). A public website URL is created only after you deploy both services in your own accounts.

## A. Upload the project to GitHub

1. Extract the complete `AgriNext-Project.zip` file.
2. Create/sign in to GitHub and create a new **Public** or **Private** repository named `agrinext`.
3. Upload the contents of the extracted `agrinext` folder (not the ZIP file itself). Keep `frontend/`, `backend/`, `netlify.toml` and `render.yaml` in the repository root.

## B. Deploy the backend on Render

1. Open https://render.com and sign in with GitHub.
2. Choose **New + → Blueprint** and select your `agrinext` repository.
3. Render reads `render.yaml`; create the `agrinext-api` service.
4. Wait for the deploy to finish. Copy the service URL, for example `https://agrinext-api.onrender.com` (your actual URL will differ).
5. Open `https://YOUR-RENDER-URL/api/health`. It should return `{"status":"ok"}`.

The phenotype pixel-analysis endpoint works without any API key. Optional integrations such as Plant.id, NCBI and EBI need their own keys/emails and are not required for phenotype measurements.

## C. Deploy the frontend on Netlify

1. Open https://app.netlify.com and sign in with GitHub.
2. Choose **Add new site → Import an existing project** and select the same repository.
3. Netlify should detect the root `netlify.toml`. Confirm build command `npm run build` and base directory `frontend` and publish directory `dist`.
4. Before the first build, add an environment variable in **Site configuration → Environment variables**:
   - Key: `VITE_API_URL`
   - Value: your Render backend URL from step B, without a trailing slash.
5. Deploy the site. Netlify will create a public URL such as `https://your-site-name.netlify.app`.

## D. Verify the public website

1. Open the Netlify URL on a phone or another computer.
2. Open the Plant Phenotype Scanner page.
3. Upload a clear JPG, PNG or WebP photo (maximum 8 MB), select leaf/stem/flower/fruit/root and press Analyze.
4. Confirm that the page returns colour, colour proportions, approximate foreground area, 2-D aspect ratio, bounding box, texture and shape descriptors.
5. If the API cannot be reached, check that `VITE_API_URL` is the exact Render URL and redeploy the Netlify site.

CORS defaults to `*` so the first public deployment works without a manual origin setting. Once your Netlify URL is known, you may tighten it by setting Render's `CORS_ORIGINS` to that exact URL and redeploying the backend.

## Local Windows run

Install Node.js 22.22.2 or newer and Python 3.12. Open two PowerShell terminals in the extracted project root.

Terminal 1 — backend:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Terminal 2 — frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Backend health: http://127.0.0.1:8000/api/health. API docs: http://127.0.0.1:8000/docs.

## Scientific scope and limitations

The current phenotype scanner uses classical image-processing heuristics. It extracts image colour distribution, green-pixel percentage, approximate foreground area, bounding-box dimensions, 2-D aspect ratio, brightness, saturation, texture variation, shape extent and an approximate compactness descriptor. These values depend on image lighting, background, camera angle and segmentation. They are not physical measurements, species identification, disease diagnosis or a validated machine-learning phenotype prediction. For reliable botanical trait prediction, train and validate a model using labelled images for the target species and traits.
