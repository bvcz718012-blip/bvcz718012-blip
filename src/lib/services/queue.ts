import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from "fs"
import { join } from "path"
import type { QueueJob, QueueJobType, QueueJobStatus, QueueStats } from "./types"

const QUEUE_DIR = process.env.QUEUE_DIR || join(process.cwd(), "tmp", "queue")

function ensureDir() {
  if (!existsSync(QUEUE_DIR)) mkdirSync(QUEUE_DIR, { recursive: true })
}

function jobPath(id: string): string {
  return join(QUEUE_DIR, `${id}.json`)
}

function generateId(): string {
  return `job_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
}

function now(): string {
  return new Date().toISOString()
}

function readJob(id: string): QueueJob | null {
  try {
    const path = jobPath(id)
    if (!existsSync(path)) return null
    return JSON.parse(readFileSync(path, "utf-8"))
  } catch {
    return null
  }
}

function writeJob(job: QueueJob): void {
  ensureDir()
  writeFileSync(jobPath(job.id), JSON.stringify(job, null, 2), "utf-8")
}

export const queue = {
  async enqueue(params: {
    type: QueueJobType
    payload: Record<string, unknown>
    priority?: number
    projectId?: string
    sceneId?: string
  }): Promise<QueueJob> {
    const job: QueueJob = {
      id: generateId(),
      projectId: params.projectId,
      sceneId: params.sceneId,
      type: params.type,
      status: "pending",
      priority: params.priority ?? 0,
      payload: params.payload,
      progress: 0,
      phase: "Queued",
      retryCount: 0,
      maxRetries: 3,
      created_at: now(),
    }
    writeJob(job)
    return job
  },

  async get(id: string): Promise<QueueJob | null> {
    return readJob(id)
  },

  async update(id: string, updates: Partial<QueueJob>): Promise<QueueJob | null> {
    const job = readJob(id)
    if (!job) return null

    const updated: QueueJob = {
      ...job,
      ...updates,
      id: job.id,
      created_at: job.created_at,
    }
    writeJob(updated)
    return updated
  },

  async updateProgress(id: string, progress: number, phase: string): Promise<QueueJob | null> {
    return queue.update(id, { progress, phase })
  },

  async markProcessing(id: string): Promise<QueueJob | null> {
    return queue.update(id, { status: "processing", started_at: now(), phase: "Processing...", progress: 0 })
  },

  async markCompleted(id: string, result?: Record<string, unknown>): Promise<QueueJob | null> {
    return queue.update(id, {
      status: "completed",
      progress: 100,
      phase: "Completed",
      result,
      completed_at: now(),
    })
  },

  async markFailed(id: string, error: string): Promise<QueueJob | null> {
    const job = readJob(id)
    if (!job) return null
    return queue.update(id, {
      status: "failed",
      error,
      phase: "Failed",
      retryCount: job.retryCount + 1,
      completed_at: now(),
    })
  },

  async retry(id: string): Promise<QueueJob | null> {
    const job = readJob(id)
    if (!job) return null
    if (job.retryCount >= job.maxRetries) return null
    return queue.update(id, {
      status: "pending",
      error: undefined,
      phase: "Retrying...",
      progress: 0,
      started_at: undefined,
      completed_at: undefined,
    })
  },

  async dequeue(): Promise<QueueJob | null> {
    ensureDir()
    const files = readdirSync(QUEUE_DIR).filter(f => f.endsWith(".json"))

    let nextJob: QueueJob | null = null

    for (const file of files.sort()) {
      const job = readJob(file.replace(".json", ""))
      if (job && job.status === "pending") {
        if (!nextJob || job.priority > nextJob.priority || job.created_at < nextJob.created_at) {
          nextJob = job
        }
      }
    }

    if (nextJob) {
      await queue.markProcessing(nextJob.id)
    }

    return nextJob
  },

  async list(filter?: {
    type?: QueueJobType
    status?: QueueJobStatus
    projectId?: string
    limit?: number
  }): Promise<QueueJob[]> {
    ensureDir()
    const files = readdirSync(QUEUE_DIR).filter(f => f.endsWith(".json"))
    const jobs: QueueJob[] = []

    for (const file of files) {
      const job = readJob(file.replace(".json", ""))
      if (!job) continue

      if (filter?.type && job.type !== filter.type) continue
      if (filter?.status && job.status !== filter.status) continue
      if (filter?.projectId && job.projectId !== filter.projectId) continue

      jobs.push(job)
    }

    jobs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    return filter?.limit ? jobs.slice(0, filter.limit) : jobs
  },

  async stats(): Promise<QueueStats> {
    const all = await queue.list()
    return {
      total: all.length,
      pending: all.filter(j => j.status === "pending").length,
      processing: all.filter(j => j.status === "processing").length,
      completed: all.filter(j => j.status === "completed").length,
      failed: all.filter(j => j.status === "failed").length,
      cancelled: all.filter(j => j.status === "cancelled").length,
    }
  },

  async cancel(id: string): Promise<QueueJob | null> {
    return queue.update(id, { status: "cancelled", phase: "Cancelled" })
  },

  async clearCompleted(): Promise<number> {
    ensureDir()
    const files = readdirSync(QUEUE_DIR).filter(f => f.endsWith(".json"))
    let count = 0
    for (const file of files) {
      const job = readJob(file.replace(".json", ""))
      if (job && (job.status === "completed" || job.status === "failed" || job.status === "cancelled")) {
        rmSync(jobPath(job.id), { force: true })
        count++
      }
    }
    return count
  },
}

export type JobHandler = (
  job: QueueJob,
  updateProgress: (progress: number, phase: string) => Promise<void>
) => Promise<Record<string, unknown>>

const handlers = new Map<QueueJobType, JobHandler>()

export function registerHandler(type: QueueJobType, handler: JobHandler): void {
  handlers.set(type, handler)
}

export async function processNext(): Promise<boolean> {
  const job = await queue.dequeue()
  if (!job) return false

  const handler = handlers.get(job.type)
  if (!handler) {
    await queue.markFailed(job.id, `No handler registered for type: ${job.type}`)
    return true
  }

  try {
    const result = await handler(job, async (progress, phase) => {
      await queue.updateProgress(job.id, progress, phase)
    })
    await queue.markCompleted(job.id, result)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    await queue.markFailed(job.id, message)
  }

  return true
}

export async function processAll(): Promise<{ processed: number; failed: number }> {
  let processed = 0
  let failed = 0

  while (true) {
    const hasMore = await processNext()
    if (!hasMore) break
    processed++
  }

  return { processed, failed }
}

export function startWorker(intervalMs = 1000): ReturnType<typeof setInterval> {
  return setInterval(async () => {
    try {
      await processNext()
    } catch {
      // worker error caught silently
    }
  }, intervalMs)
}

export function stopWorker(intervalId: ReturnType<typeof setInterval>): void {
  clearInterval(intervalId)
}
