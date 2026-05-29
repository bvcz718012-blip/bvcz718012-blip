import { ComfyUIClient } from "./comfyui"
import { getCameraMotionConfig } from "./camera-motion"
import type { CameraMovementType, CinematicStyle, VideoGenerationResult } from "./types"
import svdWorkflow from "../../../comfyui/workflows/svd.json"

type WorkflowTemplate = Record<string, {
  class_type: string
  inputs: Record<string, unknown>
  _meta?: { title: string }
}>

export interface SVDOptions {
  inputImage: string
  cameraMovement: CameraMovementType
  duration: number
  seed?: number
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export async function generateWithSVD(
  client: ComfyUIClient,
  options: SVDOptions,
  onProgress?: (progress: number) => void
): Promise<VideoGenerationResult> {
  onProgress?.(0)

  const template = deepClone(svdWorkflow) as unknown as WorkflowTemplate
  const config = getCameraMotionConfig(options.cameraMovement)
  const numFrames = Math.min(Math.max(Math.round(options.duration * 6), 6), 25) // ~6fps
  const seed = options.seed ?? Math.floor(Math.random() * 2147483647)

  onProgress?.(10)

  const workflow: Record<string, { class_type: string; inputs: Record<string, unknown> }> = {}

  for (const [nodeId, node] of Object.entries(template)) {
    const cloned = { class_type: node.class_type, inputs: { ...node.inputs } }

    switch (node.class_type) {
      case "KSampler":
        cloned.inputs.seed = seed
        cloned.inputs.steps = 20
        cloned.inputs.cfg = 2.5
        break

      case "EmptyLatentImage":
        cloned.inputs.batch_size = numFrames
        break

      case "LoadImage":
        cloned.inputs.image = options.inputImage
        break

      case "VideoLinearCFGGuidance":
        cloned.inputs.min_cfg = 1.0
        break
    }

    workflow[nodeId] = cloned
  }

  onProgress?.(30)
  const result = await client.generate(workflow, (p) => {
    onProgress?.(30 + p * 0.6)
  })

  onProgress?.(100)

  return {
    id: `video_svd_${seed}`,
    url: result.images[0]?.filename || "",
    frames: numFrames,
    duration: options.duration,
    fps: 6,
    width: 1024,
    height: 768,
    seed,
    metadata: {
      type: "svd",
      cameraMovement: options.cameraMovement,
      frames: numFrames,
    },
  }
}
