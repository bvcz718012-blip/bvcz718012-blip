import { NextRequest, NextResponse } from "next/server"
import { generateBGM } from "@/lib/services/bgm"

export const maxDuration = 120

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { genre, mood, duration, tempo, intensity } = body

    if (!genre || !mood || !duration) {
      return NextResponse.json(
        { error: "genre, mood, and duration required" },
        { status: 400 }
      )
    }

    const result = await generateBGM({ genre, mood, duration, tempo, intensity })
    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: "BGM failed", details: message }, { status: 500 })
  }
}
