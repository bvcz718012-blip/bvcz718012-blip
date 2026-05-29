import { NextRequest, NextResponse } from "next/server"
import { VideoPipeline } from "@/lib/services/video-pipeline"
import type { Scene, CinematicStyle } from "@/lib/services/types"

export const maxDuration = 300
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scenes, imageUrls, style, mock } = body
    const isMock = mock || request.nextUrl.searchParams.get("mock") === "true"

    if (!scenes?.length || !style) {
      return NextResponse.json(
        { error: "Scenes and style required" },
        { status: 400 }
      )
    }

    if (isMock) {
      const results = (scenes as any[]).map((s: any, i: number) => ({
        id: `mock_vid_${i}`,
        sceneNumber: s.number || i + 1,
        url: `/mock/scene_${i + 1}.mp4`,
        duration: s.duration || 5,
        method: "mock",
      }))
      return NextResponse.json({ success: true, data: results })
    }

    const pipeline = new VideoPipeline()

    const connected = await pipeline.checkConnection()
    if (!connected) {
      return NextResponse.json(
        {
          error: "ComfyUI not connected",
          details: "Start ComfyUI with AnimateDiff/SVD models installed",
        },
        { status: 503 }
      )
    }

    const results = await pipeline.generateAllScenes(
      scenes as Scene[],
      imageUrls as Record<number, string>,
      style as CinematicStyle
    )

    return NextResponse.json({
      success: true,
      data: results,
    })
  } catch (error) {
    console.error("Video generation failed:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json(
      { error: "Video generation failed", details: message },
      { status: 500 }
    )
  }
}
