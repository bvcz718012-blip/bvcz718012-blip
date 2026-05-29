"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Radio, Code, Zap, Layout, Box, Workflow, Database, Globe, Play, FileCode, RefreshCw, Sparkles, Download } from "lucide-react"

const appTypes = [
  { id: "component", label: "Component", icon: Box },
  { id: "page", label: "Page", icon: Layout },
  { id: "api", label: "API Route", icon: Globe },
  { id: "workflow", label: "Workflow", icon: Workflow },
  { id: "database", label: "Database", icon: Database },
  { id: "full-app", label: "Full App", icon: Code },
]

const frameworks = [
  { id: "react", label: "React" },
  { id: "nextjs", label: "Next.js" },
  { id: "vue", label: "Vue" },
  { id: "svelte", label: "Svelte" },
]

export default function VibeCodingPage() {
  const [prompt, setPrompt] = useState("")
  const [selectedType, setSelectedType] = useState("full-app")
  const [selectedFramework, setSelectedFramework] = useState("nextjs")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedFiles, setGeneratedFiles] = useState<{ path: string; content: string }[]>([])

  const handleGenerate = () => {
    if (!prompt) return
    setIsGenerating(true)
    // Simulate generation
    setTimeout(() => {
      setGeneratedFiles([
        { path: "app/page.tsx", content: "export default function Page() {\n  return <div>Hello NEON OMEGA</div>\n}" },
        { path: "components/header.tsx", content: "export function Header() {\n  return <header>Header</header>\n}" },
        { path: "lib/api.ts", content: "export const api = { get: () => {} }" },
      ])
      setIsGenerating(false)
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted mb-4 border border-neon-purple/20">
            <Radio className="w-3 h-3 text-neon-purple" />
            VIBE CODING
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="text-gradient-neon">Vibe Coding</span>
          </h1>
          <p className="text-muted max-w-2xl mx-auto text-sm">
            Describe your idea. AI generates the full application — components, pages, API, database, and workflows.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Input */}
          <div className="lg:col-span-2 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-4">1. Describe Your Idea</h2>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full h-32 bg-surface-lighter border border-border rounded-xl p-3 text-sm text-foreground placeholder:text-muted resize-none outline-none focus:border-neon-purple/50 transition-all"
                placeholder="e.g. A Netflix-style dashboard for AI-generated movies with user auth, dark theme..."
              />
              <div className="mt-4">
                <label className="text-xs text-muted block mb-2">App Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {appTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelectedType(type.id)}
                      className={`p-2 rounded-xl text-center transition-all border ${
                        selectedType === type.id
                          ? "bg-neon-purple/20 border-neon-purple/50 text-neon-purple"
                          : "bg-surface-lighter border-border text-muted hover:border-neon-purple/30"
                      }`}
                    >
                      <type.icon className="w-4 h-4 mx-auto mb-1" />
                      <span className="text-[10px]">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <label className="text-xs text-muted block mb-2">Framework</label>
                <div className="flex gap-2">
                  {frameworks.map((fw) => (
                    <button
                      key={fw.id}
                      onClick={() => setSelectedFramework(fw.id)}
                      className={`px-4 py-2 rounded-xl text-xs transition-all border ${
                        selectedFramework === fw.id
                          ? "bg-neon/20 border-neon/50 text-neon"
                          : "bg-surface-lighter border-border text-muted hover:border-neon/30"
                      }`}
                    >
                      {fw.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={handleGenerate}
                disabled={!prompt}
                className={`w-full mt-4 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                  !prompt
                    ? "bg-muted/20 text-muted cursor-not-allowed"
                    : "bg-gradient-to-r from-neon-purple to-neon-pink text-white hover:opacity-90"
                }`}
              >
                {isGenerating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                {isGenerating ? "Generating..." : "Generate Code"}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h2 className="text-sm font-semibold text-foreground mb-3">Quick Prompts</h2>
              <div className="space-y-2">
                {[
                  "Create a movie dashboard with search and filtering",
                  "Build a video upload form with progress bar",
                  "Generate a real-time chat UI for collaboration",
                  "Create an analytics dashboard with charts",
                  "Build a drag-and-drop timeline editor",
                ].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setPrompt(q)}
                    className="w-full text-left p-2 rounded-lg bg-surface-lighter border border-border hover:border-neon/20 text-xs text-muted hover:text-foreground transition-all"
                  >
                    <Sparkles className="w-3 h-3 inline mr-1.5 text-neon" />
                    {q}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right: Output */}
          <div className="lg:col-span-3 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-foreground">Generated Files</h2>
                {generatedFiles.length > 0 && (
                  <button className="text-xs text-neon hover:text-neon/80 transition-all flex items-center gap-1">
                    <Download className="w-3 h-3" />
                    Download All
                  </button>
                )}
              </div>

              {generatedFiles.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-pink/20 border border-neon-purple/20 flex items-center justify-center">
                    <FileCode className="w-8 h-8 text-neon-purple/60" />
                  </div>
                  <p className="text-muted text-sm">Describe your idea to generate code</p>
                  <p className="text-xs text-muted mt-1">Files will appear here</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {generatedFiles.map((file, idx) => (
                    <motion.div
                      key={file.path}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="rounded-xl bg-surface-lighter border border-border overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-3 py-2 bg-surface border-b border-border">
                        <span className="text-xs text-neon font-mono">{file.path}</span>
                        <button className="text-xs text-muted hover:text-foreground">Copy</button>
                      </div>
                      <pre className="p-3 text-xs text-muted font-mono overflow-x-auto">
                        <code>{file.content}</code>
                      </pre>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* AI Co-pilot */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-neon" />
                <span className="text-xs font-semibold text-foreground">AI Co-pilot</span>
              </div>
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-surface-lighter border border-border rounded-xl p-2.5 text-xs text-foreground placeholder:text-muted outline-none"
                  placeholder="Ask AI to modify or explain code..."
                />
                <button className="px-4 py-2 rounded-xl bg-neon/10 text-neon text-xs font-medium hover:bg-neon/20 transition-all">
                  Ask
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
