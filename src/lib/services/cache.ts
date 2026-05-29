import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync } from "fs"
import { join } from "path"

const CACHE_DIR = process.env.CACHE_DIR || join(process.cwd(), "tmp", "cache")
const DEFAULT_TTL = 1000 * 60 * 60 * 24 // 24 hours

interface CacheEntry<T> {
  key: string
  data: T
  createdAt: number
  expiresAt: number
  ttl: number
}

function ensureDir() {
  if (!existsSync(CACHE_DIR)) mkdirSync(CACHE_DIR, { recursive: true })
}

function sanitize(key: string): string {
  return key.replace(/[^a-zA-Z0-9_.-]/g, "_").slice(0, 200)
}

function filePath(key: string): string {
  return join(CACHE_DIR, `${sanitize(key)}.json`)
}

export const cache = {
  get<T>(key: string): T | null {
    try {
      ensureDir()
      const path = filePath(key)
      if (!existsSync(path)) return null

      const raw = readFileSync(path, "utf-8")
      const entry: CacheEntry<T> = JSON.parse(raw)

      if (Date.now() > entry.expiresAt) {
        rmSync(path, { force: true })
        return null
      }

      return entry.data
    } catch {
      return null
    }
  },

  set<T>(key: string, data: T, ttl = DEFAULT_TTL): void {
    try {
      ensureDir()
      const now = Date.now()
      const entry: CacheEntry<T> = {
        key,
        data,
        createdAt: now,
        expiresAt: now + ttl,
        ttl,
      }
      writeFileSync(filePath(key), JSON.stringify(entry), "utf-8")
    } catch {
      // fail silently
    }
  },

  has(key: string): boolean {
    return this.get(key) !== null
  },

  remove(key: string): void {
    try {
      const path = filePath(key)
      if (existsSync(path)) rmSync(path, { force: true })
    } catch {
      // fail silently
    }
  },

  clear(): void {
    try {
      ensureDir()
      const { readdirSync } = require("fs")
      for (const file of readdirSync(CACHE_DIR)) {
        rmSync(join(CACHE_DIR, file), { force: true })
      }
    } catch {
      // fail silently
    }
  },

  size(): number {
    try {
      ensureDir()
      const { readdirSync } = require("fs")
      return readdirSync(CACHE_DIR).length
    } catch {
      return 0
    }
  },

  async remember<T>(
    key: string,
    fn: () => Promise<T>,
    ttl = DEFAULT_TTL
  ): Promise<T> {
    const cached = this.get<T>(key)
    if (cached !== null) return cached

    const result = await fn()
    this.set(key, result, ttl)
    return result
  },

  stats(): { size: number; entries: { key: string; age: number }[] } {
    try {
      ensureDir()
      const { readdirSync } = require("fs")
      const files = readdirSync(CACHE_DIR)
      const entries = files.map((f: string) => {
        const path = join(CACHE_DIR, f)
        const stats = statSync(path)
        return {
          key: f.replace(".json", ""),
          age: Date.now() - stats.mtimeMs,
        }
      })
      return { size: files.length, entries }
    } catch {
      return { size: 0, entries: [] }
    }
  },
}

// Cache key helpers
export const cacheKeys = {
  story: (title: string, genre: string, style: string) =>
    `story:${sanitize(title)}:${sanitize(genre)}:${sanitize(style)}`,

  sceneImage: (sceneNumber: number, prompt: string) =>
    `image:scene:${sceneNumber}:${sanitize(prompt).slice(0, 80)}`,

  characterImage: (charName: string, appearance: string) =>
    `image:char:${sanitize(charName)}:${sanitize(appearance).slice(0, 60)}`,

  video: (sceneNumber: number, method: string) =>
    `video:${sceneNumber}:${method}`,

  tts: (text: string, voiceId: string) =>
    `tts:${sanitize(text).slice(0, 60)}:${sanitize(voiceId)}`,

  sfx: (description: string, mood: string) =>
    `sfx:${sanitize(description).slice(0, 60)}:${sanitize(mood)}`,

  bgm: (genre: string, mood: string) =>
    `bgm:${sanitize(genre)}:${sanitize(mood)}`,

  subtitle: (sceneNumber: number, script: string) =>
    `sub:${sceneNumber}:${sanitize(script).slice(0, 60)}`,

  render: (projectId: string, quality: string) =>
    `render:${sanitize(projectId)}:${quality}`,
}
