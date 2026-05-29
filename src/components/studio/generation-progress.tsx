"use client"

import { motion } from "framer-motion"
import { Loader2, Sparkles } from "lucide-react"

interface GenerationProgressProps {
  phase: string
  progress: number
}

export function GenerationProgress({ phase, progress }: GenerationProgressProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-2xl p-8 text-center max-w-md mx-auto"
    >
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center"
      >
        <Sparkles className="w-8 h-8 text-primary" />
      </motion.div>

      <h3 className="text-lg font-semibold mb-2">Generating with AI</h3>
      <p className="text-sm text-muted mb-6">{phase}</p>

      <div className="w-full h-2 rounded-full bg-surface-light overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary via-secondary to-accent rounded-full"
          initial={{ width: "0%" }}
          animate={{ width: `${Math.min(progress, 95)}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <p className="text-xs text-muted mt-3">
        Using qwen2.5-coder on Ollama
      </p>
    </motion.div>
  )
}
