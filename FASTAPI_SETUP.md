# FastAPI Backend Setup Guide

This guide will help you set up the FastAPI backend for your AI Music Generator project with integrated AI voice processing capabilities.

## 🚀 Quick Start

### Step 1: Install Python Dependencies

```bash
# Install required Python packages
pip install -r requirements.txt
```

### Step 2: Start the FastAPI Server

```bash
# Option 1: Use the provided script
python start_backend.py

# Option 2: Manual start
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Step 3: Verify the Server

- **API Root**: http://localhost:8000
- **Health Check**: http://localhost:8000/health
- **API Documentation**: http://localhost:8000/docs
- **Interactive API**: http://localhost:8000/redoc

## 📋 API Endpoints

### Music Generation

#### POST /generate-song
Generate a new song based on provided parameters.

**Form Data:**
- `lyrics` (required): Song lyrics
- `genre` (required): Music genre
- `mood` (required): Emotional mood
- `vocal_style` (optional): Vocal style (default: "default")
- `tempo` (optional): BPM (default: 120)
- `key` (optional): Musical key (default: "C")

**Response:**
```json
{
  "track_id": "uuid-string",
  "status": "completed",
  "message": "Song generated successfully!",
  "download_url": "/api/tracks/{track_id}/download",
  "preview_url": "/api/tracks/{track_id}/preview"
}
```

### Voice Processing

#### POST /upload-voice-sample
Upload a voice sample for AI voice processing.

**Form Data:**
- `file` (required): Audio file (MP3, WAV, M4A, OGG)
- `description` (optional): Sample description
- `duration` (optional): Sample duration in seconds

#### POST /process-voice
Process voice using AI voice tools.

**JSON Body:**
```json
{
  "voice_sample_id": "sample-uuid",
  "target_text": "Text to convert to speech",
  "emotion": "neutral",
  "language": "en"
}
```

#### GET /voice-samples
List all uploaded voice samples.

#### GET /ai-voice-tools
Get information about available AI voice tools.

### Track Management

#### GET /tracks
List all generated tracks.

#### GET /tracks/{track_id}
Get specific track information.

#### DELETE /tracks/{track_id}
Delete a specific track.

#### GET /api/tracks/{track_id}/download
Get download information for a track.

#### GET /api/tracks/{track_id}/preview
Get preview information for a track.

## 🎤 AI Voice Tools Integration

The backend integrates with top free AI voice tools:

### 🎛️ MyEdit
- **Features**: Noise removal, pitch change, vocal isolation, acapella extraction
- **Use Case**: Audio cleanup and enhancement
- **Integration**: Upload audio files for processing

### 🧬 NiceVoice
- **Features**: Voice cloning with 99% accuracy
- **Use Case**: Create custom voice models
- **Requirements**: 5-30 second voice samples

### 🌀 Galaxy AI
- **Features**: Instant voice changing and style transformation
- **Use Case**: Real-time voice modification
- **Integration**: Style selection and processing

### 🎧 AudioCleaner
- **Features**: Stutter removal, filler word removal, clarity enhancement
- **Use Case**: Podcast and narration cleanup
- **Integration**: Automated audio improvement

### 🗣️ Speechify Studio
- **Features**: 1,000+ lifelike voices, emotional tone control, 60+ languages
- **Use Case**: Multi-language voice generation
- **Integration**: Voice selection and emotional control

## 🔧 Frontend Integration

### Environment Variables

Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_FASTAPI_URL=http://localhost:8000
```

### Using the API Service

```typescript
import { fastAPIService } from '@/lib/fastapiService';

// Generate a song
const response = await fastAPIService.generateSong({
  lyrics: "Your lyrics here",
  genre: "Synthpop",
  mood: "Melancholic",
  vocal_style: "Ethereal female voice",
  tempo: 120,
  key: "C"
});

// Upload voice sample
const uploadResponse = await fastAPIService.uploadVoiceSample(
  audioFile,
  "My voice sample",
  10.0
);

// Process voice with AI
const voiceResponse = await fastAPIService.processVoice({
  voice_sample_id: "sample-id",
  target_text: "Hello, this is AI-generated speech!",
  emotion: "happy",
  language: "en"
});

// Get AI voice tools info
const tools = await fastAPIService.getAIVoiceTools();
```

## 🧪 Testing the Integration

1. Start the FastAPI server
2. Start your Next.js frontend: `npm run dev`
3. Navigate to the AI Voice Processor component
4. Test voice upload, processing, and AI tool integration

## 📁 Project Structure

```
THE-BIG-SIM/
├── main.py                 # FastAPI application with voice processing
├── requirements.txt        # Python dependencies
├── start_backend.py       # Setup and start script
├── src/
│   ├── lib/
│   │   └── fastapiService.ts  # Frontend API service with voice methods
│   └── components/
│       ├── FastAPITest.tsx    # Test component
│       └── AIVoiceProcessor.tsx # Voice processing component
└── FASTAPI_SETUP.md       # This guide
```

## 🎤 Voice Processing Workflow

1. **Upload Voice Sample**: Record or upload audio file (5-30 seconds recommended)
2. **Select AI Tool**: Choose from MyEdit, NiceVoice, Galaxy AI, etc.
3. **Configure Parameters**: Set emotion, language, and processing options
4. **Process Voice**: Generate AI-enhanced or cloned voice
5. **Download/Share**: Get the processed audio file

## 🔍 Troubleshooting

### Common Issues

1. **Port 8000 already in use**
   ```bash
   # Change port in main.py or use different port
   uvicorn main:app --reload --port 8001
   ```

2. **CORS errors**
   - Check that the frontend URL is in the CORS allow list
   - Update `allow_origins` in `main.py` if needed

3. **Audio file upload issues**
   - Ensure file is valid audio format (MP3, WAV, M4A, OGG)
   - Check file size limits (recommended < 50MB)
   - Verify file is not corrupted

4. **Voice processing errors**
   - Ensure voice sample is clear and 5-30 seconds long
   - Check that target text is not empty
   - Verify emotion and language parameters are valid

5. **Module not found errors**
   ```bash
   # Reinstall dependencies
   pip install -r requirements.txt --force-reinstall
   ```

6. **Frontend can't connect to backend**
   - Verify the backend is running on http://localhost:8000
   - Check the `NEXT_PUBLIC_FASTAPI_URL` environment variable
   - Ensure CORS is properly configured

### Debug Mode

Run the server with debug logging:

```bash
uvicorn main:app --reload --log-level debug
```

## 🚀 Production Deployment

For production deployment, consider:

1. **Environment Variables**: Use proper environment management
2. **Database**: Replace in-memory storage with a real database
3. **Authentication**: Add API key or JWT authentication
4. **Rate Limiting**: Implement request rate limiting
5. **Logging**: Add proper logging and monitoring
6. **HTTPS**: Use HTTPS in production
7. **Load Balancing**: Use multiple server instances
8. **File Storage**: Implement cloud storage for audio files
9. **AI Service Integration**: Connect to actual AI voice APIs

## 📚 Next Steps

1. **Real AI Integration**: Replace simulations with actual AI voice APIs
2. **File Storage**: Implement cloud storage (AWS S3, Google Cloud Storage)
3. **User Management**: Add user authentication and authorization
4. **Database**: Integrate with PostgreSQL or MongoDB
5. **Caching**: Add Redis for performance optimization
6. **Monitoring**: Add health checks and metrics
7. **Real-time Processing**: Implement WebSocket for live voice processing
8. **Batch Processing**: Add support for multiple file processing

## 🤝 Contributing

When extending the API:

1. Add new endpoints to `main.py`
2. Update the service in `fastapiService.ts`
3. Add TypeScript interfaces for new data types
4. Test with the frontend components
5. Update this documentation

## 📞 Support

If you encounter issues:

1. Check the FastAPI logs for error messages
2. Verify all dependencies are installed
3. Ensure the server is running on the correct port
4. Test the API endpoints directly using the interactive docs
5. Check audio file formats and sizes
6. Verify voice sample quality and duration 