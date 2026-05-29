import { NextRequest, NextResponse } from "next/server"
import { generateSceneSubtitles, generateFullMovieSubtitles } from "@/lib/services/subtitles"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scenes } = body

    if (!scenes?.length) {
      return NextResponse.json({ error: "Scenes required" }, { status: 400 })
    }

    const result = generateFullMovieSubtitles(scenes)
    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: "Subtitle generation failed", details: message }, { status: 500 })
  }
}
