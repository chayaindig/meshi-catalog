// ייבוא מוצרים מתיקיית התמונות. אפשר להריץ שוב ושוב: מוסיף רק תמונות חדשות (זיהוי לפי שם קובץ + תוכן).
// node scripts/import.mjs "<תיקיית מוצרים>"
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { execFileSync } from 'node:child_process'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SRC = process.argv[2]
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'public/products')
const DB = path.join(ROOT, 'src/data/items.json')
fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(path.dirname(DB), { recursive: true })

const db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : { items: [] }
const seenSources = new Set(db.items.map((i) => i.source))
const seenHashes = new Set(db.items.flatMap((i) => i.hashes || []))
let next = db.items.reduce((m, i) => Math.max(m, +i.code.slice(2)), 0) + 1

const hash = (buf) => crypto.createHash('sha1').update(buf).digest('hex')
const isImg = (f) => /\.(jpe?g|png|heic|webp)$/i.test(f)

// "גדול-14 קטן-10" -> [{label:'גדול', dims:'14'}...], "35:25" -> [{label:'', dims:'35/25'}]
function parseVariants(base) {
  const s = base.replace(/[״"]/g, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
  const L = /(גדול|בינוני|קטן)/
  if (!L.test(s)) return [{ label: '', dims: tidy(s) }]
  // "21 קטן 26 בינוני 30 גדול": מספר לפני התווית
  if (/^\d/.test(s)) return [...s.matchAll(/(\d+(?:\.\d+)?)\s*(גדול|בינוני|קטן)/g)].map((m) => ({ label: m[2], dims: tidy(m[1]) }))
  return s.split(/(?=גדול|בינוני|קטן)/).map((p) => p.trim()).filter(Boolean).map((p) => {
    const m = p.match(/^(גדול|בינוני|קטן)\s*(.*)$/)
    return { label: m[1], dims: tidy(m[2]) }
  })
}
function tidy(t) {
  return t
    .replace(/(\d)[a-z]$/i, '$1')
    .replace(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/, 'גובה $1 | קוטר $2')
    .replace(/גובה\s*-?\s*/g, 'גובה ')
    .replace(/פתח\s*-?\s*/g, '| פתח ')
    .replace(/^(\d+(?:\.\d+)?)(?=$| \||\s*מטר)/, 'גובה $1')
    .replace(/\s+/g, ' ')
    .trim()
}

async function addItem(sourceKey, files, variantsFrom) {
  if (seenSources.has(sourceKey)) return
  const bufs = files.map((f) => fs.readFileSync(f)).filter((b) => !seenHashes.has(hash(b)))
  if (!bufs.length) return
  const code = 'M-' + String(next++).padStart(3, '0')
  const images = []
  for (const [i, b] of bufs.entries()) {
    const name = `${code}${i ? '-' + i : ''}.webp`
    // מלבין רקע כמעט-לבן כדי שהמיזוג יעלים אותו לגמרי
    await sharp(b).rotate().resize({ width: 900, withoutEnlargement: true }).linear(1.09, 0).webp({ quality: 80 }).toFile(path.join(OUT, name))
    images.push('products/' + name)
  }
  const named = variantsFrom && !/whatsapp/i.test(variantsFrom)
  let variants = named ? parseVariants(variantsFrom) : [{ label: '', dims: '' }]
  let name = ''
  if (variants.length === 1 && variants[0].dims && !/\d/.test(variants[0].dims)) { name = variants[0].dims; variants = [{ label: '', dims: '' }] }
  db.items.push({
    code,
    name,
    type: '', material: '', color: '',
    variants,
    images,
    needsCompletion: true,
    source: sourceKey,
    hashes: bufs.map(hash),
  })
  bufs.forEach((b) => seenHashes.add(hash(b)))
  seenSources.add(sourceKey)
  console.log('+', code, sourceKey)
}

const entries = fs.readdirSync(SRC).filter((f) => !f.startsWith('.')).sort((a, b) => a.localeCompare(b, 'he'))
for (const f of entries) {
  const full = path.join(SRC, f)
  const base = f.replace(/\.[^.]+$/, '')
  if (f.endsWith('.zip')) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'meshi-'))
    execFileSync('unzip', ['-qq', '-o', full, '-d', tmp])
    const imgs = fs.readdirSync(tmp).filter(isImg).sort().map((x) => path.join(tmp, x))
    if (/whatsapp/i.test(base)) for (const im of imgs) await addItem(f + '/' + path.basename(im), [im], null)
    else await addItem(f, imgs, base)
  } else if (fs.statSync(full).isFile() && (isImg(f) || !path.extname(f))) {
    await addItem(f, [full], base)
  }
}
fs.writeFileSync(DB, JSON.stringify(db, null, 2))
console.log('items:', db.items.length)
