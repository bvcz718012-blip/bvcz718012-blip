"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { TrendingUp, Video, Search, Globe, BarChart3, Heart, Eye, Users, Clock, ArrowUp, ArrowDown, Sparkles, Target } from "lucide-react"

const trendCategories = [
  { id: "Video", label: "Video", icon: Video },
  { id: "google", label: "Google Trends", icon: Globe },
  { id: "shorts", label: "Shorts", icon: TrendingUp },
  { id: "news", label: "News", icon: Search },
]

const sampleTrends = [
  { keyword: "AI Video Generator", volume: "240K", trend: 85, direction: "up" },
  { keyword: "Cyberpunk Fashion", volume: "180K", trend: 72, direction: "up" },
  { keyword: "Anime AI Art", volume: "320K", trend: 91, direction: "up" },
  { keyword: "AI Short Film", volume: "95K", trend: 64, direction: "up" },
  { keyword: "Vibe Coding", volume: "150K", trend: 78, direction: "up" },
  { keyword: "AI News Anchor", volume: "45K", trend: 23, direction: "down" },
]

export default function TrendsPage() {
  const [activeCategory, setActiveCategory] = useState("Video")
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted mb-4 border border-neon/20">
            <TrendingUp className="w-3 h-3 text-neon" />
            TREND ANALYSIS
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="text-gradient-neon">Trend Intelligence</span>
          </h1>
          <p className="text-muted max-w-2xl mx-auto text-sm">
            Real-time trend analysis from Google, Video, and social platforms. AI-powered content opportunity detection.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          {trendCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeCategory === cat.id
                  ? "bg-neon/20 text-neon border border-neon/50"
                  : "bg-surface-lighter text-muted border border-border hover:border-neon/30"
              }`}
            >
              <cat.icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto mb-8"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-lighter border border-border rounded-xl py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted outline-none focus:border-neon/50 transition-all"
              placeholder="Search trends, keywords, topics..."
            />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Trending Keywords */}
          <div className="lg:col-span-2 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-foreground">Trending Keywords</h2>
                <div className="flex items-center gap-1 text-xs text-muted">
                  <Clock className="w-3 h-3" />
                  Updated 2 min ago
                </div>
              </div>

              <div className="space-y-2">
                {sampleTrends.map((trend, idx) => (
                  <motion.div
                    key={trend.keyword}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-lighter border border-border hover:border-neon/20 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted w-5">{idx + 1}</span>
                      <div>
                        <span className="text-sm text-foreground">{trend.keyword}</span>
                        <div className="text-xs text-muted">{trend.volume} searches</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-20 h-1.5 bg-surface rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            trend.direction === "up" ? "bg-neon" : "bg-red-400"
                          }`}
                          style={{ width: `${trend.trend}%` }}
                        />
                      </div>
                      <div className={`flex items-center gap-0.5 text-xs ${
                        trend.direction === "up" ? "text-neon-green" : "text-red-400"
                      }`}>
                        {trend.direction === "up" ? (
                          <ArrowUp className="w-3 h-3" />
                        ) : (
                          <ArrowDown className="w-3 h-3" />
                        )}
                        {trend.trend}%
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Video Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">Video Popularity Analysis</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { icon: Eye, label: "Avg Views", value: "1.2M", change: "+23%" },
                  { icon: Heart, label: "Avg Likes", value: "85K", change: "+15%" },
                  { icon: Users, label: "Subscribers", value: "500K", change: "+8%" },
                  { icon: Target, label: "CTR", value: "12.5%", change: "+2.1%" },
                ].map((stat) => (
                  <div key={stat.label} className="p-3 rounded-xl bg-surface-lighter border border-border text-center">
                    <stat.icon className="w-4 h-4 mx-auto mb-1 text-neon" />
                    <div className="text-lg font-bold text-foreground">{stat.value}</div>
                    <div className="text-[10px] text-muted">{stat.label}</div>
                    <div className="text-[10px] text-neon-green">{stat.change}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right: AI Recommendations */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">AI Recommendations</h2>
              <div className="space-y-3">
                {[
                  { topic: "AI Cyberpunk Short Film", score: 95, reason: "High engagement trend" },
                  { topic: "Anime AI Music Video", score: 88, reason: "Viral dance content" },
                  { topic: "Future Tech Documentary", score: 82, reason: "Growing search volume" },
                  { topic: "AI Horror Shorts Series", score: 76, reason: "Seasonal trend" },
                  { topic: "Vibe Coding Tutorial", score: 91, reason: "Explosive growth" },
                ].map((rec, idx) => (
                  <motion.div
                    key={rec.topic}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3 rounded-xl bg-surface-lighter border border-border hover:border-neon/20 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-foreground">{rec.topic}</span>
                      <span className="text-[10px] font-bold text-neon">{rec.score}%</span>
                    </div>
                    <div className="text-[10px] text-muted">{rec.reason}</div>
                    <div className="w-full h-1 mt-2 bg-surface rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-neon to-neon-purple rounded-full"
                        style={{ width: `${rec.score}%` }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h3 className="text-xs font-semibold text-foreground mb-3">Best Upload Times</h3>
              <div className="space-y-2">
                {[
                  { day: "Monday", time: "14:00 PST", score: 78 },
                  { day: "Wednesday", time: "18:00 PST", score: 92 },
                  { day: "Friday", time: "16:00 PST", score: 85 },
                  { day: "Saturday", time: "11:00 PST", score: 88 },
                ].map((slot) => (
                  <div key={slot.day} className="flex items-center justify-between p-2 rounded-lg bg-surface-lighter">
                    <div>
                      <span className="text-xs text-foreground">{slot.day}</span>
                      <span className="text-[10px] text-muted ml-2">{slot.time}</span>
                    </div>
                    <span className="text-[10px] font-bold text-neon">{slot.score}%</span>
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

