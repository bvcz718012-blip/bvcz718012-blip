"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Card, CardContent } from "@/components/ui/card"
import { api } from "@/lib/api-client"
import type { Scene, CharacterProfile, CinematicStyle, ImageGenerationResult } from "@/lib/services/types"
import {
  Image,
  Sparkles,
  Check,
  AlertCircle,
  RefreshCw,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ImageStudioProps {
  scenes: Scene[]
  characters: CharacterProfile[]
  style: CinematicStyle
  onComplete?: (results: ImageGenerationResult[]) => void
}

export function ImageStudio({ scenes, characters, style, onComplete }: ImageStudioProps) {
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<Record<number, ImageGenerationResult>>({})
  const [currentScene, setCurrentScene] = useState<number | null>(null)
  const [phase, setPhase] = useState("")

  const handleGenerateAll = async () => {
    setGenerating(true)
    setError(null)

    try {
      const response = await fetch("/api/images/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenes, characters, style }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.details || err.error || "Generation failed")
      }

      const result = await response.json()

      if (result.success && Array.isArray(result.data)) {
        const resultMap: Record<number, ImageGenerationResult> = {}
        for (const r of result.data as ImageGenerationResult[]) {
          const sceneNum = (r.metadata?.scene as number) || 1
          resultMap[sceneNum] = r
        }
        setResults(resultMap)
        onComplete?.(result.data as ImageGenerationResult[])
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      setError(message)
    } finally {
      setGenerating(false)
      setCurrentScene(null)
    }
  }

  const isSceneComplete = (num: number) => results[num] !== undefined
  const completedCount = Object.keys(results).length

  return (
    <div className="space-y-6">
      <GlassCard glow="cyan">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Image Generation</h2>
            <p className="text-sm text-muted mt-1">
              {completedCount}/{scenes.length} scenes completed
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
              disabled={generating || scenes.length === 0}
              className="gap-2"
            >
              {generating ? (
                "Generating..."
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate All Scenes
                </>
              )}
            </Button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <div>
              <p className="font-medium">Generation Failed</p>
              <p className="text-xs mt-0.5">{error}</p>
              <p className="text-xs mt-1 text-muted">
                Make sure ComfyUI is running and COMFYUI_URL is set in .env.local
              </p>
            </div>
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
              <Card hover={!isSceneComplete(scene.number)}>
                <CardContent className="p-0">
                  <div className={cn(
                    "aspect-video rounded-t-xl flex items-center justify-center transition-all",
                    isSceneComplete(scene.number)
                      ? "bg-gradient-to-br from-surface-light to-surface"
                      : currentScene === scene.number
                      ? "bg-primary/10 animate-pulse"
                      : "bg-surface-light"
                  )}>
                    {isSceneComplete(scene.number) ? (
                      <div className="w-full h-full bg-surface-lighter flex items-center justify-center">
                        <div className="text-center">
                          <Check className="w-8 h-8 text-success mx-auto mb-1" />
                          <span className="text-xs text-muted">Generated</span>
                        </div>
                      </div>
                    ) : currentScene === scene.number ? (
                      <Loader2 className="w-8 h-8 text-accent animate-spin" />
                    ) : (
                      <Image className="w-8 h-8 text-muted" />
                    )}
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">
                          Scene {scene.number}: {scene.title}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          {scene.cameraMovement} | {scene.lighting}
                        </p>
                      </div>
                      {isSceneComplete(scene.number) && (
                        <Check className="w-4 h-4 text-success flex-shrink-0" />
                      )}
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
