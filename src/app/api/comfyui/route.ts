import { NextRequest, NextResponse } from "next/server"
import { ComfyUIClient } from "@/lib/services/comfyui"

export async function GET() {
  const client = new ComfyUIClient()
  const status = await client.checkConnection()
  return NextResponse.json(status)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { workflow } = body

    if (!workflow) {
      return NextResponse.json({ error: "Workflow required" }, { status: 400 })
    }

    const client = new ComfyUIClient()
    const result = await client.generate(workflow)

    const images = result.images.map(img => ({
      filename: img.filename,
      size: img.data.byteLength,
    }))

    return NextResponse.json({
      success: true,
      data: { images },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
