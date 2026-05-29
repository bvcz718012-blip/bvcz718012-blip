"use client"

import { create } from "zustand"
import type { ProductionMode, Genre, ArtStyle, AIModel, StoryResult, PipelineStatus, GPUStatus } from "@/lib/services/types"

interface FactoryState {
  // Production Mode
  mode: ProductionMode
  setMode: (mode: ProductionMode) => void

  // Project Settings
  title: string
  setTitle: (title: string) => void
  genre: Genre | null
  setGenre: (genre: Genre | null) => void
  style: ArtStyle | null
  setStyle: (style: ArtStyle | null) => void
  model: AIModel
  setModel: (model: AIModel) => void
  seasonCount: number
  setSeasonCount: (n: number) => void
  episodeCount: number
  setEpisodeCount: (n: number) => void
  targetDuration: number
  setTargetDuration: (n: number) => void

  // Pipeline State
  isGenerating: boolean
  setIsGenerating: (v: boolean) => void
  pipelineStatus: PipelineStatus | null
  setPipelineStatus: (s: PipelineStatus | null) => void
  pipelineProgress: number
  setPipelineProgress: (n: number) => void

  // Results
  story: StoryResult | null
  setStory: (story: StoryResult | null) => void
  generatedImages: string[]
  addGeneratedImage: (url: string) => void
  clearImages: () => void
  generatedVideoUrl: string | null
  setGeneratedVideoUrl: (url: string | null) => void

  // GPU
  gpuStatus: GPUStatus | null
  setGpuStatus: (s: GPUStatus | null) => void

  // UI State
  activeTab: string
  setActiveTab: (tab: string) => void

  // Actions
  reset: () => void
}

const initialState = {
  mode: "full-auto" as ProductionMode,
  title: "",
  genre: null as Genre | null,
  style: null as ArtStyle | null,
  model: "black-forest-labs/flux-schnell" as AIModel,
  seasonCount: 1,
  episodeCount: 1,
  targetDuration: 10,
  isGenerating: false,
  pipelineStatus: null as PipelineStatus | null,
  pipelineProgress: 0,
  story: null as StoryResult | null,
  generatedImages: [] as string[],
  generatedVideoUrl: null as string | null,
  gpuStatus: null as GPUStatus | null,
  activeTab: "factory",
}

export const useFactoryStore = create<FactoryState>((set) => ({
  ...initialState,

  setMode: (mode) => set({ mode }),
  setTitle: (title) => set({ title }),
  setGenre: (genre) => set({ genre }),
  setStyle: (style) => set({ style }),
  setModel: (model) => set({ model }),
  setSeasonCount: (seasonCount) => set({ seasonCount }),
  setEpisodeCount: (episodeCount) => set({ episodeCount }),
  setTargetDuration: (targetDuration) => set({ targetDuration }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  setPipelineStatus: (pipelineStatus) => set({ pipelineStatus }),
  setPipelineProgress: (pipelineProgress) => set({ pipelineProgress }),
  setStory: (story) => set({ story }),
  addGeneratedImage: (url) => set((s) => ({ generatedImages: [...s.generatedImages, url] })),
  clearImages: () => set({ generatedImages: [] }),
  setGeneratedVideoUrl: (generatedVideoUrl) => set({ generatedVideoUrl }),
  setGpuStatus: (gpuStatus) => set({ gpuStatus }),
  setActiveTab: (activeTab) => set({ activeTab }),
  reset: () => set(initialState),
}))
