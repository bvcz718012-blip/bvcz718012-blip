import { NextRequest, NextResponse } from "next/server"
import { readFileSync, existsSync } from "fs"
import { join } from "path"

const WORK_DIR = process.env.RENDER_WORK_DIR || join(process.cwd(), "tmp", "render")

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params
    const jobPath = join(WORK_DIR, `${jobId}.json`)

    if (!existsSync(jobPath)) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    const job = JSON.parse(readFileSync(jobPath, "utf-8"))

    if (!job.outputPath || !existsSync(job.outputPath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    const fileBuffer = readFileSync(job.outputPath)
    const filename = job.outputPath.split(/[/\\]/).pop() || `${jobId}.mp4`

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": fileBuffer.length.toString(),
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
