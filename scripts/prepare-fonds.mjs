import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const stops = JSON.parse(await fs.readFile(path.join(root, 'src', 'data', 'stops.json'), 'utf8'))
const source = path.join(root, 'photos', 'fonds')
const outDir = path.join(root, 'public', 'img', 'fonds')

await fs.mkdir(outDir, { recursive: true })

const sortKey = (name) => {
  const m = name.match(/(\d+)/)
  return m ? String(Number(m[1])).padStart(3, '0') : name
}

let files = []
try {
  files = (await fs.readdir(source)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
} catch {
  /* dossier pas encore créé */
}

const missing = []
for (let i = 0; i < stops.length; i++) {
  const src = files[i] ? path.join(source, files[i]) : null
  const out = path.join(outDir, `${stops[i].id}.webp`)
  if (!src) {
    // Un fond déjà généré reste valide même si les originaux ne sont plus là.
    try {
      await fs.access(out)
    } catch {
      missing.push(stops[i].id)
    }
    continue
  }
  await sharp(src, { failOn: 'none' })
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80, effort: 4 })
    .toFile(out)
}

console.log(`Fonds générés : ${Math.min(files.length, stops.length)}/${stops.length}`)
if (missing.length) console.log(`Fonds absents : ${missing.join(', ')}`)
