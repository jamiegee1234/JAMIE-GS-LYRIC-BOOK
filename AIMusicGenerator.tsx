"use client"

import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Music, 
  Sparkles, 
  Play, 
  Pause, 
  Download, 
  AlertCircle,
  CheckCircle,
  Loader2,
  Volume2,
  VolumeX,
  Zap,
  Clock,
  Trash2,
  RefreshCw,
  Star,
  StarOff
} from "lucide-react";
import { WaveformVisualizer } from './WaveformVisualizer';
import { fastAPIService } from '@/lib/fastapiService';

interface GeneratedTrack {
  id: string;
  title: string;
  genre: string;
  mood: string;
  tempo: number;
  key: string;
  duration: number;
  lyrics: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  previewUrl?: string;
  createdAt: Date;
  isFavorite: boolean;
}

interface GenerationRequest {
  lyrics: string;
  genre: string;
  mood: string;
  vocalStyle?: string;
  tempo?: number;
  key?: string;
  duration?: number;
  effects?: string[];
}

const AIMusicGenerator: React.FC = () => {
  // State management
  const [generatedTracks, setGeneratedTracks] = useState<GeneratedTrack[]>([]);
  const [currentTrack, setCurrentTrack] = useState<GeneratedTrack | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('generate');

  // Generation form state
  const [generationForm, setGenerationForm] = useState<GenerationRequest>({
    lyrics: '',
    genre: 'pop',
    mood: 'happy',
    vocalStyle: 'natural',
    tempo: 120,
    key: 'C',
    duration: 180,
    effects: []
  });

  // Audio player ref
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Available options
  const genres = [
    { value: 'pop', label: 'Pop', icon: '🎵' },
    { value: 'rock', label: 'Rock', icon: '🎸' },
    { value: 'electronic', label: 'Electronic', icon: '🎛️' },
    { value: 'hip-hop', label: 'Hip Hop', icon: '🎤' },
    { value: 'jazz', label: 'Jazz', icon: '🎷' },
    { value: 'classical', label: 'Classical', icon: '🎻' },
    { value: 'country', label: 'Country', icon: '🤠' },
    { value: 'r&b', label: 'R&B', icon: '💕' },
    { value: 'folk', label: 'Folk', icon: '🪕' },
    { value: 'reggae', label: 'Reggae', icon: '🌴' }
  ];

  const moods = [
    { value: 'happy', label: 'Happy', color: 'text-yellow-500', bg: 'bg-yellow-100' },
    { value: 'sad', label: 'Sad', color: 'text-blue-500', bg: 'bg-blue-100' },
    { value: 'energetic', label: 'Energetic', color: 'text-red-500', bg: 'bg-red-100' },
    { value: 'calm', label: 'Calm', color: 'text-green-500', bg: 'bg-green-100' },
    { value: 'romantic', label: 'Romantic', color: 'text-pink-500', bg: 'bg-pink-100' },
    { value: 'mysterious', label: 'Mysterious', color: 'text-purple-500', bg: 'bg-purple-100' },
    { value: 'nostalgic', label: 'Nostalgic', color: 'text-orange-500', bg: 'bg-orange-100' },
    { value: 'uplifting', label: 'Uplifting', color: 'text-indigo-500', bg: 'bg-indigo-100' }
  ];

  const vocalStyles = [
    { value: 'natural', label: 'Natural' },
    { value: 'auto-tune', label: 'Auto-Tune' },
    { value: 'harmonized', label: 'Harmonized' },
    { value: 'choir', label: 'Choir' },
    { value: 'whisper', label: 'Whisper' },
    { value: 'robotic', label: 'Robotic' }
  ];

  const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  const effects = [
    { value: 'reverb', label: 'Reverb' },
    { value: 'delay', label: 'Delay' },
    { value: 'chorus', label: 'Chorus' },
    { value: 'distortion', label: 'Distortion' },
    { value: 'compression', label: 'Compression' },
    { value: 'eq', label: 'EQ' }
  ];

  // Initialize audio player
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio();
      
      const audio = audioRef.current;
      
      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
      });

      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentTime(0);
      });

      audio.addEventListener('play', () => {
        setIsPlaying(true);
      });

      audio.addEventListener('pause', () => {
        setIsPlaying(false);
      });

      audio.addEventListener('error', () => {
        setError('Failed to load audio');
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Update volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Generate music
  const generateMusic = async () => {
    if (!generationForm.lyrics.trim()) {
      setError('Please enter lyrics for the song');
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    try {
      const trackId = `track-${Date.now()}`;
      const newTrack: GeneratedTrack = {
        id: trackId,
        title: `Generated Track ${generatedTracks.length + 1}`,
        genre: generationForm.genre,
        mood: generationForm.mood,
        tempo: generationForm.tempo || 120,
        key: generationForm.key || 'C',
        duration: generationForm.duration || 180,
        lyrics: generationForm.lyrics,
        status: 'processing',
        progress: 0,
        createdAt: new Date(),
        isFavorite: false
      };
      
      setGeneratedTracks(prev => [newTrack, ...prev]);
      setCurrentTrack(newTrack);

      // Simulate generation progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setGeneratedTracks(prev => 
          prev.map(track => 
            track.id === trackId 
              ? { ...track, progress: i }
              : track
          )
        );
      }

      // Call actual API
      const response = await fastAPIService.generateSong({
        lyrics: generationForm.lyrics,
        genre: generationForm.genre,
        mood: generationForm.mood,
        vocal_style: generationForm.vocalStyle || 'natural',
        tempo: generationForm.tempo || 120,
        key: generationForm.key || 'C'
      });

      // Update track with API response
      setGeneratedTracks(prev => 
        prev.map(track => 
          track.id === trackId 
            ? { 
                ...track, 
                status: 'completed',
                progress: 100,
                downloadUrl: response.download_url,
                previewUrl: response.preview_url
              }
            : track
        )
      );

      setSuccess('Music generated successfully!');
      setTimeout(() => setSuccess(null), 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate music');
      setGeneratedTracks(prev => 
        prev.map(track => 
          track.id === `track-${Date.now()}` 
            ? { ...track, status: 'failed' }
            : track
        )
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Play/pause audio
  const togglePlayPause = () => {
    if (!audioRef.current || !currentTrack?.previewUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.src = currentTrack.previewUrl;
      audioRef.current.play().catch(err => {
        setError('Failed to play audio');
      });
    }
  };

  // Stop audio
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  // Download track
  const downloadTrack = async (track: GeneratedTrack) => {
    if (!track.downloadUrl) {
      setError('No download URL available');
      return;
    }

    try {
      const response = await fetch(track.downloadUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${track.title}.mp3`;
      link.click();
      
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to download track');
    }
  };

  // Toggle favorite
  const toggleFavorite = (trackId: string) => {
    setGeneratedTracks(prev => 
      prev.map(track => 
        track.id === trackId 
          ? { ...track, isFavorite: !track.isFavorite }
          : track
      )
    );
  };

  // Delete track
  const deleteTrack = (trackId: string) => {
    setGeneratedTracks(prev => prev.filter(track => track.id !== trackId));
    
    if (currentTrack?.id === trackId) {
      setCurrentTrack(null);
      stopAudio();
    }
  };

  // Format time
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Music className="w-8 h-8" />
            AI Music Generator
          </h1>
          <p className="text-muted-foreground">Create unique music with AI-powered generation</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generate">Generate</TabsTrigger>
          <TabsTrigger value="library">Library</TabsTrigger>
          <TabsTrigger value="player">Player</TabsTrigger>
        </TabsList>

        {/* Generate Tab */}
        <TabsContent value="generate" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Generation Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Generate New Music
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Lyrics */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Lyrics</label>
                  <Textarea
                    value={generationForm.lyrics}
                    onChange={(e) => setGenerationForm(prev => ({ ...prev, lyrics: e.target.value }))}
                    placeholder="Enter lyrics for your song..."
                    className="min-h-[200px]"
                  />
                </div>
                
                {/* Genre Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Genre</label>
                  <div className="grid grid-cols-2 gap-2">
                    {genres.map((genre) => (
                      <Button
                        key={genre.value}
                        variant={generationForm.genre === genre.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setGenerationForm(prev => ({ ...prev, genre: genre.value }))}
                        className="justify-start"
                      >
                        <span className="mr-2">{genre.icon}</span>
                        {genre.label}
                      </Button>
                    ))}
                  </div>
                </div>
                
                {/* Mood Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mood</label>
                  <div className="grid grid-cols-2 gap-2">
                    {moods.map((mood) => (
                      <Button
                        key={mood.value}
                        variant={generationForm.mood === mood.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setGenerationForm(prev => ({ ...prev, mood: mood.value }))}
                        className="justify-start"
                      >
                        {mood.label}
                      </Button>
                    ))}
                  </div>
                </div>
                
                {/* Advanced Settings */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Vocal Style</label>
                    <select 
                      value={generationForm.vocalStyle}
                      onChange={(e) => setGenerationForm(prev => ({ ...prev, vocalStyle: e.target.value }))}
                      className="w-full p-2 border rounded-md"
                    >
                      {vocalStyles.map((style) => (
                        <option key={style.value} value={style.value}>
                          {style.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Key</label>
                    <select 
                      value={generationForm.key}
                      onChange={(e) => setGenerationForm(prev => ({ ...prev, key: e.target.value }))}
                      className="w-full p-2 border rounded-md"
                    >
                      {keys.map((key) => (
                        <option key={key} value={key}>
                          {key}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                {/* Tempo and Duration */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tempo: {generationForm.tempo} BPM</label>
                    <Slider
                      value={[generationForm.tempo || 120]}
                      onValueChange={([value]) => setGenerationForm(prev => ({ ...prev, tempo: value }))}
                      min={60}
                      max={200}
                      step={1}
                      className="w-full"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Duration: {generationForm.duration}s</label>
                    <Slider
                      value={[generationForm.duration || 180]}
                      onValueChange={([value]) => setGenerationForm(prev => ({ ...prev, duration: value }))}
                      min={30}
                      max={600}
                      step={30}
                      className="w-full"
                    />
                  </div>
                </div>
                
                {/* Effects */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Effects</label>
                  <div className="flex flex-wrap gap-2">
                    {effects.map((effect) => (
                      <Button
                        key={effect.value}
                        variant={generationForm.effects?.includes(effect.value) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const currentEffects = generationForm.effects || [];
                          const newEffects = currentEffects.includes(effect.value)
                            ? currentEffects.filter(e => e !== effect.value)
                            : [...currentEffects, effect.value];
                          setGenerationForm(prev => ({ ...prev, effects: newEffects }));
                        }}
                      >
                        {effect.label}
                      </Button>
                    ))}
                  </div>
                </div>
                
                {/* Generate Button */}
                <Button 
                  onClick={generateMusic}
                  disabled={isGenerating || !generationForm.lyrics.trim()}
                  className="w-full"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Music...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Music
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Current Generation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Current Generation
                </CardTitle>
              </CardHeader>
              <CardContent>
                {currentTrack ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{currentTrack.title}</h3>
                      <Badge variant={currentTrack.status === 'completed' ? 'default' : 'secondary'}>
                        {currentTrack.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Genre:</span>
                        <div className="font-medium">{currentTrack.genre}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Mood:</span>
                        <div className="font-medium">{currentTrack.mood}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Tempo:</span>
                        <div className="font-medium">{currentTrack.tempo} BPM</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Key:</span>
                        <div className="font-medium">{currentTrack.key}</div>
                      </div>
                    </div>

                    {currentTrack.status === 'processing' && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Generating...</span>
                          <span>{currentTrack.progress}%</span>
                        </div>
                        <Progress value={currentTrack.progress} className="h-2" />
                      </div>
                    )}

                    {currentTrack.status === 'completed' && (
                      <div className="space-y-3">
                        <div className="p-3 bg-muted rounded-lg">
                          <h4 className="font-medium mb-2">Generated Lyrics:</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-line">
                            {currentTrack.lyrics}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={() => setCurrentTrack(currentTrack)}
                            variant="outline"
                            size="sm"
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Play
                          </Button>
                          <Button
                            onClick={() => downloadTrack(currentTrack)}
                            variant="outline"
                            size="sm"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Music className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No current generation</p>
                    <p className="text-sm">Start generating music to see progress here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Library Tab */}
        <TabsContent value="library" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Music className="w-5 h-5" />
                Generated Tracks ({generatedTracks.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {generatedTracks.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Music className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No tracks generated yet</p>
                  <p className="text-sm">Generate some music to build your library</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {generatedTracks.map((track) => (
                    <div key={track.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-sm">{track.title}</h3>
                          <p className="text-xs text-muted-foreground">
                            {track.genre} • {track.mood} • {track.tempo} BPM
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleFavorite(track.id)}
                          >
                            {track.isFavorite ? (
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            ) : (
                              <StarOff className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteTrack(track.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          <span>{track.duration}s</span>
                          <span>•</span>
                          <span>{track.key}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {track.status === 'completed' && (
                            <>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setCurrentTrack(track)}
                              >
                                <Play className="w-4 h-4 mr-1" />
                                Play
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => downloadTrack(track)}
                              >
                                <Download className="w-4 h-4 mr-1" />
                                Download
                              </Button>
                            </>
                          )}
                          {track.status === 'processing' && (
                            <div className="flex items-center gap-2 text-sm">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Generating... {track.progress}%</span>
                            </div>
                          )}
                          {track.status === 'failed' && (
                            <Badge variant="destructive">Failed</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Player Tab */}
        <TabsContent value="player" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="w-5 h-5" />
                Music Player
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentTrack && currentTrack.previewUrl ? (
                <>
                  <WaveformVisualizer audioUrl={currentTrack.previewUrl} />
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={togglePlayPause}
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={stopAudio}
                      >
                        <RefreshCw className="w-4 h-4" />
                      </Button>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setIsMuted(!isMuted)}
                        >
                          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </Button>
                        <div className="w-20">
                          <Slider
                            value={[volume]}
                            onValueChange={([value]) => setVolume(value)}
                            max={1}
                            min={0}
                            step={0.01}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-medium">{currentTrack.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{currentTrack.genre}</span>
                      <span>•</span>
                      <span>{currentTrack.mood}</span>
                      <span>•</span>
                      <span>{currentTrack.tempo} BPM</span>
                      <span>•</span>
                      <span>{currentTrack.key}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No track selected</p>
                  <p className="text-sm">Select a track from your library to play</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Error and Success Messages */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Error:</span>
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {success && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Success:</span>
              <span>{success}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIMusicGenerator; 