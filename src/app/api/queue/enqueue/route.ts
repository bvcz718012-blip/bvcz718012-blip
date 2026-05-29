import { NextRequest, NextResponse } from "next/server"
import { queue } from "@/lib/services/queue"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!body.type || !body.payload) {
      return NextResponse.json(
        { error: "type and payload required" },
        { status: 400 }
      )
    }

    const job = await queue.enqueue({
      type: body.type,
      payload: body.payload,
      priority: body.priority,
      projectId: body.projectId,
      sceneId: body.sceneId,
    })

    return NextResponse.json({ success: true, data: job })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
