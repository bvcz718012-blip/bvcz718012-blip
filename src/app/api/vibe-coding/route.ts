import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const body = await req.json()
  const { idea, prompt, framework = "nextjs", type = "component" } = body

  const files = []

  if (type === "page" || type === "full-app") {
    files.push({
      path: "app/page.tsx",
      content: `export default function Page() {\n  return (\n    <div>\n      <h1>${idea || "New App"}</h1>\n    </div>\n  )\n}`,
      language: "typescript",
    })
  }

  if (type === "component" || type === "full-app") {
    files.push({
      path: "components/feature-card.tsx",
      content: `export function FeatureCard({ title, description }: { title: string; description: string }) {\n  return (\n    <div className="glass-card p-6">\n      <h3>{title}</h3>\n      <p>{description}</p>\n    </div>\n  )\n}`,
      language: "typescript",
    })
  }

  if (type === "api" || type === "full-app") {
    files.push({
      path: "app/api/hello/route.ts",
      content: `export async function GET() {\n  return Response.json({ message: "Hello from NEON OMEGA" })\n}`,
      language: "typescript",
    })
  }

  return NextResponse.json({
    success: true,
    data: {
      id: `vibe_${Date.now()}`,
      files,
      dependencies: ["react", "tailwindcss", "lucide-react", "framer-motion"],
    },
  })
}
