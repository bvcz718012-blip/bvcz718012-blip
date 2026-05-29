"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { Play, Pause, Volume2, VolumeX, Maximize, SkipForward, SkipBack, Download, Film } from "lucide-react"

interface PreviewPlayerProps {
  src?: string
  title?: string
  poster?: string
  onTimeUpdate?: (currentTime: number) => void
  onEnded?: () => void
  downloadUrl?: string
  className?: string
  controls?: boolean
  autoPlay?: boolean
}

export function PreviewPlayer({
  src,
  title,
  poster,
  onTimeUpdate,
  onEnded,
  downloadUrl,
  className = "",
  controls = true,
  autoPlay = false,
}: PreviewPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [hasFile, setHasFile] = useState(!!src)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setHasFile(!!src)
  }, [src])

  const formatTime = (t: number) => {
    if (!t || !isFinite(t)) return "0:00"
    const m = Math.floor(t / 60)
    const s = Math.floor(t % 60)
    return `${m}:${s.toString().padStart(2, "0")}`
  }

  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play().catch(() => {})
      setIsPlaying(true)
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }, [])

  const toggleMute = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setIsMuted(video.muted)
  }, [])

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value)
    const video = videoRef.current
    if (!video) return
    video.volume = v
    setVolume(v)
    setIsMuted(v === 0)
  }, [])

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value)
    const video = videoRef.current
    if (!video) return
    video.currentTime = t
    setCurrentTime(t)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      await el.requestFullscreen()
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }, [])

  const skip = useCallback((dir: "forward" | "back") => {
    const video = videoRef.current
    if (!video) return
    video.currentTime += dir === "forward" ? 10 : -10
  }, [])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!hasFile) return
      switch (e.key) {
        case " ":
          e.preventDefault()
          togglePlay()
          break
        case "ArrowLeft":
          skip("back")
          break
        case "ArrowRight":
          skip("forward")
          break
        case "f":
          toggleFullscreen()
          break
        case "m":
          toggleMute()
          break
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [hasFile, togglePlay, toggleFullscreen, toggleMute, skip])

  useEffect(() => {
    const handleFSChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener("fullscreenchange", handleFSChange)
    return () => document.removeEventListener("fullscreenchange", handleFSChange)
  }, [])

  const showControlsTemporarily = () => {
    setShowControls(true)
    if (hideTimer.current) clearTimeout(hideTimer.current)
    if (isPlaying) {
      hideTimer.current = setTimeout(() => setShowControls(false), 3000)
    }
  }

  if (!hasFile) {
    return (
      <div className={`flex items-center justify-center bg-black/60 ${className}`}>
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-neon/20 to-neon-purple/20 border border-neon/20 flex items-center justify-center">
            <Film className="w-8 h-8 text-neon/60" />
          </div>
          <p className="text-muted text-sm">No video to preview</p>
          <p className="text-xs text-muted mt-1">Generate or render content first</p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`relative bg-black overflow-hidden group ${className}`}
      onMouseMove={showControlsTemporarily}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        onTimeUpdate={() => {
          const v = videoRef.current
          if (v) {
            setCurrentTime(v.currentTime)
            onTimeUpdate?.(v.currentTime)
          }
        }}
        onLoadedMetadata={() => {
          const v = videoRef.current
          if (v) setDuration(v.duration)
        }}
        onEnded={() => {
          setIsPlaying(false)
          onEnded?.()
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        playsInline
        preload="metadata"
      />

      {/* Play overlay */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer" onClick={togglePlay}>
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="w-16 h-16 rounded-full bg-neon/30 backdrop-blur-sm flex items-center justify-center hover:bg-neon/50 transition-colors"
          >
            <Play className="w-7 h-7 text-white ml-1" />
          </motion.div>
        </div>
      )}

      {/* Controls */}
      <motion.div
        initial={false}
        animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 20 }}
        transition={{ duration: 0.2 }}
        className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent pt-12 pb-3 px-4"
      >
        {/* Progress bar */}
        <div className="flex items-center gap-3 mb-2">
          <span className="text-xs text-white/70 font-mono w-10">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="flex-1 h-1 appearance-none bg-white/20 rounded-full cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neon [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(0,240,255,0.5)]"
          />
          <span className="text-xs text-white/70 font-mono w-10 text-right">{formatTime(duration)}</span>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => skip("back")} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white">
              <SkipBack className="w-4 h-4" />
            </button>
            <button onClick={togglePlay} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white">
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            <button onClick={() => skip("forward")} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white">
              <SkipForward className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1 ml-2">
              <button onClick={toggleMute} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white">
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 appearance-none bg-white/20 rounded-full cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {downloadUrl && (
              <a
                href={downloadUrl}
                download
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-neon"
                title="Download MP4"
              >
                <Download className="w-4 h-4" />
              </a>
            )}
            {title && <span className="text-xs text-white/50 max-w-[120px] truncate">{title}</span>}
            <button onClick={toggleFullscreen} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white">
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
