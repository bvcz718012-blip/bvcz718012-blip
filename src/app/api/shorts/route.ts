import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const body = await req.json()
  const { source_video_url, style = "tiktok", max_duration = 60 } = body

  return NextResponse.json({
    success: true,
    data: {
      id: `shorts_${Date.now()}`,
      url: "/generated/shorts/preview.mp4",
      duration: max_duration,
      style,
      highlights: [
        { start: 0, end: 12, score: 92 },
        { start: 135, end: 160, score: 88 },
        { start: 330, end: 355, score: 95 },
      ],
    },
  })
}
