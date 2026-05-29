import { NextRequest, NextResponse } from "next/server"
import { generateStory } from "@/lib/services/story-generator"
import type { StoryRequest } from "@/lib/services/types"

export const maxDuration = 300

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const isMock = searchParams.get("mock") === "true"

    const body: StoryRequest = await request.json()

    if (!body.title || !body.genre || !body.style || !body.concept) {
      return NextResponse.json(
        { error: "Missing required fields: title, genre, style, concept" },
        { status: 400 }
      )
    }

    if (isMock) {
      const story = await generateStory(body)
      return NextResponse.json({ success: true, data: story })
    }

    const story = await generateStory(body)

    return NextResponse.json({
      success: true,
      data: story,
    })
  } catch (error) {
    console.error("Story generation failed:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    const isTimeout = message.includes("aborted") || message.includes("timed out")
    return NextResponse.json(
      {
        error: isTimeout ? "Story generation timed out. Try a shorter concept or use a simpler prompt." : "Story generation failed",
        details: message,
      },
      { status: isTimeout ? 504 : 500 }
    )
  }
}
