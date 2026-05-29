import { NextRequest, NextResponse } from "next/server"

// In-memory store (will replace with Supabase)
const projects = new Map<string, unknown>()

export async function GET() {
  return NextResponse.json({
    success: true,
    data: Array.from(projects.values()),
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const id = crypto.randomUUID()
    const project = {
      id,
      ...body,
      status: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    projects.set(id, project)
    return NextResponse.json({ success: true, data: project }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 })
  }
}
