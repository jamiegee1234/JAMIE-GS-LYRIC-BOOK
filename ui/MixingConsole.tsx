import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward,
  Mic,
  Headphones,
  Settings,
  Sliders,
  Waveform,
  Zap,
  Filter,
  Radio,
  Repeat,
  Shuffle,
  Download,
  Upload,
  RotateCcw,
  Save,
  Trash2,
  Plus,
  Minus,
  MoreVertical,
  EyeOff,
  Eye,
  Lock,
  Unlock
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Slider } from './slider';
import { Badge } from './badge';
import { Switch } from './switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { Progress } from './progress';
import { Separator } from './separator';
import { ScrollArea } from './scroll-area';

// Audio Track Interface
interface AudioTrack {
  id: string;
  name: string;
  type: 'vocal' | 'instrumental' | 'drums' | 'bass' | 'lead' | 'fx';
  source: 'recording' | 'ai-generated' | 'imported';
  audioBuffer: AudioBuffer | null;
  waveform: number[];
  
  // Mixing Parameters
  volume: number;        // 0-100
  pan: number;          // -100 to 100
  mute: boolean;
  solo: boolean;
  
  // Effects Chain
  effects: AudioEffect[];
  
  // Track State
  isPlaying: boolean;
  isRecording: boolean;
  isArmed: boolean;
  color: string;
  
  // Audio Analysis
  peakLevel: number;
  rmsLevel: number;
  
  // Automation
  automation: AutomationPoint[];
}

interface AudioEffect {
  id: string;
  type: 'eq' | 'compressor' | 'reverb' | 'delay' | 'chorus' | 'distortion' | 'filter';
  name: string;
  enabled: boolean;
  parameters: { [key: string]: number };
  wetDryMix: number;
}

interface AutomationPoint {
  time: number;
  parameter: string;
  value: number;
}

interface MixerState {
  masterVolume: number;
  masterMute: boolean;
  isRecording: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  tempo: number;
  selectedTrack: string | null;
  soloTracks: string[];
}

const MixingConsole: React.FC = () => {
  const [tracks, setTracks] = useState<AudioTrack[]>([
    {
      id: '1',
      name: 'Lead Vocal',
      type: 'vocal',
      source: 'ai-generated',
      audioBuffer: null,
      waveform: Array.from({ length: 100 }, () => Math.random() * 100),
      volume: 75,
      pan: 0,
      mute: false,
      solo: false,
      effects: [
        {
          id: 'eq1',
          type: 'eq',
          name: '3-Band EQ',
          enabled: true,
          parameters: { low: 0, mid: 2, high: 1 },
          wetDryMix: 100
        }
      ],
      isPlaying: false,
      isRecording: false,
      isArmed: false,
      color: '#FF6B6B',
      peakLevel: 0,
      rmsLevel: 0,
      automation: []
    },
    {
      id: '2',
      name: 'Instrumental',
      type: 'instrumental',
      source: 'ai-generated',
      audioBuffer: null,
      waveform: Array.from({ length: 100 }, () => Math.random() * 80),
      volume: 65,
      pan: 0,
      mute: false,
      solo: false,
      effects: [],
      isPlaying: false,
      isRecording: false,
      isArmed: false,
      color: '#4ECDC4',
      peakLevel: 0,
      rmsLevel: 0,
      automation: []
    },
    {
      id: '3',
      name: 'Harmony',
      type: 'vocal',
      source: 'recording',
      audioBuffer: null,
      waveform: Array.from({ length: 100 }, () => Math.random() * 60),
      volume: 45,
      pan: -25,
      mute: false,
      solo: false,
      effects: [
        {
          id: 'reverb1',
          type: 'reverb',
          name: 'Hall Reverb',
          enabled: true,
          parameters: { roomSize: 0.7, decay: 0.5, wet: 0.3 },
          wetDryMix: 30
        }
      ],
      isPlaying: false,
      isRecording: false,
      isArmed: false,
      color: '#FFD93D',
      peakLevel: 0,
      rmsLevel: 0,
      automation: []
    }
  ]);

  const [mixerState, setMixerState] = useState<MixerState>({
    masterVolume: 80,
    masterMute: false,
    isRecording: false,
    isPlaying: false,
    currentTime: 0,
    duration: 180,
    tempo: 120,
    selectedTrack: null,
    soloTracks: []
  });

  const [showEffectsRack, setShowEffectsRack] = useState(false);
  const [selectedEffect, setSelectedEffect] = useState<AudioEffect | null>(null);

  // Audio Context and Processing
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);

  // Initialize Audio Context
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      masterGainRef.current = audioContextRef.current.createGain();
      analyzerRef.current = audioContextRef.current.createAnalyser();
      
      masterGainRef.current.connect(analyzerRef.current);
      analyzerRef.current.connect(audioContextRef.current.destination);
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Update Track Function
  const updateTrack = useCallback((trackId: string, updates: Partial<AudioTrack>) => {
    setTracks(prev => prev.map(track => 
      track.id === trackId ? { ...track, ...updates } : track
    ));
  }, []);

  // Master Controls
  const togglePlayback = () => {
    setMixerState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const toggleRecording = () => {
    setMixerState(prev => ({ ...prev, isRecording: !prev.isRecording }));
  };

  // Track Controls
  const toggleMute = (trackId: string) => {
    updateTrack(trackId, { mute: !tracks.find(t => t.id === trackId)?.mute });
  };

  const toggleSolo = (trackId: string) => {
    const track = tracks.find(t => t.id === trackId);
    if (track) {
      const newSoloState = !track.solo;
      updateTrack(trackId, { solo: newSoloState });
      
      setMixerState(prev => ({
        ...prev,
        soloTracks: newSoloState 
          ? [...prev.soloTracks, trackId]
          : prev.soloTracks.filter(id => id !== trackId)
      }));
    }
  };

  const adjustVolume = (trackId: string, volume: number) => {
    updateTrack(trackId, { volume });
  };

  const adjustPan = (trackId: string, pan: number) => {
    updateTrack(trackId, { pan });
  };

  // Effect Management
  const addEffect = (trackId: string, effectType: AudioEffect['type']) => {
    const newEffect: AudioEffect = {
      id: `${effectType}_${Date.now()}`,
      type: effectType,
      name: `${effectType.charAt(0).toUpperCase() + effectType.slice(1)}`,
      enabled: true,
      parameters: getDefaultEffectParameters(effectType),
      wetDryMix: 50
    };

    const track = tracks.find(t => t.id === trackId);
    if (track) {
      updateTrack(trackId, { 
        effects: [...track.effects, newEffect] 
      });
    }
  };

  const removeEffect = (trackId: string, effectId: string) => {
    const track = tracks.find(t => t.id === trackId);
    if (track) {
      updateTrack(trackId, {
        effects: track.effects.filter(e => e.id !== effectId)
      });
    }
  };

  const getDefaultEffectParameters = (type: AudioEffect['type']): { [key: string]: number } => {
    switch (type) {
      case 'eq':
        return { low: 0, mid: 0, high: 0 };
      case 'compressor':
        return { threshold: -20, ratio: 4, attack: 10, release: 100 };
      case 'reverb':
        return { roomSize: 0.5, decay: 0.5, wet: 0.3 };
      case 'delay':
        return { time: 250, feedback: 0.3, wet: 0.25 };
      default:
        return {};
    }
  };

  // Add New Track
  const addTrack = (type: AudioTrack['type'] = 'vocal') => {
    const newTrack: AudioTrack = {
      id: Date.now().toString(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${tracks.length + 1}`,
      type,
      source: 'recording',
      audioBuffer: null,
      waveform: [],
      volume: 75,
      pan: 0,
      mute: false,
      solo: false,
      effects: [],
      isPlaying: false,
      isRecording: false,
      isArmed: false,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      peakLevel: 0,
      rmsLevel: 0,
      automation: []
    };

    setTracks(prev => [...prev, newTrack]);
  };

  // Waveform Component
  const WaveformDisplay = ({ waveform, color, height = 40 }: { 
    waveform: number[], 
    color: string, 
    height?: number 
  }) => (
    <div className={`w-full h-${height} bg-slate-800 rounded overflow-hidden flex items-end`}>
      {waveform.map((amplitude, index) => (
        <div
          key={index}
          className="flex-1 mx-px"
          style={{
            height: `${(amplitude / 100) * height}px`,
            backgroundColor: color,
            opacity: 0.8
          }}
        />
      ))}
    </div>
  );

  // Level Meter Component
  const LevelMeter = ({ level, peak }: { level: number, peak: number }) => (
    <div className="w-4 h-32 bg-slate-700 rounded overflow-hidden flex flex-col-reverse">
      <div 
        className="w-full bg-gradient-to-t from-green-500 via-yellow-500 to-red-500 transition-all duration-100"
        style={{ height: `${level}%` }}
      />
      {peak > 90 && (
        <div className="w-full h-1 bg-red-500 absolute top-0" />
      )}
    </div>
  );

  return (
    <div className="w-full h-full bg-slate-900 text-white">
      {/* Transport Controls */}
      <Card className="mb-4 bg-slate-800 border-slate-700">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant={mixerState.isRecording ? "destructive" : "outline"}
                size="sm"
                onClick={toggleRecording}
              >
                <Radio className="h-4 w-4 mr-2" />
                {mixerState.isRecording ? 'Stop' : 'Record'}
              </Button>
              
              <Button
                variant={mixerState.isPlaying ? "default" : "outline"}
                size="sm"
                onClick={togglePlayback}
              >
                {mixerState.isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>

              <Button variant="outline" size="sm">
                <SkipBack className="h-4 w-4" />
              </Button>

              <Button variant="outline" size="sm">
                <SkipForward className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-slate-300">
                {Math.floor(mixerState.currentTime / 60)}:
                {String(Math.floor(mixerState.currentTime % 60)).padStart(2, '0')} / 
                {Math.floor(mixerState.duration / 60)}:
                {String(Math.floor(mixerState.duration % 60)).padStart(2, '0')}
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-slate-400">BPM:</span>
                <span className="text-sm font-mono text-slate-200">{mixerState.tempo}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline" 
                size="sm"
                onClick={() => setShowEffectsRack(!showEffectsRack)}
              >
                <Sliders className="h-4 w-4 mr-2" />
                Effects
              </Button>
              
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <Progress 
              value={(mixerState.currentTime / mixerState.duration) * 100}
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Mixing Channels */}
      <div className="flex space-x-4 overflow-x-auto pb-4">
        {tracks.map((track) => (
          <motion.div
            key={track.id}
            className="flex-shrink-0 w-64"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-slate-800 border-slate-700 h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">{track.name}</CardTitle>
                  <Badge 
                    variant="secondary"
                    style={{ backgroundColor: track.color, color: 'white' }}
                  >
                    {track.type}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Waveform Display */}
                <div className="h-16">
                  <WaveformDisplay 
                    waveform={track.waveform} 
                    color={track.color}
                    height={16}
                  />
                </div>

                {/* Level Meter */}
                <div className="flex justify-center">
                  <LevelMeter level={track.rmsLevel} peak={track.peakLevel} />
                </div>

                {/* Volume Control */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Volume</span>
                    <span className="text-xs font-mono">{track.volume}%</span>
                  </div>
                  <Slider
                    value={[track.volume]}
                    onValueChange={([value]) => adjustVolume(track.id, value)}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>

                {/* Pan Control */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Pan</span>
                    <span className="text-xs font-mono">
                      {track.pan > 0 ? `R${track.pan}` : track.pan < 0 ? `L${Math.abs(track.pan)}` : 'C'}
                    </span>
                  </div>
                  <Slider
                    value={[track.pan]}
                    onValueChange={([value]) => adjustPan(track.id, value)}
                    min={-100}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>

                {/* Control Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant={track.mute ? "destructive" : "outline"}
                    size="sm"
                    onClick={() => toggleMute(track.id)}
                  >
                    {track.mute ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                  </Button>
                  
                  <Button
                    variant={track.solo ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleSolo(track.id)}
                  >
                    <Headphones className="h-3 w-3" />
                  </Button>
                  
                  <Button
                    variant={track.isArmed ? "destructive" : "outline"}
                    size="sm"
                    onClick={() => updateTrack(track.id, { isArmed: !track.isArmed })}
                  >
                    <Radio className="h-3 w-3" />
                  </Button>
                </div>

                {/* Effects Chain */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Effects</span>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Plus className="h-3 w-3" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-48">
                        <div className="space-y-2">
                          {['eq', 'compressor', 'reverb', 'delay'].map((effectType) => (
                            <Button
                              key={effectType}
                              variant="ghost"
                              size="sm"
                              className="w-full justify-start"
                              onClick={() => addEffect(track.id, effectType as AudioEffect['type'])}
                            >
                              {effectType.charAt(0).toUpperCase() + effectType.slice(1)}
                            </Button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <ScrollArea className="h-20">
                    <div className="space-y-1">
                      {track.effects.map((effect) => (
                        <div 
                          key={effect.id}
                          className="flex items-center justify-between p-2 bg-slate-700 rounded text-xs"
                        >
                          <span>{effect.name}</span>
                          <div className="flex items-center space-x-1">
                            <Switch
                              checked={effect.enabled}
                              onCheckedChange={(enabled) => {
                                const updatedEffects = track.effects.map(e =>
                                  e.id === effect.id ? { ...e, enabled } : e
                                );
                                updateTrack(track.id, { effects: updatedEffects });
                              }}
                              size="sm"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeEffect(track.id, effect.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {/* Add Track Button */}
        <motion.div
          className="flex-shrink-0 w-64"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-slate-800/50 border-dashed border-slate-600 h-full flex items-center justify-center">
            <Button
              variant="ghost"
              size="lg"
              onClick={() => addTrack()}
              className="w-full h-full"
            >
              <Plus className="h-8 w-8 mr-2" />
              Add Track
            </Button>
          </Card>
        </motion.div>
      </div>

      {/* Master Section */}
      <Card className="mt-4 bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg">Master Output</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-6">
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Master Volume</span>
                <span className="text-sm font-mono">{mixerState.masterVolume}%</span>
              </div>
              <Slider
                value={[mixerState.masterVolume]}
                onValueChange={([value]) => setMixerState(prev => ({ ...prev, masterVolume: value }))}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
            
            <div className="flex justify-center">
              <LevelMeter level={60} peak={75} />
            </div>
            
            <Button
              variant={mixerState.masterMute ? "destructive" : "outline"}
              onClick={() => setMixerState(prev => ({ ...prev, masterMute: !prev.masterMute }))}
            >
              {mixerState.masterMute ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              Master
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Effects Rack */}
      <AnimatePresence>
        {showEffectsRack && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4"
          >
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Effects Rack</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center text-slate-400 py-8">
                  Select a track effect to edit parameters
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MixingConsole;