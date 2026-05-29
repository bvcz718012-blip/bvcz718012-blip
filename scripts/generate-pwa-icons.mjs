import { writeFileSync, mkdirSync, existsSync } from "fs"
import { resolve } from "path"
import { deflateRawSync } from "zlib"

const OUT_DIR = resolve(import.meta.dirname, "..", "public", "icons")

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })

function crc32(buf) {
  let crc = 0xFFFFFFFF
  const table = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8)
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeB = Buffer.from(type, "ascii")
  const crcData = Buffer.concat([typeB, data])
  const crcB = Buffer.alloc(4)
  crcB.writeUInt32BE(crc32(crcData))
  return Buffer.concat([len, typeB, data, crcB])
}

function createPNG(size, r, g, b) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)   // width
  ihdr.writeUInt32BE(size, 4)   // height
  ihdr[8] = 8   // bit depth
  ihdr[9] = 2   // color type (RGB)
  ihdr[10] = 0  // compression
  ihdr[11] = 0  // filter
  ihdr[12] = 0  // interlace

  // Raw scanlines: filter byte + RGB pixels
  const stride = 1 + size * 3
  const rawData = Buffer.alloc(size * stride)

  for (let y = 0; y < size; y++) {
    const rowOffset = y * stride
    rawData[rowOffset] = 0  // no filter
    const cx = size / 2
    const cy = size / 2
    for (let x = 0; x < size; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / (size / 2)
      const px = rowOffset + 1 + x * 3
      rawData[px] = Math.max(0, Math.min(255, Math.round(r * (1 - dist * 0.4) + 60 * Math.max(0, 1 - dist))))
      rawData[px + 1] = Math.max(0, Math.min(255, Math.round(g * (1 - dist * 0.4) + 10 * Math.max(0, 1 - dist))))
      rawData[px + 2] = Math.max(0, Math.min(255, Math.round(b * (1 - dist * 0.4) + 180 * Math.max(0, 1 - dist))))
    }
  }

  const compressed = deflateRawSync(rawData, { level: 9 })

  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ])
}

const sizes = [
  { size: 48, r: 0, g: 220, b: 255 },
  { size: 72, r: 0, g: 210, b: 255 },
  { size: 96, r: 0, g: 200, b: 255 },
  { size: 144, r: 0, g: 200, b: 255 },
  { size: 192, r: 0, g: 200, b: 255 },
  { size: 512, r: 0, g: 150, b: 255 },
]

for (const { size, r, g, b } of sizes) {
  const png = createPNG(size, r, g, b)
  const outPath = resolve(OUT_DIR, `icon-${size}x${size}.png`)
  writeFileSync(outPath, png)
  console.log(`  [OK] ${outPath} (${png.length} bytes)`)
}

const appleIcon = createPNG(180, 0, 180, 255)
writeFileSync(resolve(OUT_DIR, "apple-touch-icon.png"), appleIcon)
console.log(`  [OK] apple-touch-icon.png`)

console.log("\nAll PWA icons generated successfully!")
