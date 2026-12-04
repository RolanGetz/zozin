// Illustrations for the verb pages.
//
//   pnpm illustrations board   writes board.html next to the source pictures: one card per verb
//                              with its full ChatGPT prompt (copy button), the file name to save
//                              as, and the picture once it is there.
//   pnpm illustrations build   turns every <verb id>.png in the source folder into
//                              public/verbs/<id>-768|1536.avif|webp (no metadata) and writes
//                              data/verb-images.json, which the verb pages read.
//
// Source folder: --src <dir>, or ZOZIN_IMAGES, or ../zozin-notes/images.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { readFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const root = path.resolve(import.meta.dirname, "../..")
const readJson = async file => JSON.parse(await readFile(path.join(root, file), "utf8"))

const args = process.argv.slice(2)
const command = args[0]
const srcFlag = args.indexOf("--src")
const src = path.resolve(srcFlag > -1 ? args[srcFlag + 1] : (process.env.ZOZIN_IMAGES ?? path.join(root, "../zozin-notes/images")))

const WIDTHS = [768, 1536]
const OUT_DIR = path.join(root, "public/verbs")
const MANIFEST = path.join(root, "data/verb-images.json")

const examples = await readJson("data/verb-examples.json")
const { sheet, style, cards } = await readJson("scripts/illustrations/style.json")
const verbs = await readJson("data/verbs.json")

function prompt(id) {
  const example = examples[id]
  return [
    "Use the attached character sheet for style, proportions and faces.",
    style,
    "Characters in this picture (match these descriptions exactly, including every colour):",
    ...example.cast.map(name => `${name}: ${cards[name]}`),
    `Scene: ${example.scene}`,
    `The picture must make the meaning of the Dutch sentence "${example.sentence}" (${example.gloss}) obvious without any words.`,
  ].join("\n")
}

const escape = text => text.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

function board() {
  const ids = Object.keys(examples)
  const card = id => `
  <article>
    <header><h2>${escape(verbs.find(v => v.id === id)?.infinitive ?? id)}</h2><span class="status"></span></header>
    <p class="sentence">${escape(examples[id].sentence)}</p>
    <img src="${escape(id)}.png" alt="" onload="markDone(this)" onerror="this.remove()">
    <div class="actions">
      <button data-copy="${escape(prompt(id))}">1. Kopieer prompt</button>
      <button data-copy="${escape(id)}.png">2. Kopieer bestandsnaam</button>
    </div>
  </article>`
  const html = `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ZoZin illustraties</title>
<style>
  :root { color-scheme: light; font-family: system-ui, sans-serif; background: #faf6f0; color: #2b211d; }
  body { max-width: 1100px; margin: 0 auto; padding: 24px 16px 64px; }
  .how { display: grid; grid-template-columns: 240px 1fr; gap: 24px; align-items: start; background: #fff; border: 1px solid #e5d9cc; border-radius: 12px; padding: 16px; }
  .how img { width: 100%; border-radius: 8px; border: 1px solid #e5d9cc; cursor: grab; }
  .how ol { margin: 0; padding-left: 20px; line-height: 1.7; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; margin-top: 24px; }
  article { background: #fff; border: 1px solid #e5d9cc; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
  article.done { border-color: #5f9ea0; }
  header { display: flex; justify-content: space-between; align-items: center; }
  h2 { margin: 0; font-size: 20px; }
  .status::after { content: "nog te maken"; font-size: 13px; color: #b5541c; }
  article.done .status::after { content: "✓ klaar"; color: #3d7f80; }
  .sentence { margin: 0; color: #5c4f48; }
  article img { width: 100%; border-radius: 8px; }
  .actions { display: flex; gap: 8px; flex-wrap: wrap; }
  button { font: inherit; font-size: 14px; padding: 8px 12px; border-radius: 8px; border: 1px solid #c9b8a8; background: #fff; cursor: pointer; }
  button:first-child { background: #e0662a; border-color: #e0662a; color: #fff; }
  button.copied { background: #3d7f80 !important; border-color: #3d7f80 !important; color: #fff; }
  .count { color: #5c4f48; }
</style>
<script>
  // Inline onload calls this for every picture that exists, so the counter is always right.
  function markDone(img) {
    img.closest("article").classList.add("done")
    const done = document.querySelectorAll("article.done").length
    document.querySelector(".count").textContent = "(" + done + " / ${ids.length} klaar)"
  }
</script></head>
<body>
  <h1>ZoZin illustraties <span class="count">(0 / ${ids.length} klaar)</span></h1>
  <section class="how">
    <img src="${escape(sheet)}" alt="Personages" draggable="true">
    <ol>
      <li>Open in ChatGPT een <b>nieuwe chat</b> per werkwoord.</li>
      <li>Sleep het blad met personages (links) in de chat.</li>
      <li>Klik <b>1. Kopieer prompt</b> en plak het in de chat.</li>
      <li>Download het plaatje, klik <b>2. Kopieer bestandsnaam</b> en sla het op in deze map.</li>
      <li>Ververs deze pagina: het werkwoord staat dan op ✓ klaar.</li>
      <li>Alles klaar? Laat Claude <code>pnpm illustrations build</code> draaien.</li>
    </ol>
  </section>
  <div class="grid">${ids.map(card).join("")}</div>
<script>
  for (const button of document.querySelectorAll("[data-copy]")) {
    button.addEventListener("click", async () => {
      const text = button.dataset.copy
      try { await navigator.clipboard.writeText(text) } catch {
        const area = Object.assign(document.createElement("textarea"), { value: text })
        document.body.append(area); area.select(); document.execCommand("copy"); area.remove()
      }
      button.classList.add("copied"); setTimeout(() => button.classList.remove("copied"), 1500)
    })
  }
</script>
</body></html>
`
  const file = path.join(src, "board.html")
  writeFileSync(file, html)
  console.log(`Board: ${file} (${ids.length} werkwoorden)`)
}

async function build() {
  const pictures = readdirSync(src).filter(f => f.endsWith(".png") && f !== sheet && !f.startsWith("layout"))
  const manifest = {}
  const problems = []
  mkdirSync(OUT_DIR, { recursive: true })
  for (const file of pictures.sort()) {
    const id = path.basename(file, ".png")
    if (!examples[id]) {
      problems.push(`${file}: no sentence in data/verb-examples.json (needed as alt text), skipped`)
      continue
    }
    const input = path.join(src, file)
    const { width, height } = await sharp(input).metadata()
    if (Math.abs(width / height - 1.5) > 0.01) {
      problems.push(`${file}: ${width}×${height} is not 3:2, skipped`)
      continue
    }
    manifest[id] = { width: 1536, height: 1024 }
    // Only redo pictures whose source changed: AVIF at effort 6 takes a few seconds each.
    const outputs = WIDTHS.flatMap(w => ["avif", "webp"].map(ext => path.join(OUT_DIR, `${id}-${w}.${ext}`)))
    const sourceTime = statSync(input).mtimeMs
    if (outputs.every(out => existsSync(out) && statSync(out).mtimeMs >= sourceTime)) continue
    const sizes = []
    for (const w of WIDTHS) {
      // sharp drops all metadata (EXIF, C2PA, ICC) unless asked to keep it; colours end up in sRGB.
      const image = sharp(input).resize({ width: w })
      const avif = await image.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(OUT_DIR, `${id}-${w}.avif`))
      const webp = await image.clone().webp({ quality: 75 }).toFile(path.join(OUT_DIR, `${id}-${w}.webp`))
      sizes.push(`${w}: avif ${Math.round(avif.size / 1024)} KB, webp ${Math.round(webp.size / 1024)} KB`)
    }
    console.log(`${id.padEnd(16)} ${sizes.join(" · ")}`)
  }
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n")
  for (const problem of problems) console.warn(`! ${problem}`)
  console.log(`${Object.keys(manifest).length} illustrations in data/verb-images.json`)
}

if (!existsSync(src)) {
  console.error(`Source folder not found: ${src} (use --src <dir> or ZOZIN_IMAGES)`)
  process.exit(1)
}
if (command === "board") board()
else if (command === "build") await build()
else {
  console.error("Usage: pnpm illustrations board|build [--src <dir>]")
  process.exit(1)
}
