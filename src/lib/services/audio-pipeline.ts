import { generateTTS, estimateSpeakingDuration, generateNarrationScript } from "./tts"
import { generateSFX, generateSceneSFX } from "./sfx"
import { generateBGM, generateSceneBGM } from "./bgm"
import { generateSceneSubtitles } from "./subtitles"
import type {
  Scene, CharacterInfo,
  TTSRequest, TTSResult,
  SFXRequest, SFXResult,
  BGMRequest, BGMResult,
  SubtitleResult, SceneAudioResult,
} from "./types"

export type AudioProgressCallback = (phase: string, progress: number) => void

export class AudioPipeline {
  private onProgress?: AudioProgressCallback

  constructor(onProgress?: AudioProgressCallback) {
    this.onProgress = onProgress
  }

  async generateSceneAudio(
    scene: Scene,
    characters: CharacterInfo[],
    genre: string,
    sceneIndex: number,
    totalScenes: number
  ): Promise<SceneAudioResult> {
    const baseProgress = (sceneIndex / totalScenes) * 100

    this.onProgress?.(`Scene ${scene.number}: Generating voice...`, baseProgress)

    const sceneCharacters = characters.filter(c =>
      scene.characters?.includes(c.name)
    )
    const speaker = sceneCharacters[0]?.name

    const ttsRequest: TTSRequest = {
      text: generateNarrationScript(scene.script, speaker),
      voiceId: speaker?.toLowerCase().replace(/\s+/g, "_"),
      gender: sceneCharacters[0]?.gender as "male" | "female" | undefined,
      speed: 1.0,
    }

    let tts: TTSResult | undefined
    try {
      tts = await generateTTS(ttsRequest)
    } catch {
      // TTS failure is non-critical
    }

    this.onProgress?.(`Scene ${scene.number}: Generating sound effects...`, baseProgress + 10)

    const sfxRequest: SFXRequest = generateSceneSFX(scene.script, scene.mood, Math.min(scene.duration, 10))
    let sfx: SFXResult | undefined
    try {
      sfx = await generateSFX(sfxRequest)
    } catch {
      // SFX failure is non-critical
    }

    this.onProgress?.(`Scene ${scene.number}: Generating music...`, baseProgress + 20)

    const bgmRequest: BGMRequest = generateSceneBGM(genre, scene.mood, scene.duration)
    let bgm: BGMResult | undefined
    try {
      bgm = await generateBGM(bgmRequest)
    } catch {
      // BGM failure is non-critical
    }

    this.onProgress?.(`Scene ${scene.number}: Generating subtitles...`, baseProgress + 30)

    const subtitle = generateSceneSubtitles({
      sceneNumber: scene.number,
      script: scene.script,
      duration: scene.duration,
      speaker,
    })

    this.onProgress?.(`Scene ${scene.number}: Audio complete!`, baseProgress + 35)

    return {
      sceneNumber: scene.number,
      title: scene.title,
      tts,
      sfx,
      bgm,
      subtitle,
    }
  }

  async generateAllAudio(
    scenes: Scene[],
    characters: CharacterInfo[],
    genre: string
  ): Promise<SceneAudioResult[]> {
    const results: SceneAudioResult[] = []

    for (let i = 0; i < scenes.length; i++) {
      const result = await this.generateSceneAudio(
        scenes[i],
        characters,
        genre,
        i,
        scenes.length
      )
      results.push(result)
    }

    this.onProgress?.("All audio complete!", 100)
    return results
  }
}

export function createAudioPipeline(onProgress?: AudioProgressCallback): AudioPipeline {
  return new AudioPipeline(onProgress)
}
