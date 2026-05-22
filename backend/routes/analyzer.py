import os
import shutil
import uuid
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException
from services.groq_service import GroqService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter()
groq_service = GroqService()

# Ensure uploads folder exists
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Allowed file extensions
ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a"}
# Groq Whisper maximum file size (25MB)
MAX_FILE_SIZE = 25 * 1024 * 1024  # 25 MB in bytes

@router.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    """
    Accepts an audio file, transcribes it using Groq Whisper,
    runs AI analysis, and returns the result.
    """
    # 1. Validate file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{file_ext}'. Allowed formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # 2. Save the file temporarily
    temp_file_name = f"{uuid.uuid4()}{file_ext}"
    temp_file_path = os.path.join(UPLOAD_DIR, temp_file_name)

    try:
        # Write to local file chunk by chunk to avoid loading huge files into memory
        file_size = 0
        with open(temp_file_path, "wb") as buffer:
            while chunk := await file.read(1024 * 1024):  # 1MB chunks
                file_size += len(chunk)
                if file_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=400,
                        detail="File size exceeds the 25MB limit allowed by the Groq Whisper API."
                    )
                buffer.write(chunk)

        # 3. Transcribe audio using Groq Whisper service
        logger.info(f"Transcribing audio file: {file.filename}")
        transcription_result = await groq_service.transcribe_audio(temp_file_path)

        # 4. Perform LLM analysis on the transcription
        logger.info(f"Analyzing transcript for file: {file.filename}")
        analysis_result = await groq_service.analyze_transcript(transcription_result["text"])

        # 5. Return Consolidated Response
        return {
            "filename": file.filename,
            "file_size": file_size,
            "transcript": transcription_result["text"],
            "segments": transcription_result["segments"],
            "summary": analysis_result["summary"],
            "sentiment": analysis_result["sentiment"],
            "keywords": analysis_result["keywords"],
            "insights": analysis_result["insights"]
        }

    except HTTPException as he:
        # Reraise FastAPI HTTPExceptions
        raise he
    except Exception as e:
        logger.error(f"Error processing audio upload: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while processing the audio: {str(e)}"
        )
    finally:
        # 6. Ensure temporary file is ALWAYS deleted
        if os.path.exists(temp_file_path):
            try:
                os.remove(temp_file_path)
                logger.info(f"Successfully removed temporary file: {temp_file_path}")
            except Exception as cleanup_err:
                logger.error(f"Failed to remove temporary file {temp_file_path}: {str(cleanup_err)}")
