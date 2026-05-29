"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Play, Clock, Star } from "lucide-react"

interface MovieCardProps {
  id: string
  title: string
  genre: string
  duration: number
  rating?: number
  thumbnail?: string
  className?: string
  index?: number
}

export function MovieCard({
  id,
  title,
  genre,
  duration,
  rating = 4.5,
  thumbnail,
  className,
  index = 0,
}: MovieCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={cn("cinematic-card group cursor-pointer", className)}
    >
      <Link href={`/watch/${id}`}>
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-surface-light">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface via-surface-light to-surface">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-primary/20 flex items-center justify-center">
                  <Play className="w-5 h-5 text-primary ml-0.5" />
                </div>
                <p className="text-xs text-muted">Preview</p>
              </div>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="flex items-center gap-2 text-xs text-muted mb-1">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {duration}m
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-500" />
                  {rating}
                </span>
              </div>
              <button className="w-full flex items-center justify-center gap-2 bg-primary/90 hover:bg-primary text-white text-sm font-medium py-2 rounded-lg transition-colors">
                <Play className="w-4 h-4" />
                Play
              </button>
            </div>
          </div>

          <div className="absolute top-3 left-3">
            <span className="px-2 py-0.5 bg-primary/90 text-white text-xs font-medium rounded-md">
              {genre}
            </span>
          </div>

          {!thumbnail && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-primary/30 flex items-center justify-center backdrop-blur-sm">
                <Play className="w-6 h-6 text-white ml-0.5" />
              </div>
            </div>
          )}
        </div>
        <div className="mt-2.5">
          <h3 className="text-sm font-medium text-foreground truncate">{title}</h3>
          <p className="text-xs text-muted">{duration} min</p>
        </div>
      </Link>
    </motion.div>
  )
}
