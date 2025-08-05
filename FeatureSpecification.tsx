import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";

export default function FeatureSpecification() {
  const featureCategories = [
    {
      id: "writing-environment",
      title: "1. Digital Writing Environment",
      description: "Immersive notebook-style interface mimicking physical songwriting tools",
      features: [
        {
          name: "Virtual Notebook Interface",
          priority: "MVP",
          platform: "All",
          description: "Page-flip UI with leather journal aesthetic, paper grain textures, and realistic page shadows",
          technical: "React page transitions with CSS animations, WebGL for realistic textures"
        },
        {
          name: "Indexed Tabs & Sections",
          priority: "MVP", 
          platform: "All",
          description: "Tag pages as Verse, Chorus, Bridge, or custom labels with quick navigation",
          technical: "Tab component with dynamic routing and section management"
        },
        {
          name: "Virtual Sticky Notes",
          priority: "Phase 2",
          platform: "All", 
          description: "Pin Post-it style notes for prompts, reminders, and quick ideas",
          technical: "Draggable components with position persistence"
        },
        {
          name: "Handwriting Recognition",
          priority: "Phase 2",
          platform: "Mobile/Tablet",
          description: "Convert handwritten lyrics to digital text using stylus or finger input",
          technical: "ML.js or cloud-based handwriting API integration"
        },
        {
          name: "Focus Mode",
          priority: "MVP",
          platform: "All",
          description: "Distraction-free fullscreen writing with typewriter sound effects",
          technical: "Fullscreen API with optional audio feedback"
        }
      ]
    },
    {
      id: "writing-assistance", 
      title: "2. Intelligent Writing Assistance",
      description: "Smart tools for rhyming, meter, syllable counting, and AI-powered suggestions",
      features: [
        {
          name: "Dynamic Rhyme Assistant",
          priority: "MVP",
          platform: "All",
          description: "Real-time rhyme suggestions with perfect, slant, and multisyllabic options",
          technical: "Natural language processing with rhyme dictionary API"
        },
        {
          name: "Syllable Counter & Meter Guide", 
          priority: "MVP",
          platform: "All",
          description: "Live syllable counting with stressed/unstressed pattern visualization",
          technical: "Phonetic analysis library with visual stress indicators"
        },
        {
          name: "Contextual Thesaurus",
          priority: "MVP", 
          platform: "All",
          description: "Inline synonym suggestions with emotional tone matching",
          technical: "WordNet API integration with sentiment analysis"
        },
        {
          name: "AI Creative Spark",
          priority: "Phase 2",
          platform: "All",
          description: "Theme-based prompts and line completions using current context",
          technical: "GPT API integration with custom songwriting training"
        },
        {
          name: "Lyric Mood Analysis",
          priority: "Phase 2",
          platform: "All", 
          description: "Real-time sentiment analysis with visual mood wheel",
          technical: "Sentiment analysis API with D3.js visualization"
        },
        {
          name: "Grammar & Flow Checker",
          priority: "Phase 2",
          platform: "Desktop",
          description: "Identify awkward phrasing and suggest natural improvements",
          technical: "NLP library with songwriting-specific grammar rules"
        }
      ]
    },
    {
      id: "music-integration",
      title: "3. Music Integration Capabilities", 
      description: "Seamless connection with DAWs, MIDI devices, and audio recording",
      features: [
        {
          name: "DAW Integration",
          priority: "Phase 2",
          platform: "Desktop",
          description: "Import MIDI clips and sync lyrics to bars/measures via ReWire",
          technical: "ReWire SDK integration with MIDI file parsing"
        },
        {
          name: "Chord Progression Assistant",
          priority: "MVP",
          platform: "All",
          description: "Generate chord suggestions based on key and mood selection",
          technical: "Music theory library with chord progression algorithms"
        },
        {
          name: "Audio Sketchpad", 
          priority: "MVP",
          platform: "All",
          description: "Record vocal melodies and play alongside lyrics",
          technical: "Web Audio API with audio recording and playback"
        },
        {
          name: "Text-to-Song Sketcher",
          priority: "Phase 3",
          platform: "Desktop",
          description: "Auto-generate simple melodies from lyric rhythm patterns",
          technical: "MIDI generation based on natural speech rhythm analysis"
        },
        {
          name: "Chord Diagram Generator",
          priority: "Phase 2", 
          platform: "All",
          description: "Visual chord fingerings that update with key changes",
          technical: "SVG-based chord diagram library with transposition logic"
        },
        {
          name: "Metronome & Timing",
          priority: "Phase 2",
          platform: "All",
          description: "Built-in metronome with BPM detection from audio imports",
          technical: "Web Audio API with beat detection algorithms"
        }
      ]
    },
    {
      id: "collaboration",
      title: "4. Collaboration & Version Management",
      description: "Real-time co-writing, version control, and feedback systems", 
      features: [
        {
          name: "Live Co-Writing",
          priority: "Phase 2",
          platform: "All",
          description: "Real-time collaborative editing with cursor tracking",
          technical: "WebSocket implementation with operational transformation"
        },
        {
          name: "Version Branching",
          priority: "Phase 2",
          platform: "All", 
          description: "Fork drafts into multiple versions with side-by-side comparison",
          technical: "Git-like versioning system with diff visualization"
        },
        {
          name: "Comment Threads",
          priority: "Phase 2",
          platform: "All",
          description: "Highlight lines for feedback with emoji reactions",
          technical: "Annotation system with threaded comments"
        },
        {
          name: "Permission Management",
          priority: "Phase 2",
          platform: "All",
          description: "Control edit/view/comment permissions for collaborators",
          technical: "Role-based access control with invitation system"
        },
        {
          name: "Change History",
          priority: "Phase 2",
          platform: "All",
          description: "Track all edits with rollback capability and author attribution",
          technical: "Event sourcing with timeline visualization"
        }
      ]
    },
    {
      id: "inspiration-tools",
      title: "5. Creative Inspiration Tools",
      description: "Mood boards, prompt generators, and idea management systems",
      features: [
        {
          name: "Visual Mood Boards",
          priority: "Phase 2", 
          platform: "All",
          description: "Pin images, color palettes, and YouTube clips to project vision boards",
          technical: "Drag-drop interface with media embedding APIs"
        },
        {
          name: "Prompt Generator",
          priority: "MVP",
          platform: "All", 
          description: "Categorized lyric prompts by genre, theme, and emotion",
          technical: "Curated prompt database with randomization algorithms"
        },
        {
          name: "Snippet Library",
          priority: "MVP",
          platform: "All",
          description: "Save and organize favorite phrases for reuse across projects",
          technical: "Tag-based organization with search functionality"
        },
        {
          name: "Daily Writing Challenges",
          priority: "Phase 2",
          platform: "All",
          description: "Themed prompts and constraints to spark creativity",
          technical: "Content management system with notification scheduling"
        },
        {
          name: "Inspiration Feed",
          priority: "Phase 3",
          platform: "All", 
          description: "Curated quotes, images, and music recommendations",
          technical: "Content aggregation with personalization algorithms"
        }
      ]
    },
    {
      id: "cross-platform",
      title: "6. Cross-Platform Functionality",
      description: "Seamless experience across desktop and mobile devices",
      features: [
        {
          name: "Cloud Sync",
          priority: "MVP",
          platform: "All",
          description: "Real-time synchronization across all devices",
          technical: "Cloud database with conflict resolution"
        },
        {
          name: "Offline Mode",
          priority: "MVP",
          platform: "Mobile",
          description: "Full functionality without internet with auto-sync when connected",
          technical: "Service worker with local storage and sync queues"
        },
        {
          name: "Mobile Quick Capture",
          priority: "MVP",
          platform: "Mobile",
          description: "Voice-to-text, quick templates, and gesture navigation",
          technical: "Speech recognition API with optimized mobile UI"
        },
        {
          name: "Desktop Power Tools",
          priority: "Phase 2",
          platform: "Desktop",
          description: "Advanced features like plugin support and complex workflows",
          technical: "Electron app with plugin architecture"
        },
        {
          name: "Responsive Design",
          priority: "MVP",
          platform: "All",
          description: "Adaptive UI that works on tablets, phones, and desktops",
          technical: "CSS Grid and Flexbox with breakpoint optimization"
        }
      ]
    },
    {
      id: "export-sharing",
      title: "7. Export & Sharing Options", 
      description: "Multiple output formats for different use cases",
      features: [
        {
          name: "Professional Songbook Export",
          priority: "MVP",
          platform: "All",
          description: "Print-ready PDFs with chord charts and custom formatting",
          technical: "PDF generation library with LaTeX-quality typography"
        },
        {
          name: "Social Sharing Links",
          priority: "Phase 2",
          platform: "All",
          description: "Shareable read-only previews with embedded audio",
          technical: "Static site generation with audio player integration"
        },
        {
          name: "Lead Sheet Generation",
          priority: "Phase 2", 
          platform: "Desktop",
          description: "Standard music notation with lyrics underneath",
          technical: "Music notation library (VexFlow) with lyric alignment"
        },
        {
          name: "Karaoke File Export",
          priority: "Phase 3",
          platform: "All",
          description: "Generate CDG files with synchronized lyrics",
          technical: "CDG format specification with timing data"
        },
        {
          name: "Demo Package Builder",
          priority: "Phase 2",
          platform: "All",
          description: "Bundle lyrics, audio, and chord charts into pitch packages",
          technical: "ZIP file generation with metadata embedding"
        }
      ]
    },
    {
      id: "accessibility",
      title: "8. Accessibility & Customization",
      description: "Inclusive features accommodating different user needs",
      features: [
        {
          name: "Theme Customization",
          priority: "MVP",
          platform: "All", 
          description: "Light, dark, high contrast, and vintage themes with font scaling",
          technical: "CSS custom properties with system preference detection"
        },
        {
          name: "Voice Navigation",
          priority: "Phase 2",
          platform: "All",
          description: "Complete voice control for hands-free writing",
          technical: "Speech recognition with command mapping"
        },
        {
          name: "Screen Reader Support",
          priority: "MVP",
          platform: "All",
          description: "Full ARIA implementation with semantic HTML structure",
          technical: "WCAG 2.1 AA compliance with assistive technology testing"
        },
        {
          name: "Keyboard-Only Navigation",
          priority: "MVP",
          platform: "Desktop",
          description: "Vim-style shortcuts and complete keyboard control",
          technical: "Key binding system with customizable shortcuts"
        },
        {
          name: "Dyslexia-Friendly Features",
          priority: "Phase 2",
          platform: "All",
          description: "OpenDyslexic font, line spacing, and color overlays",
          technical: "Typography optimization with reading assistance tools"
        }
      ]
    },
    {
      id: "engagement",
      title: "9. Engagement & Productivity Features",
      description: "Gamification and progress tracking for consistent writing habits",
      features: [
        {
          name: "Writing Streaks & Goals",
          priority: "Phase 2",
          platform: "All",
          description: "Daily line counts, weekly song goals, and achievement badges",
          technical: "Progress tracking with local storage and cloud backup"
        },
        {
          name: "Lyric Sprint Mode", 
          priority: "Phase 2",
          platform: "All",
          description: "Timed free-writing sessions with edit restrictions",
          technical: "Timer implementation with keystroke logging"
        },
        {
          name: "Progress Analytics",
          priority: "Phase 2",
          platform: "All",
          description: "Writing patterns, productivity insights, and growth tracking",
          technical: "Data visualization with chart libraries"
        },
        {
          name: "Adaptive Goal Coach",
          priority: "Phase 3",
          platform: "All",
          description: "AI-powered suggestions to maintain writing momentum",
          technical: "Machine learning model for habit formation"
        },
        {
          name: "Community Challenges",
          priority: "Phase 3",
          platform: "All",
          description: "Monthly themes and collaborative writing events",
          technical: "Event management system with leaderboards"
        }
      ]
    },
    {
      id: "extensibility", 
      title: "10. Extensibility & Advanced Features",
      description: "Plugin architecture and power-user tools for customization",
      features: [
        {
          name: "Plugin API",
          priority: "Phase 3",
          platform: "Desktop",
          description: "Third-party extensions for rhyme engines, grammar checkers",
          technical: "JavaScript sandbox with secure API endpoints"
        },
        {
          name: "Scripting Console",
          priority: "Phase 3",
          platform: "Desktop", 
          description: "JavaScript automation for batch operations and custom workflows",
          technical: "Safe JavaScript execution environment"
        },
        {
          name: "Custom Templates",
          priority: "Phase 2",
          platform: "All",
          description: "User-created song structures and formatting templates",
          technical: "Template engine with schema validation"
        },
        {
          name: "API Integration Hub",
          priority: "Phase 3",
          platform: "All",
          description: "Connect external services like Spotify, Genius, MusicBrainz",
          technical: "OAuth2 implementation with rate limiting"
        },
        {
          name: "Workflow Automation",
          priority: "Phase 3", 
          platform: "Desktop",
          description: "Zapier-style automation for repetitive tasks",
          technical: "Visual workflow builder with trigger system"
        }
      ]
    }
  ];

  const priorityColors = {
    "MVP": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    "Phase 2": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300", 
    "Phase 3": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
  };

  const platformColors = {
    "All": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    "Desktop": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
    "Mobile": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
    "Mobile/Tablet": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Songwriting Application
          </h1>
          <h2 className="mb-2">Comprehensive Feature Specification</h2>
          <p className="text-muted-foreground max-w-3xl mx-auto">
            A detailed roadmap for building an innovative, cross-platform songwriting and lyric composition 
            application that serves both amateur and professional musicians.
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Executive Overview</TabsTrigger>
            <TabsTrigger value="features">Feature Details</TabsTrigger>
            <TabsTrigger value="roadmap">Implementation Roadmap</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featureCategories.map((category) => (
                <Card key={category.id} className="h-full">
                  <CardHeader>
                    <CardTitle className="text-lg">{category.title}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Features:</span>
                        <Badge variant="secondary">{category.features.length}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">MVP Features:</span>
                        <Badge variant="outline">
                          {category.features.filter(f => f.priority === "MVP").length}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="features">
            <ScrollArea className="h-[800px]">
              <div className="space-y-8">
                {featureCategories.map((category) => (
                  <Card key={category.id}>
                    <CardHeader>
                      <CardTitle>{category.title}</CardTitle>
                      <CardDescription>{category.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        {category.features.map((feature, index) => (
                          <div key={index} className="border rounded-lg p-4 space-y-3">
                            <div className="flex items-start justify-between">
                              <h4 className="font-medium">{feature.name}</h4>
                              <div className="flex gap-2">
                                <Badge className={priorityColors[feature.priority]}>
                                  {feature.priority}
                                </Badge>
                                <Badge className={platformColors[feature.platform]}>
                                  {feature.platform}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-muted-foreground">{feature.description}</p>
                            <div className="bg-muted p-3 rounded text-sm">
                              <span className="font-medium">Technical Implementation: </span>
                              {feature.technical}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="roadmap">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Development Phases</CardTitle>
                  <CardDescription>
                    Recommended implementation timeline with feature prioritization
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Badge className={priorityColors["MVP"]}>MVP Phase</Badge>
                        Core Foundation (Months 1-6)
                      </h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                        <li>Virtual notebook interface with basic page navigation</li>
                        <li>Real-time rhyme assistance and syllable counting</li>
                        <li>Audio recording and playback capabilities</li>
                        <li>Cloud sync and offline mode for mobile</li>
                        <li>Basic export functionality (PDF, text)</li>
                        <li>Responsive design and accessibility foundation</li>
                      </ul>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Badge className={priorityColors["Phase 2"]}>Phase 2</Badge>
                        Enhanced Collaboration (Months 7-12)
                      </h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                        <li>Real-time collaborative editing with version control</li>
                        <li>Advanced music integration (DAW sync, chord diagrams)</li>
                        <li>Mood boards and enhanced inspiration tools</li>
                        <li>Gamification features and progress tracking</li>
                        <li>Professional export formats and sharing</li>
                        <li>Voice navigation and enhanced accessibility</li>
                      </ul>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Badge className={priorityColors["Phase 3"]}>Phase 3</Badge>
                        Advanced Features (Months 13-18)
                      </h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                        <li>Plugin architecture and scripting console</li>
                        <li>AI co-writing and advanced text generation</li>
                        <li>Community features and collaborative challenges</li>
                        <li>Advanced music notation and MIDI generation</li>
                        <li>Third-party API integrations</li>
                        <li>Workflow automation and power-user tools</li>
                      </ul>
                    </div>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-950 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Technical Architecture Recommendations</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li><strong>Frontend:</strong> React/Next.js with TypeScript for web, React Native for mobile</li>
                      <li><strong>Backend:</strong> Node.js with Express, PostgreSQL database, Redis for caching</li>
                      <li><strong>Real-time:</strong> WebSocket implementation with Socket.io for collaboration</li>
                      <li><strong>Cloud:</strong> AWS/Azure with CDN for global performance</li>
                      <li><strong>Audio:</strong> Web Audio API, FFmpeg for processing, cloud storage for files</li>
                      <li><strong>ML/AI:</strong> TensorFlow.js for client-side, OpenAI API for advanced features</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}