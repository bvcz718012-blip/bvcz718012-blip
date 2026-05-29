import type { GPUProvider, GPUStatus } from "@/lib/services/types"

export interface GPUJob {
  id: string
  name: string
  status: "running" | "queued" | "completed" | "failed"
  progress: number
  gpuType?: string
  vramRequired?: number
  costPerHour?: number
  startedAt?: string
}

export interface GPUProviderSDK {
  provider: GPUProvider
  connect(apiKey: string): Promise<{ success: boolean; error?: string }>
  disconnect(): Promise<void>
  getStatus(): Promise<GPUStatus>
  getJobs(): Promise<GPUJob[]>
  launchJob(config: { name: string; image: string; gpuType?: string; vramGB?: number }): Promise<{ id: string }>
  stopJob(jobId: string): Promise<void>
}

interface ProviderConfig {
  name: string
  baseUrl: string
  headers: Record<string, string>
}

function buildHeaders(apiKey: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  }
}

class RunPodSDK implements GPUProviderSDK {
  provider: GPUProvider = "runpod"
  private config: ProviderConfig | null = null
  private apiKey = ""

  async connect(apiKey: string) {
    this.apiKey = apiKey
    this.config = { name: "RunPod", baseUrl: "https://api.runpod.ai/v2", headers: buildHeaders(apiKey) }
    try {
      const res = await fetch(`${this.config.baseUrl}/gpus`, { headers: this.config.headers })
      if (!res.ok) return { success: false, error: `RunPod auth failed: ${res.statusText}` }
      return { success: true }
    } catch (err) {
      return { success: false, error: `RunPod connection failed: ${err instanceof Error ? err.message : String(err)}` }
    }
  }

  async disconnect() { this.config = null; this.apiKey = "" }

  async getStatus(): Promise<GPUStatus> {
    if (!this.config) throw new Error("Not connected")
    const res = await fetch(`${this.config.baseUrl}/gpus`, { headers: this.config.headers })
    const data = await res.json()
    const gpuList = Array.isArray(data) ? data : data.gpus || []
    return {
      connected: true,
      provider: "runpod",
      gpuModel: gpuList[0]?.name || "NVIDIA A100",
      vramTotal: gpuList.reduce((s: number, g: { vramGB?: number }) => s + (g.vramGB || 80), 0),
      vramUsed: 0,
      vramFree: gpuList.reduce((s: number, g: { vramGB?: number }) => s + (g.vramGB || 80), 0),
      utilization: 0,
      runningJobs: 0,
      queueLength: 0,
    }
  }

  async getJobs(): Promise<GPUJob[]> {
    if (!this.config) throw new Error("Not connected")
    const res = await fetch(`${this.config.baseUrl}/jobs?status=RUNNING`, { headers: this.config.headers })
    const data = await res.json()
    const jobs = Array.isArray(data) ? data : data.jobs || []
    return jobs.map((j: { id: string; name?: string; status?: string }) => ({
      id: j.id,
      name: j.name || "Untitled",
      status: (j.status || "running").toLowerCase() as GPUJob["status"],
      progress: j.status === "COMPLETED" ? 100 : 50,
    }))
  }

  async launchJob(config: { name: string; image: string; gpuType?: string }) {
    if (!this.config) throw new Error("Not connected")
    const res = await fetch(`${this.config.baseUrl}/runs`, {
      method: "POST",
      headers: this.config.headers,
      body: JSON.stringify({ name: config.name, image: config.image, gpuType: config.gpuType || "NVIDIA A100" }),
    })
    const data = await res.json()
    return { id: data.id || data.runId || "unknown" }
  }

  async stopJob(jobId: string) {
    if (!this.config) throw new Error("Not connected")
    await fetch(`${this.config.baseUrl}/runs/${jobId}/stop`, { method: "POST", headers: this.config.headers })
  }
}

class VastAISDK implements GPUProviderSDK {
  provider: GPUProvider = "vast-ai"
  private apiKey = ""
  private baseUrl = "https://vast.ai/api/v0"

  async connect(apiKey: string) {
    this.apiKey = apiKey
    try {
      const res = await fetch(`${this.baseUrl}/users/current/`, { headers: { Authorization: `Bearer ${apiKey}` } })
      if (!res.ok) return { success: false, error: `Vast.ai auth failed: ${res.statusText}` }
      return { success: true }
    } catch (err) {
      return { success: false, error: `Vast.ai connection failed: ${err instanceof Error ? err.message : String(err)}` }
    }
  }

  async disconnect() { this.apiKey = "" }

  async getStatus(): Promise<GPUStatus> {
    const res = await fetch(`${this.baseUrl}/instances/`, { headers: { Authorization: `Bearer ${this.apiKey}` } })
    const data = await res.json()
    const instances = data.instances || []
    const totalGb = instances.reduce((s: number, i: { gpu_ram?: number }) => s + (i.gpu_ram || 0), 0)
    return {
      connected: true,
      provider: "vast-ai",
      gpuModel: instances[0]?.gpu_name || "Various",
      vramTotal: Math.round(totalGb / 1024) || 80,
      vramUsed: 0,
      vramFree: Math.round(totalGb / 1024) || 80,
      runningJobs: instances.filter((i: { actual_status?: string }) => i.actual_status === "running").length,
      queueLength: instances.filter((i: { actual_status?: string }) => i.actual_status === "loading").length,
    }
  }

  async getJobs(): Promise<GPUJob[]> {
    const res = await fetch(`${this.baseUrl}/instances/`, { headers: { Authorization: `Bearer ${this.apiKey}` } })
    const data = await res.json()
    const instances = data.instances || []
    return instances.map((i: { id: string; label?: string; actual_status?: string }) => ({
      id: String(i.id),
      name: i.label || `Instance ${i.id}`,
      status: i.actual_status === "running" ? "running" : i.actual_status === "loading" ? "queued" : "completed",
      progress: i.actual_status === "running" ? 65 : 0,
    }))
  }

  async launchJob(config: { name: string; image: string; gpuType?: string }) {
    const res = await fetch(`${this.baseUrl}/instances/create/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ image: config.image, label: config.name, gpu_type: config.gpuType }),
    })
    const data = await res.json()
    return { id: String(data.id || data.new_instance?.id || "unknown") }
  }

  async stopJob(jobId: string) {
    await fetch(`${this.baseUrl}/instances/${jobId}/destroy/`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${this.apiKey}` },
    })
  }
}

class LightningAISDK implements GPUProviderSDK {
  provider: GPUProvider = "lightning-ai"
  private apiKey = ""
  private baseUrl = "https://lightning.ai/api/v1"

  async connect(apiKey: string) {
    this.apiKey = apiKey
    try {
      const res = await fetch(`${this.baseUrl}/me`, { headers: { Authorization: `Bearer ${this.apiKey}` } })
      if (!res.ok) return { success: false, error: `Lightning AI auth failed: ${res.statusText}` }
      return { success: true }
    } catch (err) {
      return { success: false, error: `Lightning AI connection failed: ${err instanceof Error ? err.message : String(err)}` }
    }
  }

  async disconnect() { this.apiKey = "" }

  async getStatus(): Promise<GPUStatus> {
    const res = await fetch(`${this.baseUrl}/runs?status=active`, { headers: { Authorization: `Bearer ${this.apiKey}` } })
    const data = await res.json()
    const runs = data.runs || []
    return {
      connected: true,
      provider: "lightning-ai",
      gpuModel: "NVIDIA A100",
      vramTotal: 80,
      vramUsed: runs.length * 40,
      vramFree: 80 - runs.length * 40,
      runningJobs: runs.filter((r: { status?: string }) => r.status === "running").length,
      queueLength: runs.filter((r: { status?: string }) => r.status === "queued").length,
    }
  }

  async getJobs(): Promise<GPUJob[]> {
    const res = await fetch(`${this.baseUrl}/runs`, { headers: { Authorization: `Bearer ${this.apiKey}` } })
    const data = await res.json()
    const runs = data.runs || []
    return runs.map((r: { id: string; name?: string; status?: string }) => ({
      id: r.id,
      name: r.name || "Run",
      status: (r.status || "running").toLowerCase() as GPUJob["status"],
      progress: r.status === "completed" ? 100 : r.status === "running" ? 60 : 0,
    }))
  }

  async launchJob(config: { name: string; image: string }) {
    const res = await fetch(`${this.baseUrl}/runs`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ name: config.name, image: config.image }),
    })
    const data = await res.json()
    return { id: data.id || "unknown" }
  }

  async stopJob(jobId: string) {
    await fetch(`${this.baseUrl}/runs/${jobId}/stop`, { method: "POST", headers: { Authorization: `Bearer ${this.apiKey}` } })
  }
}

class PaperspaceSDK implements GPUProviderSDK {
  provider: GPUProvider = "paperspace"
  private apiKey = ""
  private baseUrl = "https://api.paperspace.io/v1"

  async connect(apiKey: string) {
    this.apiKey = apiKey
    try {
      const res = await fetch(`${this.baseUrl}/machines`, { headers: buildHeaders(apiKey) })
      if (!res.ok) return { success: false, error: `Paperspace auth failed: ${res.statusText}` }
      return { success: true }
    } catch (err) {
      return { success: false, error: `Paperspace connection failed: ${err instanceof Error ? err.message : String(err)}` }
    }
  }

  async disconnect() { this.apiKey = "" }

  async getStatus(): Promise<GPUStatus> {
    const res = await fetch(`${this.baseUrl}/machines`, { headers: buildHeaders(this.apiKey) })
    const data = await res.json()
    const machines = Array.isArray(data) ? data : []
    return {
      connected: true,
      provider: "paperspace",
      gpuModel: machines[0]?.machineType || "P5000",
      vramTotal: machines.length * 16,
      vramUsed: 0,
      vramFree: machines.length * 16,
      runningJobs: machines.filter((m: { state?: string }) => m.state === "running").length,
      queueLength: machines.filter((m: { state?: string }) => m.state === "starting").length,
    }
  }

  async getJobs(): Promise<GPUJob[]> {
    const res = await fetch(`${this.baseUrl}/machines`, { headers: buildHeaders(this.apiKey) })
    const data = await res.json()
    const machines = Array.isArray(data) ? data : []
    return machines.map((m: { id: string; name?: string; state?: string }) => ({
      id: m.id,
      name: m.name || "Machine",
      status: m.state === "running" ? "running" as const : m.state === "starting" ? "queued" as const : "completed" as const,
      progress: m.state === "running" ? 80 : 0,
    }))
  }

  async launchJob(config: { name: string; image: string; gpuType?: string }) {
    const res = await fetch(`${this.baseUrl}/machines`, {
      method: "POST",
      headers: { ...buildHeaders(this.apiKey), "Content-Type": "application/json" },
      body: JSON.stringify({ name: config.name, machineType: config.gpuType || "P5000", templateId: config.image }),
    })
    const data = await res.json()
    return { id: data.id || "unknown" }
  }

  async stopJob(jobId: string) {
    await fetch(`${this.baseUrl}/machines/${jobId}/stop`, { method: "POST", headers: buildHeaders(this.apiKey) })
  }
}

const sdkMap: Record<GPUProvider, new () => GPUProviderSDK> = {
  "runpod": RunPodSDK,
  "vast-ai": VastAISDK,
  "lightning-ai": LightningAISDK,
  "paperspace": PaperspaceSDK,
}

const activeConnections = new Map<string, GPUProviderSDK>()

export function getSessionId(provider: GPUProvider, apiKey: string): string {
  return `${provider}:${apiKey.slice(0, 8)}`
}

export function getProviderSDK(provider: GPUProvider, apiKey: string): GPUProviderSDK {
  const sessionId = getSessionId(provider, apiKey)
  let sdk = activeConnections.get(sessionId)
  if (!sdk) {
    const SDKClass = sdkMap[provider]
    sdk = new SDKClass()
    activeConnections.set(sessionId, sdk)
  }
  return sdk
}

export function disconnectAll() {
  for (const [key, sdk] of activeConnections) {
    sdk.disconnect()
    activeConnections.delete(key)
  }
}

export function disconnectProvider(provider: GPUProvider, apiKey: string) {
  const sessionId = getSessionId(provider, apiKey)
  const sdk = activeConnections.get(sessionId)
  if (sdk) {
    sdk.disconnect()
    activeConnections.delete(sessionId)
  }
}
