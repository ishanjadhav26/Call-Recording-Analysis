# AI Call Recording Analyzer

## Overview
A production‑ready web application that lets users upload a call recording and receive:
1. Full transcript (via Groq Whisper API)
2. AI‑generated summary
3. Sentiment analysis (Positive/Neutral/Negative)
4. Top keywords / topics
5. Actionable insights

The stack:
- **Frontend** – Next.js 14 (App Router) + Tailwind CSS, Framer Motion, Lucide Icons. Dark/Light‑mode ready, glassmorphic UI.
- **Backend** – FastAPI (Python 3.13) with async endpoints. Groq Whisper for STT, Groq LLM for analysis, plus `nltk`‑based sentiment & keyword extraction.
- **Deployment** – Both services run independently; can be containerised with Docker (Dockerfiles provided in each folder).

## Repository Structure
```
/project-root
│   README.md                 # <-- you are here
│   .gitignore
│
├─ frontend/                  # Next.js app
│   ├─ app/                    # pages (layout, page, etc.)
│   ├─ components/            # Sidebar, UploadArea, AudioPlayer, Dashboard
│   ├─ utils/                 # API client wrapper
│   └─ ...
│
└─ backend/                   # FastAPI service
    ├─ routes/                # analyzer router, health check
    ├─ services/              # Groq integration & analysis helpers
    ├─ utils/                 # helper functions (e.g., sentiment, keywords)
    ├─ uploads/               # temporary audio storage
    ├─ .env                   # Groq API key (do not commit)
    ├─ requirements.txt
    └─ main.py                # app entrypoint
```

## Prerequisites
- **Node.js** >= 20
- **Python** >= 3.13
- **Git** (optional, for version control)
- A **Groq API key** (already placed in `backend/.env`).

## Setup Instructions
### Backend
```bash
cd backend
# Create a virtual environment
python -m venv .venv
# Activate it (PowerShell)
.\.venv\Scripts\Activate.ps1
# Install dependencies
.\.venv\Scripts\pip install -r requirements.txt
# Verify the .env file contains:
# GROQ_API_KEY=your_key_here
# Run the API
uvicorn main:app --host 0.0.0.0 --port 8000
```
The health endpoint is reachable at `http://localhost:8000/`.

### Frontend
```bash
cd ../frontend
npm install   # (already done, but run if you clone later)
npm run dev   # Starts at http://localhost:3000
```
The app calls the backend at `http://localhost:8000/upload` (proxy is configured via `next.config.mjs`).

## Production (Docker) – optional
Two Dockerfiles are provided (`backend/Dockerfile` and `frontend/Dockerfile`). Build and run:
```bash
# Backend
cd backend
docker build -t call-analyzer-backend .
docker run -p 8000:8000 --env-file .env call-analyzer-backend

# Frontend
cd ../frontend
docker build -t call-analyzer-frontend .
docker run -p 3000:3000 call-analyzer-frontend
```

## Usage Flow
1. Open the web UI at `http://localhost:3000`.
2. Drag‑and‑drop an audio file (`.mp3`, `.wav`, `.m4a`).
3. Click **Analyze** – the UI shows a progress bar.
4. When done, you’ll see:
   - Full transcript with timestamps
   - Summary card
   - Sentiment badge
   - Keyword tags
   - Insight list
   - Buttons to download the transcript (TXT) or copy to clipboard.

## Development Tips
- **Hot reload**: Both Next.js and FastAPI support hot reload; edit files and see changes instantly.
- **Testing**: Run `npm test` (Jest) for the frontend and `pytest` in the backend (tests folder can be added).
- **Linting**: `npm run lint` (frontend) and `ruff`/`flake8` for Python.

## Security & Best Practices
- `.env` is excluded via `.gitignore`; never commit API keys.
- Uploaded files are stored only temporarily in `backend/uploads/` and deleted after processing.
- CORS is locked to `http://localhost:3000` (adjust for production).
- All async code uses proper exception handling; errors are returned as JSON with HTTP 4xx/5xx codes.

## Credits
- **Groq** – Whisper and LLM APIs.
- **Next.js** – React framework.
- **Tailwind CSS** – Styling utilities.
- **Framer Motion** – Animations.
- **Lucide React** – Icon set.

---
Happy building! 🎉
