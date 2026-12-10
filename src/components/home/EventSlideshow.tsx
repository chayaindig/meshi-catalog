import { useEffect, useRef, useState } from 'react'
import { BASE } from '../../lib/base'
import { SITE } from '../../data/store'
import { Link, Arrow } from '../../ui'

// ANIMTD: clip-slideshow-thumbs. "אירועים שעיצבנו": האירוע הכחול במערה. תמונה חדשה נפתחת בעיגול מנקודת הממוזערת.
const r = (n: string) => `${BASE}img/real/real-${n}.webp`
const SLIDES = [
  { src: r('blue-lamps'), alt: 'שולחן במערה עם אהילים כחולים ופמוטים', caption: 'אהילים כחולים במערה' },
  { src: r('blue'), alt: 'סידורי הורטנזיות כחולות על שולחן ארוך', caption: 'הורטנזיות כחולות' },
  { src: r('blue-candelabra'), alt: 'קנדלברות זכוכית על שולחן כחול', caption: 'קנדלברות זכוכית' },
  { src: r('cave'), alt: 'שולחן ארוך ערוך בתוך מערה מוארת', caption: 'שולחן ארוך במערה' },
]
const INTERVAL = 5000
const pad = (k: number) => String(k + 1).padStart(2, '0')

export default function EventSlideshow() {
  const n = SLIDES.length
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  const [layers, setLayers] = useState<{ base: number; top: number | null }>({ base: 0, top: null })
  const [paused, setPaused] = useState(false)
  const [still, setStill] = useState(false)
  const [live, setLive] = useState(false)
  const [cycle, setCycle] = useState(0)
  const fig = useRef<HTMLElement>(null)
  const topImg = useRef<HTMLDivElement>(null)
  const thumbs = useRef<(HTMLButtonElement | null)[]>([])
  const anim = useRef<Animation[]>([])
  const hold = useRef({ hover: false, focus: false, hidden: false })
  const elapsed = useRef(0)
  const iRef = useRef(0)

  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)').matches
    setStill(m); if (m) setPaused(true)
    SLIDES.forEach((s) => { const im = new Image(); im.src = s.src })
  }, [])

  const go = async (j: number, user = false) => {
    if (j === iRef.current) return
    anim.current.forEach((a) => a.finish())
    const from = iRef.current
    iRef.current = j
    setPrev(from); setI(j); setLive(user || paused)
    elapsed.current = 0; setCycle((c) => c + 1)
    const f = fig.current, t = thumbs.current[j]
    if (still || !f || !t) { setLayers({ base: j, top: null }); return }
    const im = new Image(); im.src = SLIDES[j].src
    try { await im.decode() } catch { /* ממשיכים גם בלי decode */ }
    setLayers({ base: from, top: j })
    requestAnimationFrame(() => {
      const layer = topImg.current
      if (!layer) return
      const fr = f.getBoundingClientRect(), tr = t.getBoundingClientRect()
      const tx = tr.left + tr.width / 2 - fr.left, ty = tr.top + tr.height / 2 - fr.top
      const R = Math.max(...[[0, 0], [fr.width, 0], [0, fr.height], [fr.width, fr.height]].map(([x, y]) => Math.hypot(x - tx, y - ty)))
      const a1 = layer.animate([{ clipPath: `circle(0px at ${tx}px ${ty}px)` }, { clipPath: `circle(${R}px at ${tx}px ${ty}px)` }], { duration: 900, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' })
      const a2 = (layer.firstElementChild as HTMLElement).animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' })
      anim.current = [a1, a2]
      a1.onfinish = () => { setLayers({ base: j, top: null }); a1.cancel() }
    })
  }

  // שעון מצטבר: עצירה ממשיכה מאותה נקודה
  useEffect(() => {
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const h = hold.current
      const run = !paused && !still && !h.hover && !h.focus && !document.hidden
      if (run) {
        elapsed.current += t - last
        if (elapsed.current >= INTERVAL) go((iRef.current + 1) % n)
      }
      last = t
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, still])

  const ringPaused = paused || still
  return (
    <section className="cs screen" aria-roledescription="קרוסלה" aria-label="אירועים שעיצבנו"
      onPointerEnter={() => { hold.current.hover = true; document.querySelector('.cs')?.classList.add('is-hold') }}
      onPointerLeave={() => { hold.current.hover = false; document.querySelector('.cs')?.classList.remove('is-hold') }}
      onFocus={() => { hold.current.focus = true }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) hold.current.focus = false }}>
      <div className="cs-head">
        <h2 className="cs-title">אירועים שעיצבנו</h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link to="/catalog" className="btn btn-solid">לקטלוג הציוד <Arrow /></Link>
          <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noreferrer" className="link">עוד אירועים באינסטגרם</a>
        </div>
      </div>
      <div className="cs-col">
        <figure ref={fig} className="cs-fig">
          <div className="cs-layer" style={{ zIndex: 1 }}><img src={SLIDES[layers.base].src} alt={layers.top === null ? SLIDES[layers.base].alt : ''} aria-hidden={layers.top !== null || undefined} /></div>
          {layers.top !== null && <div ref={topImg} className="cs-layer" style={{ zIndex: 2, clipPath: 'circle(0px at 50% 100%)' }}><img src={SLIDES[layers.top].src} alt={SLIDES[layers.top].alt} /></div>}
        </figure>
        <div className="cs-capline" aria-live={live ? 'polite' : 'off'}>
          <span className="cs-win">
            {prev !== null && !still && <span key={'o' + prev + i} className="cs-out" aria-hidden="true">{SLIDES[prev].caption}</span>}
            <span key={'i' + i} className={still ? '' : 'cs-in'}>{SLIDES[i].caption}</span>
          </span>
          <span className="cs-win cs-count" dir="ltr"><span key={'c' + i} className={still ? '' : 'cs-in'}>{pad(i)} / {pad(n - 1)}</span></span>
        </div>
        <div className="cs-thumbs">
          {SLIDES.map((s, k) => (
            <div key={s.src} className="cs-cell">
              {k === i && !still && (
                <svg key={cycle} className={`cs-ring ${ringPaused ? 'is-paused' : ''}`} viewBox="0 0 92 92" aria-hidden="true">
                  <circle cx="46" cy="46" r="43" className="cs-track" /><circle cx="46" cy="46" r="43" className="cs-prog" />
                </svg>
              )}
              <button ref={(el) => { thumbs.current[k] = el }} type="button" className="cs-thumb" aria-label={`תמונה ${k + 1}: ${s.caption}`} aria-current={k === i ? 'true' : undefined}
                onClick={() => go(k, true)}><img src={s.src} alt="" loading="lazy" decoding="async" /></button>
            </div>
          ))}
          <button type="button" className="cs-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'הפעלת המעבר האוטומטי' : 'עצירת המעבר האוטומטי'}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="M8 5l11 7-11 7z" /> : <path d="M9 6v12M15 6v12" />}</svg>
          </button>
        </div>
      </div>
    </section>
  )
}
