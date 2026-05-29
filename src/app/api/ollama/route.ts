import { NextRequest, NextResponse } from "next/server"
import { ollamaChat, MODELS } from "@/lib/services/ollama"

export async function GET() {
  try {
    const response = await fetch("http://localhost:11434/api/tags")
    if (!response.ok) {
      return NextResponse.json({ status: "disconnected" }, { status: 503 })
    }
    const data = await response.json()
    return NextResponse.json({
      status: "connected",
      models: data.models?.map((m: { name: string }) => m.name) || [],
      available: MODELS,
    })
  } catch {
    return NextResponse.json({ status: "disconnected" }, { status: 503 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { model, messages, options } = body

    if (!model || !messages) {
      return NextResponse.json(
        { error: "Model and messages required" },
        { status: 400 }
      )
    }

    const content = await ollamaChat({
      model,
      messages,
      options: options || {},
    })

    return NextResponse.json({ success: true, data: content })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
