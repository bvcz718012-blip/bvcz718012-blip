"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { getCameraLabel, getCameraIcon, CAMERA_MOTION_CONFIGS } from "@/lib/services/camera-motion"
import type { Scene, CameraMovementType, CinematicStyle } from "@/lib/services/types"
import {
  Video,
  Sparkles,
  Check,
  AlertCircle,
  Loader2,
  Camera,
} from "lucide-react"

interface VideoStudioProps {
  scenes: Scene[]
  imageUrls: Record<number, string>
  style: CinematicStyle
  onComplete?: (results: unknown[]) => void
}

const cameraMovements: CameraMovementType[] = [
  "static", "dolly_zoom", "tracking_shot", "crane_shot",
  "pan_left", "pan_right", "zoom_in", "zoom_out", "handheld", "whip_pan",
]

export function VideoStudio({ scenes, imageUrls, style, onComplete }: VideoStudioProps) {
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<Record<number, boolean>>({})
  const [phase, setPhase] = useState("")
  const [cameraOverrides, setCameraOverrides] = useState<Record<number, CameraMovementType>>({})

  const handleGenerateAll = async () => {
    setGenerating(true)
    setError(null)

    try {
      const response = await fetch("/api/videos/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenes, imageUrls, style }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.details || err.error || "Generation failed")
      }

      const result = await response.json()

      if (result.success && Array.isArray(result.data)) {
        const completed: Record<number, boolean> = {}
        for (const r of result.data) {
          completed[r.sceneNumber] = true
        }
        setResults(completed)
        onComplete?.(result.data)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      setError(message)
    } finally {
      setGenerating(false)
    }
  }

  const completedCount = Object.keys(results).length
  const hasImages = Object.keys(imageUrls).length > 0

  return (
    <div className="space-y-6">
      <GlassCard glow="red">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Video Generation</h2>
            <p className="text-sm text-muted mt-1">
              {completedCount}/{scenes.length} videos completed
            </p>
          </div>
          <div className="flex items-center gap-2">
            {generating && (
              <div className="flex items-center gap-2 text-sm text-accent">
                <Loader2 className="w-4 h-4 animate-spin" />
                {phase}
              </div>
            )}
            <Button
              onClick={handleGenerateAll}
              loading={generating}
              disabled={generating || !hasImages}
              className="gap-2"
            >
              {generating ? (
                "Rendering..."
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate All Videos
                </>
              )}
            </Button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <div>
              <p className="font-medium">Video Generation Failed</p>
              <p className="text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {!hasImages && (
          <div className="p-4 rounded-lg bg-warning/10 border border-warning/30 text-warning text-sm mb-4">
            Generate images first before creating videos.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenes.map((scene) => (
            <motion.div
              key={scene.number}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: scene.number * 0.05 }}
            >
              <Card hover={!results[scene.number]}>
                <CardContent className="p-0">
                  <div className={cn(
                    "aspect-video rounded-t-xl flex items-center justify-center transition-all",
                    results[scene.number]
                      ? "bg-gradient-to-br from-surface-light to-surface"
                      : "bg-surface-light"
                  )}>
                    {results[scene.number] ? (
                      <div className="text-center">
                        <Check className="w-8 h-8 text-success mx-auto mb-1" />
                        <span className="text-xs text-muted">Video Ready</span>
                      </div>
                    ) : (
                      <Video className="w-8 h-8 text-muted" />
                    )}
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">
                        Scene {scene.number}: {scene.title}
                      </p>
                      {results[scene.number] && (
                        <Check className="w-4 h-4 text-success flex-shrink-0" />
                      )}
                    </div>

                    <div>
                      <p className="text-xs text-muted mb-1.5 flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        Camera Movement
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {cameraMovements.slice(0, 4).map((cam) => (
                          <button
                            key={cam}
                            onClick={() => {
                              setCameraOverrides(prev => ({
                                ...prev,
                                [scene.number]: cam,
                              }))
                            }}
                            disabled={generating}
                            className={cn(
                              "px-2 py-0.5 rounded text-xs transition-all",
                              (cameraOverrides[scene.number] || scene.cameraMovement) === cam.replace(/_/g, " ")
                                ? "bg-primary/20 text-primary"
                                : "bg-surface-lighter text-muted hover:text-foreground"
                            )}
                          >
                            {getCameraIcon(cam)} {getCameraLabel(cam)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="text-xs text-muted">
                      Duration: {scene.duration}s | {
                        scene.cameraMovement || "static"
                      }
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
