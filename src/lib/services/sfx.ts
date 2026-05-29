import type { SFXRequest, SFXResult } from "./types"

const SFX_MODE = process.env.SFX_MODE || "mock"

const SFX_LIBRARY: Record<string, string[]> = {
  action: ["explosion", "gunshot", "punch", "engine_roar", "swoosh"],
  nature: ["rain", "wind", "thunder", "birds", "waves", "fire"],
  urban: ["traffic", "siren", "footsteps", "door_close", "elevator"],
  horror: ["creak", "whisper", "heartbeat", "scream", "chains"],
  sci_fi: ["laser", "robot", "spaceship_hum", "beep", "warp"],
  fantasy: ["magic_spell", "dragon_roar", "sword_clash", "crystal"],
  ambient: ["room_tone", "cafe_noise", "wind_ambient", "water_drip"],
  emotional: ["soft_piano", "glass_break", "heartbeat", "sigh"],
}

function classifyScene(mood: string, description: string): string[] {
  const text = `${mood} ${description}`.toLowerCase()
  const categories: [string, string[]][] = [
    ["action", ["explosion", "battle", "chase", "fight", "gun", "crash", "punch"]],
    ["horror", ["scream", "creepy", "dark", "horror", "whisper", "shadow"]],
    ["sci_fi", ["laser", "alien", "space", "robot", "futuristic", "cyber"]],
    ["nature", ["forest", "rain", "ocean", "wind", "garden", "nature"]],
    ["urban", ["city", "street", "car", "traffic", "building", "crowd"]],
    ["fantasy", ["magic", "dragon", "spell", "sword", "castle", "mythical"]],
    ["emotional", ["sad", "tear", "cry", "love", "heart", "emotional"]],
    ["ambient", ["quiet", "calm", "peaceful", "ambient", "background"]],
  ]

  const matched: string[] = []
  for (const [category, keywords] of categories) {
    if (keywords.some(k => text.includes(k))) {
      matched.push(...(SFX_LIBRARY[category] || []))
    }
  }

  return matched.length > 0 ? matched : SFX_LIBRARY.ambient
}

async function generateLocalSFX(request: SFXRequest): Promise<SFXResult> {
  const res = await fetch(`${process.env.COMFYUI_URL || "http://localhost:8188"}/api/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: {
        // Simplified Stable Audio workflow
        "3": {
          class_type: "StableAudioGenerate",
          inputs: {
            prompt: `${request.sceneDescription}, ${request.mood} sound effects`,
            duration: request.duration,
            seed: Math.floor(Math.random() * 2147483647),
          },
        },
      },
    }),
  })

  if (!res.ok) throw new Error(`SFX API error: ${res.status}`)
  const data = await res.json()

  return {
    id: `sfx_${data.prompt_id}`,
    url: `/api/audio/sfx/output/${data.prompt_id}.wav`,
    type: classifyScene(request.mood, request.sceneDescription)[0] || "ambient",
    duration: request.duration,
  }
}

function generateMockSFX(request: SFXRequest): SFXResult {
  const matchedTypes = classifyScene(request.mood, request.sceneDescription)
  const sfxType = request.intensity === "high"
    ? matchedTypes[0] || "ambient"
    : matchedTypes[matchedTypes.length - 1] || "ambient"

  return {
    id: `sfx_mock_${Date.now()}`,
    url: `/api/audio/sfx/generate?type=${sfxType}&duration=${request.duration}`,
    type: sfxType,
    duration: request.duration,
  }
}

export async function generateSFX(request: SFXRequest): Promise<SFXResult> {
  if (SFX_MODE === "local") {
    return generateLocalSFX(request)
  }
  return generateMockSFX(request)
}

export function generateSceneSFX(sceneScript: string, mood: string, duration: number): SFXRequest {
  return {
    sceneDescription: sceneScript,
    mood,
    duration,
    intensity: mood === "action" || mood === "tense" ? "high" : "medium",
  }
}
