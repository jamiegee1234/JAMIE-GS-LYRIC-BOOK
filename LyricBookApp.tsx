import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Mic, 
  Music, 
  Sparkles, 
  Play,
  Pause,
  Save,
  Wand2,
  Brain,
  Zap,
  Edit3,
  Download,
  Headphones,
  Loader2,
  Waves,
  Radio,
  Trash2,
  Copy,
  Plus,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  Settings,
  Share2,
  Heart,
  Star,
  BookMarked,
  PenTool,
  Target,
  Eye,
  EyeOff,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react';

// UI Components
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Progress } from './ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Toast } from './ui/sonner';

// Types
interface LyricLine {
  id: string;
  text: string;
  syllables: number;
  section: string;
  confidence?: number;
  aiSuggested?: boolean;
  timestamp?: number;
  notes?: string;
  highlights?: Array<{ start: number; end: number; color: string }>;
}

interface SongSection {
  id: string;
  name: string;
  displayName: string;
  lines: LyricLine[];
  color: string;
  maxLines?: number;
  isCustom?: boolean;
  order: number;
  notes?: string;
  voiceMemo?: string;
}

interface AISuggestion {
  type: "completion" | "alternative" | "structure" | "rhyme" | "melody";
  text: string;
  confidence: number;
  context: string;
}

interface GeneratedSong {
  id: string;
  title: string;
  audioUrl: string;
  lyrics: string;
  genre: string;
  duration: number;
  createdAt: Date;
  model: string;
  isPlaying?: boolean;
}

interface AudioState {
  isRecording: boolean;
  isPlaying: boolean;
  volume: number;
  duration: number;
  currentTime: number;
  blob: Blob | null;
}

// Real-time Collaboration Interfaces
interface CollaborationUser {
  id: string;
  username: string;
  avatar: string;
  color: string;
  isOnline: boolean;
  currentActivity: string;
  cursorPosition?: { line: number; column: number };
}

interface Comment {
  id: string;
  userId: string;
  username: string;
  content: string;
  type: 'suggestion' | 'question' | 'feedback';
  targetElement: {
    type: 'lyric-line' | 'section';
    id: string;
    range?: { start: number; end: number };
  };
  timestamp: Date;
  status: 'pending' | 'accepted' | 'rejected';
  replies: Comment[];
}

interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  type: 'text' | 'audio' | 'system';
  timestamp: Date;
  reactions: string[];
}

// Version Control Interfaces
interface Version {
  id: string;
  versionNumber: number;
  commitMessage: string;
  author: string;
  timestamp: Date;
  changes: Change[];
  tags: string[];
  branch: string;
  parentVersions: string[];
}

interface Change {
  type: 'lyric' | 'audio' | 'structure';
  section: string;
  before: any;
  after: any;
  diff: string;
}

// Audio Mixing Interfaces
interface AudioTrack {
  id: string;
  name: string;
  type: 'user-recording' | 'ai-generated' | 'reference';
  source: 'microphone' | 'happyface-ai' | 'deepseek-ai' | 'file-upload';
  audioData: AudioBuffer | null;
  waveform: number[];
  effects: AudioEffect[];
  mixing: MixingParameters;
  position: number;
  duration: number;
}

interface AudioEffect {
  id: string;
  type: 'reverb' | 'delay' | 'compression' | 'eq' | 'pitch-correction';
  parameters: any;
  enabled: boolean;
}

interface MixingParameters {
  volume: number;
  pan: number;
  mute: boolean;
  solo: boolean;
  effects: AudioEffect[];
}

// Mobile detection hook
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobileDevice = /mobile|android|iphone|ipad|phone/i.test(userAgent);
      setIsMobile(isMobileDevice);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  return isMobile;
};

// AI Integration Functions with HappyFace and DeepSeek
const generateAISuggestions = async (currentLine: string, context: SongSection[], sectionType: string): Promise<AISuggestion[]> => {
  try {
    // DeepSeek API integration for intelligent suggestions
    const response = await fetch('/api/deepseek-suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentLine,
        context: context.map(s => s.lines.map(l => l.text).join('\n')),
        sectionType,
        style: 'creative'
      })
    });
    
    if (response.ok) {
      const suggestions = await response.json();
      return suggestions.map((s: any) => ({
        type: s.type,
        text: s.text,
        confidence: s.confidence,
        context: s.context
      }));
    }
  } catch (error) {
    console.error('DeepSeek API error:', error);
  }
  
  // Fallback suggestions
  return [
    {
      type: "completion",
      text: "Continue with rhyming pattern...",
      confidence: 0.85,
      context: "Verse completion"
    },
    {
      type: "alternative",
      text: "Try this alternative line...",
      confidence: 0.72,
      context: "Line variation"
    },
    {
      type: "rhyme",
      text: "Rhyming suggestions...",
      confidence: 0.91,
      context: "Rhyme matching"
    }
  ];
};

const generateSongWithAI = async (lyrics: string, genre: string, vocalStyle: string, model: string): Promise<GeneratedSong> => {
  try {
    // HappyFace AI for vocal generation
    const response = await fetch('/api/happyface-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lyrics,
        genre,
        vocalStyle,
        model: 'happyface-free',
        quality: 'high'
      })
    });
    
    if (response.ok) {
      const result = await response.json();
      return {
        id: Date.now().toString(),
        title: "AI Generated Song",
        audioUrl: result.audioUrl,
        lyrics,
        genre,
        duration: result.duration || 180,
        createdAt: new Date(),
        model: 'happyface',
        isPlaying: false
      };
    }
  } catch (error) {
    console.error('HappyFace API error:', error);
  }
  
  // Fallback mock generation
  return {
    id: Date.now().toString(),
    title: "AI Generated Song",
    audioUrl: "/mock-audio.mp3",
    lyrics,
    genre,
    duration: 180,
    createdAt: new Date(),
    model,
    isPlaying: false
  };
};

export default function LyricBookApp() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState("writing");
  const [sections, setSections] = useState<SongSection[]>([
    {
      id: '1',
      name: 'verse',
      displayName: 'Verse 1',
      lines: [
        { id: '1', text: 'Walking down this empty street tonight', syllables: 8, section: 'verse' },
        { id: '2', text: 'The city lights are dancing in my eyes', syllables: 8, section: 'verse' },
        { id: '3', text: 'Every step feels like a brand new start', syllables: 8, section: 'verse' },
        { id: '4', text: 'Leaving all my fears behind...', syllables: 7, section: 'verse' }
      ],
      color: '#4A90E2',
      order: 1,
      notes: 'Melancholic but hopeful tone'
    },
    {
      id: '2',
      name: 'chorus',
      displayName: 'Chorus',
      lines: [
        { id: '5', text: "I'm breaking free, breaking free", syllables: 6, section: 'chorus' },
        { id: '6', text: 'From all the chains that held me down', syllables: 8, section: 'chorus' },
        { id: '7', text: "I'm flying high, touching the sky", syllables: 8, section: 'chorus' },
        { id: '8', text: 'My feet don\'t need to touch the ground', syllables: 8, section: 'chorus' }
      ],
      color: '#FFD700',
      order: 2,
      notes: 'Powerful, soaring melody'
    }
  ]);

  const [selectedSection, setSelectedSection] = useState('1');
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showVocalPanel, setShowVocalPanel] = useState(false);
  const [audioState, setAudioState] = useState<AudioState>({
    isRecording: false,
    isPlaying: false,
    volume: 0.7,
    duration: 0,
    currentTime: 0,
    blob: null
  });

  const [generatedSongs, setGeneratedSongs] = useState<GeneratedSong[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<GeneratedSong | null>(null);

  // Real-time Collaboration State
  const [collaborators, setCollaborators] = useState<CollaborationUser[]>([
    {
      id: '1',
      username: 'Jamie',
      avatar: '👨‍🎤',
      color: '#FF6B6B',
      isOnline: true,
      currentActivity: 'editing Verse 2...'
    },
    {
      id: '2',
      username: 'Sarah',
      avatar: '👩‍🎵',
      color: '#4ECDC4',
      isOnline: true,
      currentActivity: 'adding comments'
    }
  ]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [showChat, setShowChat] = useState(false);

  // Version Control State
  const [versions, setVersions] = useState<Version[]>([]);
  const [currentVersion, setCurrentVersion] = useState<Version | null>(null);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);

  // Audio Mixing State
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [isMixing, setIsMixing] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.8);
  const [showMixingConsole, setShowMixingConsole] = useState(false);

  // Responsive helpers
  const getMobileSpacing = (defaultSpacing: string) => isMobile ? "p-3" : defaultSpacing;
  const getMobileTextSize = (defaultSize: string) => isMobile ? "text-sm" : defaultSize;
  const getMobileButtonSize = () => isMobile ? "sm" : "default";

  const addSection = () => {
    const newSection: SongSection = {
      id: Date.now().toString(),
      name: 'verse',
      displayName: `Verse ${sections.filter(s => s.name === 'verse').length + 1}`,
      lines: [],
      color: '#4A90E2',
      order: sections.length + 1
    };
    setSections([...sections, newSection]);
  };

  const updateLine = (sectionId: string, lineId: string, text: string) => {
    setSections(sections.map(section => 
      section.id === sectionId 
        ? {
            ...section,
            lines: section.lines.map(line => 
              line.id === lineId ? { ...line, text } : line
            )
          }
        : section
    ));
  };

  const addLine = (sectionId: string) => {
    setSections(sections.map(section => 
      section.id === sectionId 
        ? {
            ...section,
            lines: [...section.lines, {
              id: Date.now().toString(),
              text: '',
              syllables: 0,
              section: section.name
            }]
          }
        : section
    ));
  };

  const generateSong = async () => {
    setIsGenerating(true);
    try {
      const allLyrics = sections.map(section => 
        section.lines.map(line => line.text).join('\n')
      ).join('\n\n');
      
      const song = await generateSongWithAI(allLyrics, 'Pop', 'Natural', 'deepseek');
      setGeneratedSongs([song, ...generatedSongs]);
      setCurrentTrack(song);
    } catch (error) {
      console.error('Error generating song:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getSectionColor = (type: string) => {
    const colors = {
      verse: '#4A90E2',
      chorus: '#FFD700',
      bridge: '#FF6B6B',
      outro: '#9B59B6',
      prechorus: '#50E3C2',
      intro: '#F39C12'
    };
    return colors[type as keyof typeof colors] || colors.verse;
  };

  // Real-time Collaboration Functions
  const addComment = (targetElement: Comment['targetElement'], content: string, type: Comment['type'] = 'suggestion') => {
    const newComment: Comment = {
      id: Date.now().toString(),
      userId: 'current-user',
      username: 'You',
      content,
      type,
      targetElement,
      timestamp: new Date(),
      status: 'pending',
      replies: []
    };
    setComments([...comments, newComment]);
  };

  const addChatMessage = (content: string, type: ChatMessage['type'] = 'text') => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: 'current-user',
      username: 'You',
      content,
      type,
      timestamp: new Date(),
      reactions: []
    };
    setChatMessages([...chatMessages, newMessage]);
  };

  // Version Control Functions
  const createVersion = (commitMessage: string) => {
    const newVersion: Version = {
      id: Date.now().toString(),
      versionNumber: versions.length + 1,
      commitMessage,
      author: 'You',
      timestamp: new Date(),
      changes: [],
      tags: [],
      branch: 'main',
      parentVersions: currentVersion ? [currentVersion.id] : []
    };
    setVersions([...versions, newVersion]);
    setCurrentVersion(newVersion);
  };

  const compareVersions = (versionA: Version, versionB: Version) => {
    // Implementation for side-by-side comparison
    console.log('Comparing versions:', versionA.versionNumber, versionB.versionNumber);
  };

  const restoreVersion = (version: Version) => {
    // Implementation for version restoration
    console.log('Restoring to version:', version.versionNumber);
  };

  // Audio Mixing Functions
  const addAudioTrack = (track: Omit<AudioTrack, 'id'>) => {
    const newTrack: AudioTrack = {
      ...track,
      id: Date.now().toString()
    };
    setAudioTracks([...audioTracks, newTrack]);
  };

  const updateTrackMixing = (trackId: string, mixing: Partial<MixingParameters>) => {
    setAudioTracks(audioTracks.map(track => 
      track.id === trackId ? { ...track, mixing: { ...track.mixing, ...mixing } } : track
    ));
  };

  const generateAIVocals = async (lyrics: string, style: string) => {
    try {
      const response = await fetch('/api/happyface-vocals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lyrics, style, quality: 'high' })
      });
      
      if (response.ok) {
        const result = await response.json();
        addAudioTrack({
          name: `AI Vocals - ${style}`,
          type: 'ai-generated',
          source: 'happyface-ai',
          audioData: null,
          waveform: result.waveform || [],
          effects: [],
          mixing: { volume: 0.8, pan: 0, mute: false, solo: false, effects: [] },
          position: 0,
          duration: result.duration || 180
        });
      }
    } catch (error) {
      console.error('Error generating AI vocals:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  LyricBook AI
                </h1>
                <p className="text-sm text-slate-400">Write. Create. Inspire.</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800/50">
            <TabsTrigger value="writing" className="flex items-center space-x-2">
              <PenTool className="h-4 w-4" />
              <span className={isMobile ? 'hidden' : ''}>Writing</span>
            </TabsTrigger>
            <TabsTrigger value="ai" className="flex items-center space-x-2">
              <Brain className="h-4 w-4" />
              <span className={isMobile ? 'hidden' : ''}>AI Studio</span>
            </TabsTrigger>
            <TabsTrigger value="vocals" className="flex items-center space-x-2">
              <Mic className="h-4 w-4" />
              <span className={isMobile ? 'hidden' : ''}>Vocals</span>
            </TabsTrigger>
            <TabsTrigger value="library" className="flex items-center space-x-2">
              <BookMarked className="h-4 w-4" />
              <span className={isMobile ? 'hidden' : ''}>Library</span>
            </TabsTrigger>
          </TabsList>

          {/* Writing Tab */}
          <TabsContent value="writing" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Sections Panel */}
              <div className="lg:col-span-1">
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Song Sections</span>
                      <Button size="sm" onClick={addSection}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-96">
                      <div className="space-y-3">
                        {sections.map((section) => (
                          <motion.div
                            key={section.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <Card 
                              className={`cursor-pointer transition-all ${
                                selectedSection === section.id 
                                  ? 'ring-2 ring-purple-500 bg-slate-700/50' 
                                  : 'bg-slate-800/30 hover:bg-slate-700/30'
                              }`}
                              onClick={() => setSelectedSection(section.id)}
                            >
                              <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-3">
                                    <div 
                                      className="w-3 h-3 rounded-full"
                                      style={{ backgroundColor: getSectionColor(section.name) }}
                                    />
                                    <div>
                                      <h3 className="font-semibold text-slate-200">
                                        {section.displayName}
                                      </h3>
                                      <p className="text-sm text-slate-400">
                                        {section.lines.length} lines
                                      </p>
                                    </div>
                                  </div>
                                  <Badge variant="secondary">
                                    {section.name}
                                  </Badge>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>

              {/* Writing Area */}
              <div className="lg:col-span-2">
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>
                        {sections.find(s => s.id === selectedSection)?.displayName || 'Select Section'}
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setShowAISuggestions(!showAISuggestions)}
                        >
                          <Sparkles className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Save className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-96">
                      <div className="space-y-4">
                        {sections.find(s => s.id === selectedSection)?.lines.map((line, index) => (
                          <motion.div
                            key={line.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0 w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
                                <span className="text-xs text-slate-300">{index + 1}</span>
                              </div>
                              <div className="flex-1">
                                <Textarea
                                  value={line.text}
                                  onChange={(e) => updateLine(selectedSection, line.id, e.target.value)}
                                  placeholder="Write your lyrics here..."
                                  className="min-h-[60px] bg-slate-700/50 border-slate-600 text-slate-200 placeholder:text-slate-400"
                                />
                                {line.notes && (
                                  <p className="text-sm text-slate-400 mt-2 italic">
                                    {line.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                        
                        <Button 
                          variant="outline" 
                          onClick={() => addLine(selectedSection)}
                          className="w-full border-dashed border-slate-600 text-slate-400 hover:text-slate-200"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Line
                        </Button>
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* AI Suggestions Panel */}
                <AnimatePresence>
                  {showAISuggestions && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4"
                    >
                      <Card className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-purple-700">
                        <CardHeader>
                          <CardTitle className="flex items-center space-x-2">
                            <Sparkles className="h-4 w-4" />
                            <span>AI Suggestions</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {generateAISuggestions('', sections, 'verse').map((suggestion, index) => (
                              <Button
                                key={index}
                                variant="outline"
                                className="justify-start text-left h-auto p-3 border-purple-600 text-purple-200 hover:bg-purple-800/50"
                              >
                                <div>
                                  <p className="font-medium">{suggestion.text}</p>
                                  <p className="text-xs text-purple-300 mt-1">
                                    Confidence: {Math.round(suggestion.confidence * 100)}%
                                  </p>
                                </div>
                              </Button>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </TabsContent>

          {/* AI Studio Tab */}
          <TabsContent value="ai" className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-4 w-4" />
                  <span>AI Song Generation</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300">Genre</label>
                      <Select>
                        <SelectTrigger className="bg-slate-700/50 border-slate-600">
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pop">Pop</SelectItem>
                          <SelectItem value="rock">Rock</SelectItem>
                          <SelectItem value="hip-hop">Hip Hop</SelectItem>
                          <SelectItem value="country">Country</SelectItem>
                          <SelectItem value="jazz">Jazz</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-slate-300">Vocal Style</label>
                      <Select>
                        <SelectTrigger className="bg-slate-700/50 border-slate-600">
                          <SelectValue placeholder="Select vocal style" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="natural">Natural</SelectItem>
                          <SelectItem value="powerful">Powerful</SelectItem>
                          <SelectItem value="soft">Soft</SelectItem>
                          <SelectItem value="raspy">Raspy</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button 
                      onClick={generateSong}
                      disabled={isGenerating}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          Generate Song
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-200">Generated Songs</h3>
                    <ScrollArea className="h-64">
                      <div className="space-y-3">
                        {generatedSongs.map((song) => (
                          <Card key={song.id} className="bg-slate-700/30 border-slate-600">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium text-slate-200">{song.title}</h4>
                                  <p className="text-sm text-slate-400">{song.genre} • {song.duration}s</p>
                                </div>
                                <Button size="sm" variant="ghost">
                                  <Play className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vocals Tab */}
          <TabsContent value="vocals" className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mic className="h-4 w-4" />
                  <span>Vocal Recording & AI Vocals</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-200">Voice Recording</h3>
                    <div className="text-center p-8 border-2 border-dashed border-slate-600 rounded-lg">
                      <Button
                        size="lg"
                        variant={audioState.isRecording ? "destructive" : "default"}
                        onClick={() => setAudioState({...audioState, isRecording: !audioState.isRecording})}
                        className="w-24 h-24 rounded-full"
                      >
                        {audioState.isRecording ? (
                          <Pause className="h-8 w-8" />
                        ) : (
                          <Mic className="h-8 w-8" />
                        )}
                      </Button>
                      <p className="text-sm text-slate-400 mt-4">
                        {audioState.isRecording ? 'Recording...' : 'Click to record'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-200">AI Vocal Generation</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-slate-300">Voice Model</label>
                        <Select>
                          <SelectTrigger className="bg-slate-700/50 border-slate-600">
                            <SelectValue placeholder="Select voice model" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="suno">Suno AI</SelectItem>
                            <SelectItem value="zona">Zona AI</SelectItem>
                            <SelectItem value="custom">Custom Voice</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
                        <Headphones className="h-4 w-4 mr-2" />
                        Generate AI Vocals
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Library Tab */}
          <TabsContent value="library" className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BookMarked className="h-4 w-4" />
                  <span>Song Library</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sections.map((section) => (
                    <Card key={section.id} className="bg-slate-700/30 border-slate-600 hover:bg-slate-700/50 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Badge style={{ backgroundColor: getSectionColor(section.name) }}>
                            {section.name}
                          </Badge>
                          <Button size="sm" variant="ghost">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                        <h4 className="font-medium text-slate-200 mb-2">{section.displayName}</h4>
                        <p className="text-sm text-slate-400 mb-3">
                          {section.lines.length} lines • {section.notes ? 'Has notes' : 'No notes'}
                        </p>
                        <div className="flex items-center space-x-2">
                          <Button size="sm" variant="outline">
                            <Edit3 className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button size="sm" variant="outline">
                            <Download className="h-3 w-3 mr-1" />
                            Export
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Floating Action Button */}
      <motion.div
        className="fixed bottom-6 right-6"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Button
          size="lg"
          className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg"
          onClick={() => setActiveTab('ai')}
        >
          <Wand2 className="h-6 w-6" />
        </Button>
      </motion.div>
    </div>
  );
} 