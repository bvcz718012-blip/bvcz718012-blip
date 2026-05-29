import type { CameraMovementType, CameraMotionConfig } from "./types"

export const CAMERA_MOTION_CONFIGS: Record<CameraMovementType, CameraMotionConfig> = {
  static: {
    type: "static",
    description: "Fixed camera, no movement",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0, zoom: 0 },
    animatediffMotionScale: 0.3,
    svdFrames: 14,
  },
  dolly_zoom: {
    type: "dolly_zoom",
    description: "Camera moves forward while zooming out (Vertigo effect)",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0, zoom: 0.8 },
    animatediffMotionScale: 1.5,
    svdFrames: 25,
  },
  tracking_shot: {
    type: "tracking_shot",
    description: "Camera follows subject laterally",
    motionParams: { translation_x: -0.5, translation_y: 0, rotation: 0, zoom: 0 },
    animatediffMotionScale: 1.2,
    svdFrames: 25,
  },
  crane_shot: {
    type: "crane_shot",
    description: "Camera rises vertically",
    motionParams: { translation_x: 0, translation_y: -0.4, rotation: 0, zoom: 0 },
    animatediffMotionScale: 1.4,
    svdFrames: 25,
  },
  pan_left: {
    type: "pan_left",
    description: "Camera rotates left horizontally",
    motionParams: { translation_x: -0.3, translation_y: 0, rotation: 0, zoom: 0 },
    animatediffMotionScale: 1.0,
    svdFrames: 20,
  },
  pan_right: {
    type: "pan_right",
    description: "Camera rotates right horizontally",
    motionParams: { translation_x: 0.3, translation_y: 0, rotation: 0, zoom: 0 },
    animatediffMotionScale: 1.0,
    svdFrames: 20,
  },
  zoom_in: {
    type: "zoom_in",
    description: "Camera zooms in on subject",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0, zoom: 0.6 },
    animatediffMotionScale: 0.8,
    svdFrames: 14,
  },
  zoom_out: {
    type: "zoom_out",
    description: "Camera zooms out from subject",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0, zoom: -0.4 },
    animatediffMotionScale: 0.8,
    svdFrames: 14,
  },
  handheld: {
    type: "handheld",
    description: "Shaky camera, documentary style",
    motionParams: { translation_x: 0.1, translation_y: 0.1, rotation: 0.02, zoom: 0 },
    animatediffMotionScale: 1.6,
    svdFrames: 25,
  },
  whip_pan: {
    type: "whip_pan",
    description: "Fast camera rotation (action transition)",
    motionParams: { translation_x: -1.0, translation_y: 0, rotation: 0.1, zoom: 0 },
    animatediffMotionScale: 2.0,
    svdFrames: 14,
  },
  drone_shot: {
    type: "drone_shot",
    description: "Aerial drone perspective, sweeping birds-eye view",
    motionParams: { translation_x: 0.3, translation_y: -0.5, rotation: 0.05, zoom: 0.3 },
    animatediffMotionScale: 1.8,
    svdFrames: 25,
  },
  orbit: {
    type: "orbit",
    description: "Camera orbits around the subject 360 degrees",
    motionParams: { translation_x: 0.5, translation_y: 0, rotation: 0.2, zoom: 0 },
    animatediffMotionScale: 1.5,
    svdFrames: 25,
  },
  slider: {
    type: "slider",
    description: "Smooth horizontal slider movement",
    motionParams: { translation_x: -0.4, translation_y: 0, rotation: 0, zoom: 0 },
    animatediffMotionScale: 0.8,
    svdFrames: 20,
  },
  gimbal: {
    type: "gimbal",
    description: "Smooth gimbal stabilized follow cam",
    motionParams: { translation_x: 0.2, translation_y: 0.1, rotation: 0.01, zoom: 0.1 },
    animatediffMotionScale: 1.0,
    svdFrames: 25,
  },
  shoulder_mount: {
    type: "shoulder_mount",
    description: "Shoulder-mounted camera with subtle organic movement",
    motionParams: { translation_x: 0.05, translation_y: 0.08, rotation: 0.01, zoom: 0 },
    animatediffMotionScale: 1.3,
    svdFrames: 25,
  },
  chase_cam: {
    type: "chase_cam",
    description: "Dynamic chase camera following fast action",
    motionParams: { translation_x: 0.3, translation_y: 0.1, rotation: 0.05, zoom: 0.2 },
    animatediffMotionScale: 2.0,
    svdFrames: 25,
  },
  explosion_zoom: {
    type: "explosion_zoom",
    description: "Dramatic zoom during explosion impact",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0.1, zoom: 0.8 },
    animatediffMotionScale: 2.5,
    svdFrames: 14,
  },
  bullet_time: {
    type: "bullet_time",
    description: "Matrix-style bullet time slow-motion rotation",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0.3, zoom: 0 },
    animatediffMotionScale: 0.5,
    svdFrames: 30,
  },
  crash_zoom: {
    type: "crash_zoom",
    description: "Fast crash zoom for dramatic reveals",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0, zoom: 1.0 },
    animatediffMotionScale: 2.0,
    svdFrames: 10,
  },
  stage_cam: {
    type: "stage_cam",
    description: "Stage performance camera, wide establishing",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0, zoom: 0 },
    animatediffMotionScale: 0.6,
    svdFrames: 20,
  },
  follow_dancer: {
    type: "follow_dancer",
    description: "Follows dancer with smooth rhythmic movement",
    motionParams: { translation_x: 0.2, translation_y: 0, rotation: 0.02, zoom: 0 },
    animatediffMotionScale: 1.2,
    svdFrames: 25,
  },
  bpm_zoom: {
    type: "bpm_zoom",
    description: "Zoom pulses in time with BPM beat",
    motionParams: { translation_x: 0, translation_y: 0, rotation: 0, zoom: 0.3 },
    animatediffMotionScale: 1.5,
    svdFrames: 14,
  },
  crowd_sweep: {
    type: "crowd_sweep",
    description: "Sweeping camera across crowd/audience",
    motionParams: { translation_x: -0.6, translation_y: 0, rotation: 0.02, zoom: 0 },
    animatediffMotionScale: 1.6,
    svdFrames: 25,
  },
}

export function getCameraMotionConfig(type: CameraMovementType): CameraMotionConfig {
  return CAMERA_MOTION_CONFIGS[type] || CAMERA_MOTION_CONFIGS.static
}

export function buildMotionPrompt(
  cameraType: CameraMovementType,
  basePrompt: string,
  duration: number
): string {
  const config = getCameraMotionConfig(cameraType)
  const motionDescriptions: Record<CameraMovementType, string> = {
    static: "stable shot, no camera movement",
    dolly_zoom: "dolly zoom effect, camera moving forward, background compresses, dramatic perspective shift",
    tracking_shot: "tracking shot, camera moving sideways, following the subject, smooth motion",
    crane_shot: "crane shot, camera rising upward, revealing the scene from above",
    pan_left: "panning left, camera rotating to the left, revealing more of the scene",
    pan_right: "panning right, camera rotating to the right, revealing more of the scene",
    zoom_in: "zooming in, camera moving closer to the subject, intensifying the focus",
    zoom_out: "zooming out, camera pulling away from the subject, revealing the environment",
    handheld: "handheld camera movement, slight shake, documentary style, raw feeling",
    whip_pan: "whip pan, fast camera rotation, action transition effect, motion blur",
    drone_shot: "drone shot, aerial view, birds-eye perspective, sweeping motion",
    orbit: "orbit shot, camera circles around subject, 360 rotation",
    slider: "slider shot, smooth horizontal tracking, cinematic glide",
    gimbal: "gimbal shot, stabilized smooth follow, professional run-and-gun",
    shoulder_mount: "shoulder mount, slight organic bob, intimate documentary feel",
    chase_cam: "chase camera, high speed pursuit, dynamic action tracking",
    explosion_zoom: "explosion zoom, dramatic impact zoom, shockwave effect",
    bullet_time: "bullet time, extreme slow motion, rotating perspective, matrix style",
    crash_zoom: "crash zoom, rapid zoom in, intense reveal, dramatic emphasis",
    stage_cam: "stage camera, wide establishing shot, performance capture",
    follow_dancer: "follow dancer, smooth tracking, rhythmic movement, dance focus",
    bpm_zoom: "BPM zoom, pulsing zoom in time with beat, music-synced movement",
    crowd_sweep: "crowd sweep, panning across audience, energy capture",
  }

  return `${basePrompt}, ${motionDescriptions[cameraType] || motionDescriptions.static}, smooth ${duration} second motion, cinematic video, high quality`
}

export function getCameraLabel(type: CameraMovementType): string {
  const labels: Record<CameraMovementType, string> = {
    static: "Static",
    dolly_zoom: "Dolly Zoom",
    tracking_shot: "Tracking Shot",
    crane_shot: "Crane Shot",
    pan_left: "Pan Left",
    pan_right: "Pan Right",
    zoom_in: "Zoom In",
    zoom_out: "Zoom Out",
    handheld: "Handheld",
    whip_pan: "Whip Pan",
    drone_shot: "Drone Shot",
    orbit: "Orbit",
    slider: "Slider",
    gimbal: "Gimbal",
    shoulder_mount: "Shoulder Mount",
    chase_cam: "Chase Cam",
    explosion_zoom: "Explosion Zoom",
    bullet_time: "Bullet Time",
    crash_zoom: "Crash Zoom",
    stage_cam: "Stage Cam",
    follow_dancer: "Follow Dancer",
    bpm_zoom: "BPM Zoom",
    crowd_sweep: "Crowd Sweep",
  }
  return labels[type] || "Static"
}

export function getCameraIcon(type: CameraMovementType): string {
  const icons: Record<CameraMovementType, string> = {
    static: "🎯",
    dolly_zoom: "🌀",
    tracking_shot: "➡️",
    crane_shot: "⬆️",
    pan_left: "⬅️",
    pan_right: "➡️",
    zoom_in: "🔍",
    zoom_out: "🔭",
    handheld: "🎥",
    whip_pan: "\u26A1",
    drone_shot: "\uD83D\uDE80",
    orbit: "\uD83C\uDF10",
    slider: "\uD83D\uDCF9",
    gimbal: "\uD83D\uDCF1",
    shoulder_mount: "\uD83C\uDFA5",
    chase_cam: "\uD83C\uDFC3",
    explosion_zoom: "\uD83D\uDCA5",
    bullet_time: "\u23F3",
    crash_zoom: "\uD83D\uDD0D",
    stage_cam: "\uD83C\uDFAD",
    follow_dancer: "\uD83D\uDC83",
    bpm_zoom: "\uD83C\uDFB5",
    crowd_sweep: "\uD83D\uDC4F",
  }
  return icons[type] || "🎯"
}
