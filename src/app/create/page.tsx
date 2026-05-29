"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Card, CardContent } from "@/components/ui/card"
import { GenerationProgress } from "@/components/studio/generation-progress"
import { ImageStudio } from "@/components/studio/image-studio"
import { VideoStudio } from "@/components/studio/video-studio"
import { AudioStudio } from "@/components/studio/audio-studio"
import { ExportStudio } from "@/components/studio/export-studio"
import { PreviewPlayer } from "@/components/preview/preview-player"
import { motion, AnimatePresence } from "framer-motion"
import type { StoryResult, CharacterProfile, CinematicStyle, RenderJob } from "@/lib/services/types"
import {
  Sparkles, Wand2, Image, Video, Music, Subtitles, Film,
  ArrowRight, Check, AlertCircle, Clock, RefreshCw, ChevronDown, ChevronUp, Zap, Download,
} from "lucide-react"

const genres = [
  "Sci-Fi", "Fantasy", "Action", "Drama", "Thriller",
  "Romance", "Horror", "Comedy", "Adventure", "Anime",
  "Cyberpunk", "Superhero",
]

const styles = [
  { id: "cinematic", label: "Cinematic", desc: "Film-quality visuals" },
  { id: "anime", label: "Anime", desc: "Japanese animation" },
  { id: "cyberpunk", label: "Cyberpunk", desc: "Neon-noir aesthetic" },
  { id: "noir", label: "Film Noir", desc: "Dark monochrome" },
  { id: "photorealistic", label: "Realistic", desc: "Life-like quality" },
  { id: "webtoon", label: "Webtoon", desc: "Comic style" },
]

const steps = [
  { icon: Sparkles, label: "Story" },
  { icon: Image, label: "Scenes" },
  { icon: Video, label: "Video" },
  { icon: Music, label: "Audio" },
  { icon: Subtitles, label: "Subtitles" },
  { icon: Film, label: "Export" },
]

const SCENE_COUNT_PRESETS = [5, 10, 50, 100, 1000, 10000, 100000]
const SCENES_PER_PAGE = 50

export default function CreateMovie() {
  const [step, setStep] = useState(0)
  const [title, setTitle] = useState("")
  const [genre, setGenre] = useState("")
  const [style, setStyle] = useState("")
  const [concept, setConcept] = useState("")
  const [sceneCount, setSceneCount] = useState(5)
  const [generating, setGenerating] = useState(false)
  const [renderJobId, setRenderJobId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [story, setStory] = useState<StoryResult | null>(null)
  const [totalScenes, setTotalScenes] = useState(0)
  const [scenesLoaded, setScenesLoaded] = useState(0)
  const [genPhase, setGenPhase] = useState("")
  const [genProgress, setGenProgress] = useState(0)
  const [expandedScenes, setExpandedScenes] = useState<Set<number>>(new Set())
  const [scenePage, setScenePage] = useState(0)
  const abortRef = useRef<AbortController | null>(null)

  const handleGenerate = async () => {
    setGenerating(true)
    setError(null)
    setGenPhase("Starting generation...")
    setGenProgress(0)
    setStory(null)
    setScenesLoaded(0)
    setTotalScenes(0)
    setScenePage(0)
    const controller = new AbortController()
    abortRef.current = controller
    try {
      const response = await fetch("/api/story/generate?mock=true", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, genre, style, concept, refine: true, sceneCount }),
        signal: controller.signal,
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const json = await response.json()
      if (!json.success) throw new Error(json.error || "Generation failed")
      const result = json.data as StoryResult & { totalScenes?: number }
      setGenPhase("Complete!")
      setGenProgress(100)
      setStory(result)
      setScenesLoaded(result.scenes.length)
      setTotalScenes(result.scenes.length)
      setTimeout(() => { setStep(1); setGenerating(false) }, 300)
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return
      setError(err instanceof Error ? err.message : "Generation failed")
      setGenerating(false)
    } finally {
      abortRef.current = null
    }
  }

  const mapCharacters = (chars: { name: string; gender: string; age: string; appearance: string; personality: string; role: string }[]): CharacterProfile[] =>
    chars.map(c => ({
      id: c.name.toLowerCase().replace(/\s+/g, "_"),
      projectId: "",
      name: c.name,
      gender: c.gender,
      age: c.age,
      appearance: c.appearance,
      personality: c.personality,
      role: c.role,
      background: "",
      arc: "",
      referenceImageUrl: undefined,
      styleReferenceUrl: undefined,
      faceEmbedding: undefined,
      consistencyConfig: { ipAdapterWeight: 0.85, faceSwapEnabled: true, referenceStrength: 0.6 },
    }))

  const toggleScene = (num: number) => {
    setExpandedScenes(prev => {
      const next = new Set(prev)
      if (next.has(num)) next.delete(num); else next.add(num)
      return next
    })
  }

  const displayedScenes = story?.scenes?.slice(scenePage * SCENES_PER_PAGE, (scenePage + 1) * SCENES_PER_PAGE) || []
  const totalPages = Math.ceil((story?.scenes?.length || 0) / SCENES_PER_PAGE)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted mb-3 border border-neon/20">
          <Zap className="w-3 h-3 text-neon" />
          SEMI-AUTO MODE
        </div>
        <h1 className="text-3xl font-bold text-gradient-neon">Create with AI</h1>
        <p className="text-muted mt-1">AI generates story, scenes, visuals, audio — you refine the details</p>
      </motion.div>

      <div className="hidden md:flex items-center justify-between mb-10">
        {steps.map((s, i) => (
          <div key={s.label} className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              i <= step ? "bg-neon text-black" : "bg-surface-lighter text-muted"
            }`}>
              {i < step ? <Check className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
            </div>
            <span className={`text-sm hidden sm:block ${i <= step ? "text-foreground" : "text-muted"}`}>{s.label}</span>
            {i < steps.length - 1 && <div className={`w-8 md:w-12 h-0.5 mx-1 md:mx-2 ${i < step ? "bg-neon" : "bg-border"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && !generating && (
          <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
            <GlassCard>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Movie Title</label>
                  <input
                    placeholder="Enter your movie title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-surface-lighter text-foreground placeholder:text-muted focus:border-neon/50 focus:shadow-[0_0_15px_rgba(0,240,255,0.05)] outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Genre</label>
                  <div className="flex flex-wrap gap-2">
                    {genres.map((g) => (
                      <button
                        key={g} onClick={() => setGenre(g)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                          genre === g ? "bg-neon/20 text-neon border border-neon/50" : "bg-surface-lighter text-muted hover:text-foreground border border-border"
                        }`}
                      >{g}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Visual Style</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {styles.map((s) => (
                      <button
                        key={s.id} onClick={() => setStyle(s.id)}
                        className={`p-4 rounded-xl text-left transition-all border ${
                          style === s.id ? "bg-neon-purple/20 border-neon-purple/50" : "bg-surface-lighter border-border hover:border-muted"
                        }`}
                      >
                        <div className="text-sm font-medium">{s.label}</div>
                        <div className="text-xs text-muted mt-0.5">{s.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Number of Scenes</label>
                  <div className="flex flex-wrap items-center gap-3">
                    {SCENE_COUNT_PRESETS.map((n) => (
                      <button
                        key={n} onClick={() => setSceneCount(n)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all border ${
                          sceneCount === n ? "bg-neon/20 text-neon border-neon/50" : "bg-surface-lighter text-muted border-border hover:text-foreground"
                        }`}
                      >{n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : n}</button>
                    ))}
                    <input
                      type="number" min={1} max={100000}
                      value={sceneCount}
                      onChange={(e) => setSceneCount(Math.min(100000, Math.max(1, parseInt(e.target.value) || 1)))}
                      className="w-20 px-3 py-1.5 rounded-lg border border-border bg-surface-lighter text-foreground text-xs font-mono text-center outline-none focus:border-neon/50"
                    />
                  </div>
                  <div className="mt-2">
                    <input
                      type="range" min={1} max={100000} value={sceneCount}
                      onChange={(e) => setSceneCount(parseInt(e.target.value))}
                      className="w-full h-1.5 rounded-full appearance-none bg-surface-lighter accent-neon cursor-pointer"
                      style={{ accentColor: "#00f0ff" }}
                    />
                    <div className="flex justify-between text-[10px] text-muted mt-0.5">
                      <span>1</span>
                      <span>25K</span>
                      <span>50K</span>
                      <span>75K</span>
                      <span>100K</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-2">Story Concept</label>
                  <textarea
                    placeholder="Describe your movie idea..."
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-surface-lighter text-foreground placeholder:text-muted resize-none focus:border-neon/50 focus:shadow-[0_0_15px_rgba(0,240,255,0.05)] outline-none transition-all"
                  />
                </div>
                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </div>
                )}
                <Button size="lg" className="w-full gap-2 bg-gradient-to-r from-neon to-neon-purple text-black font-bold" onClick={handleGenerate} loading={generating} disabled={!title || !genre || !style || !concept}>
                  <Wand2 className="w-5 h-5" />
                  Generate {sceneCount > 5 ? `${sceneCount} ` : ""}Story & Scenes
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {step === 0 && generating && (
          <motion.div key="generating" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="py-16">
            <GenerationProgress phase={genPhase} progress={genProgress} />
            {totalScenes > 0 && (
              <p className="text-center text-xs text-muted mt-4">
                Scenes received: {scenesLoaded} / {totalScenes}
              </p>
            )}
          </motion.div>
        )}

        {step === 1 && story && (
          <motion.div key="story" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <GlassCard>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-5 h-5 text-neon" />
                    <span className="text-xs font-medium text-neon uppercase tracking-wider">AI Generated</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gradient-neon">{story.title}</h2>
                  <div className="flex items-center gap-3 text-sm text-muted mt-1">
                    <span className="px-2 py-0.5 bg-neon/20 text-neon rounded text-xs font-medium">{story.genre}</span>
                    <span>{(story.scenes?.length || totalScenes).toLocaleString()} scenes</span>
                    <span>{story.style}</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="gap-1" onClick={handleGenerate} loading={generating}>
                  <RefreshCw className="w-4 h-4" />
                  Regenerate
                </Button>
              </div>
              <p className="text-muted italic border-l-2 border-neon pl-4 py-2 mb-6">{story.logline}</p>
              <p className="text-sm text-foreground/80 mb-6 leading-relaxed">{story.synopsis}</p>
              {story.characters && story.characters.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">Characters</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {story.characters.map((char) => (
                      <Card key={char.name} className="hover:border-neon/30 transition-all">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-neon-purple/20 flex items-center justify-center flex-shrink-0">
                              <span className="text-neon-purple font-bold text-sm">{char.name[0]}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium">{char.name}</p>
                              <p className="text-xs text-muted">{char.role} &middot; {char.gender}, {char.age}</p>
                              <p className="text-xs text-foreground/60 mt-1 line-clamp-2">{char.appearance}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-muted uppercase tracking-wider">
                  Scenes <span className="text-xs font-normal lowercase">({(story.scenes?.length || 0).toLocaleString()} total)</span>
                </h3>
                {totalPages > 1 && (
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <button onClick={() => setScenePage(p => Math.max(0, p - 1))} disabled={scenePage === 0}
                      className="px-2 py-1 rounded bg-surface-lighter border border-border disabled:opacity-30 hover:text-foreground transition-all">Prev</button>
                    <span className="font-mono">{scenePage + 1} / {totalPages}</span>
                    <button onClick={() => setScenePage(p => Math.min(totalPages - 1, p + 1))} disabled={scenePage >= totalPages - 1}
                      className="px-2 py-1 rounded bg-surface-lighter border border-border disabled:opacity-30 hover:text-foreground transition-all">Next</button>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                {displayedScenes.map((scene) => (
                  <Card key={scene.number} className="hover:border-neon/20 transition-all">
                    <CardContent className="p-0">
                      <button onClick={() => toggleScene(scene.number)} className="w-full flex items-center justify-between p-4 text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-neon/20 flex items-center justify-center text-sm font-bold text-neon flex-shrink-0">{scene.number}</div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate max-w-[300px]">{scene.title}</p>
                            <div className="flex items-center gap-2 text-xs text-muted">
                              <Clock className="w-3 h-3" />{scene.duration}s
                              <span className="text-foreground/40">|</span>
                              {scene.cameraMovement}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-surface-lighter rounded text-xs text-muted">{scene.mood}</span>
                          {expandedScenes.has(scene.number) ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
                        </div>
                      </button>
                      {expandedScenes.has(scene.number) && (
                        <div className="px-4 pb-4 pt-0 space-y-3 border-t border-border">
                          <div className="pt-3">
                            <p className="text-xs text-muted font-medium mb-1">Script</p>
                            <p className="text-sm text-foreground/80">{scene.script}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted font-medium mb-1">AI Visual Prompt</p>
                            <div className="p-3 rounded-lg bg-surface text-xs text-muted font-mono leading-relaxed max-h-32 overflow-y-auto">{scene.visualPrompt}</div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-1 rounded bg-surface-light text-xs text-muted">{scene.cameraMovement}</span>
                            <span className="px-2 py-1 rounded bg-surface-light text-xs text-muted">{scene.lighting}</span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4 text-xs text-muted">
                  <button onClick={() => setScenePage(p => Math.max(0, p - 1))} disabled={scenePage === 0}
                    className="px-3 py-1.5 rounded-lg bg-surface-lighter border border-border disabled:opacity-30 hover:text-foreground transition-all">Previous</button>
                  <span className="font-mono px-3">{scenePage + 1} / {totalPages}</span>
                  <button onClick={() => setScenePage(p => Math.min(totalPages - 1, p + 1))} disabled={scenePage >= totalPages - 1}
                    className="px-3 py-1.5 rounded-lg bg-surface-lighter border border-border disabled:opacity-30 hover:text-foreground transition-all">Next</button>
                </div>
              )}
              {story.scenes?.every(s => s.visualPrompt) && (
                <div className="flex justify-end mt-6">
                  <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black" onClick={() => setStep(2)}>
                    Continue to Image Generation <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </GlassCard>
          </motion.div>
        )}

        {step === 2 && story && (
          <motion.div key="images" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <ImageStudio scenes={story.scenes} characters={mapCharacters(story.characters)} style={story.style as CinematicStyle}
              onComplete={(results) => { console.log("Images:", results.length) }} />
            <div className="flex justify-end">
              <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black" onClick={() => setStep(3)}>
                Continue to Video <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && story && (
          <motion.div key="video" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <VideoStudio scenes={story.scenes} imageUrls={{}} style={story.style as CinematicStyle} />
            <div className="flex justify-end">
              <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black" onClick={() => setStep(4)}>
                Continue to Audio <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 4 && story && (
          <motion.div key="audio" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <AudioStudio scenes={story.scenes} characters={story.characters} genre={story.genre} />
            <div className="flex justify-end">
              <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black" onClick={() => setStep(5)}>
                Continue to Export <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 5 && story && (
          <motion.div key="export" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <ExportStudio projectTitle={story.title} sceneCount={story.scenes.length} totalDuration={story.scenes.reduce((a, s) => a + (s.duration || 5), 0)}
              onComplete={(job) => { if (job.status === "completed") setRenderJobId(job.id) }} />
            <div className="flex justify-end">
              <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black" onClick={() => setStep(6)}>
                Finished <Check className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 6 && story && (
          <motion.div key="finished" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
            <GlassCard>
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-neon-green/20 flex items-center justify-center">
                <Check className="w-10 h-10 text-neon-green" />
              </div>
              <h2 className="text-3xl font-bold text-gradient-neon mb-2">{story.title}</h2>
              <p className="text-muted text-lg mb-2">Your movie is complete!</p>
              <p className="text-muted text-sm mb-4">{(story.scenes?.length || totalScenes).toLocaleString()} scenes · {story.genre} · {story.style}</p>
              {renderJobId && (
                <div className="max-w-lg mx-auto mb-6">
                  <PreviewPlayer
                    src={`/api/download/${renderJobId}`}
                    downloadUrl={`/api/download/${renderJobId}`}
                    className="w-full aspect-video rounded-xl"
                    controls
                  />
                </div>
              )}
              <div className="flex gap-4 justify-center flex-wrap">
                {renderJobId && (
                  <a href={`/api/download/${renderJobId}`} download
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neon text-black font-semibold text-sm hover:opacity-90 transition-all">
                    <Download className="w-4 h-4" />
                    Download MP4
                  </a>
                )}
                <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black" onClick={() => window.location.href = "/library"}>
                  View in Library
                </Button>
                <Button variant="outline" className="gap-2 border-neon/30 text-neon" onClick={() => setStep(0)}>
                  Create Another
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
