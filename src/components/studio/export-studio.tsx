"use client"

import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { RenderJob } from "@/lib/services/types"
import {
  Film,
  Sparkles,
  Check,
  AlertCircle,
  Loader2,
  Download,
  Clock,
  Settings,
  Film as FilmIcon,
} from "lucide-react"

interface ExportStudioProps {
  projectTitle: string
  sceneCount: number
  totalDuration: number
  onComplete?: (job: RenderJob) => void
}

const QUALITY_PRESETS = [
  {
    id: "draft",
    label: "Draft",
    desc: "Fast preview, lower quality",
    crf: "28",
    preset: "fast",
    resolution: "1280x720",
  },
  {
    id: "standard",
    label: "Standard",
    desc: "Good quality, balanced speed",
    crf: "22",
    preset: "medium",
    resolution: "1920x1080",
  },
  {
    id: "high",
    label: "High",
    desc: "Cinematic quality, slower",
    crf: "18",
    preset: "slow",
    resolution: "1920x1080",
  },
]

export function ExportStudio({ projectTitle, sceneCount, totalDuration, onComplete }: ExportStudioProps) {
  const [rendering, setRendering] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [quality, setQuality] = useState("standard")
  const [job, setJob] = useState<RenderJob | null>(null)
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState("")

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
    }
  }, [])

  const startPolling = (jobId: string) => {
    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/render/status/${jobId}`)
        if (!res.ok) return
        const d = await res.json()
        const data = d.data

        setProgress(data.progress || 0)
        setPhase(data.phase || "Processing...")

        if (data.status === "completed") {
          setJob(data)
          setProgress(100)
          setPhase("Complete!")
          setRendering(false)
          onComplete?.(data)
          if (pollingRef.current) clearInterval(pollingRef.current)
        } else if (data.status === "failed") {
          setError(data.error || "Render failed")
          setRendering(false)
          if (pollingRef.current) clearInterval(pollingRef.current)
        }
      } catch {
        // poll silently
      }
    }, 2000)
  }

  const handleRender = async () => {
    setRendering(true)
    setError(null)
    setProgress(0)
    setPhase("Starting render...")

    const scenes = Array.from({ length: sceneCount }, (_, i) => ({
      sceneNumber: i + 1,
      videoUrl: `/api/scenes/${i + 1}/video`,
      duration: Math.round(totalDuration / sceneCount),
      transition: i === 0 ? "cut" as const : "dissolve" as const,
    }))

    try {
      const response = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: projectTitle,
          scenes,
          quality,
          addCredits: true,
        }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.details || err.error || "Render failed")
      }

      const result = await response.json()

      if (result.success) {
        startPolling(result.data.id)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      setError(message)
      setRendering(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${String(s).padStart(2, "0")}`
  }

  const formatBytes = (bytes?: number) => {
    if (!bytes) return "—"
    const mb = bytes / (1024 * 1024)
    return `${mb.toFixed(1)} MB`
  }

  return (
    <div className="space-y-6">
      <GlassCard glow="red">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold">Export Movie</h2>
            <p className="text-sm text-muted mt-1">
              {sceneCount} scenes · {formatDuration(totalDuration)} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            {rendering && (
              <div className="flex items-center gap-2 text-sm text-accent">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{phase}</span>
              </div>
            )}
            {rendering && (
              <div className="w-32 h-1.5 rounded-full bg-surface-light overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                  animate={{ width: `${Math.min(progress, 95)}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </div>
        </div>

        {job?.status === "completed" ? (
          <div className="space-y-4">
            <div className="p-6 rounded-xl bg-success/10 border border-success/30 text-center">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-success/20 flex items-center justify-center">
                <Check className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-xl font-bold text-success mb-1">Movie Rendered!</h3>
              <p className="text-sm text-muted mb-4">
                Duration: {formatDuration(job.duration || 0)} · Size: {formatBytes(job.fileSize)}
              </p>
              <a
                href={`/api/download/${job.id}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neon text-black font-semibold text-sm hover:opacity-90 transition-all"
                download
              >
                <Download className="w-5 h-5" />
                Download MP4
              </a>
            </div>

            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Output Format</span>
                  <span>MP4 (H.264)</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Resolution</span>
                  <span>1920×1080</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Job ID</span>
                  <span className="text-xs font-mono">{job.id}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm mb-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <div>
                  <p className="font-medium">Render Failed</p>
                  <p className="text-xs mt-0.5">{error}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {QUALITY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setQuality(preset.id)}
                  className={cn(
                    "p-4 rounded-xl text-left transition-all border",
                    quality === preset.id
                      ? "bg-primary/20 border-primary/50"
                      : "bg-surface-light border-border hover:border-muted"
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Settings className={cn(
                      "w-4 h-4",
                      quality === preset.id ? "text-primary" : "text-muted"
                    )} />
                    <span className="text-sm font-medium">{preset.label}</span>
                  </div>
                  <p className="text-xs text-muted">{preset.desc}</p>
                  <p className="text-xs text-muted mt-1">{preset.resolution}</p>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-light mb-4">
              <div className="flex items-center gap-3">
                <FilmIcon className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-sm font-medium">{projectTitle}</p>
                  <p className="text-xs text-muted">
                    {sceneCount} scenes · {formatDuration(totalDuration)} · {quality === "high" ? "Cinematic" : quality === "standard" ? "Full HD" : "Preview"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted">
                <Clock className="w-4 h-4" />
                ~{Math.ceil(totalDuration * (quality === "draft" ? 0.5 : quality === "high" ? 3 : 1))}s render
              </div>
            </div>

            <Button
              className="w-full gap-2"
              size="lg"
              onClick={handleRender}
              loading={rendering}
            >
              {rendering ? (
                "Rendering..."
              ) : (
                <>
                  <Film className="w-5 h-5" />
                  Render Movie
                </>
              )}
            </Button>
          </>
        )}
      </GlassCard>
    </div>
  )
}
