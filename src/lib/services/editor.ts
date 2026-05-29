import { execSync } from "child_process"
import { writeFileSync, mkdirSync, existsSync } from "fs"
import { join } from "path"
import { selectTransitionForScene, buildXfadeChain } from "./transitions"
import type { RenderSceneInput, RenderRequest, RenderJob, TransitionType } from "./types"

function findFfmpeg(): string {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH
  const candidates = [
    "ffmpeg",
    "C:\\Users\\bvcz7\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1.1-full_build\\bin\\ffmpeg.exe",
  ]
  for (const c of candidates) {
    try { execSync(`"${c}" -version`, { timeout: 5000 }); return c } catch { continue }
  }
  return "ffmpeg"
}

const FFMPEG = findFfmpeg()
const WORK_DIR = process.env.RENDER_WORK_DIR || join(process.cwd(), "tmp", "render")

export type RenderProgressCallback = (jobId: string, progress: number, phase: string) => void

interface RenderContext {
  jobId: string
  scenes: RenderSceneInput[]
  title: string
  resolution: { width: number; height: number }
  fps: number
  workDir: string
  onProgress: RenderProgressCallback
}

function ensureDir(dir: string) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
}

function runFFmpeg(args: string[], timeout = 300000): string {
  const cmd = `"${FFMPEG}" ${args.join(" ")}`
  return execSync(cmd, {
    timeout,
    maxBuffer: 1024 * 1024 * 100,
  }).toString()
}

async function processSceneAudio(
  ctx: RenderContext,
  scene: RenderSceneInput,
  sceneIndex: number
): Promise<string> {
  const audioUrls = scene.audioUrls
  if (!audioUrls?.tts && !audioUrls?.sfx && !audioUrls?.bgm) return scene.videoUrl

  const outputPath = join(ctx.workDir, `scene_${sceneIndex}_audio.mp4`)
  const activeInputs: string[] = [scene.videoUrl]
  const audioInputs: string[] = []

  if (audioUrls.tts) {
    activeInputs.push(audioUrls.tts)
    audioInputs.push(`[${activeInputs.length - 1}:a]volume=1.0[a${audioInputs.length}]`)
  }
  if (audioUrls.sfx) {
    activeInputs.push(audioUrls.sfx)
    audioInputs.push(`[${activeInputs.length - 1}:a]volume=0.4[a${audioInputs.length}]`)
  }
  if (audioUrls.bgm) {
    activeInputs.push(audioUrls.bgm)
    audioInputs.push(`[${activeInputs.length - 1}:a]volume=0.3[a${audioInputs.length}]`)
  }

  if (audioInputs.length === 0) return scene.videoUrl

  const inputArgs = activeInputs.map(u => `-i "${u}"`).join(" ")
  const mixInputs = audioInputs.map(a => a.split("]")[0] + "]").join("")
  const mixLabels = audioInputs.map(a => a.split("]")[0].replace("[", "") + "]").join("")
  const mixFilter = `${mixInputs}amix=inputs=${audioInputs.length}:duration=first:dropout_transition=2[mix]`
  const mapArgs = `-map 0:v -map "[mix]" -c:v copy -c:a aac -b:a 192k -shortest`

  runFFmpeg([
    inputArgs,
    `-filter_complex "${mixFilter}"`,
    mapArgs,
    `-y "${outputPath}"`,
  ])

  return outputPath
}

async function applySubtitles(
  ctx: RenderContext,
  videoPath: string,
  subtitleContent: string | undefined,
  sceneIndex: number
): Promise<string> {
  if (!subtitleContent) return videoPath

  const srtPath = join(ctx.workDir, `subs_${sceneIndex}.srt`)
  writeFileSync(srtPath, subtitleContent, "utf-8")

  const outputPath = join(ctx.workDir, `scene_${sceneIndex}_subs.mp4`)

  runFFmpeg([
    `-i "${videoPath}"`,
    `-vf "subtitles=${srtPath.replace(/\\/g, "\\\\").replace(/:/g, "\\:")}"`,
    `-c:a copy`,
    `-y "${outputPath}"`,
  ])

  return outputPath
}

async function renderSingleScene(
  ctx: RenderContext,
  scene: RenderSceneInput,
  sceneIndex: number,
  transition: TransitionType
): Promise<{ path: string; duration: number }> {
  ctx.onProgress(ctx.jobId, Math.round((sceneIndex / ctx.scenes.length) * 60), `Processing scene ${sceneIndex + 1}...`)

  // Step 1: Mix audio tracks into video
  let currentVideo = scene.videoUrl
  currentVideo = await processSceneAudio(ctx, scene, sceneIndex)

  // Step 2: Burn subtitles
  currentVideo = await applySubtitles(ctx, currentVideo, scene.subtitleContent, sceneIndex)

  // Step 3: Add transition (fade in/out)
  const transitionPath = join(ctx.workDir, `scene_${sceneIndex}_final.mp4`)
  const fadeIn = sceneIndex === 0 ? 0.3 : 0
  const fadeOut = sceneIndex === ctx.scenes.length - 1 ? 0.5 : (transition !== "cut" ? 0.3 : 0)

  if (fadeIn > 0 || fadeOut > 0) {
    const fadeFilters: string[] = []
    if (fadeIn > 0) fadeFilters.push(`fade=t=in:st=0:d=${fadeIn}`)
    if (fadeOut > 0) fadeFilters.push(`fade=t=out:st=${scene.duration - fadeOut}:d=${fadeOut}`)

    runFFmpeg([
      `-i "${currentVideo}"`,
      `-vf "${fadeFilters.join(",")}"`,
      `-c:a copy`,
      `-y "${transitionPath}"`,
    ])

    currentVideo = transitionPath
  }

  return { path: currentVideo, duration: scene.duration }
}

function getTitleCardPath(ctx: RenderContext): string {
  return join(ctx.workDir, "title_card.mp4")
}

async function generateTitleCard(ctx: RenderContext): Promise<string> {
  const outputPath = getTitleCardPath(ctx)
  const width = ctx.resolution.width
  const height = ctx.resolution.height

  const title = ctx.title || "Untitled"
  const subtitle = "Created with OpenMovie AI"

  // Use FFmpeg drawtext for title card
  runFFmpeg([
    `-f lavfi -i "color=c=#0a0a0f:s=${width}x${height}:d=3"`,
    `-vf "`,
    `drawtext=text='${title}':fontcolor=white:fontsize=${Math.round(width / 10)}:x=(w-text_w)/2:y=(h-text_h)/2-40:fontfile=${process.env.FONT_PATH || ""}:box=1:boxcolor=black@0.4:boxborderw=20,`,
    `drawtext=text='${subtitle}':fontcolor=#e50914:fontsize=${Math.round(width / 25)}:x=(w-text_w)/2:y=(h-text_h)/2+40:fontfile=${process.env.FONT_PATH || ""}`,
    `"`,
    `-y "${outputPath}"`,
  ])

  return outputPath
}

async function getCreditCardPath(ctx: RenderContext): Promise<string> {
  const outputPath = join(ctx.workDir, "credits.mp4")
  const width = ctx.resolution.width
  const height = ctx.resolution.height
  const sceneCount = ctx.scenes.length

  const creditText = [
    `${ctx.title}`,
    "",
    `A Film by OpenMovie AI`,
    `${sceneCount} Scenes`,
    "",
    "Powered by",
    "Ollama · ComfyUI · Stable Diffusion",
    "AnimateDiff · FFmpeg",
    "",
    "OpenMovie AI Studio",
  ].join("\\n")

  runFFmpeg([
    `-f lavfi -i "color=c=#0a0a0f:s=${width}x${height}:d=4"`,
    `-vf "drawtext=text='${creditText}':fontcolor=white:fontsize=${Math.round(width / 20)}:x=(w-text_w)/2:y=(h-text_h)/2:leading=30:line_spacing=10"`,
    `-y "${outputPath}"`,
  ])

  return outputPath
}

export async function renderMovie(
  request: RenderRequest,
  onProgress: RenderProgressCallback
): Promise<RenderJob> {
  const jobId = `render_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
  const workDir = join(WORK_DIR, jobId)

  ensureDir(workDir)

  const ctx: RenderContext = {
    jobId,
    scenes: request.scenes,
    title: request.title,
    resolution: request.resolution || { width: 1920, height: 1080 },
    fps: request.fps || 24,
    workDir,
    onProgress,
  }

  try {
    onProgress(jobId, 0, "Initializing render...")

    // Generate title card
    onProgress(jobId, 2, "Creating title card...")
    const titleCard = await generateTitleCard(ctx)

    // Generate credits
    let creditCard: string | undefined
    if (request.addCredits !== false) {
      onProgress(jobId, 3, "Creating credits...")
      creditCard = await getCreditCardPath(ctx)
    }

    // Process each scene
    const processedScenes: { path: string; duration: number }[] = []

    for (let i = 0; i < ctx.scenes.length; i++) {
      const scene = ctx.scenes[i]
      const transition = scene.transition ||
        selectTransitionForScene(i, ctx.scenes.length, undefined)

      const result = await renderSingleScene(ctx, scene, i, transition)
      processedScenes.push(result)
    }

    // Concatenate all segments
    onProgress(jobId, 70, "Assembling final movie...")

    const concatList = join(workDir, "concat.txt")
    const allSegments = [
      { path: titleCard, duration: 3 },
      ...processedScenes,
    ]
    if (creditCard) {
      allSegments.push({ path: creditCard, duration: 4 })
    }

    const concatContent = allSegments.map(s => `file '${s.path.replace(/'/g, "'\\''")}'`).join("\n")
    writeFileSync(concatList, concatContent, "utf-8")

    // Apply transitions between segments
    const segmentsWithTransitions: string[] = []
    for (let i = 0; i < allSegments.length; i++) {
      segmentsWithTransitions.push(allSegments[i].path)

      if (i < allSegments.length - 1) {
        // For simplicity, use concat demuxer for now
        // xfade transitions would go here
      }
    }

    // Final render
    const outputFilename = `${ctx.title.replace(/[^a-zA-Z0-9]/g, "_")}_${jobId}.mp4`
    const outputPath = join(WORK_DIR, outputFilename)

    onProgress(jobId, 80, "Rendering final MP4...")

    runFFmpeg([
      `-f concat -safe 0 -i "${concatList}"`,
      `-c:v libx264 -preset medium -crf 22`,
      `-c:a aac -b:a 192k`,
      `-pix_fmt yuv420p`,
      `-r ${ctx.fps}`,
      `-y "${outputPath}"`,
    ], 600000)

    // Calculate output stats
    const { statSync } = await import("fs")
    const stats = statSync(outputPath)

    const job: RenderJob = {
      id: jobId,
      projectId: request.title,
      title: ctx.title,
      status: "completed",
      progress: 100,
      phase: "Complete",
      outputUrl: outputPath,
      outputPath,
      duration: allSegments.reduce((a, s) => a + s.duration, 0),
      fileSize: stats.size,
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
    }

    // Save job metadata to disk for download API
    writeFileSync(join(WORK_DIR, `${jobId}.json`), JSON.stringify(job), "utf-8")

    onProgress(jobId, 100, "Complete!")

    return job
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    onProgress(jobId, 0, `Failed: ${message}`)

    return {
      id: jobId,
      projectId: request.title,
      title: ctx.title,
      status: "failed",
      progress: 0,
      phase: "Failed",
      error: message,
      created_at: new Date().toISOString(),
    }
  }
}

export async function getRenderJob(jobId: string): Promise<RenderJob | null> {
  const jobPath = join(WORK_DIR, `${jobId}.json`)
  try {
    const { readFileSync } = await import("fs")
    return JSON.parse(readFileSync(jobPath, "utf-8"))
  } catch {
    return null
  }
}
