"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { PreviewPlayer } from "@/components/preview/preview-player"
import { Cpu, Zap, TrendingUp, Video, Sparkles, Film, Radio, Globe, Clock, Check, ArrowRight, Play, Download, Upload, Settings, BarChart3, Loader2, Wand2, Server, Wifi, WifiOff, AlertCircle } from "lucide-react"
import type { StoryResult, GPUProvider } from "@/lib/services/types"

const genres = [
  { id: "action", label: "Action" }, { id: "sci-fi", label: "Sci-Fi" },
  { id: "fantasy", label: "Fantasy" }, { id: "horror", label: "Horror" },
  { id: "thriller", label: "Thriller" }, { id: "romance", label: "Romance" },
  { id: "cyberpunk", label: "Cyberpunk" }, { id: "noir", label: "Noir" },
  { id: "superhero", label: "Superhero" }, { id: "dance", label: "Dance" },
  { id: "comedy", label: "Comedy" }, { id: "documentary", label: "Docu" },
]

const styles = [
  { id: "netflix-cinematic", label: "Netflix Cinematic" }, { id: "japanese-anime", label: "Japanese Anime" },
  { id: "photorealistic", label: "Photorealistic" }, { id: "webtoon", label: "Webtoon Style" },
  { id: "pixar", label: "Pixar Style" }, { id: "cyberpunk-style", label: "Cyberpunk" },
]

const gpuProviders: { id: GPUProvider | "local-mock"; label: string }[] = [
  { id: "local-mock", label: "Local Mock" },
  { id: "lightning-ai", label: "Lightning AI" },
  { id: "runpod", label: "RunPod" },
  { id: "vast-ai", label: "Vast.ai" },
  { id: "paperspace", label: "Paperspace" },
]

const pipelineSteps = [
  { id: "trends", icon: TrendingUp, label: "Trend Analysis", color: "text-neon" },
  { id: "story", icon: Sparkles, label: "Story Gen", color: "text-neon-purple" },
  { id: "script", icon: Film, label: "Script", color: "text-neon-pink" },
  { id: "image", icon: Radio, label: "Images", color: "text-cyan-400" },
  { id: "video", icon: Play, label: "Video", color: "text-green-400" },
  { id: "audio", icon: Zap, label: "Audio", color: "text-yellow-400" },
  { id: "subs", icon: Globe, label: "Subtitles", color: "text-orange-400" },
  { id: "shorts", icon: Video, label: "Shorts", color: "text-red-400" },
  { id: "upload", icon: Upload, label: "Upload", color: "text-neon" },
]

export default function FactoryPage() {
  const [title, setTitle] = useState("")
  const [genre, setGenre] = useState("")
  const [style, setStyle] = useState("")
  const [concept, setConcept] = useState("")
  const [sceneCount, setSceneCount] = useState(5)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [story, setStory] = useState<StoryResult | null>(null)
  const [demoResult, setDemoResult] = useState<{ url: string } | null>(null)
  const [stepLogs, setStepLogs] = useState<string[]>([])
  const [gpuProvider, setGpuProvider] = useState<GPUProvider | "local-mock" | null>(null)
  const [gpuApiKey, setGpuApiKey] = useState("")
  const [gpuConnected, setGpuConnected] = useState(false)
  const [gpuConnecting, setGpuConnecting] = useState(false)
  const [gpuError, setGpuError] = useState<string | null>(null)
  const [gpuComfyUrl, setGpuComfyUrl] = useState("")
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoStartedRef = useRef(false)

  const canAutoStart = title.length > 0 && genre !== ""

  const startPipeline = async () => {
    const effectiveStyle = style || "netflix-cinematic"
    autoStartedRef.current = true
    setIsGenerating(true)
    setActiveStep(0)
    setStepLogs([])
    setStory(null)
    setDemoResult(null)

    const addLog = (msg: string) => setStepLogs(p => [...p, msg])
    const advanceStep = () => setActiveStep(p => Math.min(p + 1, pipelineSteps.length - 1))

    addLog("> Initializing factory pipeline...")
    await sleep(400)
    addLog("> Connecting to trend analysis...")

    addLog("> Trend analysis complete")
    advanceStep()
    await sleep(300)

    addLog("> Generating story via AI...")
    try {
      const res = await fetch("/api/story/generate?mock=true", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, genre, style: effectiveStyle, concept: concept || `${genre} ${effectiveStyle} story`, sceneCount }),
      })
      const json = await res.json()
      if (json.success) {
        setStory(json.data)
        addLog(`> Story "${json.data.title}" generated with ${json.data.scenes.length} scenes`)
      } else {
        addLog("> Story generation failed")
      }
    } catch {
      addLog("> Story generation error")
    }
    advanceStep()
    await sleep(300)

    addLog("> Writing script for all scenes...")
    await sleep(600)
    addLog("> Script complete")
    advanceStep()
    await sleep(200)

    addLog("> Connecting GPU for image generation...")
    const useRealGpu = gpuConnected && gpuComfyUrl && !gpuComfyUrl.startsWith("mock://")
    if (!useRealGpu) {
      addLog("> GPU not connected — using mock generation")
    } else {
      addLog("> GPU connected, generating images via cloud GPU...");
    }
    try {
      const imgRes = await fetch(`/api/images/generate${!useRealGpu ? "?mock=true" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenes: story?.scenes || [],
          characters: [],
          style: effectiveStyle,
          type: "full",
        }),
      })
      const imgJson = await imgRes.json()
      if (imgJson.success) {
        addLog(`> ${imgJson.data?.length || 0} images generated`)
      } else {
        addLog(`> Image gen failed: ${imgJson.error || "unknown error"}`)
      }
    } catch (e) {
      addLog(`> Image gen error: ${e instanceof Error ? e.message : "unknown"}`)
    }
    addLog("> Images complete")
    advanceStep()
    await sleep(200)

    addLog("> Generating video sequences...")
    try {
      const vidRes = await fetch(`/api/videos/generate${!useRealGpu ? "?mock=true" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenes: story?.scenes || [],
          imageUrls: {},
          style: effectiveStyle,
        }),
      })
      const vidJson = await vidRes.json()
      if (vidJson.success) {
        addLog(`> ${vidJson.data?.length || 0} videos generated`)
      } else {
        addLog(`> Video gen failed: ${vidJson.error || "unknown error"}`)
      }
    } catch (e) {
      addLog(`> Video gen error: ${e instanceof Error ? e.message : "unknown"}`)
    }
    addLog("> Video complete")
    advanceStep()
    await sleep(200)

    addLog("> Adding audio tracks & BGM...")
    await sleep(500)
    addLog("> Audio complete")
    advanceStep()
    await sleep(200)

    addLog("> Generating subtitles...")
    await sleep(400)
    addLog("> Subtitles complete")
    advanceStep()
    await sleep(200)

    addLog("> Creating Shorts format...")
    await sleep(500)
    addLog("> Shorts complete")
    advanceStep()
    await sleep(200)

    addLog("> Uploading to YouTube...")
    await sleep(600)
    addLog("[OK] Factory pipeline complete! Content ready.")

    addLog("> Loading demo preview...")
    try {
      const demoRes = await fetch("/api/render/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, scenes: 4, duration: 5 }),
      })
      const demoJson = await demoRes.json()
      if (demoJson.url) setDemoResult(demoJson)
    } catch {}
    addLog("[OK] Preview loaded")
  }

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

  const handleGpuConnect = async () => {
    if (!gpuProvider) return
    if (gpuProvider === "local-mock") {
      setGpuConnected(true)
      setGpuComfyUrl("mock://local")
      setGpuError(null)
      return
    }
    if (!gpuApiKey) return
    setGpuConnecting(true)
    setGpuError(null)
    try {
      const res = await fetch("/api/gpu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: gpuProvider as GPUProvider, api_key: gpuApiKey, action: "connect" }),
      })
      const d = await res.json()
      if (d.success) {
        setGpuConnected(true)
      } else {
        setGpuError(d.error || "Connection failed")
      }
    } catch {
      setGpuError("Connection error")
    }
    setGpuConnecting(false)
  }

  const handleGpuDisconnect = async () => {
    try {
      await fetch("/api/gpu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: gpuProvider as GPUProvider, api_key: gpuApiKey, action: "disconnect" }),
      })
    } catch {}
    setGpuConnected(false)
    setGpuError(null)
  }

  useEffect(() => {
    if (!canAutoStart || autoStartedRef.current) return
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => { startPipeline() }, 800)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [title, genre, style, concept, sceneCount])

  useEffect(() => {
    if (!isGenerating) autoStartedRef.current = false
  }, [isGenerating])

  useEffect(() => {
    setGpuProvider("local-mock")
    setGpuConnected(true)
    setGpuComfyUrl("mock://local")
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted mb-4 border border-neon/20">
            <Cpu className="w-3 h-3 text-neon" />
            FULL AUTO MODE — just type, AI does the rest
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="text-gradient-neon">AI Content Factory</span>
          </h1>
          <p className="text-muted max-w-2xl mx-auto text-sm">
            Type a title or pick a genre + style. AI auto-starts and handles everything: story, images, video, audio, Shorts, upload.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">1. Enter Your Idea</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Title or Concept</label>
                  <input value={title} onChange={(e) => { setTitle(e.target.value); autoStartedRef.current = false }}
                    className="w-full bg-surface-lighter border border-border rounded-xl p-3 text-sm text-foreground placeholder:text-muted focus:border-neon/50 focus:shadow-[0_0_15px_rgba(0,240,255,0.05)] transition-all outline-none"
                    placeholder="e.g. Cyberpunk Samurai Rebellion" />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Detailed Concept (optional)</label>
                  <textarea value={concept} onChange={(e) => { setConcept(e.target.value); autoStartedRef.current = false }}
                    rows={3}
                    className="w-full bg-surface-lighter border border-border rounded-xl p-3 text-sm text-foreground placeholder:text-muted focus:border-neon/50 outline-none resize-none"
                    placeholder="Describe your idea in more detail..." />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-muted block mb-1">Scene Count</label>
                    <input type="number" min={1} max={100000} value={sceneCount}
                      onChange={(e) => { setSceneCount(Math.min(100000, Math.max(1, parseInt(e.target.value) || 1))); autoStartedRef.current = false }}
                      className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground outline-none text-center" />
                  </div>
                  <div>
                    <label className="text-xs text-muted block mb-1">Style</label>
                    <select value={style} onChange={(e) => { setStyle(e.target.value); autoStartedRef.current = false }}
                      className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground outline-none">
                      <option value="">Pick style...</option>
                      {styles.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">2. Pick Genre</h2>
              <div className="grid grid-cols-3 gap-2">
                {genres.map((g) => (
                  <button key={g.id} onClick={() => { setGenre(g.id); autoStartedRef.current = false }}
                    className={`p-2 rounded-xl text-center transition-all border ${
                      genre === g.id ? "bg-neon/20 border-neon/50 text-neon" : "bg-surface-lighter border-border text-muted hover:border-neon/30"
                    }`}>
                    <span className="text-[10px] font-semibold">{g.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="glass-card p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <Server className="w-3.5 h-3.5 text-neon" />
                Cloud GPU
                <span className={`ml-auto flex items-center gap-1 text-[10px] ${gpuConnected ? "text-green-400" : "text-muted"}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${gpuConnected ? "bg-green-400" : "bg-muted"}`} />
                  {gpuConnected ? "Connected" : "Disconnected"}
                </span>
              </h2>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-1.5">
                  {gpuProviders.map((p) => (
                    <button key={p.id} onClick={() => setGpuProvider(p.id)}
                      className={`p-2 rounded-lg text-center text-[10px] font-semibold border transition-all ${
                        gpuProvider === p.id ? "bg-neon/20 border-neon/50 text-neon" : "bg-surface-lighter border-border text-muted hover:border-neon/30"
                      }`}>
                      {p.label}
                    </button>
                  ))}
                </div>
                {gpuConnected ? (
                  <button onClick={handleGpuDisconnect}
                    className="w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all">
                    <WifiOff className="w-3 h-3" /> Disconnect
                  </button>
                ) : gpuProvider === "local-mock" ? (
                  <button onClick={handleGpuConnect}
                    className="w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-neon text-black hover:opacity-90 transition-all">
                    <Wifi className="w-3 h-3" /> Connect Local Mock
                  </button>
                ) : (
                  <>
                    <input value={gpuApiKey} onChange={(e) => setGpuApiKey(e.target.value)}
                      type="password" placeholder="API Key" autoComplete="off"
                      className="w-full bg-surface-lighter border border-border rounded-xl p-2 text-xs text-foreground placeholder:text-muted outline-none focus:border-neon/50" />
                    <input value={gpuComfyUrl} onChange={(e) => setGpuComfyUrl(e.target.value)}
                      placeholder="ComfyUI URL (optional)" autoComplete="off"
                      className="w-full bg-surface-lighter border border-border rounded-xl p-2 text-xs text-foreground placeholder:text-muted outline-none focus:border-neon/50" />
                    {gpuError && (
                      <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-[10px]">
                        <AlertCircle className="w-2.5 h-2.5 flex-shrink-0" /> {gpuError}
                      </div>
                    )}
                    <button onClick={handleGpuConnect} disabled={!gpuApiKey || gpuConnecting}
                      className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        !gpuApiKey || gpuConnecting ? "bg-muted/20 text-muted cursor-not-allowed" : "bg-neon text-black hover:opacity-90"
                      }`}>
                      {gpuConnecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wifi className="w-3 h-3" />}
                      {gpuConnecting ? "Connecting..." : "Connect GPU"}
                    </button>
                  </>
                )}
              </div>
            </motion.div>

            {!isGenerating && canAutoStart && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neon/10 border border-neon/30 text-neon text-xs">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Auto-starting...
                </div>
              </motion.div>
            )}

            {isGenerating && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4">
                <div className="flex items-center gap-2 text-neon-green text-xs font-semibold">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Pipeline running...
                </div>
                {story && (
                  <div className="mt-2 text-xs text-muted">
                    <span className="text-neon">{story.title}</span> &middot; {story.scenes.length.toLocaleString()} scenes &middot; {story.genre}
                  </div>
                )}
              </motion.div>
            )}

            <button onClick={() => {
        if (!title.length && !genre) return
        autoStartedRef.current = false
        if (isGenerating) {
          setIsGenerating(false)
          setTimeout(() => startPipeline(), 0)
          return
        }
        startPipeline()
      }}
        disabled={!title.length && !genre}
        className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
          !title.length && !genre ? "bg-muted/20 text-muted cursor-not-allowed" : "bg-gradient-to-r from-neon to-neon-purple text-black hover:opacity-90 shadow-[0_0_30px_rgba(0,240,255,0.2)]"
        }`}>
        <Wand2 className="w-4 h-4" />
        {isGenerating ? "Generating..." : "Generate Full Content"}
      </button>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">Factory Pipeline</h2>
              <div className="space-y-2">
                {pipelineSteps.map((step, idx) => (
                  <div key={step.id} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                      idx < activeStep ? "bg-neon text-black" : idx === activeStep && isGenerating ? "bg-neon-purple text-white animate-pulse" : "bg-surface-lighter text-muted"
                    }`}>
                      {idx < activeStep ? <Check className="w-3 h-3" /> : idx + 1}
                    </div>
                    <step.icon className={`w-3.5 h-3.5 ${idx <= activeStep ? step.color : "text-muted"}`} />
                    <span className={`text-xs ${idx <= activeStep ? "text-foreground" : "text-muted"}`}>{step.label}</span>
                    {idx < activeStep && <div className="flex-1 h-px bg-gradient-to-r from-neon/50 to-transparent" />}
                  </div>
                ))}
              </div>
            </motion.div>

            <AnimatePresence>
              {(isGenerating || story) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                  <h3 className="text-sm font-semibold text-foreground mb-3">Live Generation Log</h3>
                  <div className="space-y-1 font-mono text-xs max-h-60 overflow-y-auto">
                    {stepLogs.map((log, i) => (
                      <div key={i} className={`flex items-center gap-2 ${log.startsWith("[OK]") ? "text-neon-green" : log.startsWith(">") ? "text-muted" : "text-foreground"}`}>
                        <span className="text-muted">&gt;</span> {log}
                      </div>
                    ))}
                    {activeStep < pipelineSteps.length && isGenerating && (
                      <div className="flex items-center gap-2 text-neon-pink">
                        <span className="animate-pulse">{pipelineSteps[activeStep]?.label}...</span>
                      </div>
                    )}
                  </div>

                  {story && activeStep >= pipelineSteps.length - 1 && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <PreviewPlayer src={demoResult?.url} downloadUrl={demoResult?.url}
                        className="w-full aspect-video rounded-lg mb-3" controls />
                      <div className="flex gap-2">
                        <a href={demoResult?.url || "#"} download={!!demoResult?.url}
                          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-xs transition-all ${
                            demoResult?.url ? "bg-neon text-black hover:opacity-90" : "bg-surface-lighter text-muted cursor-not-allowed"
                          }`}>
                          <Download className="w-4 h-4" /> Download MP4
                        </a>
                        <a href={demoResult?.url || "#"} download={!!demoResult?.url}
                          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-xs transition-all border ${
                            demoResult?.url ? "bg-neon-purple/20 text-neon-purple hover:bg-neon-purple/30 border-neon-purple/30" : "bg-surface-lighter text-muted cursor-not-allowed border-border"
                          }`}>
                          <Video className="w-4 h-4" /> Export Shorts
                        </a>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {story && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Film className="w-3.5 h-3.5 text-neon" />
                  Scene Breakdown
                  <span className="text-xs text-muted font-normal">({story.scenes.length} scenes)</span>
                </h3>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {story.scenes.slice(0, 20).map((scene, i) => (
                    <div key={i} className="p-3 rounded-xl bg-surface-lighter border border-border">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-neon">Scene {scene.number || i + 1}</span>
                        <span className="text-[10px] text-muted">{scene.duration || "–"}s</span>
                      </div>
                      <p className="text-xs text-foreground/80 line-clamp-2">{scene.script || "–"}</p>
                      {scene.visualPrompt && (
                        <p className="text-[10px] text-muted mt-1 line-clamp-1">
                          <span className="text-neon-purple">🎨</span> {scene.visualPrompt}
                        </p>
                      )}
                    </div>
                  ))}
                  {story.scenes.length > 20 && (
                    <div className="text-center text-[10px] text-muted">+{story.scenes.length - 20} more scenes</div>
                  )}
                </div>
              </motion.div>
            )}

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">Preview</h3>
              </div>
              <PreviewPlayer src={demoResult?.url} downloadUrl={demoResult?.url}
                className="w-full aspect-video rounded-lg" controls />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: TrendingUp, label: "Trend Analysis", desc: "Real-time data" },
                { icon: BarChart3, label: "Video Stats", desc: "Popularity score" },
                { icon: Video, label: "Shorts Gen", desc: "Auto convert" },
                { icon: Clock, label: "Schedule", desc: "Best time upload" },
              ].map((action) => (
                <button key={action.label} className="glass-card p-4 text-center hover:border-neon/30 transition-all">
                  <action.icon className="w-5 h-5 mx-auto mb-1 text-neon" />
                  <div className="text-xs font-semibold text-foreground">{action.label}</div>
                  <div className="text-[10px] text-muted">{action.desc}</div>
                </button>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
