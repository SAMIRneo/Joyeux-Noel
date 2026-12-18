import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = path.join(root, 'src', 'data', 'stops.json')
const photosRoot = path.join(root, 'photos')
const imgRoot = path.join(root, 'public', 'img')

const stops = JSON.parse(await fs.readFile(dataPath, 'utf8'))
const expected = new Set()
const missing = []
const optionalMissing = []
const written = []
const manifest = {}

await fs.mkdir(imgRoot, { recursive: true })

async function exists(file) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

// Un alias est un nom de fichier explicite déclaré dans stops.json.
// Aucune correspondance approximative par mois : elle avait classé une photo
// d'octobre 2025 dans octobre 2026.
async function resolveSource(stop, photo) {
  const candidates = [photo.file, ...(photo.aliases || [])]
  for (const name of candidates) {
    const inFolder = path.join(photosRoot, stop.id, name)
    if (await exists(inFolder)) return inFolder
    const atRoot = path.join(photosRoot, name)
    if (await exists(atRoot)) return atRoot
  }
  return null
}

for (let s = 0; s < stops.length; s++) {
  const stop = stops[s]
  const dir = path.join(photosRoot, stop.id)
  const outDir = path.join(imgRoot, stop.id)
  await fs.mkdir(outDir, { recursive: true })
  manifest[stop.id] = {}

  for (let p = 0; p < stop.photos.length; p++) {
    const photo = stop.photos[p]
    const base = `${String(s + 1).padStart(2, '0')}-${String(p + 1).padStart(2, '0')}`
    const src = await resolveSource(stop, photo)

    if (!src) {
      ;(photo.optional ? optionalMissing : missing).push(`${stop.id}/${photo.file}`)
      continue
    }

    // Orientation EXIF d'abord, puis miroir, puis cadrage optionnel.
    const rotated = await sharp(src, { failOn: 'none' }).rotate().toBuffer()
    let pipe = sharp(rotated)
    if (photo.flipX) pipe = pipe.flop()

    const meta = await pipe.metadata()
    if (photo.zoom && photo.zoom > 1) {
      const w = Math.max(1, Math.round(meta.width / photo.zoom))
      const h = Math.max(1, Math.round(meta.height / photo.zoom))
      const [fxRaw, fyRaw] = String(photo.focus || '50% 50%').split(' ')
      const fx = Number.parseFloat(fxRaw) / 100 || 0.5
      const fy = Number.parseFloat(fyRaw) / 100 || 0.5
      const left = Math.max(0, Math.min(meta.width - w, Math.round((meta.width - w) * fx)))
      const top = Math.max(0, Math.min(meta.height - h, Math.round((meta.height - h) * fy)))
      pipe = pipe.extract({ left, top, width: w, height: h })
    }

    const relBase = `img/${stop.id}/${base}`
    manifest[stop.id][photo.file] = {
      thumb: `${relBase}-600.webp`,
      full: `${relBase}-1600.webp`,
      alt: photo.alt || ''
    }

    for (const width of [600, 1600]) {
      const out = path.join(outDir, `${base}-${width}.webp`)
      await pipe
        .clone()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toFile(out)
      expected.add(path.relative(imgRoot, out).replace(/\\/g, '/'))
      written.push(`${String(s + 1).padStart(2, '0')}/${base}-${width}.webp`)
    }
  }
}

// Liste blanche : tout fichier présent mais non attendu est supprimé.
expected.add('manifest.json')
expected.add('intro.jpg')
expected.add('fond.jpg')
expected.add('bouquet.webp')
expected.add('pere-noel.jpg')
expected.add('why-fond.webp')
expected.add('why-mage.webp')
for (const stop of stops) {
  expected.add(`fonds/${stop.id}.webp`)
  expected.add(`silhouettes/${stop.id}.webp`)
}
expected.add('silhouettes/download.webp')
expected.add('silhouettes/download.jpg')
expected.add('silhouettes/download.png')
expected.add('silhouettes/walk.webp')

async function sweep(dir) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await sweep(full)
      const rest = await fs.readdir(full)
      if (rest.length === 0) await fs.rmdir(full)
    } else {
      const rel = path.relative(imgRoot, full).replace(/\\/g, '/')
      if (!expected.has(rel)) {
        await fs.rm(full)
        console.log(`  > retiré (hors liste blanche) : ${rel}`)
      }
    }
  }
}
await sweep(imgRoot)

const manifestPath = path.join(imgRoot, 'manifest.json')
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8')

console.log(`Images générées : ${written.length}`)
if (missing.length) {
  console.log(`Photos ★ absentes (à déposer dans photos/) :`)
  for (const m of missing) console.log(`  - ${m}`)
}
if (optionalMissing.length) {
  console.log(`Photos ○ absentes (ignorées, optionnelles) : ${optionalMissing.length}`)
}
console.log('Aucune photo marquée ✗ n est lue par ce script.')
