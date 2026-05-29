import { ComfyUIClient } from "./comfyui"
import { buildSceneWorkflow, buildCharacterWorkflow } from "./workflow-builder"
import { buildCharacterReferencePrompt, buildCharacterPromptWithReference } from "./character"
import type { Scene, CharacterProfile, CinematicStyle, ImageGenerationResult } from "./types"

export type ImagePipelineProgress = (phase: string, progress: number) => void

export interface ImagePipelineOptions {
  comfyuiUrl?: string
  onProgress?: ImagePipelineProgress
}

const STYLE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  cinematic: { width: 1216, height: 832 },
  anime: { width: 1216, height: 832 },
  cyberpunk: { width: 1216, height: 832 },
  noir: { width: 1216, height: 832 },
}

export class ImagePipeline {
  private client: ComfyUIClient
  private onProgress?: ImagePipelineProgress

  constructor(options?: ImagePipelineOptions) {
    this.client = new ComfyUIClient({
      serverUrl: options?.comfyuiUrl,
    })
    this.onProgress = options?.onProgress
  }

  async checkConnection(): Promise<boolean> {
    const status = await this.client.checkConnection()
    return status.connected
  }

  async generateCharacterReference(
    character: CharacterProfile,
    style: CinematicStyle
  ): Promise<ImageGenerationResult> {
    this.onProgress?.(`Generating reference image for ${character.name}...`, 10)

    const prompt = buildCharacterReferencePrompt({
      name: character.name,
      gender: character.gender,
      age: character.age,
      appearance: character.appearance,
      style,
    })

    const seed = this.getCharacterSeed(character.name)
    const dims = STYLE_DIMENSIONS[style] || STYLE_DIMENSIONS.cinematic

    const workflow = buildSceneWorkflow({
      prompt,
      style,
      width: dims.width,
      height: dims.height,
      seed,
      steps: 30,
      cfg: 7,
    })

    this.onProgress?.(`Sending to ComfyUI...`, 30)
    const result = await this.client.generate(workflow, (p) => {
      this.onProgress?.(`Generating ${character.name} reference...`, 30 + p * 0.6)
    })

    this.onProgress?.(`Reference image ready!`, 100)

    return {
      id: `char_${character.name.toLowerCase().replace(/\s+/g, "_")}`,
      url: result.images[0]?.filename || "",
      prompt,
      negativePrompt: undefined,
      width: dims.width,
      height: dims.height,
      seed,
      model: "SDXL" as const,
      metadata: { type: "character_reference", character: character.name },
    }
  }

  async generateSceneImage(
    scene: Scene,
    characters: CharacterProfile[],
    style: CinematicStyle
  ): Promise<ImageGenerationResult> {
    this.onProgress?.(`Generating scene ${scene.number}: ${scene.title}...`, 0)

    const sceneCharacters = characters.filter(c =>
      scene.characters?.includes(c.name)
    )

    let prompt = scene.visualPrompt
    if (sceneCharacters.length > 0) {
      prompt = buildCharacterPromptWithReference(
        prompt,
        sceneCharacters.map(c => ({ name: c.name, appearance: c.appearance }))
      )
    }

    const dims = STYLE_DIMENSIONS[style] || STYLE_DIMENSIONS.cinematic
    const seed = scene.number * 1000 + 42

    let workflow

    if (sceneCharacters.length > 0 && sceneCharacters[0].referenceImageUrl) {
      workflow = buildCharacterWorkflow(
        prompt,
        sceneCharacters[0].referenceImageUrl,
        { seed, style, width: dims.width, height: dims.height }
      )
    } else {
      workflow = buildSceneWorkflow({
        prompt,
        style,
        width: dims.width,
        height: dims.height,
        seed,
      })
    }

    this.onProgress?.(`Sending to ComfyUI...`, 20)
    const result = await this.client.generate(workflow, (p) => {
      this.onProgress?.(`Rendering scene ${scene.number}...`, 20 + p * 0.7)
    })

    this.onProgress?.(`Scene ${scene.number} complete!`, 100)

    return {
      id: `scene_${scene.number}`,
      url: result.images[0]?.filename || "",
      prompt,
      negativePrompt: undefined,
      width: dims.width,
      height: dims.height,
      seed,
      model: "SDXL" as const,
      metadata: {
        scene: scene.number,
        title: scene.title,
        characters: scene.characters,
        style,
      },
    }
  }

  async generateAllScenes(
    scenes: Scene[],
    characters: CharacterProfile[],
    style: CinematicStyle
  ): Promise<ImageGenerationResult[]> {
    const results: ImageGenerationResult[] = []

    // First generate reference images for characters that don't have one
    for (const char of characters) {
      if (!char.referenceImageUrl) {
        this.onProgress?.(`Creating reference ${char.name}...`, 0)
        const ref = await this.generateCharacterReference(char, style)
        char.referenceImageUrl = ref.url
      }
    }

    // Then generate each scene
    for (let i = 0; i < scenes.length; i++) {
      const overallProgress = Math.round((i / scenes.length) * 100)
      this.onProgress?.(`Scene ${i + 1}/${scenes.length}`, overallProgress)

      const result = await this.generateSceneImage(scenes[i], characters, style)
      results.push(result)
    }

    this.onProgress?.("All scenes complete!", 100)
    return results
  }

  private getCharacterSeed(name: string): number {
    let hash = 0
    for (let i = 0; i < name.length; i++) {
      const char = name.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return Math.abs(hash % 2147483647)
  }
}

export function createImagePipeline(options?: ImagePipelineOptions): ImagePipeline {
  return new ImagePipeline(options)
}
