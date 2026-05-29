import { ComfyUIClient } from "./comfyui"
import { getCameraMotionConfig, buildMotionPrompt } from "./camera-motion"
import type { CameraMovementType, CinematicStyle, VideoGenerationResult } from "./types"
import animatediffWorkflow from "../../../comfyui/workflows/animatediff.json"

type WorkflowTemplate = Record<string, {
  class_type: string
  inputs: Record<string, unknown>
  _meta?: { title: string }
}>

export interface AnimateDiffOptions {
  inputImage: string
  prompt: string
  cameraMovement: CameraMovementType
  style: CinematicStyle
  duration: number
  motionScale?: number
  seed?: number
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export async function generateWithAnimateDiff(
  client: ComfyUIClient,
  options: AnimateDiffOptions,
  onProgress?: (progress: number) => void
): Promise<VideoGenerationResult> {
  onProgress?.(0)

  const template = deepClone(animatediffWorkflow) as unknown as WorkflowTemplate
  const config = getCameraMotionConfig(options.cameraMovement)
  const motionScale = options.motionScale ?? config.animatediffMotionScale
  const numFrames = Math.min(Math.max(Math.round(options.duration * 8), 8), 64) // 8fps
  const seed = options.seed ?? Math.floor(Math.random() * 2147483647)

  const motionPrompt = buildMotionPrompt(
    options.cameraMovement,
    options.prompt,
    options.duration
  )

  onProgress?.(10)

  const workflow: Record<string, { class_type: string; inputs: Record<string, unknown> }> = {}

  for (const [nodeId, node] of Object.entries(template)) {
    const cloned = { class_type: node.class_type, inputs: { ...node.inputs } }

    switch (node.class_type) {
      case "KSampler":
        cloned.inputs.seed = seed
        cloned.inputs.steps = 25
        cloned.inputs.cfg = 7
        cloned.inputs.denoise = 0.8
        break

      case "EmptyLatentImage":
        cloned.inputs.batch_size = numFrames
        break

      case "CLIPTextEncode":
        if ((node._meta?.title || "").toLowerCase().includes("motion")) {
          cloned.inputs.text = motionPrompt
        }
        break

      case "LoadImage":
        cloned.inputs.image = options.inputImage
        break

      case "AnimateDiffLoaderV1":
        cloned.inputs.motion_scale = motionScale
        break

      case "IPAdapterApply":
        cloned.inputs.weight = 0.7
        break

      case "ModelMergeSimple":
        cloned.inputs.ratio = 0.6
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
    id: `video_ad_${seed}`,
    url: result.images[0]?.filename || "",
    frames: numFrames,
    duration: options.duration,
    fps: 8,
    width: 1024,
    height: 768,
    seed,
    metadata: {
      type: "animatediff",
      cameraMovement: options.cameraMovement,
      motionScale,
      style: options.style,
    },
  }
}
