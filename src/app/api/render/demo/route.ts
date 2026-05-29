import { NextRequest, NextResponse } from "next/server"
import { existsSync, mkdirSync } from "fs"
import { join } from "path"
import { execSync } from "child_process"

export const dynamic = "force-dynamic"

function findFfmpeg() {
  const candidates = [
    process.env.FFMPEG_PATH,
    "C:\\Users\\bvcz7\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1.1-full_build\\bin\\ffmpeg.exe",
    "C:\\ffmpeg\\bin\\ffmpeg.exe",
    "ffmpeg",
    "ffmpeg.exe",
  ]
  for (const c of candidates) {
    if (!c) continue
    try {
      execSync(`"${c}" -version`, { stdio: "pipe", timeout: 5000 })
      return c
    } catch {}
  }
  return null
}

export async function GET() {
  const demoPath = join(process.cwd(), "public", "demo", "demo.mp4")
  if (!existsSync(demoPath)) {
    return NextResponse.json({ error: "Demo not generated" }, { status: 404 })
  }
  return NextResponse.json({ url: "/demo/demo.mp4" })
}

export async function POST() {
  const demoPath = join(process.cwd(), "public", "demo", "demo.mp4")
  if (existsSync(demoPath)) {
    return NextResponse.json({ url: "/demo/demo.mp4" })
  }

  const ff = findFfmpeg()
  if (!ff) {
    return NextResponse.json({ error: "FFmpeg not found" }, { status: 500 })
  }

  try {
    mkdirSync(join(process.cwd(), "public", "demo"), { recursive: true })
    execSync(
      `"${ff}" -f lavfi -i "color=c=0x0a0a0f:s=854x480:d=6:r=15" ` +
      `-f lavfi -i "anullsrc=r=44100:cl=stereo" ` +
      `-c:v libx264 -preset ultrafast -crf 32 -c:a aac -b:a 64k -shortest -pix_fmt yuv420p ` +
      `-y "${demoPath}"`,
      { stdio: "pipe", timeout: 30000 }
    )
    return NextResponse.json({ url: "/demo/demo.mp4" })
  } catch (err) {
    return NextResponse.json({
      error: "Failed to generate demo",
      details: err instanceof Error ? err.message : String(err)
    }, { status: 500 })
  }
}
