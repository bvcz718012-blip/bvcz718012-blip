import { ollamaChat, parseJsonFromResponse, MODELS } from "./ollama"
import { SYSTEM_PROMPTS, buildStoryPrompt } from "./prompts"
import type { StoryRequest, StoryResult, Scene, CharacterInfo } from "./types"

export type ProgressCallback = (phase: string, progress: number) => void

const LOCATIONS = [
  "neon-lit cityscape", "ancient forest", "desert wasteland", "deep ocean trench",
  "orbital space station", "underground cavern", "abandoned temple", "floating sky islands",
  "frozen tundra", "cyberpunk alleyway", "grand cathedral", "volcanic crater",
  "suburban neighborhood", "military bunker", "dream dimension", "mirror maze",
  "suspended highway", "luxury penthouse", "subway tunnel", "holographic garden",
  "crystal cave", "stormy beach", "rooftop garden", "quantum laboratory",
  "ancient library", "underwater city", "asteroid field", "neon market",
  "solar farm", "hidden oasis",
]

const MOODS = [
  "Mysterious", "Tense", "Hopeful", "Melancholic", "Epic", "Intimate",
  "Chaotic", "Serene", "Ominous", "Triumphant", "Nostalgic", "Desperate",
  "Ethereal", "Gritty", "Joyful", "Somber", "Awe-inspiring", "Claustrophobic",
  "Liberating", "Surreal",
]

const CAMERA_MOVEMENTS = [
  "tracking_shot", "crane_shot", "dolly_zoom", "zoom_in", "zoom_out",
  "pan_left", "pan_right", "handheld", "whip_pan", "drone_shot",
  "orbit", "chase_cam", "shoulder_mount", "crash_zoom", "bullet_time",
  "gimbal", "slider", "static",
]

const LIGHTINGS = [
  "golden_hour", "neon_noir", "cinematic_dark", "cyberpunk_neon",
  "high_key", "low_key", "dramatic", "natural", "moody", "studio",
  "volumetric_fog", "silhouette", "practical_lights", "biochemical",
  "holographic", "firelight", "aurora_borealis", "laser_grid",
]

interface SceneTemplate {
  titlePattern: string
  scriptPattern: string
  visualPattern: string
}

const SCENE_TEMPLATES: SceneTemplate[] = [
  { titlePattern: "The Awakening in {location}", scriptPattern: "Our hero arrives in {location}, taking in the atmosphere and establishing their mission.", visualPattern: "Wide establishing shot of {location}" },
  { titlePattern: "Shadows of {location}", scriptPattern: "Danger lurks in {location} as our hero detects movement in the periphery.", visualPattern: "Tense dolly shot through {location}" },
  { titlePattern: "The Descent into {location}", scriptPattern: "Descending deeper into {location}, the environment grows more treacherous.", visualPattern: "Vertical crane shot descending into {location}" },
  { titlePattern: "Echoes Across {location}", scriptPattern: "Past events reverberate through {location}, revealing hidden history.", visualPattern: "Slow pan across {location}" },
  { titlePattern: "The Confrontation at {location}", scriptPattern: "Two forces meet at {location}, tensions rising as words become weapons.", visualPattern: "Medium two-shot at {location}" },
  { titlePattern: "Flight Through {location}", scriptPattern: "A desperate chase erupts through {location}, obstacles flying past.", visualPattern: "Dynamic tracking shot through {location}" },
  { titlePattern: "Whispers in {location}", scriptPattern: "Secret information exchanges hands in {location}, watched by unseen eyes.", visualPattern: "Close-up details in shadowy {location}" },
  { titlePattern: "The Discovery Beneath {location}", scriptPattern: "Beneath {location}, a hidden chamber reveals ancient secrets.", visualPattern: "Reveal shot from darkness in {location}" },
  { titlePattern: "Battle at {location}", scriptPattern: "Full-scale conflict erupts across {location}, chaos and heroism intertwined.", visualPattern: "Epic wide shot of battle in {location}" },
  { titlePattern: "The Calm Before {location}", scriptPattern: "An uneasy peace settles over {location}, everyone knowing what comes next.", visualPattern: "Serene wide shot of {location}" },
  { titlePattern: "Crossing {location}", scriptPattern: "Our hero must navigate the treacherous terrain of {location} to reach their goal.", visualPattern: "Hero's journey across {location}" },
  { titlePattern: "Reflections in {location}", scriptPattern: "A moment of introspection as our hero contemplates their journey while at {location}.", visualPattern: "Hero's silhouette against {location}" },
  { titlePattern: "The Trap at {location}", scriptPattern: "An ambush is sprung in {location}, forcing quick thinking and faster action.", visualPattern: "Dutch angle of danger in {location}" },
  { titlePattern: "Fires of {location}", scriptPattern: "Fire and destruction consume {location}, our hero racing against time.", visualPattern: "Wide shot of flames consuming {location}" },
  { titlePattern: "The Negotiation at {location}", scriptPattern: "Delicate talks unfold in {location}, every word a tactical move.", visualPattern: "Over-shoulder shot at negotiation table in {location}" },
  { titlePattern: "Falling Through {location}", scriptPattern: "Gravity fails as our hero plummets through {location}, grasping for anything solid.", visualPattern: "Vertigo-inducing fall through {location}" },
  { titlePattern: "The Ritual of {location}", scriptPattern: "Ancient ceremonies begin in {location}, the air thick with tradition and power.", visualPattern: "Ceremonial wide shot of {location}" },
  { titlePattern: "Sabotage at {location}", scriptPattern: "Something is wrong in {location} — systems failing, our hero investigating.", visualPattern: "Tight shots of failing technology in {location}" },
  { titlePattern: "The Reunion at {location}", scriptPattern: "Old friends reunite in {location}, joy mixed with the weight of their mission.", visualPattern: "Emotional embrace wide shot at {location}" },
  { titlePattern: "Storm Over {location}", scriptPattern: "Nature's fury descends upon {location}, our hero fighting the elements.", visualPattern: "Weather-beaten shot of {location} in storm" },
  { titlePattern: "The Heist at {location}", scriptPattern: "A carefully planned operation executes in {location}, every second counting.", visualPattern: "Slick tracking through {location} during heist" },
  { titlePattern: "Lost in {location}", scriptPattern: "Disoriented and alone, our hero navigates the maze of {location}.", visualPattern: "Confused POV shot wandering {location}" },
  { titlePattern: "The Sacrifice at {location}", scriptPattern: "A terrible choice must be made in {location}, nothing will be the same.", visualPattern: "Heroic wide shot of sacrifice at {location}" },
  { titlePattern: "Awakening Power in {location}", scriptPattern: "New abilities manifest as energy surges through {location}.", visualPattern: "Energy effects illuminating {location}" },
  { titlePattern: "The Chase Across {location}", scriptPattern: "High-speed pursuit tears across {location}, neither side yielding.", visualPattern: "Fast-paced chase shot across {location}" },
  { titlePattern: "Standoff at {location}", scriptPattern: "Weapons drawn, both sides face off in {location}, eternity in a moment.", visualPattern: "Tension-filled standoff at {location}" },
  { titlePattern: "The Escape from {location}", scriptPattern: "Everything is collapsing as our hero makes a break for {location}.", visualPattern: "Urgent escape shot from {location}" },
  { titlePattern: "Revelations at {location}", scriptPattern: "The truth is finally revealed in {location}, changing everything.", visualPattern: "Shock and awe reaction shot at {location}" },
  { titlePattern: "The Final Stand at {location}", scriptPattern: "Everything comes down to this moment in {location}. No retreat, no surrender.", visualPattern: "Epic final confrontation at {location}" },
  { titlePattern: "New Dawn Over {location}", scriptPattern: "Peace returns as dawn breaks over {location}, a new chapter beginning.", visualPattern: "Beautiful sunrise wide shot of {location}" },
]

const CHARACTER_NAMES = [
  "Hero", "Antagonist", "Mentor", "Sidekick", "Rival",
  "Sage", "Wanderer", "Commander", "Outcast", "Visionary",
]

const CHARACTER_TEMPLATES: Omit<CharacterInfo, "name">[] = [
  { gender: "any", age: "20s", appearance: "Distinctive protagonist with a determined gaze", personality: "Brave, resourceful, compassionate", role: "protagonist", background: "A childhood marked by loss", arc: "From insecurity to self-mastery" },
  { gender: "any", age: "30s", appearance: "Commanding presence with sharp features", personality: "Intelligent, ruthless, charismatic", role: "antagonist", background: "A past betrayal shaped them", arc: "From villainy to revelation" },
  { gender: "any", age: "40s", appearance: "Wise figure with weathered features", personality: "Patient, knowledgeable, cryptic", role: "mentor", background: "Years of hidden knowledge", arc: "Passing the torch" },
  { gender: "any", age: "20s", appearance: "Energetic and quick with a bright smile", personality: "Loyal, humorous, brave", role: "sidekick", background: "Proving their worth", arc: "From follower to leader" },
  { gender: "any", age: "20s", appearance: "Intense competitor with a focused stare", personality: "Ambitious, skilled, prideful", role: "rival", background: "Born into competition", arc: "From rivalry to respect" },
  { gender: "any", age: "60s", appearance: "Ancient being with eyes that hold centuries", personality: "Mystical, detached, wise", role: "sage", background: "Keeper of forbidden knowledge", arc: "Guiding the worthy" },
  { gender: "any", age: "30s", appearance: "Travel-worn explorer with a wild look", personality: "Curious, restless, adaptable", role: "wanderer", background: "A lifetime of searching", arc: "Finding home" },
  { gender: "any", age: "40s", appearance: "Imposing military bearing, scarred", personality: "Strategic, stern, protective", role: "commander", background: "Led armies through impossible odds", arc: "Learning to trust again" },
  { gender: "any", age: "20s", appearance: "Unsettling presence, eyes that see too much", personality: "Brilliant, isolated, defiant", role: "outcast", background: "Gifted and rejected by society", arc: "Finding belonging" },
  { gender: "any", age: "30s", appearance: "Aura of someone who has seen the impossible", personality: "Prophetic, driven, enigmatic", role: "visionary", background: "A vision changed everything", arc: "Making the vision reality" },
]

function pick<T>(arr: readonly T[], index: number): T {
  return arr[index % arr.length]
}

function generateMockScenes(
  sceneCount: number,
  genre: string,
  style: string,
  charNames: string[]
): Scene[] {
  const scenes: Scene[] = []
  for (let i = 0; i < sceneCount; i++) {
    const template = SCENE_TEMPLATES[i % SCENE_TEMPLATES.length]
    const location = LOCATIONS[i % LOCATIONS.length]
    const cycle = Math.floor(i / SCENE_TEMPLATES.length)
    const suffix = cycle === 0 ? "" : ` — Part ${cycle + 1}`

    const heroChar = charNames[i % charNames.length]
    const secondChar = charNames[(i + 1) % charNames.length]
    const sceneChars = i % 3 === 0 ? [heroChar, secondChar] : [heroChar]

    scenes.push({
      number: i + 1,
      title: template.titlePattern.replace("{location}", location) + suffix,
      script: template.scriptPattern.replace("{location}", location) + ` The stakes have never been higher.`,
      visualPrompt: template.visualPattern.replace("{location}", location) +
        `, ${genre} aesthetic, ${style} style, cinematic composition, professional lighting, film grain, motion blur`,
      cinematicStyle: style,
      duration: 20 + (i % 4) * 5,
      characters: sceneChars,
      mood: pick(MOODS, i),
      cameraMovement: pick(CAMERA_MOVEMENTS, i),
      lighting: pick(LIGHTINGS, i),
    })
  }
  return scenes
}

function generateMockCharacters(charCount: number): CharacterInfo[] {
  const chars: CharacterInfo[] = []
  for (let i = 0; i < Math.min(charCount, CHARACTER_TEMPLATES.length); i++) {
    const t = CHARACTER_TEMPLATES[i]
    chars.push({
      name: CHARACTER_NAMES[i],
      gender: t.gender,
      age: t.age,
      appearance: `${t.appearance} — styled in cinematic ${i % 2 === 0 ? "heroic" : "shadowy"} fashion`,
      personality: t.personality,
      role: t.role,
      background: t.background,
      arc: t.arc,
    })
  }
  return chars
}

function generateMockStory(request: StoryRequest): StoryResult {
  const title = request.title || "Untitled"
  const genre = request.genre || "Sci-Fi"
  const style = request.style || "cinematic"
  const sceneCount = Math.min(request.sceneCount || 5, 100000)

  const charNames = CHARACTER_NAMES
  const characters = generateMockCharacters(10)

  return {
    title,
    genre,
    style,
    logline: `A thrilling ${genre} story in ${style} style spanning ${sceneCount} scenes of epic adventure.`,
    synopsis: `An epic ${genre} adventure unfolds across ${sceneCount} breathtaking scenes as our heroes discover a hidden truth that will change everything. Powered by NEON OMEGA AI.`,
    seasons: [],
    scenes: generateMockScenes(sceneCount, genre, style, charNames),
    characters,
    worldbuilding: `A vast ${genre} world with ${Math.min(sceneCount, 1000)}+ unique environments brought to life with ${style} visuals.`,
    theme: "Identity, transformation, and the hero's journey",
    targetAudience: ["Fans of epic storytelling", "Cinema enthusiasts", "Genre lovers"],
  }
}

const USE_MOCK = process.env.STORY_MODE === "mock" || process.env.NEXT_PUBLIC_STORY_MODE === "mock"

export async function generateStory(
  request: StoryRequest,
  onProgress?: ProgressCallback
): Promise<StoryResult> {
  if (USE_MOCK) {
    onProgress?.("Generating story structure...", 10)
    onProgress?.("Crafting scenes...", 50)
    onProgress?.("Finalizing story data...", 80)
    onProgress?.("Story complete!", 100)
    return generateMockStory(request)
  }

  onProgress?.("Generating story structure...", 10)

  const content = await ollamaChat({
    model: MODELS.story,
    messages: [
      { role: "system", content: SYSTEM_PROMPTS.story },
      { role: "user", content: buildStoryPrompt(request.concept, request.genre, request.style) },
    ],
    options: {
      temperature: 0.8,
      num_predict: 4096,
    },
  })

  onProgress?.("Parsing story data...", 80)
  const result = parseJsonFromResponse<StoryResult>(content)

  result.title = request.title || result.title
  result.genre = request.genre
  result.style = request.style
  result.scenes = result.seasons?.[0]?.episodes?.[0]?.scenes || []

  onProgress?.("Story complete!", 100)
  return result
}

export async function refineVisualPrompts(
  scenes: Scene[],
  characters: { name: string; appearance: string }[],
  style: string,
  onProgress?: ProgressCallback
): Promise<Scene[]> {
  if (USE_MOCK) {
    onProgress?.("All prompts refined!", 100)
    return scenes.map(s => ({
      ...s,
      visualPrompt: s.visualPrompt || `Cinematic ${style} scene ${s.number}: ${s.title}, dramatic lighting, cinematic composition`,
    }))
  }
  const refined: Scene[] = []

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i]
    onProgress?.(`Refining prompt for scene ${i + 1}/${scenes.length}...`, Math.round((i / scenes.length) * 100))

    const chars = characters
      .filter(c => scene.characters?.includes(c.name))
      .map(c => `${c.name}: ${c.appearance}`)
      .join(", ")

    const prompt = `Scene: ${scene.title}
Script: ${scene.script}
Characters: ${chars || "none"}
Style: ${style}
Camera: ${scene.cameraMovement || "cinematic shot"}
Lighting: ${scene.lighting || "cinematic lighting"}
Mood: ${scene.mood || "dramatic"}

Generate a detailed Stable Diffusion prompt for this scene. Output ONLY the prompt.`

    try {
      const enhancedPrompt = await ollamaChat({
        model: MODELS.fast,
        messages: [
          { role: "system", content: SYSTEM_PROMPTS.refinePrompt },
          { role: "user", content: prompt },
        ],
        options: { temperature: 0.6, num_predict: 512 },
      })

      refined.push({ ...scene, visualPrompt: enhancedPrompt.trim() || scene.visualPrompt })
    } catch {
      refined.push(scene)
    }
  }

  onProgress?.("All prompts refined!", 100)
  return refined
}

export function generateMockSseBatches(
  request: StoryRequest & { refine?: boolean },
  batchSize = 50
): string {
  const story = generateMockStory(request)
  const totalScenes = story.scenes.length

  let sse = ""
  sse += `event: progress\ndata: ${JSON.stringify({ phase: "Generating story...", progress: 10 })}\n\n`
  sse += `event: progress\ndata: ${JSON.stringify({ phase: "Crafting scenes...", progress: 50 })}\n\n`

  const storyMeta = { ...story, scenes: [], totalScenes }
  sse += `event: story\ndata: ${JSON.stringify(storyMeta)}\n\n`

  for (let i = 0; i < story.scenes.length; i += batchSize) {
    const batch = story.scenes.slice(i, i + batchSize)
    const progress = Math.round(50 + (i / totalScenes) * 40)
    sse += `event: progress\ndata: ${JSON.stringify({ phase: `Sending scenes ${i + 1}-${Math.min(i + batchSize, totalScenes)}/${totalScenes}...`, progress })}\n\n`
    sse += `event: scenes_batch\ndata: ${JSON.stringify({ batch, offset: i, total: totalScenes })}\n\n`
  }

  if (request.refine) {
    sse += `event: progress\ndata: ${JSON.stringify({ phase: "Refinement complete!", progress: 100 })}\n\n`
    sse += `event: refined\ndata: ${JSON.stringify({ scenes: story.scenes })}\n\n`
  }

  sse += `event: done\ndata: ${JSON.stringify({ totalScenes })}\n\n`
  return sse
}
