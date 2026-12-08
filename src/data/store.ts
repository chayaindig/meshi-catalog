import { BASE } from '../lib/base'
import raw from './items.json'
import { META } from './meta'
import { useSyncExternalStore } from 'react'

export type Variant = { label: string; dims: string }
export type Item = { code: string; name: string; type: string; material: string; color: string; variants: Variant[]; images: string[]; needsCompletion: boolean }

export const ITEMS: Item[] = (raw.items as Item[]).map((i) => {
  const m = META[i.code]
  return m ? { ...i, name: m[0], type: m[1], material: m[2], color: m[3] } : { ...i, name: i.name || 'פריט ' + i.code }
})

// תוכן האתר. יעבור ל-site_content בפאנל. TODO טלפון, וואטסאפ ומייל אמיתיים (חסר מהלקוח)
export const SITE = {
  whatsapp: '972500000000',
  phone: '050-000-0000',
  email: 'hello@meshi.co.il',
  instagram: 'meshi.events',
  area: 'השכרה באזור ירושלים, מודיעין והסביבה. עיצוב והפקה גם רחוק יותר.',
  hours: 'ראשון עד שישי, בתיאום מראש. אין פעילות בשבת.',
  pickup: 'איסוף עצמי מהמחסן בגבעון החדשה.',
  // גלריית "אירועים שעיצבנו": מוצגת רק כשהדגל דולק ויש תמונות אמיתיות של משי ב-GALLERY
  showGallery: false,
}
// תמונות אירועים אמיתיות בלבד: [נתיב, כיתוב "{סוג האירוע}, {מקום}"]. יעבור ל-gallery_images
export const GALLERY: [string, string][] = []
export const MOOD = ['barmitzvah', 'blackgold', 'greek', 'rustic', 'modern', 'colorful', 'batmitzvah', 'blacksilver'].map((n) => `img/mood/${n}-square.webp`)

// סל הבקשה, נשמר בדפדפן
export type Line = { code: string; variant: number; qty: number }
const KEY = 'meshi-request'
let lines: Line[] = JSON.parse(localStorage.getItem(KEY) || '[]')
const subs = new Set<() => void>()
const emit = () => { localStorage.setItem(KEY, JSON.stringify(lines)); subs.forEach((f) => f()) }
export const cart = {
  add(code: string, variant: number, qty: number) {
    const f = lines.find((l) => l.code === code && l.variant === variant)
    lines = f ? lines.map((l) => (l === f ? { ...l, qty: l.qty + qty } : l)) : [...lines, { code, variant, qty }]
    emit()
  },
  set(i: number, qty: number) { lines = qty < 1 ? lines.filter((_, j) => j !== i) : lines.map((l, j) => (j === i ? { ...l, qty } : l)); emit() },
  clear() { lines = []; emit() },
}
export const useCart = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => lines)

// ניווט פשוט
const navSubs = new Set<() => void>()
export const go = (url: string) => { history.pushState(null, '', BASE + url.replace(/^\//, '')); navSubs.forEach((f) => f()); }
window.addEventListener('popstate', () => navSubs.forEach((f) => f()))
export const useLocation = () => useSyncExternalStore((f) => (navSubs.add(f), () => navSubs.delete(f)), () => '/' + location.pathname.slice(BASE.length) + location.search)
