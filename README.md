# Ajay Portfolio

This repository contains the portfolio frontend and its API backend.

## Project structure

- `frontend/` — React + Vite application
- `backend/` — Flask API, database code, migrations, and tests

## Run the frontend

```powershell
cd frontend
npm ci
npm run dev
```

## Run the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```

Configure backend environment variables using `backend/.env.example`.

## Deploy the frontend to Vercel

The root `vercel.json` installs and builds the app from `frontend/` and publishes `frontend/dist/`.
Set `VITE_CONTACT_API_URL` in the Vercel project to the deployed backend's `/api/contact` URL so the contact form can reach the API.
