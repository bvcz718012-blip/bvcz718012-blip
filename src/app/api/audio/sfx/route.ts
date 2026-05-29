import { NextRequest, NextResponse } from "next/server"
import { generateSFX } from "@/lib/services/sfx"

export const maxDuration = 120

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sceneDescription, mood, duration, intensity } = body

    if (!sceneDescription || !mood || !duration) {
      return NextResponse.json(
        { error: "sceneDescription, mood, and duration required" },
        { status: 400 }
      )
    }

    const result = await generateSFX({ sceneDescription, mood, duration, intensity })
    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: "SFX failed", details: message }, { status: 500 })
  }
}
