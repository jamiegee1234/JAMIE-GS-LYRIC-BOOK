// FastAPI Service for AI Music Generation
export interface SongGenerationRequest {
  lyrics: string;
  genre: string;
  mood: string;
  vocal_style?: string;
  tempo?: number;
  key?: string;
}

export interface SongGenerationResponse {
  track_id: string;
  status: string;
  message: string;
  download_url?: string;
  preview_url?: string;
}

export interface TrackInfo {
  track_id: string;
  lyrics: string;
  genre: string;
  mood: string;
  vocal_style: string;
  tempo: number;
  key: string;
  status: string;
  created_at: string;
  download_url: string;
  preview_url: string;
}

// Voice Processing Interfaces
export interface VoiceSample {
  sample_id: string;
  filename: string;
  description: string;
  duration: number;
  upload_time: string;
  status: string;
  file_size: number;
  content_type: string;
}

export interface VoiceProcessingRequest {
  voice_sample_id: string;
  target_text: string;
  emotion?: string;
  language?: string;
}

export interface VoiceProcessingResponse {
  processing_id: string;
  status: string;
  message: string;
  audio_url?: string;
  duration?: number;
}

export interface AIVoiceTool {
  name: string;
  description: string;
  features: string[];
  url: string;
}

class FastAPIService {
  private baseURL: string;

  constructor() {
    // Use environment variable or default to localhost
    this.baseURL = process.env.NEXT_PUBLIC_FASTAPI_URL || 'http://localhost:8000';
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async generateSong(request: SongGenerationRequest): Promise<SongGenerationResponse> {
    const formData = new FormData();
    formData.append('lyrics', request.lyrics);
    formData.append('genre', request.genre);
    formData.append('mood', request.mood);
    formData.append('vocal_style', request.vocal_style || 'default');
    formData.append('tempo', request.tempo?.toString() || '120');
    formData.append('key', request.key || 'C');

    const url = `${this.baseURL}/generate-song`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Song generation failed:', error);
      throw error;
    }
  }

  async uploadVoiceSample(
    file: File,
    description: string = "Voice sample",
    duration: number = 10.0
  ): Promise<{
    sample_id: string;
    message: string;
    filename: string;
    duration: number;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('description', description);
    formData.append('duration', duration.toString());

    const url = `${this.baseURL}/upload-voice-sample`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Voice sample upload failed:', error);
      throw error;
    }
  }

  async processVoice(request: VoiceProcessingRequest): Promise<VoiceProcessingResponse> {
    return this.makeRequest<VoiceProcessingResponse>('/process-voice', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async listVoiceSamples(): Promise<{ samples: VoiceSample[]; total: number }> {
    return this.makeRequest<{ samples: VoiceSample[]; total: number }>('/voice-samples');
  }

  async getVoiceSample(sampleId: string): Promise<VoiceSample> {
    return this.makeRequest<VoiceSample>(`/voice-samples/${sampleId}`);
  }

  async deleteVoiceSample(sampleId: string): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/voice-samples/${sampleId}`, {
      method: 'DELETE',
    });
  }

  async getAIVoiceTools(): Promise<{ tools: AIVoiceTool[] }> {
    return this.makeRequest<{ tools: AIVoiceTool[] }>('/ai-voice-tools');
  }

  async getTrack(trackId: string): Promise<TrackInfo> {
    return this.makeRequest<TrackInfo>(`/tracks/${trackId}`);
  }

  async listTracks(): Promise<{ tracks: TrackInfo[]; total: number }> {
    return this.makeRequest<{ tracks: TrackInfo[]; total: number }>('/tracks');
  }

  async deleteTrack(trackId: string): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/tracks/${trackId}`, {
      method: 'DELETE',
    });
  }

  async downloadTrack(trackId: string): Promise<{
    track_id: string;
    download_url: string;
    filename: string;
  }> {
    return this.makeRequest<{
      track_id: string;
      download_url: string;
      filename: string;
    }>(`/api/tracks/${trackId}/download`);
  }

  async previewTrack(trackId: string): Promise<{
    track_id: string;
    preview_url: string;
    duration: string;
  }> {
    return this.makeRequest<{
      track_id: string;
      preview_url: string;
      duration: string;
    }>(`/api/tracks/${trackId}/preview`);
  }

  async healthCheck(): Promise<{ status: string; service: string }> {
    return this.makeRequest<{ status: string; service: string }>('/health');
  }
}

// Export singleton instance
export const fastAPIService = new FastAPIService(); 