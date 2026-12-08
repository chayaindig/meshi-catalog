import { BASE } from './lib/base'
import { useState, useSyncExternalStore } from 'react'
import { go, SITE } from './data/store'
import StaggeredText from './components/StaggeredText'

export function Link({ to, className, children, ...rest }: { to: string; className?: string; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...rest} href={BASE + to.replace(/^\//, '')} className={className} onClick={(e) => { e.preventDefault(); go(to); window.scrollTo(0, 0) }}>{children}</a>
}

// גלילה לעוגן בדף הבית, גם כשנמצאים בקטלוג
export function Anchor({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={`${BASE}#${id}`} className={className} onClick={(e) => {
      e.preventDefault()
      if (location.pathname !== BASE) go('/#' + id)
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
    }}>{children}</a>
  )
}

// לוגו: public/logo-mark.svg (רק "משי", לכותרת) ו-public/logo.svg (המלא, לפוטר).
// מחליפים את הקבצים בלי שינוי קוד. אם קובץ חסר, מוצג סימן טקסט.
export function Logo({ big }: { big?: boolean }) {
  const [ok, setOk] = useState(true)
  const alt = 'משי עיצובים, השכרת עיצובים והפקת אירועים'
  if (ok) {
    return <img src={big ? BASE + 'logo.svg' : BASE + 'logo-mark.svg'} alt={alt} onError={() => setOk(false)} className={big ? 'h-28 md:h-32 w-auto' : 'h-10 w-auto'} />
  }
  return (
    <span className="inline-flex flex-col leading-none" role="img" aria-label={alt}>
      <span className={`font-serif italic ${big ? 'text-6xl' : 'text-[1.9rem]'}`}>משי</span>
      <span className={`${big ? 'text-note mt-2' : 'text-[.6rem] mt-0.5'} tracking-wide whitespace-nowrap`}>השכרת עיצובים | הפקת אירועים</span>
    </span>
  )
}

export function Qty({ value, set, small }: { value: number; set: (n: number) => void; small?: boolean }) {
  const h = small ? 'h-9' : 'h-11'
  return (
    <div className={`flex items-center border ln ${h} shrink-0`}>
      <button type="button" aria-label="הפחתה" className="group/q w-10 md:w-8 h-full grid place-items-center hover:bg-ink/5" onClick={() => set(Math.max(1, value - 1))}><Icon name="minus" className="w-5 h-5 transition-transform group-active/q:scale-90" /></button>
      <input aria-label="כמות" inputMode="numeric" value={value} onChange={(e) => set(Math.max(1, +e.target.value.replace(/\D/g, '') || 1))} className="w-9 h-full text-center bg-transparent text-note outline-none" />
      <button type="button" aria-label="הוספה" className="group/q w-10 md:w-8 h-full grid place-items-center hover:bg-ink/5" onClick={() => set(value + 1)}><Icon name="plus" className="w-5 h-5 transition-transform group-active/q:scale-90" /></button>
    </div>
  )
}

export const wa = (text?: string) => `https://wa.me/${SITE.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}`

// פתיחת סל הבקשה מכל מקום
export const openRequest = () => window.dispatchEvent(new Event('open-request'))

// הודעה קופצת אחרי הוספה לבקשה
let toast: { id: number; text: string } | null = null
const tSubs = new Set<() => void>()
let timer = 0
export function showToast(text: string) {
  toast = { id: Date.now(), text }
  tSubs.forEach((f) => f())
  clearTimeout(timer)
  timer = window.setTimeout(() => { toast = null; tSubs.forEach((f) => f()) }, 3200)
}
export function Toast() {
  const t = useSyncExternalStore((f) => (tSubs.add(f), () => tSubs.delete(f)), () => toast)
  return (
    <div aria-live="polite" className="fixed z-50 bottom-22 inset-x-4 sm:bottom-6 sm:inset-x-auto sm:left-6 sm:w-96 pointer-events-none">
      {t && (
        <div key={t.id} className="pointer-events-auto bg-ink text-cream px-4 py-3 flex items-center justify-between gap-4 text-note shadow-[0_10px_30px_rgba(28,26,23,.25)]">
          <span>{t.text}</span>
          <button onClick={openRequest} className="link whitespace-nowrap hover:text-rose">לצפייה בבקשה</button>
        </div>
      )}
    </div>
  )
}

// כותרת אזור: נכנסת שורה אחרי שורה כשמגיעים אליה. "|" מפריד בין שורות
export function Title({ text, as = 'h2', className = '' }: { text: string; as?: 'h1' | 'h2'; className?: string }) {
  return (
    <>
      <StaggeredText as={as} text={text} separator="|" segmentBy="lines" blur={false} delay={110} duration={0.7}
        direction="bottom" easing="easeOut"
        className={`font-display font-black text-title ${className}`} />
    </>
  )
}

// אייקון מהסט האחיד public/icons/set (Magnific) כמסכה, כך שהוא מקבל את צבע הטקסט
export type IconName = 'arrow-left' | 'arrow-right' | 'bag' | 'calendar' | 'candle' | 'clock' | 'close' | 'copy' | 'filter' | 'flower' | 'grid' | 'instagram' | 'lamp' | 'list' | 'mail' | 'minus' | 'phone' | 'pickup' | 'pin' | 'plus' | 'search' | 'share' | 'sparkle' | 'whatsapp'
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const url = `url(${BASE}icons/set/${name}.svg)`
  return <span aria-hidden="true" className={`icon ${className}`} style={{ WebkitMaskImage: url, maskImage: url }} />
}

// חץ קדימה (שמאלה ב-RTL) שזז בריחוף
export function Arrow({ className = 'w-4 h-4' }: { className?: string }) {
  return <Icon name="arrow-left" className={`arr ${className}`} />
}
