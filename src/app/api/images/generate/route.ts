import { NextRequest, NextResponse } from "next/server"
import { ImagePipeline } from "@/lib/services/image-pipeline"
import type { CinematicStyle } from "@/lib/services/types"

export const maxDuration = 300
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scenes, characters, style, type, mock } = body
    const isMock = mock || request.nextUrl.searchParams.get("mock") === "true"

    if (!scenes?.length || !style) {
      return NextResponse.json(
        { error: "Scenes and style required" },
        { status: 400 }
      )
    }

    if (isMock) {
      const results = (scenes as any[]).map((s: any, i: number) => ({
        id: `mock_img_${i}`,
        sceneNumber: s.number || i + 1,
        url: `/mock/scene_${i + 1}.png`,
        prompt: s.visualPrompt || s.script || "",
        width: 1216,
        height: 832,
        seed: Math.floor(Math.random() * 999999999),
        model: "SDXL",
      }))
      return NextResponse.json({ success: true, data: results })
    }

    const pipeline = new ImagePipeline()

    const connected = await pipeline.checkConnection()
    if (!connected) {
      return NextResponse.json(
        {
          error: "ComfyUI not connected",
          details: "Start ComfyUI or configure COMFYUI_URL in .env.local",
        },
        { status: 503 }
      )
    }

    if (type === "character" && characters?.length === 1) {
      const result = await pipeline.generateCharacterReference(characters[0], style as CinematicStyle)
      return NextResponse.json({ success: true, data: result })
    }

    const results = await pipeline.generateAllScenes(
      scenes,
      characters || [],
      style as CinematicStyle
    )

    return NextResponse.json({
      success: true,
      data: results,
    })
  } catch (error) {
    console.error("Image generation failed:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json(
      { error: "Image generation failed", details: message },
      { status: 500 }
    )
  }
}
