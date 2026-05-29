"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Download, X } from "lucide-react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export function PwaInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches
    const isIOSStandalone = "standalone" in window.navigator && (window.navigator as Record<string, unknown>).standalone
    if (isStandalone || isIOSStandalone) {
      setIsInstalled(true)
      return
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
      setShowPrompt(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstall)
    window.addEventListener("appinstalled", () => {
      setIsInstalled(true)
      setShowPrompt(false)
    })

    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const result = await installPrompt.userChoice
    if (result.outcome === "accepted") {
      setIsInstalled(true)
    }
    setShowPrompt(false)
    setInstallPrompt(null)
  }

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-20 left-4 right-4 z-50 max-w-md mx-auto"
        >
          <div className="glass-card p-4 border border-neon/20 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-neon/20 flex items-center justify-center flex-shrink-0">
                <Download className="w-5 h-5 text-neon" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">Install NEON OMEGA</p>
                <p className="text-xs text-muted mt-0.5">Add to your home screen for the best experience</p>
              </div>
              <button
                onClick={() => setShowPrompt(false)}
                className="p-1 rounded-lg hover:bg-surface-lighter text-muted hover:text-foreground transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleInstall}
                className="flex-1 py-2 rounded-xl bg-neon text-black text-xs font-semibold hover:opacity-90 transition-all"
              >
                Install App
              </button>
              <button
                onClick={() => setShowPrompt(false)}
                className="px-4 py-2 rounded-xl bg-surface-lighter text-xs text-muted hover:text-foreground transition-all"
              >
                Not now
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
