from fastapi import FastAPI, Form, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid
import json
from typing import Optional
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(
    title="AI Music Generator API",
    description="Backend API for AI-powered music generation with voice processing",
    version="1.0.0"
)

# Configure CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],  # Next.js default ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simulated database for storing generated tracks and voice samples
tracks_db = {}
voice_samples_db = {}

class SongGenerationRequest(BaseModel):
    lyrics: str
    genre: str
    mood: str
    vocal_style: Optional[str] = "default"
    tempo: Optional[int] = 120
    key: Optional[str] = "C"

class SongGenerationResponse(BaseModel):
    track_id: str
    status: str
    message: str
    download_url: Optional[str] = None
    preview_url: Optional[str] = None

class VoiceProcessingRequest(BaseModel):
    voice_sample_id: str
    target_text: str
    emotion: Optional[str] = "neutral"
    language: Optional[str] = "en"

class VoiceProcessingResponse(BaseModel):
    processing_id: str
    status: str
    message: str
    audio_url: Optional[str] = None
    duration: Optional[float] = None

@app.get("/")
async def root():
    return {"message": "AI Music Generator API is running!"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ai-music-generator"}

@app.post("/generate-song", response_model=SongGenerationResponse)
async def generate_song(
    lyrics: str = Form(...),
    genre: str = Form(...),
    mood: str = Form(...),
    vocal_style: str = Form("default"),
    tempo: int = Form(120),
    key: str = Form("C")
):
    """
    Generate a song based on provided parameters
    """
    try:
        # Generate unique track ID
        track_id = str(uuid.uuid4())
        
        # Validate inputs
        if not lyrics.strip():
            raise HTTPException(status_code=400, detail="Lyrics cannot be empty")
        
        if not genre.strip():
            raise HTTPException(status_code=400, detail="Genre cannot be empty")
        
        if not mood.strip():
            raise HTTPException(status_code=400, detail="Mood cannot be empty")
        
        # Simulate AI music generation process
        # In a real implementation, this would call your AI music generation service
        generated_track = {
            "track_id": track_id,
            "lyrics": lyrics,
            "genre": genre,
            "mood": mood,
            "vocal_style": vocal_style,
            "tempo": tempo,
            "key": key,
            "status": "generating",
            "created_at": str(uuid.uuid1()),
            "download_url": f"/api/tracks/{track_id}/download",
            "preview_url": f"/api/tracks/{track_id}/preview"
        }
        
        # Store in simulated database
        tracks_db[track_id] = generated_track
        
        # Simulate processing delay
        import asyncio
        await asyncio.sleep(1)
        
        # Update status to completed
        tracks_db[track_id]["status"] = "completed"
        
        return SongGenerationResponse(
            track_id=track_id,
            status="completed",
            message="Song generated successfully!",
            download_url=generated_track["download_url"],
            preview_url=generated_track["preview_url"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating song: {str(e)}")

@app.post("/upload-voice-sample")
async def upload_voice_sample(
    file: UploadFile = File(...),
    description: str = Form("Voice sample"),
    duration: float = Form(10.0)
):
    """
    Upload a voice sample for AI voice processing
    """
    try:
        # Validate file type
        if not file.content_type.startswith('audio/'):
            raise HTTPException(status_code=400, detail="File must be an audio file")
        
        # Generate unique sample ID
        sample_id = str(uuid.uuid4())
        
        # Simulate file upload and processing
        voice_sample = {
            "sample_id": sample_id,
            "filename": file.filename,
            "description": description,
            "duration": duration,
            "upload_time": str(uuid.uuid1()),
            "status": "uploaded",
            "file_size": len(await file.read()) if file.size is None else file.size,
            "content_type": file.content_type
        }
        
        # Store in database
        voice_samples_db[sample_id] = voice_sample
        
        return {
            "sample_id": sample_id,
            "message": "Voice sample uploaded successfully",
            "filename": file.filename,
            "duration": duration
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading voice sample: {str(e)}")

@app.post("/process-voice", response_model=VoiceProcessingResponse)
async def process_voice(request: VoiceProcessingRequest):
    """
    Process voice using AI voice tools (MyEdit, NiceVoice, Galaxy AI, etc.)
    """
    try:
        # Validate voice sample exists
        if request.voice_sample_id not in voice_samples_db:
            raise HTTPException(status_code=404, detail="Voice sample not found")
        
        # Generate processing ID
        processing_id = str(uuid.uuid4())
        
        # Simulate AI voice processing
        # In a real implementation, this would integrate with the AI voice tools
        processed_voice = {
            "processing_id": processing_id,
            "voice_sample_id": request.voice_sample_id,
            "target_text": request.target_text,
            "emotion": request.emotion,
            "language": request.language,
            "status": "processing",
            "created_at": str(uuid.uuid1()),
            "audio_url": f"/api/voice/{processing_id}/audio",
            "duration": len(request.target_text.split()) * 0.5  # Rough estimate
        }
        
        # Simulate processing delay
        import asyncio
        await asyncio.sleep(2)
        
        # Update status to completed
        processed_voice["status"] = "completed"
        
        return VoiceProcessingResponse(
            processing_id=processing_id,
            status="completed",
            message="Voice processed successfully!",
            audio_url=processed_voice["audio_url"],
            duration=processed_voice["duration"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing voice: {str(e)}")

@app.get("/voice-samples")
async def list_voice_samples():
    """
    List all uploaded voice samples
    """
    return {
        "samples": list(voice_samples_db.values()),
        "total": len(voice_samples_db)
    }

@app.get("/voice-samples/{sample_id}")
async def get_voice_sample(sample_id: str):
    """
    Get specific voice sample information
    """
    if sample_id not in voice_samples_db:
        raise HTTPException(status_code=404, detail="Voice sample not found")
    
    return voice_samples_db[sample_id]

@app.delete("/voice-samples/{sample_id}")
async def delete_voice_sample(sample_id: str):
    """
    Delete a voice sample
    """
    if sample_id not in voice_samples_db:
        raise HTTPException(status_code=404, detail="Voice sample not found")
    
    del voice_samples_db[sample_id]
    return {"message": "Voice sample deleted successfully"}

@app.get("/ai-voice-tools")
async def get_ai_voice_tools():
    """
    Get information about available AI voice tools
    """
    return {
        "tools": [
            {
                "name": "MyEdit",
                "description": "Full-featured AI audio editor: remove noise, change pitch, isolate vocals, extract acapella",
                "features": ["Noise removal", "Pitch change", "Vocal isolation", "Acapella extraction"],
                "url": "https://myedit.ai"
            },
            {
                "name": "NiceVoice",
                "description": "Free voice cloning tool with 99% accuracy",
                "features": ["Voice cloning", "High accuracy", "5-30s sample requirement"],
                "url": "https://nicevoice.ai"
            },
            {
                "name": "Galaxy AI",
                "description": "Free AI voice changer with instant transformation",
                "features": ["Voice changing", "Style selection", "Instant processing"],
                "url": "https://galaxyai.com"
            },
            {
                "name": "AudioCleaner",
                "description": "AI-powered editor for podcasts, music, and narration",
                "features": ["Stutter removal", "Filler word removal", "Clarity enhancement"],
                "url": "https://audiocleaner.ai"
            },
            {
                "name": "Speechify Studio",
                "description": "1,000+ lifelike voices with emotional tone control",
                "features": ["1000+ voices", "Voice cloning", "Emotional control", "60+ languages"],
                "url": "https://speechify.com"
            }
        ]
    }

@app.get("/tracks/{track_id}")
async def get_track(track_id: str):
    """
    Get track information by ID
    """
    if track_id not in tracks_db:
        raise HTTPException(status_code=404, detail="Track not found")
    
    return tracks_db[track_id]

@app.get("/tracks")
async def list_tracks():
    """
    List all generated tracks
    """
    return {
        "tracks": list(tracks_db.values()),
        "total": len(tracks_db)
    }

@app.delete("/tracks/{track_id}")
async def delete_track(track_id: str):
    """
    Delete a track by ID
    """
    if track_id not in tracks_db:
        raise HTTPException(status_code=404, detail="Track not found")
    
    del tracks_db[track_id]
    return {"message": "Track deleted successfully"}

@app.get("/api/tracks/{track_id}/download")
async def download_track(track_id: str):
    """
    Download generated track (simulated)
    """
    if track_id not in tracks_db:
        raise HTTPException(status_code=404, detail="Track not found")
    
    # Simulate file download
    return JSONResponse(
        content={
            "track_id": track_id,
            "download_url": f"https://example.com/tracks/{track_id}.mp3",
            "filename": f"generated_song_{track_id}.mp3"
        }
    )

@app.get("/api/tracks/{track_id}/preview")
async def preview_track(track_id: str):
    """
    Get preview URL for track (simulated)
    """
    if track_id not in tracks_db:
        raise HTTPException(status_code=404, detail="Track not found")
    
    # Simulate preview URL
    return JSONResponse(
        content={
            "track_id": track_id,
            "preview_url": f"https://example.com/preview/{track_id}.mp3",
            "duration": "3:45"
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 