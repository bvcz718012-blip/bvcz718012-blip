import { MovieGrid } from "@/components/cinema/movie-grid"
import { GlassCard } from "@/components/ui/glass-card"
import { Film, Video, Music, Play, Clock } from "lucide-react"

const allMovies = [
  { id: "1", title: "Neon Dynasty", genre: "Sci-Fi", duration: 12, rating: 4.8 },
  { id: "2", title: "Shadow Realm", genre: "Fantasy", duration: 8, rating: 4.6 },
  { id: "3", title: "Cyber Heist", genre: "Action", duration: 15, rating: 4.9 },
  { id: "4", title: "Echoes of Tomorrow", genre: "Drama", duration: 10, rating: 4.5 },
  { id: "5", title: "Pixel Noir", genre: "Thriller", duration: 7, rating: 4.7 },
  { id: "6", title: "Stellar Drift", genre: "Adventure", duration: 14, rating: 4.4 },
  { id: "7", title: "Quantum Hearts", genre: "Romance", duration: 9, rating: 4.3 },
  { id: "8", title: "The Last Code", genre: "Sci-Fi", duration: 11, rating: 4.8 },
  { id: "9", title: "Crimson Tide", genre: "Action", duration: 13, rating: 4.6 },
  { id: "10", title: "Ghost Protocol", genre: "Thriller", duration: 8, rating: 4.7 },
  { id: "11", title: "Aurora Rising", genre: "Fantasy", duration: 16, rating: 4.9 },
  { id: "12", title: "Binary Sunset", genre: "Drama", duration: 10, rating: 4.5 },
  { id: "13", title: "Neon Dance", genre: "Dance", duration: 3, rating: 4.2 },
  { id: "14", title: "Cyber Run", genre: "Shorts", duration: 1, rating: 4.0 },
  { id: "15", title: "AI Documentary", genre: "Docu", duration: 20, rating: 4.7 },
]

const categories = [
  { icon: Film, label: "Movies", count: 8 },
  { icon: Video, label: "Shorts", count: 4 },
  { icon: Music, label: "Dance", count: 2 },
  { icon: Play, label: "Series", count: 1 },
]

export default function Library() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gradient-neon">Content Library</h1>
        <p className="text-muted mt-1">All your AI-generated content</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {categories.map((cat) => (
          <button key={cat.label} className="glass-card p-4 text-center hover:border-neon/30 transition-all">
            <cat.icon className="w-5 h-5 mx-auto mb-1 text-neon" />
            <div className="text-sm font-semibold text-foreground">{cat.label}</div>
            <div className="text-xs text-muted">{cat.count} items</div>
          </button>
        ))}
      </div>

      <MovieGrid title="All Content" movies={allMovies} />
    </div>
  )
}

