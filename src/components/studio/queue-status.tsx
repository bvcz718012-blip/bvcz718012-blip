"use client"

import { useState, useEffect, useCallback } from "react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import type { QueueJob, QueueStats } from "@/lib/services/types"
import {
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  List,
  Play,
  Square,
  RefreshCw,
  AlertTriangle,
  BarChart3,
} from "lucide-react"

const STATUS_ICONS = {
  pending: Clock,
  processing: Loader2,
  completed: CheckCircle2,
  failed: XCircle,
  cancelled: XCircle,
}

const STATUS_COLORS = {
  pending: "text-yellow-400",
  processing: "text-primary",
  completed: "text-success",
  failed: "text-error",
  cancelled: "text-muted",
}

interface QueueStatusProps {
  projectId?: string
  pollingInterval?: number
}

export function QueueStatus({ projectId, pollingInterval = 3000 }: QueueStatusProps) {
  const [stats, setStats] = useState<QueueStats | null>(null)
  const [jobs, setJobs] = useState<QueueJob[]>([])
  const [workerRunning, setWorkerRunning] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, workersRes] = await Promise.all([
        fetch("/api/queue/stats"),
        fetch("/api/queue/workers"),
      ])

      if (statsRes.ok) {
        const d = await statsRes.json()
        setStats(d.data)
      }
      if (workersRes.ok) {
        const d = await workersRes.json()
        setWorkerRunning(d.data.running)
      }
    } catch {
      // poll silently
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, pollingInterval)
    return () => clearInterval(interval)
  }, [fetchData, pollingInterval])

  const toggleWorker = async () => {
    const action = workerRunning ? "stop" : "start"
    const res = await fetch("/api/queue/workers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    })
    if (res.ok) {
      const d = await res.json()
      setWorkerRunning(d.data.running)
    }
  }

  const clearCompleted = async () => {
    // This would call a clear endpoint; for now just refresh
    fetchData()
  }

  if (loading) {
    return (
      <GlassCard glow="none" className="p-4">
        <div className="flex items-center gap-3 text-muted">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Loading queue status...</span>
        </div>
      </GlassCard>
    )
  }

  return (
    <GlassCard glow="none" className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Queue Status</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleWorker}
            className="gap-1"
          >
            {workerRunning ? (
              <><Square className="w-3 h-3" /> Stop</>
            ) : (
              <><Play className="w-3 h-3" /> Start</>
            )}
          </Button>
          <Button variant="ghost" size="sm" onClick={fetchData}>
            <RefreshCw className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-5 gap-2 mb-3">
          {[
            { label: "Total", value: stats.total, color: "text-foreground" },
            { label: "Pending", value: stats.pending, color: "text-yellow-400" },
            { label: "Active", value: stats.processing, color: "text-primary" },
            { label: "Done", value: stats.completed, color: "text-success" },
            { label: "Failed", value: stats.failed, color: "text-error" },
          ].map((s) => (
            <div key={s.label} className="text-center p-2 rounded-lg bg-surface-light">
              <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {jobs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-1 max-h-48 overflow-y-auto"
          >
            {jobs.slice(0, 10).map((job) => {
              const Icon = STATUS_ICONS[job.status]
              const color = STATUS_COLORS[job.status]
              return (
                <div
                  key={job.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-surface-light text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-3.5 h-3.5 ${job.status === "processing" ? "animate-spin" : ""} ${color}`} />
                    <span className="text-xs font-mono text-muted">{job.type}</span>
                    <span className="text-xs">{job.phase}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {job.status === "processing" && (
                      <div className="w-16 h-1 rounded-full bg-surface overflow-hidden">
                        <motion.div
                          className="h-full bg-primary"
                          animate={{ width: `${job.progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    )}
                    <span className={`text-xs ${color}`}>{job.status}</span>
                  </div>
                </div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  )
}
