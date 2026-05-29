import type {
  StoryRequest, StoryResult, Project,
  CharacterProfile, ImageGenerationResult, CinematicStyle, SceneVideoResult,
  TTSResult, SFXResult, BGMResult, SubtitleResult,
} from "./services/types"

const BASE = "/api"

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || err.details || "API error")
  }
  return res.json()
}

export const api = {
  ollama: {
    status: () => fetchApi<{ status: string; models: string[] }>("/ollama"),
    chat: (model: string, messages: { role: string; content: string }[], options?: Record<string, unknown>) =>
      fetchApi<{ success: boolean; data: string }>("/ollama", {
        method: "POST",
        body: JSON.stringify({ model, messages, options }),
      }),
  },

  story: {
    generate: (data: StoryRequest) =>
      fetchApi<{ success: boolean; data: StoryResult }>("/story/generate", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    breakdown: (story: StoryResult) =>
      fetchApi<{ success: boolean; data: { scenes: unknown[] } }>("/story/breakdown", {
        method: "POST",
        body: JSON.stringify({ story }),
      }),
  },

  projects: {
    list: () => fetchApi<{ success: boolean; data: Project[] }>("/projects"),
    create: (data: Partial<Project>) =>
      fetchApi<{ success: boolean; data: Project }>("/projects", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  characters: {
    list: (projectId?: string) =>
      fetchApi<{ success: boolean; data: CharacterProfile[] }>(
        `/characters${projectId ? `?projectId=${projectId}` : ""}`
      ),
    create: (data: Partial<CharacterProfile>) =>
      fetchApi<{ success: boolean; data: CharacterProfile }>("/characters", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (data: Partial<CharacterProfile> & { id: string }) =>
      fetchApi<{ success: boolean; data: CharacterProfile }>("/characters", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
  },

  images: {
    generate: (data: {
      scenes: unknown[]
      characters: CharacterProfile[]
      style: CinematicStyle
      type?: "scene" | "character"
    }) =>
      fetchApi<{ success: boolean; data: ImageGenerationResult | ImageGenerationResult[] }>("/images/generate", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  comfyui: {
    status: () => fetchApi<{ connected: boolean; version?: string }>("/comfyui"),
  },

  videos: {
    generate: (data: {
      scenes: unknown[]
      imageUrls: Record<number, string>
      style: CinematicStyle
    }) =>
      fetchApi<{ success: boolean; data: SceneVideoResult[] }>("/videos/generate", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  audio: {
    tts: (data: { text: string; voiceId?: string; gender?: string }) =>
      fetchApi<{ success: boolean; data: TTSResult }>("/audio/tts", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    sfx: (data: { sceneDescription: string; mood: string; duration: number }) =>
      fetchApi<{ success: boolean; data: SFXResult }>("/audio/sfx", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    bgm: (data: { genre: string; mood: string; duration: number }) =>
      fetchApi<{ success: boolean; data: BGMResult }>("/audio/bgm", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  subtitles: {
    generate: (data: { scenes: { number: number; script: string; duration: number }[] }) =>
      fetchApi<{ success: boolean; data: SubtitleResult }>("/subtitles", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  queue: {
    enqueue: (data: { type: string; payload: Record<string, unknown>; priority?: number; projectId?: string; sceneId?: string }) =>
      fetchApi<{ success: boolean; data: import("./services/types").QueueJob }>("/queue/enqueue", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    status: (jobId: string) =>
      fetchApi<{ success: boolean; data: import("./services/types").QueueJob }>(`/queue/status/${jobId}`),

    stats: () =>
      fetchApi<{ success: boolean; data: import("./services/types").QueueStats }>("/queue/stats"),

    cancel: (jobId: string) =>
      fetchApi<{ success: boolean; data: import("./services/types").QueueJob }>("/queue/cancel", {
        method: "POST",
        body: JSON.stringify({ jobId }),
      }),

    workers: {
      status: () =>
        fetchApi<{ success: boolean; data: { running: boolean } }>("/queue/workers"),
      start: () =>
        fetchApi<{ success: boolean; data: { running: boolean } }>("/queue/workers", {
          method: "POST",
          body: JSON.stringify({ action: "start" }),
        }),
      stop: () =>
        fetchApi<{ success: boolean; data: { running: boolean } }>("/queue/workers", {
          method: "POST",
          body: JSON.stringify({ action: "stop" }),
        }),
    },
  },
}

export const STREAM_API = "/api/story/stream"
