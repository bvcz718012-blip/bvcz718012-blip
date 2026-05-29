import { MovieGrid } from "@/components/cinema/movie-grid"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { Film, Clock, TrendingUp, Plus, Zap, Cpu, Video } from "lucide-react"
import Link from "next/link"

const myMovies = [
  { id: "101", title: "Neon Genesis", genre: "Sci-Fi", duration: 12, rating: 4.5 },
  { id: "102", title: "Dragon's Call", genre: "Fantasy", duration: 8, rating: 4.2 },
  { id: "103", title: "Cyber Heist", genre: "Action", duration: 15, rating: 4.8 },
  { id: "104", title: "Shadow Dance", genre: "Dance", duration: 3, rating: 4.0 },
]

const stats = [
  { label: "Total Movies", value: "12", icon: Film, color: "text-neon", bg: "bg-neon/10" },
  { label: "Processing", value: "2", icon: Cpu, color: "text-neon-purple", bg: "bg-neon-purple/10" },
  { label: "Video Uploads", value: "8", icon: Video, color: "text-red-400", bg: "bg-red-500/10" },
  { label: "Total Views", value: "24.7K", icon: TrendingUp, color: "text-neon-green", bg: "bg-neon-green/10" },
]

export default function Dashboard() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gradient-neon">Dashboard</h1>
          <p className="text-muted mt-1">Your NEON OMEGA content factory overview</p>
        </div>
        <div className="flex gap-2">
          <Link href="/factory">
            <Button className="gap-2 bg-gradient-to-r from-neon to-neon-purple text-black">
              <Zap className="w-4 h-4" />
              AI Factory
            </Button>
          </Link>
          <Link href="/create">
            <Button variant="outline" className="gap-2 border-neon/30 text-neon">
              <Plus className="w-4 h-4" />
              Create
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
        {stats.map((stat) => (
          <GlassCard key={stat.label} className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted">{stat.label}</p>
            </div>
          </GlassCard>
        ))}
      </div>

      <MovieGrid title="My Content" movies={myMovies} />
    </div>
  )
}

