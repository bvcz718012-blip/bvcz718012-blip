"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Wifi, WifiOff, Loader2 } from "lucide-react"

interface OllamaStatus {
  status: "connected" | "disconnected" | "checking"
  model?: string
}

export function OllamaStatus() {
  const [status, setStatus] = useState<OllamaStatus>({ status: "checking" })

  useEffect(() => {
    let mounted = true
    const check = async () => {
      try {
        const res = await fetch("/api/ollama")
        const data = await res.json()
        if (!mounted) return
        if (data.status === "connected") {
          setStatus({ status: "connected", model: data.available?.story || data.models?.[0] })
        } else {
          setStatus({ status: "disconnected" })
        }
      } catch {
        if (mounted) setStatus({ status: "disconnected" })
      }
    }
    check()
    const interval = setInterval(check, 30000)
    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-2 py-1 rounded-md text-xs",
        status.status === "connected" && "text-success",
        status.status === "disconnected" && "text-error",
        status.status === "checking" && "text-muted"
      )}
    >
      {status.status === "checking" ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : status.status === "connected" ? (
        <Wifi className="w-3 h-3" />
      ) : (
        <WifiOff className="w-3 h-3" />
      )}
      <span className="hidden sm:inline">
        {status.status === "connected" ? "AI Ready" : status.status === "disconnected" ? "AI Offline" : "checking..."}
      </span>
    </div>
  )
}
