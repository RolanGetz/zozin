import fs from "node:fs/promises"
import sharp from "sharp"

// app/icon.svg is the source of truth for all raster logos, including MCP's inline icon.
// Run `pnpm icons` after editing it. The canonical public URLs stay stable for listings.
const root = new URL("../", import.meta.url)
const file = path => new URL(path, root)
const svg = await fs.readFile(file("app/icon.svg"), "utf8")
const bubbleTag = /<path\b[^>]*\bid="bubble"[^>]*\/>/
if (!bubbleTag.test(svg)) throw new Error('app/icon.svg must contain a path with id="bubble"')
const darkSvg = svg.replace(bubbleTag, path => path.replace(/\s+stroke(?:-width|-linejoin)?="[^"]*"/g, ""))
const darkPaths = darkSvg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)?.[1]
if (!darkPaths) throw new Error("Unable to read the logo's SVG paths")

const render = (source, size) =>
  sharp(Buffer.from(source), { density: 576 }).resize(size, size).png().toBuffer()
const onDark = transform =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#191714" d="M0 0H100V100H0Z"/><g transform="${transform}">${darkPaths}</g></svg>`

for (const size of [192, 512]) {
  await fs.writeFile(file(`public/icons/icon-${size}.png`), await render(svg, size))
  await fs.writeFile(file(`public/icons/icon-${size}-dark.png`), await render(darkSvg, size))
}
// Keep the full bubble inside Android's central safe circle. iOS supplies its own corner mask.
await fs.writeFile(file("public/icons/icon-maskable-512.png"), await render(onDark("translate(18 18) scale(.64)"), 512))
await fs.writeFile(file("app/apple-icon.png"), await render(onDark("translate(10 8) scale(.8)"), 180))

const inlineIcon = await sharp(await fs.readFile(file("public/icons/icon-192.png"))).resize(96, 96).png().toBuffer()
await fs.writeFile(file("mcp/icon-data.ts"),
  "// 96x96 PNG of public/icons/icon-192.png, inlined: Claude does not fetch icon URLs and drops SVG.\n" +
  "export const ICON_96_DATA_URI =\n" +
  `  "data:image/png;base64,${inlineIcon.toString("base64")}"\n`)

// Preserve the existing favicon's 48/32/16px 32-bit DIB entries and transparency masks.
const sizes = [48, 32, 16]
const header = Buffer.alloc(6 + sizes.length * 16)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
const payloads = []
let offset = header.length
for (const [index, size] of sizes.entries()) {
  const rgba = await sharp(await render(svg, size)).ensureAlpha().raw().toBuffer()
  const maskStride = Math.ceil(size / 32) * 4
  const pixelsLength = size * size * 4
  const dib = Buffer.alloc(40 + pixelsLength + maskStride * size)
  dib.writeUInt32LE(40, 0)
  dib.writeInt32LE(size, 4)
  dib.writeInt32LE(size * 2, 8)
  dib.writeUInt16LE(1, 12)
  dib.writeUInt16LE(32, 14)
  dib.writeUInt32LE(pixelsLength + maskStride * size, 20)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const source = (y * size + x) * 4
      const target = 40 + ((size - 1 - y) * size + x) * 4
      dib[target] = rgba[source + 2]
      dib[target + 1] = rgba[source + 1]
      dib[target + 2] = rgba[source]
      dib[target + 3] = rgba[source + 3]
      if (rgba[source + 3] === 0) {
        dib[40 + pixelsLength + (size - 1 - y) * maskStride + (x >> 3)] |= 0x80 >> (x & 7)
      }
    }
  }
  const entry = 6 + index * 16
  header[entry] = size
  header[entry + 1] = size
  header.writeUInt16LE(1, entry + 4)
  header.writeUInt16LE(32, entry + 6)
  header.writeUInt32LE(dib.length, entry + 8)
  header.writeUInt32LE(offset, entry + 12)
  payloads.push(dib)
  offset += dib.length
}
await fs.writeFile(file("app/favicon.ico"), Buffer.concat([header, ...payloads]))
console.log("Regenerated light/dark logos, platform icons, favicon and MCP icon.")
