"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Scene, CharacterInfo } from "@/lib/services/types"
import {
  Music,
  Sparkles,
  Check,
  AlertCircle,
  Loader2,
  Mic,
  Volume2,
  Subtitles,
  Headphones,
} from "lucide-react"

interface AudioStudioProps {
  scenes: Scene[]
  characters: CharacterInfo[]
  genre: string
  onComplete?: (results: unknown[]) => void
}

export function AudioStudio({ scenes, characters, genre, onComplete }: AudioStudioProps) {
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<Record<number, boolean>>({})
  const [phase, setPhase] = useState("")
  const [progress, setProgress] = useState(0)

  const handleGenerateAll = async () => {
    setGenerating(true)
    setError(null)
    setPhase("Starting...")
    setProgress(0)

    try {
      const response = await fetch("/api/audio/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenes, characters, genre }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No response stream")

      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() || ""

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.phase) {
                setPhase(data.phase)
                setProgress(data.progress || 0)
              }
              if (Array.isArray(data)) {
                const completed: Record<number, boolean> = {}
                for (const r of data) {
                  if (r.sceneNumber) completed[r.sceneNumber] = true
                }
                setResults(completed)
                onComplete?.(data)
              }
            } catch {
              // skip
            }
          }
        }
      }

      setProgress(100)
      setPhase("Complete!")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      setError(message)
    } finally {
      setGenerating(false)
    }
  }

  const completedCount = Object.keys(results).length

  return (
    <div className="space-y-6">
      <GlassCard glow="purple">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Audio & Subtitles</h2>
            <p className="text-sm text-muted mt-1">
              {completedCount}/{scenes.length} scenes with audio
            </p>
          </div>
          <div className="flex items-center gap-2">
            {generating && (
              <div className="flex items-center gap-2 text-sm text-accent">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{phase}</span>
              </div>
            )}
            {generating && (
              <div className="w-24 h-1.5 rounded-full bg-surface-light overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-secondary to-accent rounded-full"
                  animate={{ width: `${Math.min(progress, 95)}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
            <Button
              onClick={handleGenerateAll}
              loading={generating}
              className="gap-2"
            >
              {generating ? (
                "Processing..."
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate All Audio
                </>
              )}
            </Button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <div>
              <p className="font-medium">Audio Generation Failed</p>
              <p className="text-xs mt-0.5">{error}</p>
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
              <Card hover={!results[scene.number]}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                        {scene.number}
                      </div>
                      <p className="text-sm font-medium truncate">{scene.title}</p>
                    </div>
                    {results[scene.number] && (
                      <Check className="w-4 h-4 text-success flex-shrink-0" />
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { icon: Mic, label: "Voice", done: !!results[scene.number] },
                      { icon: Volume2, label: "SFX", done: !!results[scene.number] },
                      { icon: Headphones, label: "BGM", done: !!results[scene.number] },
                      { icon: Subtitles, label: "Subs", done: !!results[scene.number] },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={cn(
                          "flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all",
                          item.done
                            ? "bg-success/10 text-success"
                            : "bg-surface-light text-muted"
                        )}
                      >
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2 text-xs text-muted">
                    {scene.mood} &middot; {scene.duration}s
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
