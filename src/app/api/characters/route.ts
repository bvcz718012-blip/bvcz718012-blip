import { NextRequest, NextResponse } from "next/server"

// In-memory store (replace with Supabase)
const characters = new Map<string, unknown>()

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const projectId = searchParams.get("projectId")

  const all = Array.from(characters.values())
  const filtered = projectId
    ? all.filter((c: unknown) => (c as { projectId: string }).projectId === projectId)
    : all

  return NextResponse.json({ success: true, data: filtered })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const id = crypto.randomUUID()
    const character = {
      id,
      ...body,
      consistencyConfig: {
        ipAdapterWeight: 0.85,
        faceSwapEnabled: true,
        referenceStrength: 0.6,
        useCharacterLora: false,
      },
      created_at: new Date().toISOString(),
    }
    characters.set(id, character)
    return NextResponse.json({ success: true, data: character }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create character" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...data } = body
    if (!id || !characters.has(id)) {
      return NextResponse.json({ error: "Character not found" }, { status: 404 })
    }
    const existing = characters.get(id) as Record<string, unknown>
    const updated = { ...existing, ...data, updated_at: new Date().toISOString() }
    characters.set(id, updated)
    return NextResponse.json({ success: true, data: updated })
  } catch {
    return NextResponse.json({ error: "Failed to update character" }, { status: 500 })
  }
}
