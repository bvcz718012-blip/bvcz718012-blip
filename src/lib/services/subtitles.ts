import type { SubtitleEntry, SubtitleResult } from "./types"

export interface SubtitleOptions {
  sceneNumber: number
  script: string
  duration: number
  speaker?: string
  offset?: number
}

function splitIntoLines(text: string, maxCharsPerLine: number = 42): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let currentLine = ""

  for (const word of words) {
    if ((currentLine + " " + word).trim().length <= maxCharsPerLine) {
      currentLine += (currentLine ? " " : "") + word
    } else {
      if (currentLine) lines.push(currentLine.trim())
      currentLine = word
    }
  }
  if (currentLine) lines.push(currentLine.trim())

  return lines
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const ms = Math.floor((s - Math.floor(s)) * 1000)
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(Math.floor(s)).padStart(2, "0")},${String(ms).padStart(3, "0")}`
}

function formatVttTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const ms = Math.floor((s - Math.floor(s)) * 1000)
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(Math.floor(s)).padStart(2, "0")}.${String(ms).padStart(3, "0")}`
}

export function generateSRT(entries: SubtitleEntry[]): string {
  return entries
    .map(
      (e) =>
        `${e.index}\n${formatTime(e.startTime)} --> ${formatTime(e.endTime)}\n${e.speaker ? `[${e.speaker}]\n` : ""}${e.text}\n`
    )
    .join("\n")
}

export function generateVTT(entries: SubtitleEntry[]): string {
  return (
    "WEBVTT\n\n" +
    entries
      .map(
        (e) =>
          `${formatVttTime(e.startTime)} --> ${formatVttTime(e.endTime)}\n${e.text}\n`
      )
      .join("\n")
  )
}

export function generateSceneSubtitles(options: SubtitleOptions): SubtitleResult {
  const { sceneNumber, script, duration, speaker, offset = 0 } = options

  const lines = splitIntoLines(script)
  const lineDuration = duration / lines.length
  const entries: SubtitleEntry[] = []

  for (let i = 0; i < lines.length; i++) {
    const startTime = offset + i * lineDuration
    const endTime = startTime + lineDuration

    entries.push({
      index: i + 1,
      startTime: Math.round(startTime * 10) / 10,
      endTime: Math.round(endTime * 10) / 10,
      text: lines[i],
      speaker,
    })
  }

  const content = generateSRT(entries)

  return {
    id: `sub_scene_${sceneNumber}`,
    format: "srt",
    entries,
    content,
  }
}

export function generateFullMovieSubtitles(
  scenes: { number: number; script: string; duration: number; speaker?: string }[]
): SubtitleResult {
  let currentTime = 0
  const allEntries: SubtitleEntry[] = []
  let globalIndex = 1

  for (const scene of scenes) {
    const lines = splitIntoLines(scene.script)
    const lineDuration = scene.duration / lines.length

    for (const line of lines) {
      const startTime = currentTime
      const endTime = startTime + lineDuration

      allEntries.push({
        index: globalIndex++,
        startTime: Math.round(startTime * 10) / 10,
        endTime: Math.round(endTime * 10) / 10,
        text: line,
        speaker: scene.speaker,
      })

      currentTime += lineDuration
    }
  }

  const content = generateSRT(allEntries)

  return {
    id: "sub_full_movie",
    format: "srt",
    entries: allEntries,
    content,
  }
}

export function estimateSubtitleDuration(text: string): number {
  const wordCount = text.split(/\s+/).length
  return Math.max(Math.ceil(wordCount / 3), 1)
}
