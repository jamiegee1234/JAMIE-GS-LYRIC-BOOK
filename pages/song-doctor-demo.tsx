import React, { useState } from 'react';
import SongDoctor from '../ui/SongDoctor';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Music, 
  Mic, 
  Play, 
  Pause, 
  Save, 
  Edit3, 
  Brain,
  Target,
  TrendingUp,
  Sparkles,
  Lightbulb,
  Stethoscope
} from 'lucide-react';

export default function SongDoctorDemo() {
  const [lyrics, setLyrics] = useState(`[Verse 1]
In the shadows of the night, where the stars align
I'm searching for a sign, something to call mine
The echoes of your voice, they haunt my mind
But I can't seem to find, what I left behind

[Chorus]
Your love is like lightning, striking through my soul
Every time you're near me, I lose control
In the heat of the moment, when the world stands still
I can feel your heartbeat, and I always will

[Verse 2]
Through the storm and the rain, I'll find my way
Every step that I take, brings me closer to you
The memories we made, they light up the dark
In this journey of love, you're my guiding spark

[Bridge]
When the world feels heavy, and the road seems long
I remember your smile, and I carry on
In the darkest moments, you're my shining light
You make everything right, you make everything right`);

  const [currentSection, setCurrentSection] = useState('verse1');
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="flex h-screen">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Music className="w-8 h-8 text-blue-600" />
                  Lyric Writer
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Write your lyrics with AI-powered feedback from Song Doctor
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline" size="sm">
                  <Play className="w-4 h-4 mr-2" />
                  Preview
                </Button>
                <Button size="sm">
                  <Brain className="w-4 h-4 mr-2" />
                  Analyze
                </Button>
              </div>
            </div>
          </div>

          {/* Writing Area */}
          <div className="flex-1 p-6">
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Lyrics Editor */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Edit3 className="w-5 h-5" />
                        Lyrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">Verse 1</Badge>
                          <Badge variant="outline">Chorus</Badge>
                          <Badge variant="outline">Verse 2</Badge>
                          <Badge variant="outline">Bridge</Badge>
                        </div>
                        <Textarea
                          value={lyrics}
                          onChange={(e) => setLyrics(e.target.value)}
                          placeholder="Write your lyrics here..."
                          className="min-h-[400px] text-lg leading-relaxed font-mono"
                        />
                        <div className="flex items-center justify-between text-sm text-slate-500">
                          <span>Words: {lyrics.split(/\s+/).length}</span>
                          <span>Lines: {lyrics.split('\n').length}</span>
                          <span>Characters: {lyrics.length}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Stats */}
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        Quick Stats
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Structure</span>
                        <Badge variant="secondary">Good</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Rhyme</span>
                        <Badge variant="secondary">Good</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Flow</span>
                        <Badge variant="secondary">Good</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Singability</span>
                        <Badge variant="secondary">Good</Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Recent Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5" />
                          <div>
                            <p className="text-xs font-medium">Extend Verse 2</p>
                            <p className="text-xs text-slate-500">Add 2 more lines for better balance</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5" />
                          <div>
                            <p className="text-xs font-medium">Add Internal Rhymes</p>
                            <p className="text-xs text-slate-500">Include more internal rhymes in chorus</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5" />
                          <div>
                            <p className="text-xs font-medium">Simplify Fast Sections</p>
                            <p className="text-xs text-slate-500">Use simpler vocabulary</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Style Adjustments
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs">Anthemic</span>
                          <span className="text-xs text-slate-500">60%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs">Intimate</span>
                          <span className="text-xs text-slate-500">40%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs">Commercial</span>
                          <span className="text-xs text-slate-500">70%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Song Doctor Sidebar */}
        <SongDoctor />
      </div>

      {/* Feature Highlights */}
      <div className="p-6 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">
            Song Doctor Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Stethoscope className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                AI-Powered Analysis
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Comprehensive analysis of structure, rhyme, flow, singability, and emotional impact with actionable suggestions.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Smart Suggestions
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Context-aware recommendations with implementation examples and impact ratings to improve your songwriting.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Style Sliders
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                "Make it more [X]" sliders for anthemic, intimate, UK slang, commercial, and artistic adjustments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 