const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434"
const TIMEOUT = parseInt(process.env.OLLAMA_TIMEOUT || "300000", 10)

export interface OllamaMessage {
  role: "system" | "user" | "assistant"
  content: string
}

export interface OllamaRequest {
  model: string
  messages: OllamaMessage[]
  stream?: boolean
  options?: {
    temperature?: number
    top_p?: number
    top_k?: number
    num_predict?: number
  }
}

export interface OllamaResponse {
  model: string
  message: { role: string; content: string }
  done: boolean
  total_duration?: number
}

async function fetchWithTimeout(url: string, options: RequestInit, timeout: number): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(url, { ...options, signal: controller.signal })
    return response
  } finally {
    clearTimeout(timer)
  }
}

export async function ollamaChat(request: OllamaRequest): Promise<string> {
  const response = await fetchWithTimeout(
    `${OLLAMA_URL}/api/chat`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        stream: false,
        options: {
          temperature: request.options?.temperature ?? 0.7,
          top_p: request.options?.top_p ?? 0.9,
          num_predict: request.options?.num_predict ?? 2048,
        },
      }),
    },
    TIMEOUT
  )

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`)
  }

  const data: OllamaResponse = await response.json()
  return data.message.content
}

export async function* ollamaStream(request: OllamaRequest): AsyncGenerator<string> {
  const response = await fetchWithTimeout(
    `${OLLAMA_URL}/api/chat`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        stream: true,
        options: {
          temperature: request.options?.temperature ?? 0.7,
          top_p: request.options?.top_p ?? 0.9,
          num_predict: request.options?.num_predict ?? 2048,
        },
      }),
    },
    TIMEOUT
  )

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error("No response body")

  const decoder = new TextDecoder()
  let buffer = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() || ""

    for (const line of lines) {
      if (line.trim()) {
        try {
          const parsed = JSON.parse(line)
          if (parsed.message?.content) {
            yield parsed.message.content
          }
        } catch {
          // skip
        }
      }
    }
  }
}

export function parseJsonFromResponse<T>(content: string): T {
  const jsonMatch = content.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    // Try to extract partial JSON
    const partial = content.substring(content.indexOf("{"))
    if (partial) {
      try {
        return JSON.parse(partial)
      } catch {
        throw new Error("No valid JSON found in Ollama response")
      }
    }
    throw new Error("No valid JSON found in Ollama response")
  }
  return JSON.parse(jsonMatch[0]) as T
}

export const MODELS = {
  story: "qwen2.5-coder:3b",
  fast: "qwen2.5-coder:3b",
  general: "llama3:8b",
} as const

export async function checkOllamaStatus() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return { status: "disconnected" as const }
    const data = await res.json()
    return {
      status: "connected" as const,
      models: data.models?.map((m: { name: string }) => m.name) || [],
    }
  } catch {
    return { status: "disconnected" as const }
  }
}
