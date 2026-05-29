"use client"

import { use, useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Card, CardContent } from "@/components/ui/card"
import { motion } from "framer-motion"
import { PreviewPlayer } from "@/components/preview/preview-player"
import {
  Play, Pause, Volume2, Maximize, SkipBack, SkipForward,
  ChevronLeft, MessageSquare, Sparkles, Video, Download, Wand2, Loader2,
} from "lucide-react"
import type { RenderJob } from "@/lib/services/types"

export default function WatchMovie({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [job, setJob] = useState<RenderJob | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await fetch(`/api/render/status/${id}`)
        if (!res.ok) throw new Error("Not found")
        const d = await res.json()
        if (d.success && d.data) setJob(d.data)
        else throw new Error("Not found")
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load")
      }
      setLoading(false)
    }
    fetchJob()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-[90vh] bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-neon animate-spin" />
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="min-h-[90vh] bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted text-lg mb-2">Content not available</p>
          <p className="text-muted/60 text-sm mb-4">{error || "ID: " + id}</p>
          <Link href="/" className="text-neon hover:underline text-sm">Browse content</Link>
        </div>
      </div>
    )
  }

  const title = job.title || "Untitled"
  const downloadUrl = job.status === "completed" ? `/api/download/${job.id}` : undefined

  return (
    <div className="min-h-[90vh] bg-black">
      <div className="relative bg-gradient-to-b from-surface/50 to-black">
        <div className="aspect-video max-w-6xl mx-auto relative">
          <PreviewPlayer
            src={job.status === "completed" && job.outputUrl ? `/api/download/${job.id}` : undefined}
            title={title}
            downloadUrl={downloadUrl}
            className="w-full h-full rounded-lg"
            controls
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground mb-6 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          Back to Browse
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gradient-neon">{title}</h1>
              <div className="flex items-center gap-3 text-sm text-muted mt-2">
                <span className="px-2 py-0.5 bg-neon/20 text-neon rounded text-xs font-medium">AI Generated</span>
                {job.duration && <span>{Math.floor(job.duration / 60)}:{String(job.duration % 60).padStart(2, "0")} min</span>}
                <span>2026</span>
                <span className="px-2 py-0.5 bg-neon-purple/20 text-neon-purple rounded text-xs">{job.status}</span>
              </div>
            </div>
            <p className="text-muted leading-relaxed text-sm">
              AI-generated content created with NEON OMEGA AI Factory.
              {job.fileSize && <span className="block mt-1 text-xs text-muted/60">File size: {(job.fileSize / (1024 * 1024)).toFixed(1)} MB</span>}
            </p>
            <div className="flex items-center gap-3">
              <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black">
                <Wand2 className="w-4 h-4" />
                Remix with AI
              </Button>
              <a
                href={downloadUrl || "#"}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  downloadUrl
                    ? "border border-neon/30 text-neon hover:bg-neon/10"
                    : "border border-border text-muted cursor-not-allowed"
                }`}
              >
                <Download className="w-4 h-4" />
                Download
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gradient-neon">Details</h3>
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Status</span>
                  <span className="text-neon">{job.status}</span>
                </div>
                {job.duration && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Duration</span>
                    <span>{Math.floor(job.duration / 60)}:{String(job.duration % 60).padStart(2, "0")}</span>
                  </div>
                )}
                {job.fileSize && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Size</span>
                    <span>{(job.fileSize / (1024 * 1024)).toFixed(1)} MB</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Job ID</span>
                  <span className="text-[10px] font-mono text-muted">{job.id}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
