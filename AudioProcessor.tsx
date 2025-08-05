"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Mic, 
  MicOff, 
  Upload, 
  Play, 
  Pause, 
  Download, 
  Trash2, 
  Settings, 
  Volume2, 
  VolumeX,
  FileAudio,
  AlertCircle,
  CheckCircle,
  Loader2,
  Music,
  Zap,
  Filter,
  RotateCcw,
  Save,
  Share,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Clock,
  BarChart3,
  Target,
  Palette
} from "lucide-react";
import { WaveformVisualizer } from './WaveformVisualizer';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { useAudioEffects } from '@/hooks/useAudioEffects';

interface AudioFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  blob: Blob;
  duration: number;
  waveform?: number[];
  uploadedAt: Date;
}

interface AudioEffect {
  id: string;
  name: string;
  type: 'filter' | 'modulation' | 'dynamics' | 'spatial';
  parameters: Record<string, number>;
  enabled: boolean;
}

interface ProcessingJob {
  id: string;
  type: 'upload' | 'analysis' | 'effects' | 'export';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  message: string;
  result?: any;
}

const AudioProcessor: React.FC = () => {
  // State management
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<AudioFile | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [processingJobs, setProcessingJobs] = useState<ProcessingJob[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState('record');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Audio effects state
  const [effects, setEffects] = useState<AudioEffect[]>([
    { id: '1', name: 'Low Pass Filter', type: 'filter', parameters: { frequency: 1000, q: 1 }, enabled: false },
    { id: '2', name: 'High Pass Filter', type: 'filter', parameters: { frequency: 200, q: 1 }, enabled: false },
    { id: '3', name: 'Compressor', type: 'dynamics', parameters: { threshold: -20, ratio: 4, attack: 0.003, release: 0.25 }, enabled: false },
    { id: '4', name: 'Reverb', type: 'spatial', parameters: { decay: 2, wet: 0.3, dry: 0.7 }, enabled: false },
    { id: '5', name: 'Delay', type: 'spatial', parameters: { time: 0.3, feedback: 0.3, wet: 0.5 }, enabled: false },
    { id: '6', name: 'Chorus', type: 'modulation', parameters: { rate: 1.5, depth: 0.002, feedback: 0.2 }, enabled: false }
  ]);

  // Audio analysis state
  const [analysisData, setAnalysisData] = useState<{
    tempo: number;
    key: string;
    pitch: number[];
    energy: number[];
    spectralCentroid: number[];
    zeroCrossingRate: number[];
  } | null>(null);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Custom hooks
  const { 
    isRecording: recorderIsRecording, 
    takes, 
    currentTime, 
    startRecording, 
    stopRecording, 
    deleteTake, 
    renameTake 
  } = useAudioRecorder();

  const { 
    isPlaying, 
    currentTime: playerTime, 
    duration, 
    volume, 
    isMuted,
    play, 
    pause, 
    stop, 
    setVolume, 
    setMuted, 
    seek 
  } = useAudioPlayer();

  const { 
    applyEffect, 
    removeEffect, 
    updateEffectParameter,
    processAudioWithEffects 
  } = useAudioEffects();

  // Initialize audio context
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // File validation
  const validateAudioFile = (file: File): boolean => {
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/aac'];
    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Please upload an audio file (MP3, WAV, OGG, M4A, AAC)');
      return false;
    }

    if (file.size > maxSize) {
      setError('File too large. Maximum size is 50MB');
      return false;
    }

    return true;
  };

  // File upload handling
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!validateAudioFile(file)) return;

    setIsProcessing(true);
    setError(null);

    try {
      const jobId = `upload-${Date.now()}`;
      const job: ProcessingJob = {
        id: jobId,
        type: 'upload',
        status: 'processing',
        progress: 0,
        message: 'Uploading audio file...'
      };

      setProcessingJobs(prev => [...prev, job]);

      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setProcessingJobs(prev => 
          prev.map(j => j.id === jobId ? { ...j, progress: i } : j)
        );
      }

      const url = URL.createObjectURL(file);
      const duration = await getAudioDuration(file);

      const audioFile: AudioFile = {
        id: `file-${Date.now()}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url,
        blob: file,
        duration,
        uploadedAt: new Date()
      };

      setAudioFiles(prev => [...prev, audioFile]);
      setSelectedFile(audioFile);

      // Update job status
      setProcessingJobs(prev => 
        prev.map(j => j.id === jobId ? { ...j, status: 'completed', progress: 100, message: 'Upload completed' } : j)
      );

      setSuccess('Audio file uploaded successfully!');
      setTimeout(() => setSuccess(null), 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload audio file');
      setProcessingJobs(prev => 
        prev.map(j => j.id === `upload-${Date.now()}` ? { ...j, status: 'failed', message: 'Upload failed' } : j)
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Get audio duration
  const getAudioDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      audio.onloadedmetadata = () => resolve(audio.duration);
      audio.onerror = reject;
      audio.src = URL.createObjectURL(file);
    });
  };

  // Audio analysis
  const analyzeAudio = async (audioFile: AudioFile) => {
    if (!audioContextRef.current) return;

    setIsProcessing(true);
    setError(null);

    const jobId = `analysis-${Date.now()}`;
    const job: ProcessingJob = {
      id: jobId,
      type: 'analysis',
      status: 'processing',
      progress: 0,
      message: 'Analyzing audio...'
    };

    setProcessingJobs(prev => [...prev, job]);

    try {
      const arrayBuffer = await audioFile.blob.arrayBuffer();
      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      
      // Simulate analysis progress
      for (let i = 0; i <= 100; i += 20) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setProcessingJobs(prev => 
          prev.map(j => j.id === jobId ? { ...j, progress: i } : j)
        );
      }

      // Mock analysis data (in real app, this would be actual audio analysis)
      const analysisData = {
        tempo: 120 + Math.random() * 40,
        key: ['C', 'D', 'E', 'F', 'G', 'A', 'B'][Math.floor(Math.random() * 7)],
        pitch: new Array(100).fill(0).map(() => Math.random() * 100),
        energy: new Array(100).fill(0).map(() => Math.random()),
        spectralCentroid: new Array(100).fill(0).map(() => Math.random() * 5000),
        zeroCrossingRate: new Array(100).fill(0).map(() => Math.random())
      };

      setAnalysisData(analysisData);

      setProcessingJobs(prev => 
        prev.map(j => j.id === jobId ? { ...j, status: 'completed', progress: 100, message: 'Analysis completed' } : j)
      );

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze audio');
      setProcessingJobs(prev => 
        prev.map(j => j.id === jobId ? { ...j, status: 'failed', message: 'Analysis failed' } : j)
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Apply effects
  const applyAudioEffects = async (audioFile: AudioFile) => {
    if (!audioContextRef.current) return;

    setIsProcessing(true);
    setError(null);

    const enabledEffects = effects.filter(e => e.enabled);
    if (enabledEffects.length === 0) {
      setError('No effects enabled');
      setIsProcessing(false);
      return;
    }

    const jobId = `effects-${Date.now()}`;
    const job: ProcessingJob = {
      id: jobId,
      type: 'effects',
      status: 'processing',
      progress: 0,
      message: 'Applying effects...'
    };

    setProcessingJobs(prev => [...prev, job]);

    try {
      // Simulate effects processing
      for (let i = 0; i <= 100; i += 25) {
        await new Promise(resolve => setTimeout(resolve, 300));
        setProcessingJobs(prev => 
          prev.map(j => j.id === jobId ? { ...j, progress: i } : j)
        );
      }

      // In real app, this would apply actual audio effects
      const processedBlob = await processAudioWithEffects(audioFile.blob, enabledEffects);
      const processedUrl = URL.createObjectURL(processedBlob);

      const processedFile: AudioFile = {
        ...audioFile,
        id: `processed-${Date.now()}`,
        name: `${audioFile.name.replace(/\.[^/.]+$/, "")}_processed.${audioFile.type.split('/')[1]}`,
        url: processedUrl,
        blob: processedBlob
      };

      setAudioFiles(prev => [...prev, processedFile]);
      setSelectedFile(processedFile);

      setProcessingJobs(prev => 
        prev.map(j => j.id === jobId ? { ...j, status: 'completed', progress: 100, message: 'Effects applied' } : j)
      );

      setSuccess('Audio effects applied successfully!');
      setTimeout(() => setSuccess(null), 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply effects');
      setProcessingJobs(prev => 
        prev.map(j => j.id === jobId ? { ...j, status: 'failed', message: 'Effects failed' } : j)
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Export audio
  const exportAudio = async (audioFile: AudioFile) => {
    const link = document.createElement('a');
    link.href = audioFile.url;
    link.download = audioFile.name;
    link.click();
  };

  // Delete audio file
  const deleteAudioFile = (fileId: string) => {
    setAudioFiles(prev => {
      const file = prev.find(f => f.id === fileId);
      if (file) {
        URL.revokeObjectURL(file.url);
      }
      return prev.filter(f => f.id !== fileId);
    });

    if (selectedFile?.id === fileId) {
      setSelectedFile(null);
    }
  };

  // Toggle effect
  const toggleEffect = (effectId: string) => {
    setEffects(prev => 
      prev.map(e => e.id === effectId ? { ...e, enabled: !e.enabled } : e)
    );
  };

  // Update effect parameter
  const updateEffectParam = (effectId: string, param: string, value: number) => {
    setEffects(prev => 
      prev.map(e => e.id === effectId 
        ? { ...e, parameters: { ...e.parameters, [param]: value } }
        : e
      )
    );
  };

  // Clear completed jobs
  const clearCompletedJobs = () => {
    setProcessingJobs(prev => prev.filter(j => j.status !== 'completed'));
  };

  return (
    <div className={`p-6 max-w-7xl mx-auto space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-background' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Music className="w-8 h-8" />
            Audio Processor
          </h1>
          <p className="text-muted-foreground">Professional audio recording, processing, and analysis</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="record">Record</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="process">Process</TabsTrigger>
          <TabsTrigger value="library">Library</TabsTrigger>
        </TabsList>

        {/* Record Tab */}
        <TabsContent value="record" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recording Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="w-5 h-5" />
                  Recording Studio
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center space-y-4">
                  <div className="flex items-center justify-center gap-4">
                    <Button
                      size="lg"
                      variant={recorderIsRecording ? "destructive" : "default"}
                      onClick={recorderIsRecording ? stopRecording : startRecording}
                      disabled={isProcessing}
                    >
                      {recorderIsRecording ? (
                        <>
                          <MicOff className="w-5 h-5 mr-2" />
                          Stop Recording
                        </>
                      ) : (
                        <>
                          <Mic className="w-5 h-5 mr-2" />
                          Start Recording
                        </>
                      )}
                    </Button>
                  </div>

                  {recorderIsRecording && (
                    <div className="text-center">
                      <div className="text-2xl font-mono text-primary">{currentTime}</div>
                      <div className="text-sm text-muted-foreground">Recording in progress...</div>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${recorderIsRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-300'}`} />
                    <span className="text-sm text-muted-foreground">
                      {recorderIsRecording ? 'Live' : 'Ready'}
                    </span>
                  </div>
                </div>

                {/* Recording Settings */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium">Recording Settings</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="text-muted-foreground">Sample Rate</label>
                      <div className="font-medium">44.1 kHz</div>
                    </div>
                    <div>
                      <label className="text-muted-foreground">Bit Depth</label>
                      <div className="font-medium">16-bit</div>
                    </div>
                    <div>
                      <label className="text-muted-foreground">Channels</label>
                      <div className="font-medium">Stereo</div>
                    </div>
                    <div>
                      <label className="text-muted-foreground">Format</label>
                      <div className="font-medium">WAV</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recording Takes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Music className="w-5 h-5" />
                  Recording Takes ({takes.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {takes.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Mic className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No recordings yet</p>
                    <p className="text-sm">Start recording to create your first take</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {takes.map((take) => (
                      <div key={take.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileAudio className="w-4 h-4 text-blue-600" />
                          <div>
                            <p className="font-medium text-sm">{take.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {take.duration} • {take.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const audioFile: AudioFile = {
                                id: take.id,
                                name: take.name,
                                size: take.blob.size,
                                type: 'audio/wav',
                                url: take.url,
                                blob: take.blob,
                                duration: 0, // Would need to calculate
                                uploadedAt: take.timestamp
                              };
                              setSelectedFile(audioFile);
                              setAudioFiles(prev => [...prev, audioFile]);
                            }}
                          >
                            <Play className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteTake(take.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Upload Tab */}
        <TabsContent value="upload" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload Audio Files
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Drop audio files here</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    or click to browse files
                  </p>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Files
                      </>
                    )}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                <div className="text-xs text-muted-foreground">
                  <p>Supported formats: MP3, WAV, OGG, M4A, AAC</p>
                  <p>Maximum file size: 50MB</p>
                </div>
              </CardContent>
            </Card>

            {/* Processing Jobs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Loader2 className="w-5 h-5" />
                  Processing Jobs ({processingJobs.filter(j => j.status === 'processing').length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {processingJobs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No processing jobs</p>
                    <p className="text-sm">Upload files to see processing status</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {processingJobs.map((job) => (
                      <div key={job.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {job.status === 'processing' && <Loader2 className="w-4 h-4 animate-spin" />}
                            {job.status === 'completed' && <CheckCircle className="w-4 h-4 text-green-500" />}
                            {job.status === 'failed' && <AlertCircle className="w-4 h-4 text-red-500" />}
                            <span className="text-sm font-medium">{job.message}</span>
                          </div>
                          <Badge variant={job.status === 'failed' ? 'destructive' : 'secondary'}>
                            {job.status}
                          </Badge>
                        </div>
                        <Progress value={job.progress} className="h-2" />
                      </div>
                    ))}
                    
                    {processingJobs.some(j => j.status === 'completed') && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearCompletedJobs}
                        className="w-full"
                      >
                        Clear Completed
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Process Tab */}
        <TabsContent value="process" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Audio Files */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileAudio className="w-5 h-5" />
                  Audio Files ({audioFiles.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {audioFiles.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Music className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No audio files</p>
                    <p className="text-sm">Upload or record audio to get started</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {audioFiles.map((file) => (
                      <div
                        key={file.id}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedFile?.id === file.id ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                        }`}
                        onClick={() => setSelectedFile(file)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileAudio className="w-4 h-4" />
                            <div>
                              <p className="text-sm font-medium truncate">{file.name}</p>
                              <p className="text-xs opacity-70">
                                {(file.size / 1024 / 1024).toFixed(2)} MB • {file.duration.toFixed(1)}s
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteAudioFile(file.id);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Waveform and Controls */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  {selectedFile ? selectedFile.name : 'No File Selected'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedFile ? (
                  <>
                    <WaveformVisualizer audioUrl={selectedFile.url} />
                    
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        onClick={() => analyzeAudio(selectedFile)}
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Target className="w-4 h-4 mr-2" />
                            Analyze
                          </>
                        )}
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={() => applyAudioEffects(selectedFile)}
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Filter className="w-4 h-4 mr-2" />
                            Apply Effects
                          </>
                        )}
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={() => exportAudio(selectedFile)}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileAudio className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Select an audio file to process</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Audio Effects */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Audio Effects
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {effects.map((effect) => (
                  <div key={effect.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{effect.name}</h3>
                        <p className="text-xs text-muted-foreground capitalize">{effect.type}</p>
                      </div>
                      <Button
                        variant={effect.enabled ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleEffect(effect.id)}
                      >
                        {effect.enabled ? 'Enabled' : 'Disabled'}
                      </Button>
                    </div>
                    
                    {effect.enabled && (
                      <div className="space-y-2">
                        {Object.entries(effect.parameters).map(([param, value]) => (
                          <div key={param} className="space-y-1">
                            <label className="text-xs font-medium capitalize">
                              {param.replace(/([A-Z])/g, ' $1').trim()}
                            </label>
                            <Slider
                              value={[value]}
                              onValueChange={([newValue]) => updateEffectParam(effect.id, param, newValue)}
                              min={0}
                              max={param.includes('frequency') ? 20000 : param.includes('time') ? 5 : 10}
                              step={param.includes('frequency') ? 100 : 0.1}
                              className="w-full"
                            />
                            <div className="text-xs text-muted-foreground text-right">
                              {value.toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {analysisData && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Audio Analysis Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-muted rounded">
                    <div className="text-2xl font-bold text-primary">{analysisData.tempo.toFixed(0)}</div>
                    <div className="text-xs text-muted-foreground">BPM</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded">
                    <div className="text-2xl font-bold text-vocal">{analysisData.key}</div>
                    <div className="text-xs text-muted-foreground">Key</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded">
                    <div className="text-2xl font-bold text-lyrics">
                      {(analysisData.energy.reduce((a, b) => a + b, 0) / analysisData.energy.length).toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Energy</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded">
                    <div className="text-2xl font-bold text-master">
                      {(analysisData.spectralCentroid.reduce((a, b) => a + b, 0) / analysisData.spectralCentroid.length).toFixed(0)}
                    </div>
                    <div className="text-xs text-muted-foreground">Spectral Centroid</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Library Tab */}
        <TabsContent value="library" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Music className="w-5 h-5" />
                Audio Library
              </CardTitle>
            </CardHeader>
            <CardContent>
              {audioFiles.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Music className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No audio files in library</p>
                  <p className="text-sm">Upload or record audio to build your library</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {audioFiles.map((file) => (
                    <div key={file.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <FileAudio className="w-5 h-5 text-blue-600" />
                          <div>
                            <h3 className="font-medium text-sm">{file.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              {(file.size / 1024 / 1024).toFixed(2)} MB • {file.duration.toFixed(1)}s
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteAudioFile(file.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedFile(file)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => exportAudio(file)}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Export
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                        >
                          <Share className="w-4 h-4 mr-1" />
                          Share
                        </Button>
                      </div>
                    </div>
                  ))}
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

export default AudioProcessor; 