"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Cpu, Server, Zap, Activity, Thermometer, Clock, RefreshCw, Power, BarChart3, Wifi, WifiOff, Loader2, AlertCircle, ChevronRight, Play, Square } from "lucide-react"
import type { GPUProvider } from "@/lib/services/types"

const gpuProviders: { id: GPUProvider; label: string; description: string }[] = [
  { id: "lightning-ai", label: "Lightning AI", description: "Cloud GPU" },
  { id: "runpod", label: "RunPod", description: "Serverless GPU" },
  { id: "vast-ai", label: "Vast.ai", description: "Decentralized" },
  { id: "paperspace", label: "Paperspace", description: "ML Cloud" },
]

interface GPUStatusData {
  connected: boolean
  provider: GPUProvider
  gpuModel?: string
  vramTotal: number
  vramUsed: number
  vramFree: number
  temperature?: number
  utilization?: number
  runningJobs: number
  queueLength: number
}

interface GPUJobData {
  id: string
  name: string
  status: "running" | "queued" | "completed" | "failed"
  progress: number
}

export default function GPUPage() {
  const [selectedProvider, setSelectedProvider] = useState<GPUProvider | null>(null)
  const [connected, setConnected] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<GPUStatusData | null>(null)
  const [jobs, setJobs] = useState<GPUJobData[]>([])
  const [logs, setLogs] = useState<string[]>([])
  const [polling, setPolling] = useState<ReturnType<typeof setInterval> | null>(null)

  const addLog = useCallback((msg: string) => {
    setLogs((prev) => [...prev.slice(-99), msg])
  }, [])

  const fetchStatus = useCallback(async () => {
    if (!selectedProvider || !apiKey) return
    try {
      const res = await fetch("/api/gpu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: selectedProvider, api_key: apiKey, action: "status" }),
      })
      const d = await res.json()
      if (d.success) {
        setStatus(d.data)
        const gpu = d.data as GPUStatusData
        addLog(`[STATUS] GPU: ${gpu.gpuModel || "N/A"}, VRAM: ${gpu.vramUsed}GB/${gpu.vramTotal}GB, Jobs: ${gpu.runningJobs}`)
      }
    } catch { /* ignore polling errors */ }
  }, [selectedProvider, apiKey, addLog])

  const fetchJobs = useCallback(async () => {
    if (!selectedProvider || !apiKey) return
    try {
      const res = await fetch("/api/gpu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: selectedProvider, api_key: apiKey, action: "jobs" }),
      })
      const d = await res.json()
      if (d.success) setJobs(d.data)
    } catch { /* ignore */ }
  }, [selectedProvider, apiKey])

  useEffect(() => {
    if (connected) {
      fetchStatus()
      fetchJobs()
      const interval = setInterval(() => {
        fetchStatus()
        fetchJobs()
      }, 10000)
      setPolling(interval)
      return () => clearInterval(interval)
    } else {
      if (polling) clearInterval(polling)
      setPolling(null)
      setStatus(null)
      setJobs([])
    }
  }, [connected, fetchStatus, fetchJobs])

  const handleConnect = async () => {
    if (!selectedProvider || !apiKey) return
    setLoading(true)
    setError(null)
    addLog(`[INFO] Connecting to ${selectedProvider}...`)
    try {
      const res = await fetch("/api/gpu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: selectedProvider, api_key: apiKey, action: "connect" }),
      })
      const d = await res.json()
      if (d.success) {
        setConnected(true)
        setStatus(d.data)
        addLog(`[OK] Connected to ${selectedProvider}`)
      } else {
        setError(d.error || "Connection failed")
        addLog(`[ERROR] ${d.error || "Connection failed"}`)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Connection error"
      setError(msg)
      addLog(`[ERROR] ${msg}`)
    }
    setLoading(false)
  }

  const handleDisconnect = async () => {
    setLoading(true)
    addLog(`[INFO] Disconnecting from ${selectedProvider}...`)
    try {
      await fetch("/api/gpu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: selectedProvider, api_key: apiKey, action: "disconnect" }),
      })
    } catch { /* ignore */ }
    setConnected(false)
    setStatus(null)
    setJobs([])
    addLog(`[OK] Disconnected from ${selectedProvider}`)
    setLoading(false)
  }

  const vramPercent = status ? Math.round((status.vramUsed / Math.max(status.vramTotal, 1)) * 100) : 0

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted mb-4 border border-neon/20">
            <Cpu className="w-3 h-3 text-neon" />
            GPU CLOUD
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="text-gradient-neon">GPU Cloud Console</span>
          </h1>
          <p className="text-muted max-w-2xl mx-auto text-sm">
            Connect and manage cloud GPU providers for AI model inference and rendering.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Provider Selection */}
          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">GPU Providers</h2>
              <div className="space-y-2">
                {gpuProviders.map((provider) => (
                  <button
                    key={provider.id}
                    onClick={() => setSelectedProvider(provider.id)}
                    className={`w-full p-3 rounded-xl text-left transition-all border ${
                      selectedProvider === provider.id
                        ? "bg-neon/20 border-neon/50"
                        : "bg-surface-lighter border-border hover:border-neon/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold text-foreground">{provider.label}</div>
                        <div className="text-xs text-muted">{provider.description}</div>
                      </div>
                      <Server className={`w-5 h-5 ${selectedProvider === provider.id ? "text-neon" : "text-muted"}`} />
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs text-muted block mb-1">API Key</label>
                  <input
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    type="password"
                    className="w-full bg-surface-lighter border border-border rounded-xl p-2.5 text-sm text-foreground placeholder:text-muted outline-none focus:border-neon/50"
                    placeholder="sk-..."
                  />
                </div>
                {error && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                    <AlertCircle className="w-3 h-3 flex-shrink-0" />
                    {error}
                  </div>
                )}
                {!connected ? (
                  <button
                    onClick={handleConnect}
                    disabled={!selectedProvider || !apiKey || loading}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                      !selectedProvider || !apiKey || loading
                        ? "bg-muted/20 text-muted cursor-not-allowed"
                        : "bg-neon text-black hover:opacity-90"
                    }`}
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
                    {loading ? "Connecting..." : "Connect"}
                  </button>
                ) : (
                  <button
                    onClick={handleDisconnect}
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <WifiOff className="w-4 h-4" />}
                    {loading ? "Disconnecting..." : "Disconnect"}
                  </button>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right: Status Panel */}
          <div className="lg:col-span-2 space-y-4">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-semibold text-foreground">GPU Status</h2>
                <div className="flex items-center gap-2">
                  {connected && (
                    <button onClick={() => { fetchStatus(); fetchJobs() }} className="p-1.5 rounded-lg hover:bg-surface-lighter text-muted hover:text-foreground transition-all">
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${
                    connected ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-green-400" : "bg-red-400"}`} />
                    {connected ? "Connected" : "Disconnected"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { icon: Cpu, label: "GPU Model", value: status?.gpuModel || "—", color: "text-neon" },
                  { icon: Thermometer, label: "Temperature", value: status?.temperature ? `${status.temperature}°C` : "—", color: "text-yellow-400" },
                  { icon: Activity, label: "Utilization", value: status?.utilization ? `${status.utilization}%` : "—", color: "text-neon-green" },
                  { icon: Zap, label: "Power", value: status?.runningJobs ? `${status.runningJobs} jobs` : "—", color: "text-neon-pink" },
                ].map((stat) => (
                  <div key={stat.label} className="p-3 rounded-xl bg-surface-lighter border border-border text-center">
                    <stat.icon className={`w-4 h-4 mx-auto mb-1 ${stat.color}`} />
                    <div className="text-lg font-bold text-foreground">{stat.value}</div>
                    <div className="text-[10px] text-muted">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted">VRAM Usage</span>
                    <span className="text-xs text-foreground">{status ? `${status.vramUsed}GB / ${status.vramTotal}GB` : "—"}</span>
                  </div>
                  <div className="w-full h-2 bg-surface-lighter rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-neon to-neon-purple rounded-full" style={{ width: `${vramPercent}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted">Queue</span>
                    <span className="text-xs text-foreground">{status ? `${status.queueLength} jobs waiting` : "—"}</span>
                  </div>
                  <div className="w-full h-2 bg-surface-lighter rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-neon-pink to-orange-400 rounded-full" style={{ width: `${Math.min(status?.queueLength ? status.queueLength * 20 : 0, 100)}%` }} />
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-6"
              >
                <h3 className="text-xs font-semibold text-foreground mb-3">Active Jobs</h3>
                {jobs.length === 0 ? (
                  <div className="text-center py-6 text-muted text-xs">No active jobs</div>
                ) : (
                  <div className="space-y-2">
                    {jobs.map((job) => (
                      <div key={job.id} className="p-2 rounded-lg bg-surface-lighter border border-border">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            {job.status === "running" ? (
                              <Play className="w-3 h-3 text-neon" />
                            ) : job.status === "queued" ? (
                              <Clock className="w-3 h-3 text-yellow-400" />
                            ) : (
                              <Square className="w-3 h-3 text-green-400" />
                            )}
                            <span className="text-xs text-foreground">{job.name}</span>
                          </div>
                          <span className={`text-[10px] ${job.status === "running" ? "text-neon" : job.status === "queued" ? "text-yellow-400" : "text-green-400"}`}>
                            {job.status}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-surface rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-neon to-neon-purple rounded-full" style={{ width: `${job.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-6"
              >
                <h3 className="text-xs font-semibold text-foreground mb-3">Live Logs</h3>
                <div className="space-y-1 font-mono text-[10px] h-[200px] overflow-y-auto">
                  {logs.length === 0 ? (
                    <div className="text-muted">Waiting for connection...</div>
                  ) : (
                    logs.map((log, i) => (
                      <div key={i}>
                        {log.startsWith("[OK]") ? (
                          <span className="text-green-400">{log}</span>
                        ) : log.startsWith("[ERROR]") ? (
                          <span className="text-red-400">{log}</span>
                        ) : log.startsWith("[WARN]") ? (
                          <span className="text-yellow-400">{log}</span>
                        ) : (
                          <span className="text-muted">{log}</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
