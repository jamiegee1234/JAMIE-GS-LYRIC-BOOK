import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download,
  FileText,
  Music,
  FileAudio,
  Image,
  Share2,
  Settings,
  Loader2,
  CheckCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  Folder,
  Cloud,
  Mail,
  Smartphone,
  Monitor,
  Headphones,
  FileCode,
  Archive,
  Palette,
  Eye,
  Wand2
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Badge } from './badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Switch } from './switch';
import { Slider } from './slider';
import { Progress } from './progress';
import { Separator } from './separator';
import { Textarea } from './textarea';
import { Input } from './input';
import { ScrollArea } from './scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './dialog';

interface ExportFormat {
  id: string;
  name: string;
  extension: string;
  type: 'audio' | 'text' | 'image' | 'video' | 'document' | 'data';
  description: string;
  icon: React.ReactNode;
  quality?: string[];
  features: string[];
  estimatedSize?: string;
}

interface ExportSettings {
  format: string;
  quality: string;
  includeMetadata: boolean;
  includeTimestamps: boolean;
  includeChords: boolean;
  includeComments: boolean;
  customStyling: boolean;
  watermark: boolean;
  compression: boolean;
}

interface SongData {
  title: string;
  artist: string;
  lyrics: string;
  sections: any[];
  audioUrl?: string;
  duration?: number;
  tempo?: number;
  key?: string;
  genre?: string;
  metadata?: any;
}

interface ExportStatus {
  isExporting: boolean;
  progress: number;
  currentStep: string;
  error?: string;
  downloadUrl?: string;
}

interface SongExporterProps {
  songData: SongData;
  onExportComplete?: (format: string, url: string) => void;
  className?: string;
}

const SongExporter: React.FC<SongExporterProps> = ({
  songData,
  onExportComplete,
  className = ""
}) => {
  const [exportStatus, setExportStatus] = useState<ExportStatus>({
    isExporting: false,
    progress: 0,
    currentStep: ''
  });

  const [settings, setSettings] = useState<ExportSettings>({
    format: 'pdf-lyrics',
    quality: 'high',
    includeMetadata: true,
    includeTimestamps: false,
    includeChords: true,
    includeComments: false,
    customStyling: true,
    watermark: false,
    compression: true
  });

  const [previewMode, setPreviewMode] = useState(false);
  const [shareOptions, setShareOptions] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const exportFormats: ExportFormat[] = [
    {
      id: 'mp3',
      name: 'MP3 Audio',
      extension: 'mp3',
      type: 'audio',
      description: 'Compressed audio file with vocals and instrumentals',
      icon: <FileAudio className="h-5 w-5" />,
      quality: ['128kbps', '192kbps', '320kbps'],
      features: ['ID3 tags', 'Album art', 'Lyrics embedded'],
      estimatedSize: '4-12 MB'
    },
    {
      id: 'wav',
      name: 'WAV Audio',
      extension: 'wav',
      type: 'audio',
      description: 'Uncompressed high-quality audio',
      icon: <Headphones className="h-5 w-5" />,
      quality: ['44.1kHz', '48kHz', '96kHz'],
      features: ['Lossless quality', 'Professional grade', 'Large file size'],
      estimatedSize: '40-150 MB'
    },
    {
      id: 'pdf-lyrics',
      name: 'PDF Lyrics',
      extension: 'pdf',
      type: 'document',
      description: 'Formatted lyrics with chord charts and metadata',
      icon: <FileText className="h-5 w-5" />,
      quality: ['Standard', 'High Resolution', 'Print Quality'],
      features: ['Custom fonts', 'Chord diagrams', 'Song structure'],
      estimatedSize: '100KB - 2MB'
    },
    {
      id: 'midi',
      name: 'MIDI File',
      extension: 'mid',
      type: 'data',
      description: 'Musical notation data for instruments and vocals',
      icon: <Music className="h-5 w-5" />,
      quality: ['Standard MIDI', 'Enhanced MIDI'],
      features: ['Instrument tracks', 'Tempo mapping', 'Universal format'],
      estimatedSize: '10-100 KB'
    },
    {
      id: 'lyrics-txt',
      name: 'Plain Text',
      extension: 'txt',
      type: 'text',
      description: 'Simple text file with lyrics only',
      icon: <FileText className="h-5 w-5" />,
      features: ['Universal compatibility', 'Minimal size', 'Plain formatting'],
      estimatedSize: '1-10 KB'
    },
    {
      id: 'json',
      name: 'Project Data',
      extension: 'json',
      type: 'data',
      description: 'Complete project data for backup and sharing',
      icon: <FileCode className="h-5 w-5" />,
      features: ['All project data', 'Version history', 'Collaborative format'],
      estimatedSize: '50-500 KB'
    },
    {
      id: 'lyric-video',
      name: 'Lyric Video',
      extension: 'mp4',
      type: 'video',
      description: 'Animated lyric video with synchronized text',
      icon: <Monitor className="h-5 w-5" />,
      quality: ['720p', '1080p', '4K'],
      features: ['Text animations', 'Background visuals', 'Audio sync'],
      estimatedSize: '50-500 MB'
    },
    {
      id: 'sheet-music',
      name: 'Sheet Music',
      extension: 'pdf',
      type: 'document',
      description: 'Musical notation with lyrics underneath',
      icon: <Music className="h-5 w-5" />,
      quality: ['Standard', 'Professional'],
      features: ['Musical notation', 'Chord symbols', 'Lyrics alignment'],
      estimatedSize: '200KB - 5MB'
    }
  ];

  const handleExport = async () => {
    setExportStatus({
      isExporting: true,
      progress: 0,
      currentStep: 'Preparing export...'
    });

    try {
      const selectedFormat = exportFormats.find(f => f.id === settings.format);
      if (!selectedFormat) throw new Error('Invalid format selected');

      // Simulate export process with realistic steps
      const steps = getExportSteps(settings.format);
      
      for (let i = 0; i < steps.length; i++) {
        setExportStatus(prev => ({
          ...prev,
          progress: ((i + 1) / steps.length) * 100,
          currentStep: steps[i]
        }));
        
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      }

      // Generate download URL based on format
      const downloadUrl = await generateExportFile(settings.format, songData, settings);
      
      setExportStatus({
        isExporting: false,
        progress: 100,
        currentStep: 'Export complete!',
        downloadUrl
      });

      onExportComplete?.(settings.format, downloadUrl);

    } catch (error) {
      setExportStatus({
        isExporting: false,
        progress: 0,
        currentStep: '',
        error: error instanceof Error ? error.message : 'Export failed'
      });
    }
  };

  const getExportSteps = (format: string): string[] => {
    const commonSteps = ['Validating song data', 'Applying settings'];
    
    const formatSteps: { [key: string]: string[] } = {
      'mp3': [...commonSteps, 'Mixing audio tracks', 'Encoding MP3', 'Adding metadata'],
      'wav': [...commonSteps, 'Mixing audio tracks', 'Rendering uncompressed audio'],
      'pdf-lyrics': [...commonSteps, 'Formatting lyrics', 'Generating chord charts', 'Creating PDF'],
      'midi': [...commonSteps, 'Converting musical data', 'Optimizing MIDI file'],
      'lyrics-txt': [...commonSteps, 'Formatting text'],
      'json': [...commonSteps, 'Serializing project data', 'Compressing file'],
      'lyric-video': [...commonSteps, 'Rendering video frames', 'Synchronizing audio', 'Encoding video'],
      'sheet-music': [...commonSteps, 'Converting to musical notation', 'Formatting score', 'Generating PDF']
    };

    return formatSteps[format] || commonSteps;
  };

  const generateExportFile = async (format: string, data: SongData, exportSettings: ExportSettings): Promise<string> => {
    // In a real implementation, this would call backend APIs to generate files
    // For now, we'll simulate file generation
    
    switch (format) {
      case 'mp3':
      case 'wav':
        return `/api/export/audio/${format}/${data.title.replace(/\s+/g, '-').toLowerCase()}.${format}`;
      
      case 'pdf-lyrics':
        return generateLyricsPDF(data, exportSettings);
      
      case 'midi':
        return `/api/export/midi/${data.title.replace(/\s+/g, '-').toLowerCase()}.mid`;
      
      case 'lyrics-txt':
        return generateTextFile(data);
      
      case 'json':
        return generateJSONExport(data);
      
      case 'lyric-video':
        return `/api/export/video/${data.title.replace(/\s+/g, '-').toLowerCase()}.mp4`;
      
      case 'sheet-music':
        return `/api/export/sheet-music/${data.title.replace(/\s+/g, '-').toLowerCase()}.pdf`;
      
      default:
        throw new Error('Unsupported format');
    }
  };

  const generateLyricsPDF = async (data: SongData, settings: ExportSettings): Promise<string> => {
    // Simulate PDF generation
    const pdfContent = {
      title: data.title,
      artist: data.artist,
      lyrics: data.lyrics,
      metadata: settings.includeMetadata ? data.metadata : null,
      styling: settings.customStyling,
      chords: settings.includeChords
    };
    
    // In real implementation, use PDF library like jsPDF or send to backend
    const blob = new Blob([JSON.stringify(pdfContent, null, 2)], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  };

  const generateTextFile = (data: SongData): string => {
    const textContent = `${data.title}\nby ${data.artist}\n\n${data.lyrics}`;
    const blob = new Blob([textContent], { type: 'text/plain' });
    return URL.createObjectURL(blob);
  };

  const generateJSONExport = (data: SongData): string => {
    const jsonData = {
      ...data,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    return URL.createObjectURL(blob);
  };

  const generatePreview = () => {
    const format = exportFormats.find(f => f.id === settings.format);
    if (!format) return null;

    switch (format.type) {
      case 'document':
      case 'text':
        return (
          <div className="bg-white text-black p-6 rounded max-h-96 overflow-auto">
            <h1 className="text-2xl font-bold mb-2">{songData.title}</h1>
            <p className="text-gray-600 mb-4">by {songData.artist}</p>
            <div className="whitespace-pre-line">{songData.lyrics}</div>
          </div>
        );
      
      case 'data':
        return (
          <div className="bg-slate-900 text-green-400 p-4 rounded font-mono text-sm max-h-96 overflow-auto">
            <pre>{JSON.stringify({ 
              title: songData.title,
              artist: songData.artist,
              lyrics: songData.lyrics.substring(0, 200) + '...',
              metadata: '...'
            }, null, 2)}</pre>
          </div>
        );
      
      default:
        return (
          <div className="text-center py-12 text-slate-400">
            <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Preview not available for this format</p>
            <p className="text-sm mt-2">Export to view the final result</p>
          </div>
        );
    }
  };

  const selectedFormat = exportFormats.find(f => f.id === settings.format);

  return (
    <div className={`space-y-6 ${className}`}>
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Download className="h-5 w-5 text-blue-400" />
            <span>Export Song</span>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="format" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="format">Format</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
              <TabsTrigger value="share">Share</TabsTrigger>
            </TabsList>

            <TabsContent value="format" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {exportFormats.map((format) => (
                  <motion.div
                    key={format.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className={`cursor-pointer transition-all ${
                        settings.format === format.id 
                          ? 'ring-2 ring-blue-500 bg-slate-700/50' 
                          : 'bg-slate-800/30 hover:bg-slate-700/30'
                      }`}
                      onClick={() => setSettings(prev => ({ ...prev, format: format.id }))}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            {format.icon}
                            <div>
                              <h3 className="font-medium text-slate-200">{format.name}</h3>
                              <Badge variant="outline" className="text-xs mt-1">
                                {format.type}
                              </Badge>
                            </div>
                          </div>
                          <span className="text-xs text-slate-400 font-mono">
                            .{format.extension}
                          </span>
                        </div>
                        
                        <p className="text-sm text-slate-400 mb-3">
                          {format.description}
                        </p>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Est. Size:</span>
                            <span className="text-slate-400">{format.estimatedSize}</span>
                          </div>
                          
                          <div className="flex flex-wrap gap-1">
                            {format.features.slice(0, 3).map((feature, index) => (
                              <Badge key={index} variant="outline" className="text-xs px-1 py-0">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              {selectedFormat && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-slate-200 mb-3">Quality Settings</h3>
                    {selectedFormat.quality && (
                      <Select 
                        value={settings.quality} 
                        onValueChange={(value) => setSettings(prev => ({ ...prev, quality: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select quality" />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedFormat.quality.map((quality) => (
                            <SelectItem key={quality} value={quality.toLowerCase()}>
                              {quality}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-medium text-slate-200 mb-3">Content Options</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-slate-300">Include Metadata</label>
                        <Switch
                          checked={settings.includeMetadata}
                          onCheckedChange={(checked) => 
                            setSettings(prev => ({ ...prev, includeMetadata: checked }))
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-slate-300">Include Timestamps</label>
                        <Switch
                          checked={settings.includeTimestamps}
                          onCheckedChange={(checked) => 
                            setSettings(prev => ({ ...prev, includeTimestamps: checked }))
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-slate-300">Include Chords</label>
                        <Switch
                          checked={settings.includeChords}
                          onCheckedChange={(checked) => 
                            setSettings(prev => ({ ...prev, includeChords: checked }))
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-slate-300">Include Comments</label>
                        <Switch
                          checked={settings.includeComments}
                          onCheckedChange={(checked) => 
                            setSettings(prev => ({ ...prev, includeComments: checked }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-medium text-slate-200 mb-3">Appearance</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-slate-300">Custom Styling</label>
                        <Switch
                          checked={settings.customStyling}
                          onCheckedChange={(checked) => 
                            setSettings(prev => ({ ...prev, customStyling: checked }))
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-slate-300">Add Watermark</label>
                        <Switch
                          checked={settings.watermark}
                          onCheckedChange={(checked) => 
                            setSettings(prev => ({ ...prev, watermark: checked }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-slate-200">Export Preview</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewMode(!previewMode)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {previewMode ? 'Hide' : 'Show'} Preview
                </Button>
              </div>

              {previewMode && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border border-slate-600 rounded-lg overflow-hidden"
                >
                  {generatePreview()}
                </motion.div>
              )}

              {selectedFormat && (
                <div className="bg-slate-800/30 rounded-lg p-4">
                  <h4 className="font-medium text-slate-200 mb-2">Export Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Format:</span>
                      <span className="ml-2 text-slate-200">{selectedFormat.name}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Quality:</span>
                      <span className="ml-2 text-slate-200">{settings.quality}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Size:</span>
                      <span className="ml-2 text-slate-200">{selectedFormat.estimatedSize}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Type:</span>
                      <span className="ml-2 text-slate-200">{selectedFormat.type}</span>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="share" className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button variant="outline" className="flex items-center space-x-2">
                  <Cloud className="h-4 w-4" />
                  <span>Cloud</span>
                </Button>
                <Button variant="outline" className="flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>Email</span>
                </Button>
                <Button variant="outline" className="flex items-center space-x-2">
                  <Copy className="h-4 w-4" />
                  <span>Copy Link</span>
                </Button>
                <Button variant="outline" className="flex items-center space-x-2">
                  <ExternalLink className="h-4 w-4" />
                  <span>Share</span>
                </Button>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-slate-200 mb-2">Share Settings</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-slate-300 mb-2 block">Share Message</label>
                    <Textarea
                      placeholder="Check out my new song..."
                      className="bg-slate-700/50 border-slate-600"
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <label className="text-sm text-slate-300">Public Link</label>
                    <Switch />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <label className="text-sm text-slate-300">Allow Downloads</label>
                    <Switch />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Separator className="my-6" />

          {/* Export Status */}
          <AnimatePresence>
            {exportStatus.isExporting && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6"
              >
                <Card className="bg-blue-900/20 border-blue-600">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                      <span className="font-medium text-blue-200">Exporting...</span>
                    </div>
                    <Progress value={exportStatus.progress} className="mb-2" />
                    <p className="text-sm text-blue-300">{exportStatus.currentStep}</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {exportStatus.downloadUrl && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6"
              >
                <Card className="bg-green-900/20 border-green-600">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <span className="font-medium text-green-200">Export Complete!</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = exportStatus.downloadUrl!;
                          link.download = `${songData.title}.${selectedFormat?.extension}`;
                          link.click();
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {exportStatus.error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6"
              >
                <Card className="bg-red-900/20 border-red-600">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="h-5 w-5 text-red-400" />
                      <span className="font-medium text-red-200">Export Failed</span>
                    </div>
                    <p className="text-sm text-red-300 mt-2">{exportStatus.error}</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Export Button */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-400">
              {selectedFormat && (
                <>
                  Exporting as <span className="font-medium text-slate-200">{selectedFormat.name}</span>
                  {selectedFormat.estimatedSize && (
                    <> • Est. size: {selectedFormat.estimatedSize}</>
                  )}
                </>
              )}
            </div>
            
            <Button
              onClick={handleExport}
              disabled={exportStatus.isExporting}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              {exportStatus.isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export Song
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SongExporter;