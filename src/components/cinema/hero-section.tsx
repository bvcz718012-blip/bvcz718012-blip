"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Play, Zap, Film, Radio, Cpu, Video, Sparkles } from "lucide-react"

const modes = [
  { icon: Film, label: "Manual Studio", desc: "Full control", href: "/studio", color: "from-neon to-cyan-400" },
  { icon: Zap, label: "Semi-Auto", desc: "AI assisted", href: "/create", color: "from-neon-purple to-neon-pink" },
  { icon: Cpu, label: "Full Auto", desc: "One-click factory", href: "/factory", color: "from-neon-pink to-orange-500" },
  { icon: Radio, label: "Vibe Coding", desc: "Prompt to app", href: "/vibe-coding", color: "from-green-400 to-neon" },
]

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-neon/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-neon-pink/15 rounded-full blur-[150px]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-neon-purple/10 rounded-full blur-[200px]" />
      </div>
      <div className="absolute inset-0 grid-bg opacity-30" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm mb-8 border border-neon/20">
            <Sparkles className="w-4 h-4 text-neon animate-pulse-neon" />
            <span className="text-muted">Next-Gen AI Content Factory Platform</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6">
            <span className="text-gradient-neon">NEON OMEGA</span>
            <br />
            <span className="text-foreground">AI Content Factory</span>
          </h1>

          <p className="text-lg md:text-xl text-muted max-w-3xl mx-auto mb-10 leading-relaxed">
            One platform to create movies, dramas, YouTube videos, Shorts, and full apps — 
            all powered by AI. From idea to published content in minutes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/factory">
              <Button size="xl" className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black font-bold hover:opacity-90 w-full sm:w-auto">
                <Cpu className="w-5 h-5" />
                Launch AI Factory
              </Button>
            </Link>
            <Link href="/studio">
              <Button variant="outline" size="xl" className="gap-2 w-full sm:w-auto border-neon/30 text-neon hover:bg-neon/10">
                <Film className="w-5 h-5" />
                Open Studio
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {modes.map((mode) => (
              <Link key={mode.label} href={mode.href}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="glass-card p-4 text-center cursor-pointer group"
                >
                  <div className={`w-10 h-10 mx-auto mb-2 rounded-lg bg-gradient-to-br ${mode.color} p-[2px]`}>
                    <div className="w-full h-full rounded-lg bg-surface flex items-center justify-center">
                      <mode.icon className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-foreground group-hover:text-neon transition-colors">
                    {mode.label}
                  </div>
                  <div className="text-xs text-muted mt-0.5">{mode.desc}</div>
                </motion.div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mt-12">
            {[
              { value: "Movies", label: "AI Generated" },
              { value: "Dramas", label: "Multi-Season" },
              { value: "Shorts", label: "Auto Convert" },
              { value: "YouTube", label: "Auto Upload" },
              { value: "Apps", label: "Vibe Coding" },
              { value: "Free", label: "Open Source" },
            ].map((stat) => (
              <div key={stat.label} className="glass rounded-xl p-3 text-center">
                <div className="text-sm font-bold text-gradient-neon">{stat.value}</div>
                <div className="text-[10px] text-muted mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
