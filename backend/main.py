import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("backend")

# Initialize FastAPI App
app = FastAPI(
    title="AI Call Recording Analyzer API",
    description="Backend service for transcribing and analyzing call recordings using Groq Whisper & LLM",
    version="1.0.0"
)

# CORS Configuration
# Allow frontend communication (Next.js is typically on port 3000, 3001, or 8000 for server-side fetches)
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
]

# We also allow "*" in case of alternative environments, but prioritize local Next.js origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For standard local dev flexibility
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import and include routers
from routes.analyzer import router as analyzer_router
app.include_router(analyzer_router)

@app.get("/")
async def health_check():
    """
    Health check route to verify backend is up and running.
    """
    return {
        "status": "healthy",
        "service": "AI Call Recording Analyzer API",
        "groq_key_configured": os.getenv("GROQ_API_KEY") is not None
    }

if __name__ == "__main__":
    import uvicorn
    # Allow customization of port and host through env vars
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    
    logger.info(f"Starting server on {host}:{port}")
    uvicorn.run("main:app", host=host, port=port, reload=True)
