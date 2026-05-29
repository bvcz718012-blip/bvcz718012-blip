import { NextRequest, NextResponse } from "next/server"
import { refineVisualPrompts } from "@/lib/services/story-generator"
import type { StoryResult } from "@/lib/services/types"

export const maxDuration = 300

export async function POST(request: NextRequest) {
  try {
    const body: { story: StoryResult } = await request.json()

    if (!body.story?.scenes?.length) {
      return NextResponse.json(
        { error: "Story with scenes required" },
        { status: 400 }
      )
    }

    const { story } = body
    const scenes = await refineVisualPrompts(
      story.scenes,
      story.characters || [],
      story.style
    )

    return NextResponse.json({
      success: true,
      data: { scenes },
    })
  } catch (error) {
    console.error("Scene refinement failed:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json(
      { error: "Scene refinement failed", details: message },
      { status: 500 }
    )
  }
}
