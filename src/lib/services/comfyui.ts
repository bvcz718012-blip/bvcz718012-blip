import type { ComfyUIWorkflow, ComfyUIOptions } from "./types"

const DEFAULT_OPTIONS: ComfyUIOptions = {
  serverUrl: process.env.COMFYUI_URL || "http://localhost:8188",
  timeout: parseInt(process.env.COMFYUI_TIMEOUT || "300000", 10),
  pollInterval: 2000,
}

interface ComfyUIQueueResponse {
  prompt_id: string
  number: number
  node_errors?: Record<string, unknown>
}

interface ComfyUIHistoryResponse {
  [prompt_id: string]: {
    prompt: ComfyUIWorkflow
    outputs: Record<string, {
      images?: { filename: string; subfolder: string; type: string }[]
      text?: string[]
    }>
    status: {
      completed: boolean
      messages?: { message: string[] }[]
    }
  }
}

export class ComfyUIClient {
  private options: ComfyUIOptions
  private baseUrl: string

  constructor(options?: Partial<ComfyUIOptions>) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
    this.baseUrl = this.options.serverUrl.replace(/\/+$/, "")
  }

  async checkConnection(): Promise<{ connected: boolean; version?: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/api/system/stats`, {
        signal: AbortSignal.timeout(5000),
      })
      if (!res.ok) return { connected: false }
      const data = await res.json()
      return { connected: true, version: data?.version }
    } catch {
      return { connected: false }
    }
  }

  async queueWorkflow(workflow: ComfyUIWorkflow): Promise<ComfyUIQueueResponse> {
    const res = await fetch(`${this.baseUrl}/api/prompt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: workflow }),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`ComfyUI queue error: ${res.status} - ${err}`)
    }

    return res.json()
  }

  async getHistory(promptId: string): Promise<ComfyUIHistoryResponse[string] | null> {
    const res = await fetch(`${this.baseUrl}/api/history/${promptId}`, {
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) return null
    const data: ComfyUIHistoryResponse = await res.json()
    return data[promptId] || null
  }

  async getImage(filename: string, subfolder: string = "", type: string = "output"): Promise<ArrayBuffer> {
    const params = new URLSearchParams({ filename, subfolder, type })
    const res = await fetch(`${this.baseUrl}/api/view?${params}`, {
      signal: AbortSignal.timeout(30000),
    })
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`)
    return res.arrayBuffer()
  }

  async waitForCompletion(
    promptId: string,
    onProgress?: (progress: number) => void
  ): Promise<ComfyUIHistoryResponse[string]> {
    const startTime = Date.now()
    const timeout = this.options.timeout || 300000

    while (Date.now() - startTime < timeout) {
      const history = await this.getHistory(promptId)
      if (history?.status?.completed) {
        onProgress?.(100)
        return history
      }

      // Estimate progress based on execution time
      const elapsed = Date.now() - startTime
      const estimatedProgress = Math.min(Math.round((elapsed / 60000) * 100), 95)
      onProgress?.(estimatedProgress)

      await new Promise(r => setTimeout(r, this.options.pollInterval || 2000))
    }

    throw new Error("ComfyUI generation timed out")
  }

  async generate(
    workflow: ComfyUIWorkflow,
    onProgress?: (progress: number) => void
  ): Promise<{ images: { filename: string; data: ArrayBuffer }[] }> {
    onProgress?.(0)
    const queueResult = await this.queueWorkflow(workflow)
    onProgress?.(10)

    const history = await this.waitForCompletion(queueResult.prompt_id, onProgress)

    const images: { filename: string; data: ArrayBuffer }[] = []
    for (const nodeId of Object.keys(history.outputs)) {
      const output = history.outputs[nodeId]
      if (output.images) {
        for (const img of output.images) {
          const data = await this.getImage(img.filename, img.subfolder, img.type)
          images.push({ filename: img.filename, data })
        }
      }
    }

    return { images }
  }
}

export function createComfyUIClient(options?: Partial<ComfyUIOptions>): ComfyUIClient {
  return new ComfyUIClient(options)
}
