import type { CharacterProfile, CharacterInfo, CinematicStyle } from "./types"

export interface CharacterReferencePrompt {
  name: string
  gender: string
  age: string
  appearance: string
  style: CinematicStyle
}

export interface CharacterConsistencyConfig {
  ipAdapterWeight: number
  faceSwapEnabled: boolean
  referenceStrength: number
  useCharacterLora: boolean
}

export function buildCharacterReferencePrompt(char: CharacterReferencePrompt): string {
  const genderTag = char.gender?.toLowerCase() === "male" ? "1boy" : "1girl"
  const ageMap: Record<string, string> = {
    child: "young",
    teen: "teenager",
    young: "young adult",
    middle: "middle aged",
    old: "elderly",
  }
  const ageTag = ageMap[char.age?.toLowerCase()] || char.age || "adult"

  return `masterpiece, best quality, ${genderTag}, ${ageTag}, ${char.appearance}, cinematic lighting, detailed face, portrait photography, depth of field, sharp focus, high resolution, 8K`

  // Negative: lowres, bad anatomy, bad hands, text, error, extra fingers, missing fingers, blurred, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username, blurry
}

export const DEFAULT_CHARACTER_CONFIG: CharacterConsistencyConfig = {
  ipAdapterWeight: 0.85,
  faceSwapEnabled: true,
  referenceStrength: 0.6,
  useCharacterLora: false,
}

export function buildCharacterPromptWithReference(
  scenePrompt: string,
  characters: { name: string; appearance: string }[]
): string {
  const charDescriptions = characters
    .map(c => `${c.name}: ${c.appearance}`)
    .join(", ")

  return `${scenePrompt}, with ${charDescriptions}, consistent characters, cinematic`
}

export function extractCharacterNames(characters: (CharacterProfile | CharacterInfo)[]): string[] {
  return characters.map(c => c.name)
}

export function generateCharacterSeed(name: string): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    const char = name.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash % 2147483647)
}
