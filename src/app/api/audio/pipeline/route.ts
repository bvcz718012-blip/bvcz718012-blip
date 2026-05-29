import { NextRequest } from "next/server"
import { AudioPipeline } from "@/lib/services/audio-pipeline"
import type { Scene, CharacterInfo } from "@/lib/services/types"

export const maxDuration = 300
export const dynamic = "force-dynamic"

function encodeSSE(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { scenes, characters, genre } = body

  if (!scenes?.length) {
    return new Response(encodeSSE("error", { error: "Scenes required" }), {
      headers: { "Content-Type": "text/event-stream" },
    })
  }

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(new TextEncoder().encode(encodeSSE(event, data)))
      }

      try {
        send("progress", { phase: "Starting audio pipeline...", progress: 0 })

        const pipeline = new AudioPipeline((phase, progress) => {
          send("progress", { phase, progress })
        })

        const results = await pipeline.generateAllAudio(
          scenes as Scene[],
          (characters || []) as CharacterInfo[],
          genre || "cinematic"
        )

        send("progress", { phase: "Audio complete!", progress: 100 })
        send("audio", results)
        send("done", {})
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error"
        send("error", { error: message })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
