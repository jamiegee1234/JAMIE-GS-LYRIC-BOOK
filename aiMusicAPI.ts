// AI Music API Integration Service
// Handles communication with Suno AI, Zona AI, and other music generation APIs

export interface MusicGenerationRequest {
  lyrics: string;
  genre: string;
  mood: string;
  vocal_style: string;
  tempo: number;
  key: string;
  duration: number;
  instrumental: boolean;
  artist_name?: string;
  song_title?: string;
  additional_prompts?: string[];
}

export interface MusicGenerationResponse {
  success: boolean;
  track_id: string;
  audio_url: string;
  cover_art_url?: string;
  duration: number;
  metadata: {
    genre: string;
    mood: string;
    tempo: number;
    key: string;
    vocal_style: string;
    instrumental: boolean;
  };
  error?: string;
  processing_time?: number;
}

export interface APIStatus {
  suno_ai: 'connected' | 'disconnected' | 'error';
  zona_ai: 'connected' | 'disconnected' | 'error';
  credits_remaining: number;
  rate_limit_reset?: Date;
}

export interface ChartData {
  position: number;
  previous_position: number;
  weeks_on_chart: number;
  peak_position: number;
  streams: number;
  sales: number;
  track_id: string;
  title: string;
  artist: string;
}

export interface AwardNomination {
  award_name: string;
  category: string;
  track_id: string;
  title: string;
  artist: string;
  nomination_date: Date;
  status: 'nominated' | 'won' | 'pending';
}

class AIMusicAPIService {
  private baseURL: string;
  private apiKey: string;
  private isMockMode: boolean;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_AI_MUSIC_API_URL || 'http://localhost:3001/api';
    this.apiKey = process.env.NEXT_PUBLIC_AI_MUSIC_API_KEY || '';
    this.isMockMode = !this.apiKey || process.env.NODE_ENV === 'development';
  }

  // Generate music using Suno AI
  async generateWithSuno(request: MusicGenerationRequest): Promise<MusicGenerationResponse> {
    if (this.isMockMode) {
      return this.mockSunoGeneration(request);
    }

    try {
      const response = await fetch(`${this.baseURL}/suno/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          prompt: this.buildSunoPrompt(request),
          duration: request.duration,
          instrumental: request.instrumental,
          genre: request.genre,
          mood: request.mood,
        }),
      });

      if (!response.ok) {
        throw new Error(`Suno API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.processSunoResponse(data, request);
    } catch (error) {
      console.error('Suno AI generation error:', error);
      return {
        success: false,
        track_id: '',
        audio_url: '',
        duration: 0,
        metadata: request,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Generate music using Zona AI
  async generateWithZona(request: MusicGenerationRequest): Promise<MusicGenerationResponse> {
    if (this.isMockMode) {
      return this.mockZonaGeneration(request);
    }

    try {
      const response = await fetch(`${this.baseURL}/zona/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          lyrics: request.lyrics,
          style: request.vocal_style,
          genre: request.genre,
          mood: request.mood,
          duration: request.duration,
          key: request.key,
          tempo: request.tempo,
        }),
      });

      if (!response.ok) {
        throw new Error(`Zona API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.processZonaResponse(data, request);
    } catch (error) {
      console.error('Zona AI generation error:', error);
      return {
        success: false,
        track_id: '',
        audio_url: '',
        duration: 0,
        metadata: request,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Build optimized prompt for Suno AI
  private buildSunoPrompt(request: MusicGenerationRequest): string {
    const genreDescriptors = {
      'Pop': 'catchy pop melody',
      'Synthpop': 'electronic synthpop with synthesizers',
      'Ambient': 'atmospheric ambient music',
      'Rock': 'guitar-driven rock',
      'Jazz': 'smooth jazz',
      'Hip Hop': 'rhythmic hip hop beat',
    };

    const moodDescriptors = {
      'Happy': 'upbeat and joyful',
      'Melancholic': 'sad and reflective',
      'Energetic': 'high energy and dynamic',
      'Peaceful': 'calm and serene',
      'Mysterious': 'dark and intriguing',
      'Romantic': 'romantic and passionate',
    };

    const genre = genreDescriptors[request.genre as keyof typeof genreDescriptors] || request.genre;
    const mood = moodDescriptors[request.mood as keyof typeof moodDescriptors] || request.mood;
    const vocalStyle = request.instrumental ? 'instrumental' : request.vocal_style;

    return `${request.lyrics}\n\nStyle: ${genre}, ${mood}, ${vocalStyle}, ${request.tempo} BPM, key of ${request.key}`;
  }

  // Process Suno AI response
  private processSunoResponse(data: any, request: MusicGenerationRequest): MusicGenerationResponse {
    return {
      success: true,
      track_id: data.id || `suno_${Date.now()}`,
      audio_url: data.audio_url || data.download_url,
      cover_art_url: data.cover_art_url,
      duration: data.duration || request.duration,
      metadata: {
        genre: request.genre,
        mood: request.mood,
        tempo: request.tempo,
        key: request.key,
        vocal_style: request.vocal_style,
        instrumental: request.instrumental,
      },
      processing_time: data.processing_time,
    };
  }

  // Process Zona AI response
  private processZonaResponse(data: any, request: MusicGenerationRequest): MusicGenerationResponse {
    return {
      success: true,
      track_id: data.track_id || `zona_${Date.now()}`,
      audio_url: data.audio_url || data.download_url,
      cover_art_url: data.cover_art_url,
      duration: data.duration || request.duration,
      metadata: {
        genre: request.genre,
        mood: request.mood,
        tempo: request.tempo,
        key: request.key,
        vocal_style: request.vocal_style,
        instrumental: request.instrumental,
      },
      processing_time: data.processing_time,
    };
  }

  // Mock Suno generation for development
  private mockSunoGeneration(request: MusicGenerationRequest): Promise<MusicGenerationResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          track_id: `suno_mock_${Date.now()}`,
          audio_url: 'https://example.com/mock-suno-track.mp3',
          cover_art_url: 'https://example.com/mock-suno-cover.jpg',
          duration: request.duration,
          metadata: {
            genre: request.genre,
            mood: request.mood,
            tempo: request.tempo,
            key: request.key,
            vocal_style: request.vocal_style,
            instrumental: request.instrumental,
          },
          processing_time: 3000,
        });
      }, 3000);
    });
  }

  // Mock Zona generation for development
  private mockZonaGeneration(request: MusicGenerationRequest): Promise<MusicGenerationResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          track_id: `zona_mock_${Date.now()}`,
          audio_url: 'https://example.com/mock-zona-track.mp3',
          cover_art_url: 'https://example.com/mock-zona-cover.jpg',
          duration: request.duration,
          metadata: {
            genre: request.genre,
            mood: request.mood,
            tempo: request.tempo,
            key: request.key,
            vocal_style: request.vocal_style,
            instrumental: request.instrumental,
          },
          processing_time: 2500,
        });
      }, 2500);
    });
  }

  // Get API status and credits
  async getAPIStatus(): Promise<APIStatus> {
    if (this.isMockMode) {
      return {
        suno_ai: 'connected',
        zona_ai: 'connected',
        credits_remaining: 1247,
        rate_limit_reset: new Date(Date.now() + 3600000), // 1 hour from now
      };
    }

    try {
      const response = await fetch(`${this.baseURL}/status`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get API status');
      }

      return await response.json();
    } catch (error) {
      console.error('API status error:', error);
      return {
        suno_ai: 'error',
        zona_ai: 'error',
        credits_remaining: 0,
      };
    }
  }

  // Get music charts data
  async getCharts(): Promise<ChartData[]> {
    // Mock chart data for development
    return [
      {
        position: 1,
        previous_position: 3,
        weeks_on_chart: 4,
        peak_position: 1,
        streams: 1250000,
        sales: 45000,
        track_id: 'track_001',
        title: 'Stars Don\'t Speak',
        artist: 'Nova Echo',
      },
      {
        position: 2,
        previous_position: 1,
        weeks_on_chart: 8,
        peak_position: 1,
        streams: 980000,
        sales: 32000,
        track_id: 'track_002',
        title: 'Midnight Dreams',
        artist: 'Luna Pulse',
      },
      {
        position: 3,
        previous_position: 2,
        weeks_on_chart: 6,
        peak_position: 2,
        streams: 750000,
        sales: 28000,
        track_id: 'track_003',
        title: 'Electric Love',
        artist: 'Synthwave Collective',
      },
    ];
  }

  // Get award nominations
  async getAwardNominations(): Promise<AwardNomination[]> {
    return [
      {
        award_name: 'Song of the Year',
        category: 'Best Pop Song',
        track_id: 'track_001',
        title: 'Stars Don\'t Speak',
        artist: 'Nova Echo',
        nomination_date: new Date(),
        status: 'nominated',
      },
      {
        award_name: 'Breakthrough Artist',
        category: 'Best New Artist',
        track_id: 'track_002',
        title: 'Midnight Dreams',
        artist: 'Luna Pulse',
        nomination_date: new Date(Date.now() - 86400000),
        status: 'won',
      },
    ];
  }

  // Download track
  async downloadTrack(trackId: string, format: 'mp3' | 'wav' | 'flac' = 'mp3'): Promise<Blob> {
    // Mock download for development
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockAudioData = new Uint8Array(1024); // Mock audio data
        resolve(new Blob([mockAudioData], { type: `audio/${format}` }));
      }, 1000);
    });
  }

  // Share track
  async shareTrack(trackId: string, platform: 'spotify' | 'apple' | 'youtube'): Promise<boolean> {
    // Mock sharing for development
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true);
      }, 500);
    });
  }

  // Get track analytics
  async getTrackAnalytics(trackId: string): Promise<any> {
    return {
      streams: Math.floor(Math.random() * 1000000),
      downloads: Math.floor(Math.random() * 50000),
      shares: Math.floor(Math.random() * 10000),
      likes: Math.floor(Math.random() * 50000),
      comments: Math.floor(Math.random() * 1000),
      revenue: Math.floor(Math.random() * 10000),
    };
  }
}

// Export singleton instance
export const aiMusicAPI = new AIMusicAPIService(); 