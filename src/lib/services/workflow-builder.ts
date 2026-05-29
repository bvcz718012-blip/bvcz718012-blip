import type { ComfyUIWorkflow, CinematicStyle } from "./types"
import cinematic from "../../../comfyui/workflows/cinematic.json"
import anime from "../../../comfyui/workflows/anime.json"
import cyberpunk from "../../../comfyui/workflows/cyberpunk.json"
import character from "../../../comfyui/workflows/character.json"

type WorkflowTemplate = Record<string, {
  class_type: string
  inputs: Record<string, unknown>
  _meta?: { title: string }
}>

const styleWorkflows: Record<CinematicStyle, WorkflowTemplate> = {
  cinematic: cinematic as WorkflowTemplate,
  anime: anime as WorkflowTemplate,
  cyberpunk: cyberpunk as WorkflowTemplate,
  noir: cinematic as WorkflowTemplate,
  "hollywood-action": cinematic as WorkflowTemplate,
  "netflix-action": cinematic as WorkflowTemplate,
  "tiktok-dance": cinematic as WorkflowTemplate,
  "youtube-shorts": cinematic as WorkflowTemplate,
  documentary: cinematic as WorkflowTemplate,
  vlog: cinematic as WorkflowTemplate,
}

export interface BuildOptions {
  prompt: string
  negativePrompt?: string
  style: CinematicStyle
  width?: number
  height?: number
  seed?: number
  steps?: number
  cfg?: number
  characterReferenceImage?: string
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export function buildSceneWorkflow(options: BuildOptions): ComfyUIWorkflow {
  const template = styleWorkflows[options.style] || styleWorkflows.cinematic
  const workflow = deepClone(template) as unknown as ComfyUIWorkflow

  const aspectRatio = options.width && options.height
    ? { width: options.width, height: options.height }
    : { width: 1216, height: 832 }

  for (const [nodeId, node] of Object.entries(workflow)) {
    switch (node.class_type) {
      case "KSampler":
        node.inputs.seed = options.seed ?? Math.floor(Math.random() * 2147483647)
        node.inputs.steps = options.steps ?? 30
        node.inputs.cfg = options.cfg ?? 7.5
        break

      case "EmptyLatentImage":
        node.inputs.width = aspectRatio.width
        node.inputs.height = aspectRatio.height
        break

      case "CLIPTextEncode": {
        const title = (node._meta?.title || "").toLowerCase()
        if (title.includes("positive") || title.includes("prompt")) {
          node.inputs.text = options.prompt
        } else if (title.includes("negative")) {
          node.inputs.text = options.negativePrompt ||
            "blurry, low quality, distorted, deformed, ugly, bad anatomy, watermark, text, signature, lowres, bad composition, extra limbs"
        }
        break
      }
    }
  }

  return workflow
}

export function buildCharacterWorkflow(
  prompt: string,
  referenceImage: string,
  options?: Partial<BuildOptions>
): ComfyUIWorkflow {
  const workflow = deepClone(character) as unknown as ComfyUIWorkflow

  for (const node of Object.values(workflow)) {
    switch (node.class_type) {
      case "KSampler":
        node.inputs.seed = options?.seed ?? Math.floor(Math.random() * 2147483647)
        break

      case "LoadImage":
        node.inputs.image = referenceImage
        break

      case "CLIPTextEncode":
        if ((node._meta?.title || "").toLowerCase().includes("positive")) {
          node.inputs.text = prompt
        }
        break

      case "IPAdapterApply":
        node.inputs.weight = 0.85
        break
    }
  }

  return workflow
}

export function getWorkflowForStyle(style: CinematicStyle): WorkflowTemplate {
  return deepClone(styleWorkflows[style] || styleWorkflows.cinematic)
}

export const STYLE_CONFIGS: Record<CinematicStyle, { ckpt: string; steps: number; cfg: number }> = {
  cinematic: { ckpt: "sd_xl_base_1.0.safetensors", steps: 30, cfg: 7.5 },
  anime: { ckpt: "animagine-xl-3.1.safetensors", steps: 25, cfg: 6 },
  cyberpunk: { ckpt: "sd_xl_base_1.0.safetensors", steps: 30, cfg: 8 },
  noir: { ckpt: "sd_xl_base_1.0.safetensors", steps: 28, cfg: 6.5 },
  "hollywood-action": { ckpt: "sd_xl_base_1.0.safetensors", steps: 30, cfg: 7.5 },
  "netflix-action": { ckpt: "sd_xl_base_1.0.safetensors", steps: 30, cfg: 7.5 },
  "tiktok-dance": { ckpt: "sd_xl_base_1.0.safetensors", steps: 25, cfg: 6 },
  "youtube-shorts": { ckpt: "sd_xl_base_1.0.safetensors", steps: 25, cfg: 6 },
  documentary: { ckpt: "sd_xl_base_1.0.safetensors", steps: 28, cfg: 7 },
  vlog: { ckpt: "sd_xl_base_1.0.safetensors", steps: 25, cfg: 6.5 },
}
