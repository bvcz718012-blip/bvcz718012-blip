"use client"

import { MovieCard } from "./movie-card"

interface Movie {
  id: string
  title: string
  genre: string
  duration: number
  rating?: number
  thumbnail?: string
}

interface MovieGridProps {
  title: string
  movies: Movie[]
}

export function MovieGrid({ title, movies }: MovieGridProps) {
  return (
    <section className="py-8">
      <h2 className="text-xl font-bold text-foreground mb-6">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {movies.map((movie, idx) => (
          <MovieCard key={movie.id} {...movie} index={idx} />
        ))}
      </div>
    </section>
  )
}
