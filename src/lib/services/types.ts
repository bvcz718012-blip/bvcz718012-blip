// === NEON OMEGA AI FACTORY — Master Types ===

// Production Modes
export type ProductionMode = "manual" | "semi-auto" | "full-auto"

// Genre System
export type Genre =
  | "action" | "sci-fi" | "fantasy" | "horror" | "thriller"
  | "noir" | "crime" | "romance" | "youth" | "sentimental"
  | "superhero" | "kaiju" | "mecha" | "tokusatsu" | "cyberpunk"
  | "netflix-style" | "youtube-docu" | "vlog-style" | "dance" | "shortfilm"

// Style System
export type ArtStyle =
  | "stickman" | "photorealistic" | "photorealistic2"
  | "animation2" | "european-comic" | "japanese-anime"
  | "webtoon" | "pixar" | "netflix-cinematic" | "cyberpunk-style"

export type CinematicStyle =
  | "cinematic" | "anime" | "cyberpunk" | "noir"
  | "hollywood-action" | "netflix-action" | "tiktok-dance"
  | "youtube-shorts" | "documentary" | "vlog"

export type PipelineStatus =
  | "idle" | "planning" | "generating-story" | "generating-images"
  | "generating-video" | "generating-audio" | "rendering" | "exporting"
  | "complete" | "failed" | "paused"

// AI Model System
export type AIModel =
  | "black-forest-labs/flux-schnell"
  | "SDXL"
  | "Flux-Dev"
  | "Juggernaut-XL"
  | "DreamShaper"
  | "RealVisXL"

// === Story & Script Types ===

export interface StoryRequest {
  title: string
  genre: Genre
  style: ArtStyle
  concept: string
  sceneCount?: number
  seasonCount?: number
  episodeCount?: number
  targetDuration?: number
}

export interface Season {
  number: number
  title: string
  logline: string
  episodes: Episode[]
}

export interface Episode {
  number: number
  title: string
  script: string
  scenes: Scene[]
  runtime: number
}

export interface Scene {
  number: number
  title: string
  script: string
  visualPrompt: string
  cinematicStyle: string
  duration: number
  characters: string[]
  mood: string
  cameraMovement: string
  lighting: string
  soundEffects?: string[]
  bgm?: string
  isAction?: boolean
  isDance?: boolean
  transition?: TransitionType
}

export interface StoryResult {
  title: string
  genre: Genre
  style: ArtStyle
  logline: string
  synopsis: string
  seasons: Season[]
  scenes: Scene[]
  characters: CharacterInfo[]
  worldbuilding: string
  theme: string
  targetAudience: string[]
}

export interface CharacterInfo {
  name: string
  gender: string
  age: string
  appearance: string
  personality: string
  background: string
  role: string
  arc: string
  voiceStyle?: string
}

// === Showrunner System ===

export interface ShowrunnerConfig {
  seriesTitle: string
  totalSeasons: number
  totalEpisodes: number
  mainArc: string[]
  characterArcs: CharacterArc[]
  plotThreads: PlotThread[]
  continuityRules: string[]
  worldRules: string[]
}

export interface CharacterArc {
  characterName: string
  arcType: "growth" | "fall" | "redemption" | "transformation"
  episodes: number[]
  keyMoments: string[]
}

export interface PlotThread {
  id: string
  description: string
  introducedIn: { season: number; episode: number }
  resolvedIn?: { season: number; episode: number }
  status: "active" | "resolved" | "dropped"
}

// === AI Director System ===

export type CameraMovementType =
  | "static" | "dolly_zoom" | "tracking_shot" | "crane_shot"
  | "pan_left" | "pan_right" | "zoom_in" | "zoom_out"
  | "handheld" | "whip_pan" | "drone_shot" | "orbit"
  | "slider" | "gimbal" | "shoulder_mount"
  // Action-specific
  | "chase_cam" | "explosion_zoom" | "bullet_time" | "crash_zoom"
  // Dance-specific
  | "stage_cam" | "follow_dancer" | "bpm_zoom" | "crowd_sweep"

export type LightingSetup =
  | "natural" | "golden_hour" | "neon_noir" | "cinematic_dark"
  | "high_key" | "low_key" | "dramatic" | "cyberpunk_neon"
  | "studio" | "concert" | "moody"

export interface DirectorConfig {
  cameraAngles: CameraMovementType[]
  lighting: LightingSetup
  colorGrade: string
  motionBlur: number
  depthOfField: number
  cinematicBars: boolean
  slowMotionFrames?: number[]
  explosionEffects?: number[]
  transitionStyle: TransitionType
}

// === Trend Analysis System ===

export interface TrendAnalysis {
  keywords: string[]
  searchVolume: number
  trendingScore: number
  competitionLevel: "low" | "medium" | "high"
  ctr: number
  avgViews: number
  avgLikes: number
  avgSubscribers: number
  recommendedTitle: string
  recommendedTags: string[]
  bestTimeToPost: string
  bestDayToPost: string
}

export interface YouTubeAnalysis {
  videoId: string
  title: string
  views: number
  likes: number
  dislikes: number
  comments: number
  subscribers: number
  duration: number
  thumbnailStyle: string
  retentionRate: number
  uploadTime: string
  engagementRate: number
  viralityScore: number
}

export interface FactCheckResult {
  query: string
  sources: { title: string; url: string; reliability: number }[]
  summary: string
  accuracyScore: number
  lastUpdated: string
}

// === Image & Video Types ===

export interface ImageGenerationRequest {
  sceneId: string
  projectId: string
  prompt: string
  negativePrompt?: string
  style: CinematicStyle
  artStyle: ArtStyle
  model: AIModel
  width: number
  height: number
  characters?: {
    name: string
    referenceImageUrl?: string
    faceEmbedding?: number[]
  }[]
  styleReferenceUrl?: string
  seed?: number
}

export interface ImageGenerationResult {
  id: string
  url: string
  prompt: string
  negativePrompt?: string
  width: number
  height: number
  seed: number
  model: AIModel
  metadata: Record<string, unknown>
}

export interface VideoGenerationRequest {
  sceneId: string
  inputImageUrl: string
  prompt: string
  style: CinematicStyle
  cameraMovement: CameraMovementType
  lighting: LightingSetup
  duration: number
  motionScale?: number
  fps?: number
  isDance?: boolean
  bpm?: number
  isAction?: boolean
  slowMotion?: boolean
}

export interface VideoGenerationResult {
  id: string
  url: string
  frames: number
  duration: number
  fps: number
  width: number
  height: number
  seed: number
  metadata: Record<string, unknown>
}

export interface SceneVideoResult {
  sceneNumber: number
  title: string
  inputImageUrl: string
  outputVideoUrl: string
  duration: number
  cameraMovement: CameraMovementType
}

// === Audio Types ===

export type VoiceGender = "male" | "female" | "neutral"

export interface TTSRequest {
  text: string
  voiceId?: string
  gender?: VoiceGender
  speed?: number
  pitch?: number
  language?: string
  emotion?: string
}

export interface TTSResult {
  id: string
  url: string
  duration: number
  format: string
  text: string
  voiceId: string
}

export interface SFXRequest {
  sceneDescription: string
  mood: string
  duration: number
  intensity?: "low" | "medium" | "high"
  type?: string
}

export interface SFXResult {
  id: string
  url: string
  type: string
  duration: number
}

export interface BGMRequest {
  genre: string
  mood: string
  duration: number
  tempo?: "slow" | "medium" | "fast"
  intensity?: "ambient" | "moderate" | "epic"
  bpm?: number
}

export interface BGMResult {
  id: string
  url: string
  genre: string
  mood: string
  duration: number
  tempo: string
  bpm?: number
}

export interface DanceAudioRequest {
  songTitle: string
  genre: string
  bpm: number
  duration: number
  style: "tiktok" | "shorts" | "kpop" | "hiphop" | "edm"
}

// === Subtitle Types ===

export interface SubtitleEntry {
  index: number
  startTime: number
  endTime: number
  text: string
  speaker?: string
  style?: "normal" | "tiktok" | "shorts" | "highlight"
}

export interface SubtitleResult {
  id: string
  format: "srt" | "vtt" | "ass"
  entries: SubtitleEntry[]
  content: string
}

// === Shorts Types ===

export interface ShortsConfig {
  sourceVideoUrl: string
  highlightScenes: number[]
  style: "tiktok" | "youtube-shorts" | "instagram-reels"
  subtitleStyle: "tiktok-captions" | "minimal" | "dynamic"
  maxDuration: number
  aspectRatio: "9:16" | "1:1"
  addMusic?: boolean
  autoCaptions?: boolean
}

export interface ShortsResult {
  id: string
  url: string
  duration: number
  style: string
  highlights: { start: number; end: number }[]
}

// === Render Types ===

export type TransitionType = "cut" | "fade" | "dissolve" | "crossfade" | "wipe" | "zoom" | "slide" | "glitch"

export interface RenderSceneInput {
  sceneNumber: number
  videoUrl: string
  audioUrls?: {
    tts?: string
    sfx?: string
    bgm?: string
  }
  subtitleContent?: string
  duration: number
  transition?: TransitionType
  transitionDuration?: number
  isAction?: boolean
  isDance?: boolean
}

export interface RenderRequest {
  title: string
  scenes: RenderSceneInput[]
  resolution?: { width: number; height: number }
  fps?: number
  outputFormat?: "mp4" | "webm"
  quality?: "draft" | "standard" | "high"
  addCredits?: boolean
  introCard?: boolean
  outroCard?: boolean
}

export interface RenderJob {
  id: string
  projectId: string
  title: string
  status: "queued" | "rendering" | "completed" | "failed"
  progress: number
  phase: string
  outputUrl?: string
  outputPath?: string
  duration?: number
  fileSize?: number
  error?: string
  created_at: string
  completed_at?: string
}

// === Queue Types ===

export type QueueJobType =
  | "story" | "image" | "video" | "tts" | "sfx" | "bgm"
  | "subtitle" | "render" | "shorts" | "trend-analysis"
  | "fact-check" | "youtube-upload" | "dance" | "action"
  | "vibe-code"

export type QueueJobStatus = "pending" | "processing" | "completed" | "failed" | "cancelled"

export interface QueueJob {
  id: string
  projectId?: string
  sceneId?: string
  type: QueueJobType
  status: QueueJobStatus
  priority: number
  payload: Record<string, unknown>
  result?: Record<string, unknown>
  error?: string
  progress: number
  phase: string
  retryCount: number
  maxRetries: number
  created_at: string
  started_at?: string
  completed_at?: string
}

export interface QueueStats {
  total: number
  pending: number
  processing: number
  completed: number
  failed: number
  cancelled: number
  gpuQueue?: number
}

// === Character Types ===

export interface CharacterProfile {
  id: string
  projectId: string
  name: string
  gender: string
  age: string
  appearance: string
  personality: string
  background: string
  role: string
  arc: string
  referenceImageUrl?: string
  styleReferenceUrl?: string
  faceEmbedding?: number[]
  consistencyConfig?: {
    ipAdapterWeight: number
    faceSwapEnabled: boolean
    referenceStrength: number
  }
}

export interface CharacterRequest {
  projectId: string
  name: string
  gender: string
  age: string
  appearance: string
  personality: string
}

// === Project Types ===

export interface Project {
  id: string
  title: string
  genre: Genre
  style: ArtStyle
  mode: ProductionMode
  description: string
  status: string
  created_at: string
  seasonCount?: number
  episodeCount?: number
  targetDuration?: number
}

export interface GenerationJob {
  id: string
  type: string
  status: string
  progress: number
  result?: unknown
}

// === GPU Cloud Types ===

export type GPUProvider = "lightning-ai" | "runpod" | "vast-ai" | "paperspace"

export interface GPUConfig {
  provider: GPUProvider
  apiKey?: string
  serverUrl?: string
  gpuType?: string
  vramGB?: number
  costPerHour?: number
}

export interface GPUStatus {
  connected: boolean
  provider: GPUProvider
  gpuModel?: string
  vramTotal: number
  vramUsed: number
  vramFree: number
  temperature?: number
  utilization?: number
  runningJobs: number
  queueLength: number
}

// === Vibe Coding Types ===

export interface VibeCodingRequest {
  idea: string
  prompt: string
  framework?: "react" | "nextjs" | "vue" | "svelte"
  styling?: "tailwind" | "css" | "scss"
  type: "component" | "page" | "api" | "workflow" | "full-app"
}

export interface VibeCodingResult {
  id: string
  files: { path: string; content: string; language: string }[]
  preview?: string
  dependencies?: string[]
  instructions?: string
}

// === YouTube Upload Types ===

export interface YouTubeUploadConfig {
  videoUrl: string
  title: string
  description: string
  tags: string[]
  category: string
  privacyStatus: "public" | "unlisted" | "private"
  publishAt?: string
  thumbnailUrl?: string
  madeForKids: boolean
  language: string
}

export interface YouTubeUploadResult {
  videoId: string
  url: string
  scheduledAt?: string
  status: "uploaded" | "scheduled" | "failed"
}

export interface UploadTimeRecommendation {
  bestTime: string
  bestDay: string
  alternativeTimes: string[]
  reasoning: string
  timezone: string
}

// === Dance & Action Types ===

export interface DanceConfig {
  bpm: number
  songTitle: string
  choreographyStyle: string
  cameraMoves: CameraMovementType[]
  cuts: number
  transitionStyle: TransitionType
  duration: number
}

export interface ActionConfig {
  type: "chase" | "explosion" | "fight" | "car-chase" | "gunfight"
  intensity: "low" | "medium" | "high" | "epic"
  cameraStyle: "shaky" | "smooth" | "dynamic"
  slowMotion: boolean
  explosionEffects: boolean
  duration: number
}

// === Camera Motion Config ===

export interface CameraMotionConfig {
  type: CameraMovementType
  description: string
  motionParams: {
    translation_x: number
    translation_y: number
    rotation: number
    zoom: number
  }
  animatediffMotionScale: number
  svdFrames: number
}

// === Scene Audio Result ===

export interface SceneAudioResult {
  sceneNumber: number
  title: string
  tts?: TTSResult
  sfx?: SFXResult
  bgm?: BGMResult
  subtitle?: SubtitleResult
}

// === Story Stream Types ===

export interface StoryStreamChunk {
  type: "text" | "scene" | "character" | "complete"
  content: string
  data?: unknown
}

// === ComfyUI Types ===

export interface ComfyUIWorkflow {
  [key: string]: ComfyUINode
}

export interface ComfyUINode {
  class_type: string
  inputs: Record<string, unknown>
  _meta?: { title: string }
}

export interface ComfyUIOptions {
  serverUrl: string
  apiKey?: string
  timeout?: number
  pollInterval?: number
}

// === Image Style Analysis ===

export interface StyleAnalysis {
  dominantColors: string[]
  lineStyle: string
  texture: string
  lightingStyle: string
  faceStyle: string
  backgroundStyle: string
  stylePrompt: string
  negativePrompt: string
  styleTags: string[]
}
