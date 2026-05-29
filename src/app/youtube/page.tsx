"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Video, Upload, Clock, Settings, Eye, Heart, MessageCircle, TrendingUp, Calendar, Globe, Check, AlertCircle } from "lucide-react"

export default function YouTubePage() {
  const [scheduledUploads] = useState([
    { title: "Cyberpunk Samurai - Episode 1", date: "2026-06-01T14:00", status: "scheduled", views: 0 },
    { title: "AI Dance Compilation Vol.3", date: "2026-06-03T18:00", status: "scheduled", views: 0 },
    { title: "Vibe Coding Tutorial #5", date: "2026-06-05T16:00", status: "draft", views: 0 },
  ])

  const [uploadedVideos] = useState([
    { title: "Neon City Dreams", date: "2026-05-28", status: "published", views: "12.4K", likes: 892, comments: 45 },
    { title: "AI Short: Cyber Run", date: "2026-05-25", status: "published", views: "8.2K", likes: 523, comments: 28 },
    { title: "Behind the AI", date: "2026-05-20", status: "published", views: "4.1K", likes: 312, comments: 15 },
  ])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted mb-4 border border-red-500/20">
            <Video className="w-3 h-3 text-red-400" />
            Video PUBLISHER
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="text-gradient-neon">Video Publisher</span>
          </h1>
          <p className="text-muted max-w-2xl mx-auto text-sm">
            Auto-upload, schedule, and manage your AI-generated content on Video with optimal timing.
          </p>
        </motion.div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          {[
            { icon: Eye, label: "Total Views", value: "24.7K", change: "+12%" },
            { icon: Heart, label: "Total Likes", value: "1.7K", change: "+8%" },
            { icon: MessageCircle, label: "Comments", value: "88", change: "+5%" },
            { icon: TrendingUp, label: "Engagement", value: "6.8%", change: "+2.3%" },
            { icon: Calendar, label: "Scheduled", value: "3", change: "" },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-3 text-center">
              <stat.icon className="w-4 h-4 mx-auto mb-1 text-red-400" />
              <div className="text-lg font-bold text-foreground">{stat.value}</div>
              <div className="text-[10px] text-muted">{stat.label}</div>
              {stat.change && <div className="text-[10px] text-neon-green">{stat.change}</div>}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Form */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">New Upload</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Video File</label>
                  <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-red-400/30 transition-all cursor-pointer">
                    <Upload className="w-6 h-6 mx-auto mb-2 text-muted" />
                    <span className="text-xs text-muted">Drop or click to upload</span>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Title</label>
                  <input className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground outline-none focus:border-red-400/50" placeholder="Video title" />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Description</label>
                  <textarea className="w-full h-20 bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground resize-none outline-none focus:border-red-400/50" />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Tags</label>
                  <input className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground outline-none focus:border-red-400/50" placeholder="AI, cyberpunk, animation" />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Schedule</label>
                  <input type="datetime-local" className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground outline-none focus:border-red-400/50" />
                </div>
                <button className="w-full py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-all flex items-center justify-center gap-2">
                  <Video className="w-4 h-4" />
                  Upload to Video
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right: Scheduled & Published */}
          <div className="lg:col-span-2 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">Scheduled Uploads</h2>
              <div className="space-y-2">
                {scheduledUploads.map((upload, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-surface-lighter border border-border">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        upload.status === "scheduled" ? "bg-yellow-500/20" : "bg-muted/20"
                      }`}>
                        <Clock className={`w-4 h-4 ${upload.status === "scheduled" ? "text-yellow-400" : "text-muted"}`} />
                      </div>
                      <div>
                        <span className="text-sm text-foreground">{upload.title}</span>
                        <div className="text-[10px] text-muted">
                          {new Date(upload.date).toLocaleString()} ??{upload.status}
                        </div>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-[10px] ${
                      upload.status === "scheduled" ? "bg-yellow-500/20 text-yellow-400" : "bg-muted/20 text-muted"
                    }`}>
                      {upload.status}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">Published Videos</h2>
              <div className="space-y-2">
                {uploadedVideos.map((video, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-surface-lighter border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                        <Video className="w-4 h-4 text-red-400" />
                      </div>
                      <div>
                        <span className="text-sm text-foreground">{video.title}</span>
                        <div className="flex items-center gap-3 text-[10px] text-muted mt-0.5">
                          <span>{video.date}</span>
                          <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{video.views}</span>
                          <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{video.likes}</span>
                          <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{video.comments}</span>
                        </div>
                      </div>
                    </div>
                    <Check className="w-4 h-4 text-neon-green" />
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Upload Time Recommendation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h3 className="text-xs font-semibold text-foreground mb-3">AI Upload Time Recommendation</h3>
              <div className="flex items-center gap-4 p-3 rounded-xl bg-gradient-to-r from-neon/10 to-neon-purple/10 border border-neon/20">
                <div className="w-12 h-12 rounded-xl bg-neon/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-neon" />
                </div>
                <div>
                  <div className="text-sm font-bold text-neon">Wednesday 18:00 PST</div>
                  <div className="text-xs text-muted">Best time based on your audience. Predicted reach: +32%</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

