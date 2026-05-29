import { NextRequest } from "next/server"
import { generateStory, refineVisualPrompts, generateMockSseBatches } from "@/lib/services/story-generator"
import type { StoryRequest } from "@/lib/services/types"

export const maxDuration = 300
export const dynamic = "force-dynamic"

function encodeSSE(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const isMock = searchParams.get("mock") === "true"
  const body: StoryRequest & { refine?: boolean } = await request.json()

  if (!body.title || !body.genre || !body.style || !body.concept) {
    return new Response(
      encodeSSE("error", { error: "Missing required fields" }),
      { headers: { "Content-Type": "text/event-stream" } }
    )
  }

  if (isMock) {
    const sse = generateMockSseBatches(body, 50)
    return new Response(sse, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    })
  }

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(new TextEncoder().encode(encodeSSE(event, data)))
      }

      try {
        send("progress", { phase: "Connecting to AI...", progress: 5 })

        const story = await generateStory(body, (phase, progress) => {
          send("progress", { phase, progress })
        })

        send("progress", { phase: "Story complete!", progress: 100 })

        const totalScenes = story.scenes.length
        send("story", { ...story, scenes: [], totalScenes })

        for (let i = 0; i < story.scenes.length; i += 50) {
          const batch = story.scenes.slice(i, i + 50)
          send("progress", { phase: `Sending scenes ${i + 1}-${Math.min(i + 50, totalScenes)}/${totalScenes}...`, progress: Math.round((i / totalScenes) * 100) })
          send("scenes_batch", { batch, offset: i, total: totalScenes })
        }

        if (body.refine && story.scenes?.length) {
          send("progress", { phase: "Refining visual prompts...", progress: 0 })

          const refined = await refineVisualPrompts(
            story.scenes,
            story.characters || [],
            story.style,
            (phase, progress) => {
              send("progress", { phase, progress })
            }
          )

          send("progress", { phase: "Refinement complete!", progress: 100 })
          send("refined", { scenes: refined })
        }

        send("done", { totalScenes })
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
