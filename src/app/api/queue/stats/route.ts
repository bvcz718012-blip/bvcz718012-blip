import { NextResponse } from "next/server"
import { queue } from "@/lib/services/queue"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const stats = await queue.stats()
    return NextResponse.json({ success: true, data: stats })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
