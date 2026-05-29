import { NextRequest, NextResponse } from "next/server"
import { getProviderSDK, disconnectProvider } from "@/lib/services/gpu/gpu-service"
import type { GPUProvider } from "@/lib/services/types"

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      connected: false,
      provider: "",
      gpu_model: "",
      vram_total: 0,
      vram_used: 0,
      vram_free: 0,
      utilization: 0,
      running_jobs: 0,
      queue_length: 0,
    },
  })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { provider, api_key, action } = body as {
      provider: GPUProvider
      api_key: string
      action: "connect" | "disconnect" | "status" | "jobs" | "launch" | "stop"
    }

    if (!provider) {
      return NextResponse.json({ success: false, error: "Provider required" }, { status: 400 })
    }

    if (action === "connect") {
      if (!api_key) {
        return NextResponse.json({ success: false, error: "API key required" }, { status: 400 })
      }
      const sdk = getProviderSDK(provider, api_key)
      const result = await sdk.connect(api_key)
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error || "Connection failed" }, { status: 400 })
      }
      const status = await sdk.getStatus()
      return NextResponse.json({ success: true, data: status })
    }

    if (action === "disconnect") {
      if (api_key) {
        disconnectProvider(provider, api_key)
      }
      return NextResponse.json({ success: true, data: { connected: false } })
    }

    if (action === "status") {
      if (!api_key) {
        return NextResponse.json({ success: false, error: "Not connected" }, { status: 400 })
      }
      const sdk = getProviderSDK(provider, api_key)
      const status = await sdk.getStatus()
      return NextResponse.json({ success: true, data: status })
    }

    if (action === "jobs") {
      if (!api_key) {
        return NextResponse.json({ success: false, error: "Not connected" }, { status: 400 })
      }
      const sdk = getProviderSDK(provider, api_key)
      const jobs = await sdk.getJobs()
      return NextResponse.json({ success: true, data: jobs })
    }

    return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
