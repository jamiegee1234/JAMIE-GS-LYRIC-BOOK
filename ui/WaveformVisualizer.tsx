import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  Download,
  Share2,
  Settings,
  Zap,
  Activity,
  BarChart3,
  Waves,
  Target,
  Scissors,
  Copy,
  Trash2
} from 'lucide-react';

import { Button } from './button';
import { Slider } from './slider';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Badge } from './badge';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { Switch } from './switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';

interface WaveformPoint {
  x: number;
  y: number;
  amplitude: number;
  frequency?: number;
  timestamp: number;
}

interface AudioAnalysis {
  waveform: number[];
  frequencies: number[];
  peaks: number[];
  rms: number;
  peak: number;
  spectralCentroid: number;
  zeroCrossings: number;
  tempo?: number;
  key?: string;
}

interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  loop: boolean;
  muted: boolean;
}

interface WaveformVisualizerProps {
  audioUrl?: string;
  audioBuffer?: AudioBuffer;
  waveformData?: number[];
  title?: string;
  artist?: string;
  color?: string;
  height?: number;
  width?: number;
  interactive?: boolean;
  showControls?: boolean;
  showAnalysis?: boolean;
  onTimeUpdate?: (time: number) => void;
  onSelection?: (start: number, end: number) => void;
  className?: string;
}

const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  audioUrl,
  audioBuffer,
  waveformData,
  title = "Audio Track",
  artist = "Unknown Artist",
  color = "#8B5CF6",
  height = 150,
  width = 800,
  interactive = true,
  showControls = true,
  showAnalysis = false,
  onTimeUpdate,
  onSelection,
  className = ""
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.7,
    playbackRate: 1,
    loop: false,
    muted: false
  });

  const [audioAnalysis, setAudioAnalysis] = useState<AudioAnalysis>({
    waveform: waveformData || [],
    frequencies: [],
    peaks: [],
    rms: 0,
    peak: 0,
    spectralCentroid: 0,
    zeroCrossings: 0
  });

  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [visualMode, setVisualMode] = useState<'waveform' | 'frequency' | 'spectrogram'>('waveform');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState(0);

  // Initialize Audio Context
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyzerRef.current = audioContextRef.current.createAnalyser();
      analyzerRef.current.fftSize = 2048;
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Load and analyze audio
  useEffect(() => {
    const loadAudio = async () => {
      if (audioUrl && audioContextRef.current) {
        try {
          const response = await fetch(audioUrl);
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
          
          const analysis = analyzeAudio(audioBuffer);
          setAudioAnalysis(analysis);
          
          setPlaybackState(prev => ({
            ...prev,
            duration: audioBuffer.duration
          }));
        } catch (error) {
          console.error('Error loading audio:', error);
        }
      } else if (audioBuffer) {
        const analysis = analyzeAudio(audioBuffer);
        setAudioAnalysis(analysis);
        
        setPlaybackState(prev => ({
          ...prev,
          duration: audioBuffer.duration
        }));
      } else if (waveformData) {
        setAudioAnalysis(prev => ({
          ...prev,
          waveform: waveformData
        }));
      }
    };

    loadAudio();
  }, [audioUrl, audioBuffer, waveformData]);

  // Analyze audio buffer
  const analyzeAudio = (buffer: AudioBuffer): AudioAnalysis => {
    const channelData = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    const bufferLength = channelData.length;
    
    // Generate waveform data
    const waveformPoints = 1000;
    const samplesPerPoint = Math.floor(bufferLength / waveformPoints);
    const waveform: number[] = [];
    
    for (let i = 0; i < waveformPoints; i++) {
      let sum = 0;
      for (let j = 0; j < samplesPerPoint; j++) {
        const index = i * samplesPerPoint + j;
        if (index < bufferLength) {
          sum += Math.abs(channelData[index]);
        }
      }
      waveform.push(sum / samplesPerPoint);
    }

    // Calculate RMS and peak
    let rmsSum = 0;
    let peak = 0;
    
    for (let i = 0; i < bufferLength; i++) {
      const sample = Math.abs(channelData[i]);
      rmsSum += sample * sample;
      peak = Math.max(peak, sample);
    }
    
    const rms = Math.sqrt(rmsSum / bufferLength);

    // Find peaks
    const peaks: number[] = [];
    const threshold = peak * 0.6;
    
    for (let i = 1; i < waveform.length - 1; i++) {
      if (waveform[i] > threshold && 
          waveform[i] > waveform[i - 1] && 
          waveform[i] > waveform[i + 1]) {
        peaks.push(i);
      }
    }

    // Calculate spectral centroid (simplified)
    const spectralCentroid = calculateSpectralCentroid(channelData, sampleRate);
    
    // Calculate zero crossings
    let zeroCrossings = 0;
    for (let i = 1; i < bufferLength; i++) {
      if ((channelData[i] >= 0) !== (channelData[i - 1] >= 0)) {
        zeroCrossings++;
      }
    }

    return {
      waveform,
      frequencies: [],
      peaks,
      rms,
      peak,
      spectralCentroid,
      zeroCrossings
    };
  };

  const calculateSpectralCentroid = (data: Float32Array, sampleRate: number): number => {
    // Simplified spectral centroid calculation
    // In a real implementation, you'd use FFT
    let sum = 0;
    let weightedSum = 0;
    
    for (let i = 0; i < data.length; i++) {
      const magnitude = Math.abs(data[i]);
      const frequency = (i / data.length) * (sampleRate / 2);
      sum += magnitude;
      weightedSum += magnitude * frequency;
    }
    
    return sum > 0 ? weightedSum / sum : 0;
  };

  // Canvas drawing functions
  const drawWaveform = useCallback((canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    const { waveform } = audioAnalysis;
    if (!waveform.length) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const centerY = canvasHeight / 2;
    
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // Draw background grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    // Horizontal lines
    for (let y = 0; y <= canvasHeight; y += canvasHeight / 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }
    
    // Vertical lines
    for (let x = 0; x <= canvasWidth; x += canvasWidth / 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }

    // Draw waveform
    ctx.strokeStyle = color;
    ctx.fillStyle = color + '40';
    ctx.lineWidth = 2;
    
    const pointsPerPixel = waveform.length / canvasWidth;
    
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    
    for (let x = 0; x < canvasWidth; x++) {
      const startIndex = Math.floor(x * pointsPerPixel);
      const endIndex = Math.floor((x + 1) * pointsPerPixel);
      
      let maxAmplitude = 0;
      for (let i = startIndex; i < endIndex && i < waveform.length; i++) {
        maxAmplitude = Math.max(maxAmplitude, waveform[i]);
      }
      
      const y = centerY - (maxAmplitude * centerY * 0.9);
      
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    
    // Mirror for bottom half
    for (let x = canvasWidth - 1; x >= 0; x--) {
      const startIndex = Math.floor(x * pointsPerPixel);
      const endIndex = Math.floor((x + 1) * pointsPerPixel);
      
      let maxAmplitude = 0;
      for (let i = startIndex; i < endIndex && i < waveform.length; i++) {
        maxAmplitude = Math.max(maxAmplitude, waveform[i]);
      }
      
      const y = centerY + (maxAmplitude * centerY * 0.9);
      ctx.lineTo(x, y);
    }
    
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw current time indicator
    if (playbackState.duration > 0) {
      const progressX = (playbackState.currentTime / playbackState.duration) * canvasWidth;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(progressX, 0);
      ctx.lineTo(progressX, canvasHeight);
      ctx.stroke();
      
      // Draw time indicator circle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(progressX, centerY, 6, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Draw selection
    if (selection) {
      const startX = (selection.start / playbackState.duration) * canvasWidth;
      const endX = (selection.end / playbackState.duration) * canvasWidth;
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(startX, 0, endX - startX, canvasHeight);
      
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX, canvasHeight);
      ctx.moveTo(endX, 0);
      ctx.lineTo(endX, canvasHeight);
      ctx.stroke();
    }
  }, [audioAnalysis, playbackState, selection, color]);

  const drawFrequencySpectrum = useCallback((canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    if (!analyzerRef.current) return;

    const bufferLength = analyzerRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyzerRef.current.getByteFrequencyData(dataArray);

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    ctx.fillStyle = color;
    const barWidth = canvasWidth / bufferLength;
    
    for (let i = 0; i < bufferLength; i++) {
      const barHeight = (dataArray[i] / 255) * canvasHeight;
      const x = i * barWidth;
      const y = canvasHeight - barHeight;
      
      ctx.fillRect(x, y, barWidth - 1, barHeight);
    }
  }, [color]);

  // Update canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    const animate = () => {
      if (visualMode === 'waveform') {
        drawWaveform(canvas, ctx);
      } else if (visualMode === 'frequency') {
        drawFrequencySpectrum(canvas, ctx);
      }
      
      if (playbackState.isPlaying) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [drawWaveform, drawFrequencySpectrum, visualMode, playbackState.isPlaying, width, height]);

  // Audio event handlers
  const handlePlay = () => {
    if (audioRef.current) {
      if (playbackState.isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
    }
    setPlaybackState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const currentTime = audioRef.current.currentTime;
      setPlaybackState(prev => ({ ...prev, currentTime }));
      onTimeUpdate?.(currentTime);
    }
  };

  const handleVolumeChange = (volume: number) => {
    setPlaybackState(prev => ({ ...prev, volume }));
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  };

  // Canvas interaction handlers
  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const progress = x / rect.width;
    const newTime = progress * playbackState.duration;

    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
    
    setPlaybackState(prev => ({ ...prev, currentTime: newTime }));
  };

  const handleCanvasMouseDown = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    setIsDragging(true);
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = event.clientX - rect.left;
      const time = (x / rect.width) * playbackState.duration;
      setSelection({ start: time, end: time });
    }
  };

  const handleCanvasMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || !isDragging || !selection) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = event.clientX - rect.left;
      const time = (x / rect.width) * playbackState.duration;
      setSelection(prev => prev ? { ...prev, end: time } : null);
    }
  };

  const handleCanvasMouseUp = () => {
    if (isDragging && selection) {
      onSelection?.(Math.min(selection.start, selection.end), Math.max(selection.start, selection.end));
    }
    setIsDragging(false);
  };

  return (
    <div className={`bg-slate-900 rounded-lg p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="text-sm text-slate-400">{artist}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary">{visualMode}</Badge>
          <Select value={visualMode} onValueChange={(value: any) => setVisualMode(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="waveform">Waveform</SelectItem>
              <SelectItem value="frequency">Frequency</SelectItem>
              <SelectItem value="spectrogram">Spectrogram</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Waveform Canvas */}
      <div className="relative mb-4">
        <canvas
          ref={canvasRef}
          className="w-full border border-slate-700 rounded cursor-pointer"
          onClick={handleCanvasClick}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
        />
        
        {/* Time display overlay */}
        <div className="absolute top-2 left-2 bg-black/50 text-white text-sm px-2 py-1 rounded">
          {Math.floor(playbackState.currentTime / 60)}:
          {String(Math.floor(playbackState.currentTime % 60)).padStart(2, '0')} / 
          {Math.floor(playbackState.duration / 60)}:
          {String(Math.floor(playbackState.duration % 60)).padStart(2, '0')}
        </div>
      </div>

      {/* Audio Analysis */}
      <AnimatePresence>
        {showAnalysis && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4"
          >
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-sm flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Audio Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-slate-400">RMS Level</div>
                    <div className="font-mono">{(audioAnalysis.rms * 100).toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Peak Level</div>
                    <div className="font-mono">{(audioAnalysis.peak * 100).toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Centroid</div>
                    <div className="font-mono">{Math.round(audioAnalysis.spectralCentroid)} Hz</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Zero Crossings</div>
                    <div className="font-mono">{audioAnalysis.zeroCrossings}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      {showControls && (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (audioRef.current) {
                  audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
                }
              }}
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            
            <Button
              variant={playbackState.isPlaying ? "default" : "outline"}
              size="sm"
              onClick={handlePlay}
            >
              {playbackState.isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (audioRef.current) {
                  audioRef.current.currentTime = Math.min(playbackState.duration, audioRef.current.currentTime + 10);
                }
              }}
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleVolumeChange(playbackState.muted ? playbackState.volume : 0)}
              >
                {playbackState.muted || playbackState.volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              <Slider
                value={[playbackState.volume]}
                onValueChange={([value]) => handleVolumeChange(value)}
                max={1}
                step={0.01}
                className="w-20"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Download className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Share2 className="h-4 w-4" />
              </Button>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Playback Rate</label>
                      <Slider
                        value={[playbackState.playbackRate]}
                        onValueChange={([value]) => {
                          setPlaybackState(prev => ({ ...prev, playbackRate: value }));
                          if (audioRef.current) {
                            audioRef.current.playbackRate = value;
                          }
                        }}
                        min={0.25}
                        max={3}
                        step={0.25}
                      />
                      <div className="text-xs text-slate-500">
                        {playbackState.playbackRate}x
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Loop</label>
                      <Switch
                        checked={playbackState.loop}
                        onCheckedChange={(loop) => {
                          setPlaybackState(prev => ({ ...prev, loop }));
                          if (audioRef.current) {
                            audioRef.current.loop = loop;
                          }
                        }}
                      />
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
      )}

      {/* Hidden audio element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={() => {
            if (audioRef.current) {
              setPlaybackState(prev => ({
                ...prev,
                duration: audioRef.current?.duration || 0
              }));
            }
          }}
          onEnded={() => setPlaybackState(prev => ({ ...prev, isPlaying: false }))}
        />
      )}
    </div>
  );
};

export default WaveformVisualizer;