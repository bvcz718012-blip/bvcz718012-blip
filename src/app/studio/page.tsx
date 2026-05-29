"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import { PreviewPlayer } from "@/components/preview/preview-player"
import { ExportStudio } from "@/components/studio/export-studio"
import { Film, Scissors, Image, Music, Type, Upload, Play, Settings, Clock, Layers, Camera, Mic, Volume2, Download, Video, Sparkles, Loader2 } from "lucide-react"

export default function StudioPage() {
  const [activeTool, setActiveTool] = useState("script")
  const [previewUrl, setPreviewUrl] = useState<string | undefined>()
  const [downloadUrl, setDownloadUrl] = useState<string | undefined>()
  const [demoLoading, setDemoLoading] = useState(false)
  const [timelineScenes] = useState([
    { id: 1, title: "Scene 1", duration: "0:15", thumbnail: null },
    { id: 2, title: "Scene 2", duration: "0:12", thumbnail: null },
    { id: 3, title: "Scene 3", duration: "0:20", thumbnail: null },
  ])

  const handleGenerateDemo = async () => {
    setDemoLoading(true)
    try {
      const res = await fetch("/api/render/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "NEON OMEGA Demo", scenes: 3, duration: 5 }),
      })
      const d = await res.json()
      if (d.url) {
        setPreviewUrl(d.url)
        setDownloadUrl(d.url)
      }
    } catch (e) {
      console.error("Demo render failed", e)
    }
    setDemoLoading(false)
  }

  const tools = [
    { id: "script", icon: Film, label: "Script" },
    { id: "cut", icon: Scissors, label: "Cut" },
    { id: "image", icon: Image, label: "Images" },
    { id: "audio", icon: Music, label: "Audio" },
    { id: "text", icon: Type, label: "Text" },
    { id: "upload", icon: Upload, label: "Upload" },
    { id: "export", icon: Download, label: "Export" },
    { id: "Video", icon: Video, label: "Video" },
  ]

  const handleExportComplete = useCallback((job: { id: string; status: string; outputUrl?: string }) => {
    if (job.status === "completed") {
      setPreviewUrl(`/api/download/${job.id}`)
      setDownloadUrl(`/api/download/${job.id}`)
    }
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-[calc(100vh-64px)]">
        {/* Left Toolbar */}
        <div className="w-16 bg-surface border-r border-border flex flex-col items-center py-3 gap-1">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                activeTool === tool.id
                  ? "bg-neon/20 text-neon shadow-[0_0_10px_rgba(0,240,255,0.1)]"
                  : "text-muted hover:text-foreground hover:bg-surface-light"
              }`}
            >
              <tool.icon className="w-4 h-4" />
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Preview */}
          <div className="flex-1 bg-black/50 relative">
            {!previewUrl && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <button
                  onClick={handleGenerateDemo}
                  disabled={demoLoading}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-neon to-neon-purple text-black font-semibold text-sm hover:opacity-90 transition-all shadow-[0_0_30px_rgba(0,240,255,0.2)]"
                >
                  {demoLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {demoLoading ? "Generating Demo Video..." : "Generate Demo Video"}
                </button>
              </div>
            )}
            <PreviewPlayer
              src={previewUrl}
              downloadUrl={downloadUrl}
              className="w-full h-full"
              controls
            />
          </div>

          {/* Timeline */}
          <div className="h-48 bg-surface border-t border-border">
            <div className="flex items-center justify-between px-4 py-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted" />
                <span className="text-xs text-muted">Timeline</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="text-xs px-2 py-1 rounded bg-surface-light text-muted hover:text-foreground">Snap</button>
                <button className="text-xs px-2 py-1 rounded bg-surface-light text-muted hover:text-foreground">Zoom</button>
              </div>
            </div>
            <div className="flex gap-1 p-2 overflow-x-auto">
              {timelineScenes.map((scene) => (
                <motion.div
                  key={scene.id}
                  whileHover={{ y: -2 }}
                  className="flex-shrink-0 w-32 h-28 rounded-lg bg-surface-lighter border border-neon/10 hover:border-neon/30 cursor-pointer transition-all p-2"
                >
                  <div className="w-full h-16 rounded-md bg-gradient-to-br from-neon/10 to-neon-purple/10 flex items-center justify-center mb-1">
                    <Film className="w-5 h-5 text-neon/40" />
                  </div>
                  <div className="text-xs text-foreground truncate">{scene.title}</div>
                  <div className="text-[10px] text-muted">{scene.duration}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-80 bg-surface border-l border-border p-4 overflow-y-auto">
          <h3 className="text-sm font-semibold text-foreground mb-4">Properties</h3>
          {activeTool === "script" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted block mb-1">Scene Script</label>
                <textarea className="w-full h-32 bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground resize-none" placeholder="Write your script..." />
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Camera Angle</label>
                <select className="w-full bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground">
                  <option>Static</option>
                  <option>Dolly Zoom</option>
                  <option>Tracking Shot</option>
                  <option>Crane Shot</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Lighting</label>
                <select className="w-full bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground">
                  <option>Natural</option>
                  <option>Neon Noir</option>
                  <option>Cinematic Dark</option>
                  <option>Golden Hour</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Mood</label>
                <select className="w-full bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground">
                  <option>Dark</option>
                  <option>Energetic</option>
                  <option>Melancholic</option>
                  <option>Epic</option>
                </select>
              </div>
            </div>
          )}
          {activeTool === "cut" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted block mb-1">Transition</label>
                <select className="w-full bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground">
                  <option>Cut</option>
                  <option>Fade</option>
                  <option>Dissolve</option>
                  <option>Crossfade</option>
                  <option>Glitch</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Duration</label>
                <input type="range" className="w-full" defaultValue={50} />
              </div>
            </div>
          )}
          {activeTool === "image" && (
            <div className="space-y-3">
              <button className="w-full py-8 rounded-xl border-2 border-dashed border-neon/20 text-center hover:border-neon/40 transition-all cursor-pointer">
                <Image className="w-6 h-6 mx-auto mb-2 text-muted" />
                <span className="text-xs text-muted">Drop images here</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="aspect-video rounded-lg bg-surface-lighter border border-neon/10 flex items-center justify-center">
                    <Image className="w-4 h-4 text-muted" />
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTool === "audio" && (
            <div className="space-y-3">
              <button className="w-full flex items-center gap-2 p-3 rounded-lg bg-surface-lighter border border-neon/10 hover:border-neon/30 transition-all">
                <Mic className="w-4 h-4 text-neon" />
                <span className="text-xs text-foreground">AI Voiceover</span>
              </button>
              <button className="w-full flex items-center gap-2 p-3 rounded-lg bg-surface-lighter border border-neon/10 hover:border-neon/30 transition-all">
                <Music className="w-4 h-4 text-neon-pink" />
                <span className="text-xs text-foreground">Background Music</span>
              </button>
              <button className="w-full flex items-center gap-2 p-3 rounded-lg bg-surface-lighter border border-neon/10 hover:border-neon/30 transition-all">
                <Volume2 className="w-4 h-4 text-neon-purple" />
                <span className="text-xs text-foreground">Sound Effects</span>
              </button>
            </div>
          )}
          {activeTool === "text" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted block mb-1">Subtitle Style</label>
                <select className="w-full bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground">
                  <option>Standard</option>
                  <option>TikTok Style</option>
                  <option>Minimal</option>
                  <option>Highlight</option>
                </select>
              </div>
              <button className="w-full py-2 rounded-lg bg-neon/10 text-neon text-xs font-medium hover:bg-neon/20 transition-all">
                Auto Generate Subtitles
              </button>
            </div>
          )}
          {activeTool === "export" && (
            <ExportStudio
              projectTitle="My Project"
              sceneCount={3}
              totalDuration={47}
              onComplete={handleExportComplete}
            />
          )}
          {activeTool === "Video" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted block mb-1">Title</label>
                <input className="w-full bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground" placeholder="Video title" />
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Description</label>
                <textarea className="w-full h-20 bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground resize-none" placeholder="Video description" />
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Schedule</label>
                <input type="datetime-local" className="w-full bg-surface-lighter border border-border rounded-lg p-2 text-xs text-foreground" />
              </div>
              <button className="w-full py-2 rounded-lg bg-red-600/20 text-red-400 text-xs font-medium hover:bg-red-600/30 transition-all">
                <Video className="w-4 h-4 inline mr-1" />
                Upload to Video
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
