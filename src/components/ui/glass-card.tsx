"use client"

import { cn } from "@/lib/utils"

interface GlassCardProps {
  className?: string
  children: React.ReactNode
  glow?: "red" | "cyan" | "purple" | "none"
}

export function GlassCard({ className, children, glow = "none" }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass rounded-2xl p-6",
        glow === "red" && "neon-glow",
        glow === "cyan" && "neon-glow-cyan",
        glow === "purple" && "shadow-[0_0_20px_rgba(124,58,237,0.3)]",
        className
      )}
    >
      {children}
    </div>
  )
}
