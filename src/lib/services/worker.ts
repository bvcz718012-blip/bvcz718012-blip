import { registerHandler, startWorker, stopWorker } from "./queue"
import type { QueueJob } from "./types"
import { cache, cacheKeys } from "./cache"

let workerInterval: ReturnType<typeof setInterval> | null = null

export function registerAllHandlers() {
  registerHandler("story", async (job, updateProgress) => {
    const { title, genre, style, concept } = job.payload as Record<string, string>

    await updateProgress(10, "Checking cache...")
    const cacheKey = cacheKeys.story(title, genre, style)
    const cached = cache.get(cacheKey)
    if (cached) {
      await updateProgress(100, "Loaded from cache")
      return { story: cached as Record<string, unknown> }
    }

    await updateProgress(20, "Generating story...")
    const result = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/story/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, genre, style, concept }),
    })
    const data = await result.json()
    if (!result.ok) throw new Error(data.error || "Story generation failed")

    await updateProgress(80, "Caching result...")
    cache.set(cacheKey, data.data, 1000 * 60 * 60 * 24 * 7)

    await updateProgress(100, "Story complete")
    return { story: data.data }
  })

  registerHandler("image", async (job, updateProgress) => {
    const { sceneNumber, prompt, characterRefs, style } = job.payload as Record<string, unknown>

    await updateProgress(10, "Generating image for scene...")
    const result = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/images/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scenes: [{ number: sceneNumber, prompt }],
        characters: characterRefs || [],
        style,
      }),
    })
    const data = await result.json()
    if (!result.ok) throw new Error(data.error || "Image generation failed")

    await updateProgress(100, "Image complete")
    return { image: data.data }
  })

  registerHandler("video", async (job, updateProgress) => {
    const { sceneNumber, imageUrl, style, cameraMotion } = job.payload as Record<string, unknown>

    await updateProgress(10, "Generating video...")
    const result = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/videos/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scenes: [{ number: sceneNumber, imageUrl, cameraMotion }],
        imageUrls: { [sceneNumber as number]: imageUrl as string },
        style,
      }),
    })
    const data = await result.json()
    if (!result.ok) throw new Error(data.error || "Video generation failed")

    await updateProgress(100, "Video complete")
    return { video: data.data }
  })

  registerHandler("render", async (job, updateProgress) => {
    const { title, scenes, quality } = job.payload as Record<string, unknown>

    await updateProgress(5, "Starting render...")
    const result = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/render`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, scenes, quality }),
    })
    const data = await result.json()
    if (!result.ok) throw new Error(data.error || "Render failed")

    await updateProgress(100, "Render complete")
    return { render: data.data }
  })
}

export function startBackgroundWorker(intervalMs = 2000) {
  if (workerInterval) return false
  registerAllHandlers()
  workerInterval = startWorker(intervalMs)
  return true
}

export function stopBackgroundWorker() {
  if (!workerInterval) return false
  stopWorker(workerInterval)
  workerInterval = null
  return true
}

export function isWorkerRunning(): boolean {
  return workerInterval !== null
}
