import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const body = await req.json()
  const { title, genre, mode } = body

  const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

  return NextResponse.json({
    success: true,
    data: {
      job_id: jobId,
      status: "queued",
      mode: mode || "full-auto",
      message: `Factory pipeline started for "${title || genre}"`,
    },
  })
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const jobId = searchParams.get("jobId")

  if (!jobId) {
    return NextResponse.json({ success: false, error: "jobId required" })
  }

  return NextResponse.json({
    success: true,
    data: {
      job_id: jobId,
      status: "processing",
      progress: 45,
      stage: "image_generation",
      message: "Generating scene images...",
    },
  })
}
