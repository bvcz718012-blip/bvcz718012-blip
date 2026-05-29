import { HeroSection } from "@/components/cinema/hero-section"
import { MovieGrid } from "@/components/cinema/movie-grid"
import { FactoryShowcase } from "@/components/factory/factory-showcase"

const trendingMovies = [
  { id: "1", title: "Neon Dynasty", genre: "Sci-Fi", duration: 12, rating: 4.8 },
  { id: "2", title: "Shadow Realm", genre: "Fantasy", duration: 8, rating: 4.6 },
  { id: "3", title: "Cyber Heist", genre: "Action", duration: 15, rating: 4.9 },
  { id: "4", title: "Echoes of Tomorrow", genre: "Drama", duration: 10, rating: 4.5 },
  { id: "5", title: "Pixel Noir", genre: "Thriller", duration: 7, rating: 4.7 },
  { id: "6", title: "Stellar Drift", genre: "Adventure", duration: 14, rating: 4.4 },
]

const popularMovies = [
  { id: "7", title: "Quantum Hearts", genre: "Romance", duration: 9, rating: 4.3 },
  { id: "8", title: "The Last Code", genre: "Sci-Fi", duration: 11, rating: 4.8 },
  { id: "9", title: "Crimson Tide", genre: "Action", duration: 13, rating: 4.6 },
  { id: "10", title: "Ghost Protocol", genre: "Thriller", duration: 8, rating: 4.7 },
  { id: "11", title: "Aurora Rising", genre: "Fantasy", duration: 16, rating: 4.9 },
  { id: "12", title: "Binary Sunset", genre: "Drama", duration: 10, rating: 4.5 },
]

export default function Home() {
  return (
    <div>
      <HeroSection />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <FactoryShowcase />
        <MovieGrid title="Trending Now" movies={trendingMovies} />
        <MovieGrid title="Popular on NEON OMEGA" movies={popularMovies} />
      </div>
    </div>
  )
}
