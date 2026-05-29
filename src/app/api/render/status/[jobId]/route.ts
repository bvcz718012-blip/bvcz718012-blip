import { NextRequest, NextResponse } from "next/server"
import { getRenderJob } from "@/lib/services/editor"
import { queue } from "@/lib/services/queue"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params

  // Try queue first, then legacy render status
  const queueJob = await queue.get(jobId)
  if (queueJob) {
    return NextResponse.json({ success: true, data: queueJob })
  }

  const job = await getRenderJob(jobId)

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true, data: job })
}
