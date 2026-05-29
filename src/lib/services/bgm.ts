import { ollamaChat, MODELS } from "./ollama"
import type { BGMRequest, BGMResult } from "./types"

const BGM_MODE = process.env.BGM_MODE || "mock"

// Genre-mood to music description mapping
const MUSIC_DESCRIPTIONS: Record<string, string[]> = {
  "sci-fi_mysterious": ["synthesizer pads", "ambient drone", "electronic textures", "slow tempo"],
  "sci-fi_epic": ["orchestral swells", "brass fanfare", "driving percussion", "cinematic"],
  "fantasy_epic": ["full orchestra", "choir", "heroic brass", "sweeping strings"],
  "fantasy_calm": ["celtic harp", "flute", "soft strings", "gentle percussion"],
  "action_tense": ["fast percussion", "intense strings", "brass stabs", "driving rhythm"],
  "action_epic": ["orchestral", "epic choir", "heavy percussion", "triumphant brass"],
  "drama_emotional": ["piano solo", "strings", "slow tempo", "emotional melody"],
  "drama_sad": ["slow piano", "cello", "minimal", "melancholic"],
  "horror_tense": ["atmospheric", "dissonant strings", "low drones", "creepy textures"],
  "comedy_light": ["ukulele", "whimsical woodwinds", "upbeat tempo", "cheerful"],
  "romance_warm": ["acoustic guitar", "soft piano", "warm strings", "gentle"],
  "thriller_tense": ["pulsing synth bass", "tense strings", "electronic", "building"],
}

function getMusicDescription(request: BGMRequest): string {
  const key = `${request.genre.toLowerCase()}_${request.mood.toLowerCase()}`
  const parts: string[] = []

  if (MUSIC_DESCRIPTIONS[key]) {
    parts.push(...MUSIC_DESCRIPTIONS[key])
  } else {
    parts.push("ambient", "cinematic", "atmospheric")
  }

  const tempoMap = { slow: "60 BPM", medium: "90 BPM", fast: "130 BPM" }
  parts.push(`tempo: ${tempoMap[request.tempo || "medium"]}`)

  if (request.intensity === "epic") {
    parts.push("full orchestral arrangement", "dynamic range", "climactic")
  } else if (request.intensity === "ambient") {
    parts.push("soft", "minimal", "background")
  }

  return parts.join(", ")
}

async function generateLocalBGM(request: BGMRequest): Promise<BGMResult> {
  const musicDesc = getMusicDescription(request)

  const res = await fetch(`${process.env.COMFYUI_URL || "http://localhost:8188"}/api/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: {
        "3": {
          class_type: "MusicGen",
          inputs: {
            prompt: musicDesc,
            duration: request.duration,
            seed: Math.floor(Math.random() * 2147483647),
          },
        },
      },
    }),
  })

  if (!res.ok) throw new Error(`BGM API error: ${res.status}`)
  const data = await res.json()

  return {
    id: `bgm_${data.prompt_id}`,
    url: `/api/audio/bgm/output/${data.prompt_id}.wav`,
    genre: request.genre,
    mood: request.mood,
    duration: request.duration,
    tempo: request.tempo || "medium",
  }
}

async function generateOllamaBGM(request: BGMRequest): Promise<BGMResult> {
  const musicDesc = getMusicDescription(request)

  await ollamaChat({
    model: MODELS.fast,
    messages: [
      { role: "system", content: "You are a music composer. Describe the musical composition briefly." },
      { role: "user", content: `Create ${request.duration}s ${request.genre} track: ${musicDesc}` },
    ],
    options: { num_predict: 256 },
  })

  return {
    id: `bgm_ollama_${Date.now()}`,
    url: `/api/audio/bgm/generate?genre=${request.genre}&mood=${request.mood}`,
    genre: request.genre,
    mood: request.mood,
    duration: request.duration,
    tempo: request.tempo || "medium",
  }
}

function generateMockBGM(request: BGMRequest): BGMResult {
  return {
    id: `bgm_mock_${Date.now()}`,
    url: `/api/audio/bgm/generate?genre=${request.genre}&mood=${request.mood}&duration=${request.duration}`,
    genre: request.genre,
    mood: request.mood,
    duration: request.duration,
    tempo: request.tempo || "medium",
  }
}

export async function generateBGM(request: BGMRequest): Promise<BGMResult> {
  switch (BGM_MODE) {
    case "local":
      return generateLocalBGM(request)
    case "ollama":
      return generateOllamaBGM(request)
    case "mock":
    default:
      return generateMockBGM(request)
  }
}

export function generateSceneBGM(genre: string, mood: string, duration: number): BGMRequest {
  const intensityMap: Record<string, "ambient" | "moderate" | "epic"> = {
    epic: "epic",
    action: "epic",
    tense: "moderate",
    mysterious: "ambient",
    calm: "ambient",
    sad: "ambient",
    happy: "moderate",
  }

  return {
    genre,
    mood,
    duration,
    tempo: mood === "action" || mood === "epic" ? "fast" : mood === "calm" || mood === "sad" ? "slow" : "medium",
    intensity: intensityMap[mood] || "moderate",
  }
}
