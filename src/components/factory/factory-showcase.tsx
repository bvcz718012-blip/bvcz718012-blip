"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Cpu, Zap, TrendingUp, Video, Radio, Film, Sparkles, Music4, Camera, Globe } from "lucide-react"

const features = [
  { icon: TrendingUp, label: "Trend Analysis", desc: "Google + Video real-time", color: "text-neon" },
  { icon: Sparkles, label: "AI Story Engine", desc: "Showrunner + Director AI", color: "text-neon-purple" },
  { icon: Film, label: "Cinematic AI", desc: "Hollywood-level direction", color: "text-neon-pink" },
  { icon: Music4, label: "Dance/Action AI", desc: "BPM sync + action choreo", color: "text-green-400" },
  { icon: Video, label: "Video Auto", desc: "Upload + schedule", color: "text-red-400" },
  { icon: Globe, label: "Multi-Format", desc: "Movies + Shorts + Series", color: "text-cyan-400" },
]

export function FactoryShowcase() {
  return (
    <section className="py-16">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          <span className="text-gradient-neon">NEON OMEGA</span>{" "}
          <span className="text-foreground">Factory Engine</span>
        </h2>
        <p className="text-muted max-w-2xl mx-auto">
          End-to-end AI content pipeline. Input an idea, get published content.
        </p>
      </motion.div>

      <div className="relative max-w-5xl mx-auto">
        <div className="absolute inset-0 bg-gradient-to-r from-neon/5 via-neon-purple/5 to-neon-pink/5 rounded-3xl blur-3xl" />
        <div className="relative glass-card p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {features.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-surface-light/50 border border-neon/5"
              >
                <f.icon className={`w-5 h-5 ${f.color} mt-0.5`} />
                <div>
                  <div className="text-sm font-semibold">{f.label}</div>
                  <div className="text-xs text-muted">{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/factory">
              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-neon to-neon-purple text-black font-bold hover:opacity-90 transition-all cursor-pointer">
                <Cpu className="w-4 h-4" />
                Full Auto Factory
              </span>
            </Link>
            <Link href="/studio">
              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-lighter border border-neon/20 text-neon hover:bg-neon/10 transition-all cursor-pointer">
                <Film className="w-4 h-4" />
                Manual Studio
              </span>
            </Link>
            <Link href="/vibe-coding">
              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-lighter border border-neon-purple/20 text-neon-purple hover:bg-neon-purple/10 transition-all cursor-pointer">
                <Radio className="w-4 h-4" />
                Vibe Coding
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

