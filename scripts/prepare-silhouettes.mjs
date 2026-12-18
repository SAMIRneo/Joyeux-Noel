import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const stops = JSON.parse(await fs.readFile(path.join(root, 'src', 'data', 'stops.json'), 'utf8'))
const dir = path.join(root, 'public', 'img', 'silhouettes')
await fs.mkdir(dir, { recursive: true })

let sheet = null
const candidates = [
  path.join(root, 'photos', 'silhouettes.jpg'),
  path.join(root, 'photos', 'silhouettes.png'),
  path.join(root, 'photos', 'silhouettes.webp'),
  path.join(dir, 'download.webp'),
  path.join(dir, 'download.jpg'),
  path.join(dir, 'download.png')
]
for (const candidate of candidates) {
  try {
    await fs.access(candidate)
    sheet = candidate
    break
  } catch {
    /* recherche suivante */
  }
}
if (!sheet) {
  console.log('Planche absente : dépose photos/silhouettes.jpg (grille 6 x 6).')
  process.exit(0)
}

const { data, info } = await sharp(sheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const cw = Math.floor(info.width / 6)
const ch = Math.floor(info.height / 6)

// Une pose par mois : [ligne, colonne] dans la planche 6 x 6.
const cells = [
  [0, 4], // oct. 2025  — première discussion
  [0, 2], // nov. 2025  — on se rapproche
  [1, 1], // déc. 2025  — premier rendez-vous, main dans la main
  [1, 0], // janv. 2026 — on se rapproche
  [2, 3], // fév. 2026  — baiser
  [2, 4], // mars 2026  — étreinte, couple officiel
  [3, 3], // avr. 2026  — danse, bonheur
  [3, 1], // mai 2026   — sous la pluie
  [2, 1], // juin 2026  — front contre front
  [0, 0], // juil. 2026 — séparés, le fil se sépare
  [0, 1], // août 2026  — proches mais séparés
  [1, 2], // sept. 2026 — les mains se rejoignent
  [4, 0], // oct. 2026  — banc d'Halloween
  [5, 0], // nov. 2026  — étreinte folle
  [4, 4]  // déc. 2026  — enlacés au balcon
]

for (let i = 0; i < stops.length; i++) {
  const [row, col] = cells[i]
  const pixels = Buffer.alloc(cw * ch * 4)
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const sx = col * cw + x
      const sy = row * ch + y
      const si = (sy * info.width + sx) * 4
      const di = (y * cw + x) * 4
      const r = data[si]
      const g = data[si + 1]
      const b = data[si + 2]
      const light = (r + g + b) / 3
      // Fond crème transparent, silhouette noire conservée avec un anti-aliasing doux.
      const alpha = Math.max(0, Math.min(255, Math.round((245 - light) * 3.2)))
      pixels[di] = 14
      pixels[di + 1] = 12
      pixels[di + 2] = 20
      pixels[di + 3] = alpha
    }
  }
  await sharp(pixels, { raw: { width: cw, height: ch, channels: 4 } })
    .webp({ quality: 90, effort: 4 })
    .toFile(path.join(dir, `${stops[i].id}.webp`))
}

// Pose de marche utilisée pendant les transitions de mois.
{
  const [row, col] = [1, 1]
  const pixels = Buffer.alloc(cw * ch * 4)
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = ((row * ch + y) * info.width + col * cw + x) * 4
      const di = (y * cw + x) * 4
      const light = (data[si] + data[si + 1] + data[si + 2]) / 3
      pixels[di] = 14
      pixels[di + 1] = 12
      pixels[di + 2] = 20
      pixels[di + 3] = Math.max(0, Math.min(255, Math.round((245 - light) * 3.2)))
    }
  }
  await sharp(pixels, { raw: { width: cw, height: ch, channels: 4 } })
    .webp({ quality: 90, effort: 4 })
    .toFile(path.join(dir, 'walk.webp'))
}

console.log(`Silhouettes générées : ${stops.length + 1}`)
