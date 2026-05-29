import { NextRequest, NextResponse } from "next/server"
import { generateTTS } from "@/lib/services/tts"

export const maxDuration = 120

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, voiceId, gender, speed } = body

    if (!text) {
      return NextResponse.json({ error: "Text required" }, { status: 400 })
    }

    const result = await generateTTS({
      text,
      voiceId,
      gender,
      speed,
    })

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: "TTS failed", details: message }, { status: 500 })
  }
}
