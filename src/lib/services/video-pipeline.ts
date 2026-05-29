import { ComfyUIClient } from "./comfyui"
import { generateWithAnimateDiff } from "./animate"
import { generateWithSVD } from "./svd"
import type { Scene, CameraMovementType, CinematicStyle, VideoGenerationResult, SceneVideoResult } from "./types"

export type VideoProgressCallback = (phase: string, progress: number) => void

export interface VideoPipelineOptions {
  comfyuiUrl?: string
  onProgress?: VideoProgressCallback
  method?: "animatediff" | "svd" | "auto"
}

export class VideoPipeline {
  private client: ComfyUIClient
  private onProgress?: VideoProgressCallback
  private method: "animatediff" | "svd" | "auto"

  constructor(options?: VideoPipelineOptions) {
    this.client = new ComfyUIClient({ serverUrl: options?.comfyuiUrl })
    this.onProgress = options?.onProgress
    this.method = options?.method || "auto"
  }

  async checkConnection(): Promise<boolean> {
    const status = await this.client.checkConnection()
    return status.connected
  }

  private selectMethod(duration: number, cameraMovement: CameraMovementType): "animatediff" | "svd" {
    if (this.method !== "auto") return this.method

    if (duration <= 3 || cameraMovement === "static") {
      return "svd"
    }
    return "animatediff"
  }

  async generateSceneVideo(
    scene: Scene,
    inputImageUrl: string,
    style: CinematicStyle,
    cameraMovement?: CameraMovementType
  ): Promise<VideoGenerationResult> {
    const duration = Math.min(Math.max(scene.duration, 2), 10)
    const movement = cameraMovement || (scene.cameraMovement?.toLowerCase().replace(/\s+/g, "_") as CameraMovementType) || "static"
    const method = this.selectMethod(duration, movement)

    this.onProgress?.(`Generating video for scene ${scene.number}...`, 0)

    const result = method === "animatediff"
      ? await generateWithAnimateDiff(
          this.client,
          {
            inputImage: inputImageUrl,
            prompt: scene.visualPrompt || scene.script,
            cameraMovement: movement,
            style,
            duration,
          },
          (p) => this.onProgress?.(`AnimateDiff rendering...`, p)
        )
      : await generateWithSVD(
          this.client,
          {
            inputImage: inputImageUrl,
            cameraMovement: movement,
            duration,
          },
          (p) => this.onProgress?.(`SVD rendering...`, p)
        )

    this.onProgress?.(`Scene ${scene.number} video complete!`, 100)
    return result
  }

  async generateAllScenes(
    scenes: Scene[],
    imageUrls: Record<number, string>,
    style: CinematicStyle,
    cameraOverrides?: Record<number, CameraMovementType>
  ): Promise<SceneVideoResult[]> {
    const results: SceneVideoResult[] = []

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i]
      const inputUrl = imageUrls[scene.number]
      if (!inputUrl) {
        this.onProgress?.(`Skipping scene ${scene.number} (no image)`, (i / scenes.length) * 100)
        continue
      }

      const overallProgress = Math.round((i / scenes.length) * 100)
      this.onProgress?.(`Processing scene ${i + 1}/${scenes.length}`, overallProgress)

      const cameraMovement = cameraOverrides?.[scene.number] ||
        (scene.cameraMovement?.toLowerCase().replace(/\s+/g, "_") as CameraMovementType) ||
        "static"

      const videoResult = await this.generateSceneVideo(
        scene,
        inputUrl,
        style,
        cameraMovement
      )

      results.push({
        sceneNumber: scene.number,
        title: scene.title,
        inputImageUrl: inputUrl,
        outputVideoUrl: videoResult.url,
        duration: videoResult.duration,
        cameraMovement,
      })
    }

    this.onProgress?.("All scene videos complete!", 100)
    return results
  }
}

export function createVideoPipeline(options?: VideoPipelineOptions): VideoPipeline {
  return new VideoPipeline(options)
}
