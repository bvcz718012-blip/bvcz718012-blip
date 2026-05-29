import { NextResponse } from "next/server"
import {
  startBackgroundWorker,
  stopBackgroundWorker,
  isWorkerRunning,
} from "@/lib/services/worker"

export const dynamic = "force-dynamic"

export async function GET() {
  return NextResponse.json({
    success: true,
    data: { running: isWorkerRunning() },
  })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === "start") {
      const started = startBackgroundWorker()
      return NextResponse.json({
        success: true,
        data: { running: true, started },
      })
    }

    if (action === "stop") {
      const stopped = stopBackgroundWorker()
      return NextResponse.json({
        success: true,
        data: { running: false, stopped },
      })
    }

    return NextResponse.json({ error: "action must be 'start' or 'stop'" }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
