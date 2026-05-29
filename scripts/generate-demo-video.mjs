import { execSync } from "child_process";
import { existsSync, mkdirSync, writeFileSync, statSync, rmSync } from "fs";
import { join } from "path";

const DEMO_DIR = join(process.cwd(), "public", "demo");
const DEMO_MP4 = join(DEMO_DIR, "demo.mp4");
const FONTFILE = "C\\:/Windows/Fonts/arial.ttf";

function findFfmpeg() {
  const candidates = [
    process.env.FFMPEG_PATH,
    "C:\\Users\\bvcz7\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1.1-full_build\\bin\\ffmpeg.exe",
    "C:\\ffmpeg\\bin\\ffmpeg.exe",
    "ffmpeg",
    "ffmpeg.exe",
  ];
  for (const c of candidates) {
    if (!c) continue;
    try {
      execSync(`"${c}" -version`, { stdio: "pipe" });
      return c;
    } catch {}
  }
  return null;
}

function esc(s) {
  return s.replace(/'/g, "'\\\\''");
}

function run(cmd) {
  execSync(cmd, { stdio: "pipe", timeout: 90000 });
}

function main() {
  const ff = findFfmpeg();
  if (!ff) {
    console.log("  [SKIP] FFmpeg not found, skipping demo video generation");
    return;
  }
  if (existsSync(DEMO_MP4)) {
    console.log("  [OK] Demo video already exists at public/demo/demo.mp4");
    return;
  }

  console.log("  [FFmpeg] Generating demo video...");
  mkdirSync(DEMO_DIR, { recursive: true });

  const tmp = join(DEMO_DIR, "_tmp");
  mkdirSync(tmp, { recursive: true });

  const scenes = [
    { color: "0x0a0a0f", text: "NEON OMEGA", sub: "AI Content Factory", dur: 4 },
    { color: "0x1a0a2e", text: "AI Movie Studio", sub: "Full Auto Pipeline", dur: 4 },
    { color: "0x0a1a2e", text: "Cloud GPU Render", sub: "RunPod / Vast.ai / Lightning AI", dur: 4 },
    { color: "0x0f0a1a", text: "AI Showrunner", sub: "Script Storyboard Render", dur: 4 },
  ];

  const files = [];
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const out = join(tmp, `scene_${i}.mp4`);
    files.push(out);
    const vf =
      `drawtext=fontfile='${FONTFILE}':text='${s.text}':fontcolor=white@0.9:fontsize=42:` +
      `x=(w-text_w)/2:y=(h-text_h)/2-40:box=1:boxcolor=black@0.3:boxborderw=20,` +
      `drawtext=fontfile='${FONTFILE}':text='${s.sub}':fontcolor=#00F0FF:fontsize=22:` +
      `x=(w-text_w)/2:y=(h-text_h)/2+15,` +
      `drawtext=fontfile='${FONTFILE}':text='Scene ${i+1}/${scenes.length}':fontcolor=white@0.4:fontsize=14:` +
      `x=(w-text_w)/2:y=h-35`;
    run(
      `"${ff}" -f lavfi -i "color=c=${s.color}:s=854x480:d=${s.dur}:r=15" ` +
      `-f lavfi -i "anullsrc=r=44100:cl=stereo" ` +
      `-vf "${vf}" ` +
      `-c:v libx264 -preset ultrafast -crf 32 -c:a aac -b:a 64k -shortest -pix_fmt yuv420p -y "${out}"`
    );
  }

  const concatFile = join(tmp, "concat.txt");
  const concatContent = files.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n");
  writeFileSync(concatFile, concatContent, "utf-8");

  run(
    `"${ff}" -f concat -safe 0 -i "${concatFile}" ` +
    `-c:v libx264 -preset ultrafast -crf 30 -c:a aac -b:a 96k -pix_fmt yuv420p -r 15 -y "${DEMO_MP4}"`
  );

  rmSync(tmp, { recursive: true, force: true });

  const st = statSync(DEMO_MP4);
  console.log(`  [OK] Demo video generated: ${(st.size / 1024).toFixed(1)} KB`);
}

main();
