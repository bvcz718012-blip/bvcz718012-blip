import { NextResponse } from "next/server"

export async function GET() {
  const trends = [
    { keyword: "AI Video Generator", volume: "240K", trend: 85, direction: "up" },
    { keyword: "Cyberpunk Fashion", volume: "180K", trend: 72, direction: "up" },
    { keyword: "Anime AI Art", volume: "320K", trend: 91, direction: "up" },
    { keyword: "AI Short Film", volume: "95K", trend: 64, direction: "up" },
    { keyword: "Vibe Coding", volume: "150K", trend: 78, direction: "up" },
  ]
  return NextResponse.json({ success: true, data: trends })
}

export async function POST(req: Request) {
  const body = await req.json()
  const { keyword } = body
  return NextResponse.json({
    success: true,
    data: {
      keyword,
      volume: 120000,
      trending_score: 85,
      competition_level: "medium",
      recommended_title: `The Ultimate ${keyword} Experience`,
      best_time_to_post: "18:00",
      best_day_to_post: "Wednesday",
    },
  })
}
