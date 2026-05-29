const FFMPEG_PATH = process.env.FFMPEG_PATH || "ffmpeg"

export interface AudioMixInput {
  url: string
  startTime?: number
  volume?: number
  fadeIn?: number
  fadeOut?: number
}

export async function mixAudio(
  inputs: AudioMixInput[],
  outputPath: string,
  totalDuration: number
): Promise<void> {
  if (inputs.length === 0) return

  const filterParts: string[] = []
  const streamInputs: string[] = []

  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i]
    const vol = input.volume ?? 1
    const fadeIn = input.fadeIn ?? 0
    const fadeOut = input.fadeOut ?? 0
    const stream = `[${i}:a]`

    let filter = `${stream}volume=${vol}`

    if (fadeIn > 0) {
      filter += `,afade=t=in:d=${fadeIn}`
    }
    if (fadeOut > 0) {
      filter += `,afade=t=out:st=${totalDuration - fadeOut}:d=${fadeOut}`
    }

    filter += `[a${i}]`
    filterParts.push(filter)
    streamInputs.push(`[a${i}]`)
  }

  const mixFilter = `${streamInputs.join("")}amix=inputs=${inputs.length}:duration=first[aout]`

  const command = [
    FFMPEG_PATH,
    ...inputs.flatMap(i => ["-i", i.url]),
    "-filter_complex",
    `"${filterParts.join(";")};${mixFilter}"`,
    "-map", "[aout]",
    "-y",
    outputPath,
  ].join(" ")

  const { execSync } = await import("child_process")
  execSync(command, { stdio: "ignore" })
}

export async function convertToMp3(inputUrl: string, outputPath: string): Promise<void> {
  const command = [
    FFMPEG_PATH,
    "-i", inputUrl,
    "-codec:a", "libmp3lame",
    "-qscale:a", "2",
    "-y",
    outputPath,
  ].join(" ")

  const { execSync } = await import("child_process")
  execSync(command, { stdio: "ignore" })
}

export async function getAudioDuration(url: string): Promise<number> {
  const command = [
    FFMPEG_PATH,
    "-i", url,
    "-f", "null",
    "-",
  ].join(" ")

  const { execSync } = await import("child_process")
  const output = execSync(command, { stdio: ["pipe", "pipe", "pipe"] }).toString()
  const match = output.match(/time=(\d+):(\d+):(\d+\.\d+)/)
  if (!match) return 0

  const hours = parseInt(match[1])
  const minutes = parseInt(match[2])
  const seconds = parseFloat(match[3])
  return hours * 3600 + minutes * 60 + seconds
}

export async function generateSilence(duration: number, outputPath: string): Promise<void> {
  const command = [
    FFMPEG_PATH,
    "-f", "lavfi",
    "-i", `anullsrc=r=44100:cl=mono`,
    "-t", duration.toString(),
    "-acodec", "pcm_s16le",
    "-y",
    outputPath,
  ].join(" ")

  const { execSync } = await import("child_process")
  execSync(command, { stdio: "ignore" })
}
