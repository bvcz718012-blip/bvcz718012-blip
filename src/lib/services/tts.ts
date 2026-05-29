import { ollamaChat, MODELS } from "./ollama"
import type { TTSRequest, TTSResult, VoiceGender } from "./types"

const TTS_MODES = ["local", "ollama", "mock"] as const
type TTSMode = (typeof TTS_MODES)[number]
const TTS_MODE = (process.env.TTS_MODE || "mock") as TTSMode
const COQUI_URL = process.env.COQUI_URL || "http://localhost:5002"

const VOICE_MAP: Record<string, string> = {
  "male_deep": "male, deep voice, baritone, resonant",
  "male_young": "male, young voice, tenor, clear",
  "female_warm": "female, warm voice, alto, soothing",
  "female_bright": "female, bright voice, soprano, cheerful",
  "neutral": "neutral voice, balanced, clear",
}

function getVoiceDescription(voiceId?: string, gender?: VoiceGender): string {
  if (voiceId && VOICE_MAP[voiceId]) return VOICE_MAP[voiceId]
  if (gender === "male") return VOICE_MAP.male_deep
  if (gender === "female") return VOICE_MAP.female_warm
  return VOICE_MAP.neutral
}

async function generateLocalTTS(request: TTSRequest): Promise<TTSResult> {
  const res = await fetch(`${COQUI_URL}/api/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: request.text,
      speaker_id: request.voiceId || "default",
      speed: request.speed || 1.0,
    }),
  })

  if (!res.ok) throw new Error(`TTS API error: ${res.status}`)
  const audioBuffer = await res.arrayBuffer()
  const url = URL.createObjectURL(new Blob([audioBuffer], { type: "audio/wav" }))

  return {
    id: `tts_${Date.now()}`,
    url,
    duration: Math.ceil(request.text.split(" ").length / 3) || 2,
    format: "wav",
    text: request.text,
    voiceId: request.voiceId || "default",
  }
}

async function generateOllamaTTS(request: TTSRequest): Promise<TTSResult> {
  // Ollama doesn't do TTS natively, so we use it to generate
  // SSML/phoneme data and then mock the audio
  const voiceDesc = getVoiceDescription(request.voiceId, request.gender)
  const content = await ollamaChat({
    model: MODELS.fast,
    messages: [
      { role: "system", content: "You output phoneme breakdowns for TTS. Respond with ONLY the word count." },
      { role: "user", content: `Read this line and count words: "${request.text.substring(0, 200)}"` },
    ],
    options: { num_predict: 50 },
  })

  const wordCount = parseInt(content) || request.text.split(" ").length
  const duration = Math.ceil(wordCount / 3)

  return {
    id: `tts_ollama_${Date.now()}`,
    url: `/audio/tts/${encodeURIComponent(request.text.substring(0, 50))}.wav`,
    duration,
    format: "wav",
    text: request.text,
    voiceId: request.voiceId || "default",
  }
}

function generateMockTTS(request: TTSRequest): TTSResult {
  const wordCount = request.text.split(" ").length
  const duration = Math.max(Math.ceil(wordCount / 3), 1)
  const voiceDesc = getVoiceDescription(request.voiceId, request.gender)

  return {
    id: `tts_mock_${Date.now()}`,
    url: `/api/audio/tts/generate?text=${encodeURIComponent(request.text.substring(0, 30))}`,
    duration,
    format: "wav",
    text: request.text,
    voiceId: request.voiceId || "default",
  }
}

export async function generateTTS(request: TTSRequest): Promise<TTSResult> {
  switch (TTS_MODE) {
    case "local":
      return generateLocalTTS(request)
    case "ollama":
      return generateOllamaTTS(request)
    case "mock":
    default:
      return generateMockTTS(request)
  }
}

export function generateNarrationScript(sceneScript: string, speakerName?: string): string {
  if (speakerName) {
    return `[${speakerName}]: ${sceneScript}`
  }
  return sceneScript
}

export function estimateSpeakingDuration(text: string): number {
  const wordCount = text.split(/\s+/).length
  return Math.max(Math.ceil(wordCount / 3), 1)
}
