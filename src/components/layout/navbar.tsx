"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Menu, X, Search, Bell, ChevronDown, Sparkles,
  Film, Library, User, Cpu, Radio, Zap, Video,
} from "lucide-react"

const navLinks = [
  { href: "/", label: "Home", icon: Sparkles },
  { href: "/studio", label: "Studio", icon: Film },
  { href: "/create", label: "Create", icon: Zap },
  { href: "/factory", label: "Factory", icon: Cpu },
  { href: "/vibe-coding", label: "VibeCode", icon: Radio },
  { href: "/library", label: "Library", icon: Library },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-strong border-b border-neon/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative">
                <div className="absolute inset-0 bg-neon/20 rounded-lg blur-sm group-hover:bg-neon/40 transition-all" />
                <div className="relative w-8 h-8 rounded-lg bg-surface-lighter border border-neon/30 flex items-center justify-center">
                  <span className="text-neon text-xs font-black">Ω</span>
                </div>
              </div>
              <span className="text-xl font-bold">
                <span className="text-gradient-neon">NEON</span>
                <span className="text-foreground"> OMEGA</span>
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5",
                    pathname === link.href
                      ? "text-neon bg-neon/10 shadow-[0_0_10px_rgba(0,240,255,0.1)]"
                      : "text-muted hover:text-foreground hover:bg-surface-light"
                  )}
                >
                  <link.icon className="w-3.5 h-3.5" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-surface-light transition-colors">
              <Search className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-surface-light transition-colors relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-neon-pink rounded-full animate-pulse-neon" />
            </button>
            <Link href="/factory">
              <Button size="sm" className="gap-1.5 bg-gradient-to-r from-neon to-neon-purple text-black font-semibold hover:opacity-90">
                <Zap className="w-3.5 h-3.5" />
                AI Factory
              </Button>
            </Link>
            <div className="flex items-center gap-2 ml-2 pl-3 border-l border-border">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon to-neon-pink p-[1.5px]">
                <div className="w-full h-full rounded-full bg-surface flex items-center justify-center">
                  <User className="w-4 h-4 text-neon" />
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-muted" />
            </div>
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-muted hover:text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border/50 bg-surface/95 backdrop-blur-xl">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "text-neon bg-neon/10"
                    : "text-muted hover:text-foreground hover:bg-surface-light"
                )}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
            <hr className="border-border my-2" />
            <Link
              href="/factory"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-neon bg-neon/10"
            >
              <Zap className="w-4 h-4" />
              AI Factory Mode
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
