"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Video, Scissors, Music, Type, Play, Download, Sparkles, Crop, Zap, Film, Clock, Heart, Eye } from "lucide-react"

export default function ShortsPage() {
  const [activeStyle, setActiveStyle] = useState("tiktok")
  const [generatedShorts] = useState([
    { id: 1, title: "Cyberpunk City - Highlight", duration: "0:30", views: "1.2K", likes: 156 },
    { id: 2, title: "AI Dance Beat #3", duration: "0:15", views: "892", likes: 98 },
    { id: 3, title: "Vibe Coding Tips", duration: "0:45", views: "2.1K", likes: 234 },
  ])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted mb-4 border border-neon-pink/20">
            <Video className="w-3 h-3 text-neon-pink" />
            SHORTS FACTORY
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="text-gradient-neon">Shorts Generator</span>
          </h1>
          <p className="text-muted max-w-2xl mx-auto text-sm">
            Auto-convert long-form videos into viral Shorts. AI picks highlights, adds captions, and optimizes for TikTok/Video/Instagram.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Source & Settings */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">Source Video</h2>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-neon-pink/30 transition-all cursor-pointer">
                <Film className="w-8 h-8 mx-auto mb-2 text-muted" />
                <span className="text-xs text-muted">Select long-form video</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">Style</h2>
              <div className="space-y-2">
                {[
                  { id: "tiktok", label: "TikTok Style", desc: "Dynamic captions" },
                  { id: "Video-shorts", label: "Video Shorts", desc: "Clean format" },
                  { id: "instagram-reels", label: "Instagram Reels", desc: "Trending audio" },
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setActiveStyle(style.id)}
                    className={`w-full p-3 rounded-xl text-left transition-all border ${
                      activeStyle === style.id
                        ? "bg-neon-pink/20 border-neon-pink/50"
                        : "bg-surface-lighter border-border hover:border-neon-pink/30"
                    }`}
                  >
                    <div className="text-sm font-semibold text-foreground">{style.label}</div>
                    <div className="text-xs text-muted">{style.desc}</div>
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">Settings</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Max Duration</label>
                  <select className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground outline-none">
                    <option>15 seconds</option>
                    <option>30 seconds</option>
                    <option>60 seconds</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Aspect Ratio</label>
                  <select className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground outline-none">
                    <option>9:16 (Vertical)</option>
                    <option>1:1 (Square)</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs text-foreground">
                  <input type="checkbox" defaultChecked className="rounded border-border" />
                  Auto-captions
                </label>
                <label className="flex items-center gap-2 text-xs text-foreground">
                  <input type="checkbox" defaultChecked className="rounded border-border" />
                  Background music
                </label>
              </div>
              <button className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-neon-pink to-orange-500 text-white text-sm font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-2">
                <Zap className="w-4 h-4" />
                Generate Shorts
              </button>
            </motion.div>
          </div>

          {/* Right: Generated Shorts */}
          <div className="lg:col-span-2 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">Generated Shorts</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {generatedShorts.map((short) => (
                  <motion.div
                    key={short.id}
                    whileHover={{ scale: 1.02 }}
                    className="rounded-xl bg-surface-lighter border border-border overflow-hidden"
                  >
                    <div className="aspect-[9/16] bg-gradient-to-br from-neon/10 via-neon-purple/10 to-neon-pink/10 flex items-center justify-center relative">
                      <Play className="w-8 h-8 text-neon/60" />
                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/60 text-white">{short.duration}</span>
                        <div className="flex items-center gap-2 text-[10px] text-white">
                          <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" />{short.views}</span>
                          <span className="flex items-center gap-0.5"><Heart className="w-3 h-3" />{short.likes}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-2">
                      <span className="text-xs text-foreground">{short.title}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <h3 className="text-xs font-semibold text-foreground mb-3">AI Highlight Extraction</h3>
              <div className="space-y-2">
                {[
                  { scene: "Chapter 1: Opening", duration: "0:00-0:12", score: 92 },
                  { scene: "Chapter 2: Action Peak", duration: "2:15-2:40", score: 88 },
                  { scene: "Chapter 3: Climax", duration: "5:30-5:55", score: 95 },
                ].map((highlight) => (
                  <div key={highlight.scene} className="flex items-center justify-between p-2 rounded-lg bg-surface-lighter border border-border">
                    <div className="flex items-center gap-2">
                      <Scissors className="w-3 h-3 text-neon-pink" />
                      <span className="text-xs text-foreground">{highlight.scene}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-muted">{highlight.duration}</span>
                      <span className="text-[10px] font-bold text-neon">{highlight.score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

