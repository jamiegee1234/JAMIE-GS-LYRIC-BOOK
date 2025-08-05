import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Sparkles, 
  Wand2, 
  Target, 
  Zap, 
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Plus,
  ChevronRight,
  Lightbulb,
  Music,
  Type,
  Hash,
  Mic,
  Star,
  TrendingUp,
  Filter,
  Settings,
  MoreVertical
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Badge } from './badge';
import { Progress } from './progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { ScrollArea } from './scroll-area';
import { Slider } from './slider';
import { Switch } from './switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

interface LyricSuggestion {
  id: string;
  type: 'completion' | 'rhyme' | 'alternative' | 'structure' | 'melody' | 'concept';
  text: string;
  confidence: number;
  reasoning: string;
  context: string;
  tags: string[];
  emotion?: string;
  energy?: number;
  syllableCount?: number;
  rhymeScheme?: string;
  improvement?: string;
  userRating?: 'positive' | 'negative';
}

interface AIAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
  emotionalTone: string[];
  rhymeScheme: string;
  syllablePattern: number[];
  musicalKey?: string;
  tempo?: number;
  genre?: string;
  themes: string[];
  language: 'formal' | 'casual' | 'poetic' | 'street';
  complexity: number;
  coherence: number;
}

interface SuggestionFilters {
  types: string[];
  minConfidence: number;
  emotionalTone: string[];
  complexity: 'simple' | 'medium' | 'complex' | 'any';
  includeUserRated: boolean;
}

interface SmartAISuggestionsProps {
  currentLyrics: string;
  currentLine: string;
  sectionType: string;
  context: string[];
  onSuggestionSelect: (suggestion: LyricSuggestion) => void;
  onAnalysisUpdate?: (analysis: AIAnalysis) => void;
  className?: string;
}

const SmartAISuggestions: React.FC<SmartAISuggestionsProps> = ({
  currentLyrics,
  currentLine,
  sectionType,
  context,
  onSuggestionSelect,
  onAnalysisUpdate,
  className = ""
}) => {
  const [suggestions, setSuggestions] = useState<LyricSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<'suggestions' | 'analysis' | 'history'>('suggestions');
  const [filters, setFilters] = useState<SuggestionFilters>({
    types: ['completion', 'rhyme', 'alternative'],
    minConfidence: 0.5,
    emotionalTone: [],
    complexity: 'any',
    includeUserRated: true
  });

  const [suggestionHistory, setSuggestionHistory] = useState<LyricSuggestion[]>([]);
  const [creativityLevel, setCreativityLevel] = useState(0.7);
  const [focusMode, setFocusMode] = useState<'balanced' | 'rhyme' | 'meaning' | 'flow'>('balanced');

  // Generate AI suggestions with enhanced context awareness
  const generateSuggestions = useCallback(async () => {
    if (!currentLine.trim() && !currentLyrics.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/enhanced-ai-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentLine: currentLine.trim(),
          fullLyrics: currentLyrics,
          sectionType,
          context,
          creativityLevel,
          focusMode,
          previousSuggestions: suggestionHistory.slice(-10), // Last 10 for context
          filters,
          analysisRequest: true
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Enhanced suggestions with detailed analysis
        const enhancedSuggestions: LyricSuggestion[] = data.suggestions.map((s: any) => ({
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          type: s.type,
          text: s.text,
          confidence: s.confidence,
          reasoning: s.reasoning || "AI-generated based on context and style",
          context: s.context || sectionType,
          tags: s.tags || [],
          emotion: s.emotion,
          energy: s.energy,
          syllableCount: s.syllableCount,
          rhymeScheme: s.rhymeScheme,
          improvement: s.improvement
        }));

        setSuggestions(enhancedSuggestions);
        
        if (data.analysis) {
          const aiAnalysis: AIAnalysis = data.analysis;
          setAnalysis(aiAnalysis);
          onAnalysisUpdate?.(aiAnalysis);
        }
      } else {
        // Enhanced fallback suggestions
        generateFallbackSuggestions();
      }
    } catch (error) {
      console.error('Error generating AI suggestions:', error);
      generateFallbackSuggestions();
    } finally {
      setIsLoading(false);
    }
  }, [currentLine, currentLyrics, sectionType, context, creativityLevel, focusMode, filters]);

  // Generate intelligent fallback suggestions
  const generateFallbackSuggestions = () => {
    const words = currentLine.toLowerCase().split(' ');
    const lastWord = words[words.length - 1];
    
    const fallbackSuggestions: LyricSuggestion[] = [
      {
        id: 'fb1',
        type: 'completion',
        text: generateRhymingSuggestion(lastWord),
        confidence: 0.75,
        reasoning: "Generated rhyming continuation based on last word pattern",
        context: sectionType,
        tags: ['rhyme', 'continuation'],
        syllableCount: estimateSyllables(currentLine) + 4
      },
      {
        id: 'fb2',
        type: 'alternative',
        text: generateAlternativeLine(currentLine),
        confidence: 0.65,
        reasoning: "Alternative phrasing maintaining similar meaning and flow",
        context: sectionType,
        tags: ['alternative', 'rephrasing'],
        syllableCount: estimateSyllables(currentLine)
      },
      {
        id: 'fb3',
        type: 'structure',
        text: generateStructuralSuggestion(sectionType),
        confidence: 0.80,
        reasoning: `Structural continuation appropriate for ${sectionType} section`,
        context: sectionType,
        tags: ['structure', sectionType],
        syllableCount: 8
      }
    ];

    setSuggestions(fallbackSuggestions);
  };

  // Helper functions for fallback generation
  const generateRhymingSuggestion = (word: string): string => {
    const rhymePatterns: { [key: string]: string[] } = {
      'night': ['bright', 'light', 'sight', 'right', 'fight'],
      'day': ['way', 'say', 'play', 'stay', 'away'],
      'love': ['above', 'dove', 'shove', 'glove', 'thereof'],
      'heart': ['start', 'part', 'art', 'smart', 'apart'],
      'time': ['rhyme', 'climb', 'prime', 'sublime', 'chime']
    };

    const rhymes = rhymePatterns[word] || ['flowing', 'going', 'showing', 'knowing'];
    const selectedRhyme = rhymes[Math.floor(Math.random() * rhymes.length)];
    
    return `And everything feels ${selectedRhyme}`;
  };

  const generateAlternativeLine = (line: string): string => {
    const alternatives = [
      line.replace(/I /g, 'We ').replace(/my /g, 'our '),
      line.replace(/will /g, 'might ').replace(/can /g, 'could '),
      line.replace(/never /g, 'always ').replace(/nothing /g, 'everything ')
    ];
    
    return alternatives[Math.floor(Math.random() * alternatives.length)] || line;
  };

  const generateStructuralSuggestion = (section: string): string => {
    const patterns: { [key: string]: string[] } = {
      verse: [
        "Walking through the memories of yesterday",
        "Every step I take leads me further away",
        "In the silence, I can hear your voice again"
      ],
      chorus: [
        "This is where we rise above it all",
        "Breaking free from everything we know",
        "Nothing's gonna stop us now"
      ],
      bridge: [
        "And if we fall, we'll fall together",
        "Through the storm, we'll find our way",
        "This moment changes everything"
      ]
    };

    const sectionPatterns = patterns[section] || patterns.verse;
    return sectionPatterns[Math.floor(Math.random() * sectionPatterns.length)];
  };

  const estimateSyllables = (text: string): number => {
    return text.toLowerCase().replace(/[^a-z]/g, '').replace(/[aeiou]{2,}/g, 'a').match(/[aeiou]/g)?.length || 1;
  };

  // Auto-generate suggestions when context changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (currentLine.length > 3) {
        generateSuggestions();
      }
    }, 500); // Debounce to avoid too many requests

    return () => clearTimeout(timeoutId);
  }, [currentLine, generateSuggestions]);

  // Handle suggestion selection and rating
  const handleSuggestionSelect = (suggestion: LyricSuggestion) => {
    setSuggestionHistory(prev => [suggestion, ...prev.slice(0, 49)]); // Keep last 50
    onSuggestionSelect(suggestion);
  };

  const rateSuggestion = (suggestionId: string, rating: 'positive' | 'negative') => {
    setSuggestions(prev => prev.map(s => 
      s.id === suggestionId ? { ...s, userRating: rating } : s
    ));
    
    // Update history as well
    setSuggestionHistory(prev => prev.map(s => 
      s.id === suggestionId ? { ...s, userRating: rating } : s
    ));
  };

  // Filter suggestions based on current filters
  const filteredSuggestions = suggestions.filter(suggestion => {
    if (!filters.types.includes(suggestion.type)) return false;
    if (suggestion.confidence < filters.minConfidence) return false;
    if (filters.emotionalTone.length > 0 && suggestion.emotion && 
        !filters.emotionalTone.includes(suggestion.emotion)) return false;
    if (!filters.includeUserRated && suggestion.userRating) return false;
    
    return true;
  });

  const SuggestionCard: React.FC<{ suggestion: LyricSuggestion }> = ({ suggestion }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card className={`
        cursor-pointer transition-all border-slate-700 
        ${suggestion.userRating === 'positive' ? 'bg-green-900/20 border-green-600' : 
          suggestion.userRating === 'negative' ? 'bg-red-900/20 border-red-600' : 
          'bg-slate-800/50 hover:bg-slate-700/50'}
      `}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Badge 
                variant="secondary" 
                className={getTypeColor(suggestion.type)}
              >
                {getTypeIcon(suggestion.type)}
                {suggestion.type}
              </Badge>
              <div className="flex items-center space-x-1">
                <Progress 
                  value={suggestion.confidence * 100} 
                  className="w-16 h-2" 
                />
                <span className="text-xs text-slate-400">
                  {Math.round(suggestion.confidence * 100)}%
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  rateSuggestion(suggestion.id, 'positive');
                }}
                className={suggestion.userRating === 'positive' ? 'text-green-400' : ''}
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  rateSuggestion(suggestion.id, 'negative');
                }}
                className={suggestion.userRating === 'negative' ? 'text-red-400' : ''}
              >
                <ThumbsDown className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(suggestion.text);
                }}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <div 
            className="space-y-2"
            onClick={() => handleSuggestionSelect(suggestion)}
          >
            <p className="text-slate-200 font-medium leading-relaxed">
              {suggestion.text}
            </p>
            
            <p className="text-xs text-slate-400 italic">
              {suggestion.reasoning}
            </p>

            <div className="flex flex-wrap gap-1">
              {suggestion.tags.map((tag, index) => (
                <Badge 
                  key={index} 
                  variant="outline" 
                  className="text-xs px-1 py-0"
                >
                  {tag}
                </Badge>
              ))}
              {suggestion.syllableCount && (
                <Badge variant="outline" className="text-xs px-1 py-0">
                  {suggestion.syllableCount} syllables
                </Badge>
              )}
              {suggestion.emotion && (
                <Badge variant="outline" className="text-xs px-1 py-0">
                  {suggestion.emotion}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const getTypeIcon = (type: string) => {
    const icons = {
      completion: <ChevronRight className="h-3 w-3 mr-1" />,
      rhyme: <Music className="h-3 w-3 mr-1" />,
      alternative: <RefreshCw className="h-3 w-3 mr-1" />,
      structure: <Hash className="h-3 w-3 mr-1" />,
      melody: <Mic className="h-3 w-3 mr-1" />,
      concept: <Lightbulb className="h-3 w-3 mr-1" />
    };
    return icons[type as keyof typeof icons] || <Sparkles className="h-3 w-3 mr-1" />;
  };

  const getTypeColor = (type: string) => {
    const colors = {
      completion: 'bg-blue-600',
      rhyme: 'bg-purple-600',
      alternative: 'bg-orange-600',
      structure: 'bg-green-600',
      melody: 'bg-pink-600',
      concept: 'bg-yellow-600'
    };
    return colors[type as keyof typeof colors] || 'bg-slate-600';
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-400" />
              <span>Smart AI Suggestions</span>
              {isLoading && <RefreshCw className="h-4 w-4 animate-spin text-purple-400" />}
            </CardTitle>
            
            <div className="flex items-center space-x-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Creativity Level</label>
                      <Slider
                        value={[creativityLevel]}
                        onValueChange={([value]) => setCreativityLevel(value)}
                        max={1}
                        step={0.1}
                        className="mt-2"
                      />
                      <div className="text-xs text-slate-500 mt-1">
                        {creativityLevel < 0.3 ? 'Conservative' : 
                         creativityLevel < 0.7 ? 'Balanced' : 'Creative'}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Focus Mode</label>
                      <Select value={focusMode} onValueChange={(value: any) => setFocusMode(value)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="balanced">Balanced</SelectItem>
                          <SelectItem value="rhyme">Rhyme Focus</SelectItem>
                          <SelectItem value="meaning">Meaning Focus</SelectItem>
                          <SelectItem value="flow">Flow Focus</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Min Confidence</label>
                      <Slider
                        value={[filters.minConfidence]}
                        onValueChange={([value]) => setFilters(prev => ({ ...prev, minConfidence: value }))}
                        max={1}
                        step={0.1}
                        className="mt-2"
                      />
                      <div className="text-xs text-slate-500 mt-1">
                        {Math.round(filters.minConfidence * 100)}%
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={generateSuggestions}
                disabled={isLoading}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="suggestions" className="flex items-center space-x-1">
                <Sparkles className="h-4 w-4" />
                <span>Suggestions</span>
              </TabsTrigger>
              <TabsTrigger value="analysis" className="flex items-center space-x-1">
                <TrendingUp className="h-4 w-4" />
                <span>Analysis</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center space-x-1">
                <Star className="h-4 w-4" />
                <span>History</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="suggestions" className="mt-4">
              {filteredSuggestions.length > 0 ? (
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {filteredSuggestions.map((suggestion) => (
                      <SuggestionCard key={suggestion.id} suggestion={suggestion} />
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Start typing to get AI suggestions...</p>
                  <p className="text-sm mt-2">The AI will analyze your lyrics and provide contextual recommendations</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="analysis" className="mt-4">
              {analysis ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-slate-200 mb-2">Emotional Analysis</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-400">Sentiment:</span>
                          <Badge variant="outline">{analysis.sentiment}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-400">Complexity:</span>
                          <Progress value={analysis.complexity * 100} className="w-16 h-2" />
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-400">Coherence:</span>
                          <Progress value={analysis.coherence * 100} className="w-16 h-2" />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-slate-200 mb-2">Musical Analysis</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-400">Rhyme Scheme:</span>
                          <span className="text-sm font-mono">{analysis.rhymeScheme}</span>
                        </div>
                        {analysis.musicalKey && (
                          <div className="flex justify-between">
                            <span className="text-sm text-slate-400">Key:</span>
                            <span className="text-sm font-mono">{analysis.musicalKey}</span>
                          </div>
                        )}
                        {analysis.tempo && (
                          <div className="flex justify-between">
                            <span className="text-sm text-slate-400">Tempo:</span>
                            <span className="text-sm font-mono">{analysis.tempo} BPM</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-200 mb-2">Themes</h4>
                    <div className="flex flex-wrap gap-1">
                      {analysis.themes.map((theme, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {theme}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-200 mb-2">Emotional Tones</h4>
                    <div className="flex flex-wrap gap-1">
                      {analysis.emotionalTone.map((tone, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tone}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>AI analysis will appear here</p>
                  <p className="text-sm mt-2">Write some lyrics to get detailed analysis</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              {suggestionHistory.length > 0 ? (
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {suggestionHistory.slice(0, 20).map((suggestion) => (
                      <SuggestionCard key={suggestion.id} suggestion={suggestion} />
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No suggestion history yet</p>
                  <p className="text-sm mt-2">Used suggestions will appear here</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default SmartAISuggestions;