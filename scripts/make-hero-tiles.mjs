// גרסאות קטנות (500px) לאריחי ההירו: עיצובי שולחן מ-img/stock ועוד כמה מוצרים מהקטלוג.
// node scripts/make-hero-tiles.mjs
import sharp from 'sharp'
import fs from 'fs'
fs.mkdirSync('public/img/tiles', { recursive: true })
const stock = fs.readdirSync('public/img/stock').filter((f) => f.endsWith('.webp'))
for (const f of stock) await sharp('public/img/stock/' + f).resize({ width: 500, height: 625, fit: 'cover' }).webp({ quality: 72 }).toFile('public/img/tiles/' + f)
const items = JSON.parse(fs.readFileSync('src/data/items.json', 'utf8')).items
for (const c of ['M-017', 'M-020', 'M-035', 'M-064', 'M-012', 'M-067']) {
  const it = items.find((i) => i.code === c)
  await sharp('public/' + it.images[0]).resize({ width: 500, height: 625, fit: 'contain', background: '#ffffff' }).webp({ quality: 74 }).toFile(`public/img/tiles/${c}.webp`)
}
for (const f of fs.readdirSync('public/img/tiles')) console.log(f, Math.round(fs.statSync('public/img/tiles/' + f).size / 1024) + 'KB')
