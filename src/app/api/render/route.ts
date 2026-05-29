import { NextRequest, NextResponse } from "next/server"
import { renderMovie } from "@/lib/services/editor"
import { queue } from "@/lib/services/queue"
import type { RenderRequest } from "@/lib/services/types"

export const maxDuration = 600
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body: RenderRequest = await request.json()

    if (!body.title || !body.scenes?.length) {
      return NextResponse.json(
        { error: "Title and scenes required" },
        { status: 400 }
      )
    }

    // Enqueue render job
    const queued = await queue.enqueue({
      type: "render",
      payload: body as unknown as Record<string, unknown>,
      projectId: body.title,
    })

    // Process immediately (non-blocking)
    renderMovie(body, (jobId, progress, phase) => {
      queue.updateProgress(queued.id, progress, phase)
    })
      .then(async (job) => {
        if (job.status === "completed") {
          await queue.markCompleted(queued.id, { job })
        } else {
          await queue.markFailed(queued.id, job.error || "Render failed")
        }
      })
      .catch(async (err) => {
        await queue.markFailed(queued.id, err.message)
      })

    return NextResponse.json({
      success: true,
      data: { ...queued, status: "processing" },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: "Render failed", details: message }, { status: 500 })
  }
}
