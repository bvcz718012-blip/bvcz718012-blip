import type { TransitionType } from "./types"

export interface TransitionConfig {
  type: TransitionType
  ffmpegFilter: string
  duration: number
  description: string
}

export const TRANSITION_CONFIGS: Record<TransitionType, TransitionConfig> = {
  cut: {
    type: "cut",
    ffmpegFilter: "cut",
    duration: 0,
    description: "Instant cut to next scene",
  },
  fade: {
    type: "fade",
    ffmpegFilter: "fade",
    duration: 0.5,
    description: "Fade to black between scenes",
  },
  dissolve: {
    type: "dissolve",
    ffmpegFilter: "dissolve",
    duration: 0.8,
    description: "Cross dissolve between scenes",
  },
  crossfade: {
    type: "crossfade",
    ffmpegFilter: "crossfade",
    duration: 1.0,
    description: "Smooth crossfade transition",
  },
  wipe: {
    type: "wipe",
    ffmpegFilter: "wipe",
    duration: 0.6,
    description: "Wipe transition",
  },
  zoom: {
    type: "zoom",
    ffmpegFilter: "zoompan",
    duration: 0.8,
    description: "Dramatic zoom transition",
  },
  slide: {
    type: "slide",
    ffmpegFilter: "slide",
    duration: 0.5,
    description: "Slide transition to next scene",
  },
  glitch: {
    type: "glitch",
    ffmpegFilter: "glitch",
    duration: 0.3,
    description: "Digital glitch effect transition",
  },
}

export function getTransition(type: TransitionType): TransitionConfig {
  return TRANSITION_CONFIGS[type] || TRANSITION_CONFIGS.cut
}

export function buildConcatFile(
  scenes: { videoUrl: string; transition: TransitionType }[],
  workDir: string
): string {
  return scenes
    .map((s, i) => {
      const isLast = i === scenes.length - 1
      const transition = getTransition(s.transition)
      return `file '${s.videoUrl}'${!isLast ? `\nfile '${workDir}/transition_${i}.mp4'` : ""}`
    })
    .join("\n")
}

export function getTransitionFilter(
  prevSceneDuration: number,
  transition: TransitionType,
  transitionDuration?: number
): string | null {
  const config = getTransition(transition)
  const duration = transitionDuration ?? config.duration

  if (transition === "cut") return null

  switch (transition) {
    case "fade":
      return `fade=t=out:st=${prevSceneDuration - duration}:d=${duration}:color=black`
    case "crossfade":
    case "dissolve":
      return `xfade=transition=fade:duration=${duration}:offset=${prevSceneDuration - duration}`
    default:
      return null
  }
}

export function buildXfadeChain(sceneCount: number, transition: TransitionType, duration: number): string {
  if (sceneCount < 2) return ""

  const config = getTransition(transition)
  const d = duration || config.duration
  let offset = 0
  const filters: string[] = []

  for (let i = 0; i < sceneCount - 1; i++) {
    filters.push(`[${i}][${i + 1}]xfade=transition=fade:duration=${d}:offset=${Math.max(offset - d, 0)}[v${i}]`)
    offset += 1 // placeholder, actual offset calculated from scene durations
  }

  return filters.join(";")
}

export function selectTransitionForScene(sceneIndex: number, totalScenes: number, mood?: string): TransitionType {
  if (sceneIndex === 0) return "cut"
  if (sceneIndex === totalScenes - 1) return "fade"

  const moodTransitions: Record<string, TransitionType> = {
    action: "cut",
    tense: "cut",
    dramatic: "dissolve",
    sad: "fade",
    calm: "crossfade",
    epic: "dissolve",
    mysterious: "crossfade",
    romantic: "crossfade",
  }

  if (mood && moodTransitions[mood.toLowerCase()]) {
    return moodTransitions[mood.toLowerCase()]
  }

  if (sceneIndex % 3 === 0) return "dissolve"
  if (sceneIndex % 3 === 1) return "crossfade"
  return "cut"
}
