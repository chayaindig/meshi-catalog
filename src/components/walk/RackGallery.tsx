import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CAROUSEL } from '../../data/media'

// תיק העבודות: מדף תמונות. התמונה במרכז ישרה, והשכנות מסובבות את הקצה החיצוני אל הצופה.
// רקע קבוע (לא זז). זז רק מלחיצה, מקלדת או גרירה. לחיצה על התמונה שבמרכז מגדילה אותה.
const SLIDES = CAROUSEL.map(([src, alt]) => ({ src, alt }))
const N = SLIDES.length
const ROTATE = 44, DEPTH = 0.6, FALLOFF = 0.56, FADE = 0.1, GAP = 0.05

const wrap = (i: number) => ((Math.round(i) % N) + N) % N

export default function RackGallery({ poster }: { poster: string }) {
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const btns = useRef<(HTMLButtonElement | null)[]>([])
  const pos = useRef(0), target = useRef(0), raf = useRef(0), last = useRef(0)
  const [cur, setCur] = useState(0)
  const [big, setBig] = useState<number | null>(null)
  const [w, setW] = useState(300)
  const reduced = useRef(false)

  const paint = useCallback(() => {
    const W = w, pitch = W * (1 + GAP), flat = reduced.current
    for (let i = 0; i < N; i++) {
      const el = cards.current[i]; if (!el) continue
      let o = (((i - pos.current) % N) + N) % N
      if (o > N / 2) o -= N
      const d = Math.abs(o), ramp = Math.pow(d, FALLOFF)
      const x = -o * pitch
      const tilt = Math.min(ROTATE * ramp, 82) * Math.sign(x)
      const edge = Math.min(1, Math.max(0, N / 2 - d))
      const op = Math.max(0, 1 - FADE * d) * edge
      el.style.transform = flat
        ? `translateX(calc(-50% + ${x}px))`
        : `translateX(calc(-50% + ${x}px)) translateZ(${-DEPTH * W * ramp}px) rotateY(${-tilt}deg)`
      el.style.opacity = String(op)
      el.style.zIndex = String(100 - Math.round(d))
      const b = btns.current[i]; if (b) b.tabIndex = op < 0.2 ? -1 : 0
    }
    const c = wrap(pos.current)
    setCur((p) => (p === c ? p : c))
  }, [w])

  const step = useCallback((t: number) => {
    const dt = last.current ? t - last.current : 16.667
    last.current = t
    const rem = target.current - pos.current
    if (Math.abs(rem) < 0.0004) { pos.current = target.current; paint(); raf.current = 0; last.current = 0; return }
    pos.current += rem * (1 - Math.pow(0.84, dt / 16.667))
    paint()
    raf.current = requestAnimationFrame(step)
  }, [paint])

  const settle = useCallback((t: number) => {
    target.current = t
    if (reduced.current) { pos.current = t; paint(); return }
    if (!raf.current) { last.current = 0; raf.current = requestAnimationFrame(step) }
  }, [paint, step])

  const go = (k: number) => settle(Math.round(target.current) + k)

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => { reduced.current = mq.matches; setW(innerWidth < 768 ? 220 : 300) }
    f(); addEventListener('resize', f); mq.addEventListener('change', f)
    return () => { removeEventListener('resize', f); mq.removeEventListener('change', f); cancelAnimationFrame(raf.current) }
  }, [])
  useEffect(() => { paint() }, [paint])

  useEffect(() => {
    if (big === null) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setBig(null) }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [big])

  // גרירה: ימינה מקדמת (מביאה את התמונות שמשמאל)
  const drag = useRef<{ x: number; p: number; lx: number; lt: number; v: number; moved: boolean } | null>(null)
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    cancelAnimationFrame(raf.current); raf.current = 0
    drag.current = { x: e.clientX, p: pos.current, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false }
  }
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current; if (!g) return
    if (!g.moved && Math.abs(e.clientX - g.x) < 4) return
    if (!g.moved) { g.moved = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
    const pitch = w * (1 + GAP), dt = e.timeStamp - g.lt
    if (dt > 0) g.v = ((e.clientX - g.lx) / pitch) / (dt / 1000)
    g.lx = e.clientX; g.lt = e.timeStamp
    pos.current = g.p + (e.clientX - g.x) / pitch
    target.current = pos.current
    paint()
  }
  const onUp = () => {
    const g = drag.current; drag.current = null
    if (!g) return
    if (g.moved) settle(Math.round(pos.current + Math.max(-2, Math.min(2, g.v * 0.18))))
    else if (Math.abs(pos.current - target.current) > 0.0004) settle(Math.round(target.current))
  }
  const onCard = (i: number) => {
    if (drag.current?.moved) return
    let o = (((i - target.current) % N) + N) % N
    if (o > N / 2) o -= N
    o = Math.round(o)
    if (o === 0) setBig(i)
    else go(o)
  }

  return (
    <section className="rk" aria-labelledby="rk-h">
      <img src={poster} alt="" className="walk-media rk-bg" />
      <span className="walk-shade rk-shade" aria-hidden="true" />
      <h2 id="rk-h" className="walk-h rk-h"><span className="walk-thin">אירועים</span><span className="walk-heavy">שעיצבנו.</span></h2>
      <div className="rk-ctrl">
        <button type="button" className="walk-btn walk-btn-ghost" onClick={() => go(-1)}><span>הקודם</span></button>
        <button type="button" className="walk-btn walk-btn-ghost" onClick={() => go(1)}><span>הבא</span></button>
      </div>
      <div className="rk-rack" role="region" aria-roledescription="carousel" aria-label="תמונות מאירועים שעיצבנו" tabIndex={0}
        style={{ ['--w' as string]: `${w}px` }}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(1) } else if (e.key === 'ArrowRight') { e.preventDefault(); go(-1) } }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {SLIDES.map((s, i) => (
          <div key={s.src} className="rk-card" ref={(el) => { cards.current[i] = el }}>
            <img src={s.src} alt="" draggable={false} />
            <button type="button" className="rk-hit" ref={(el) => { btns.current[i] = el }}
              aria-label={i === cur ? `הגדלת התמונה: ${s.alt}` : `${s.alt}, תמונה ${i + 1} מתוך ${N}`}
              aria-current={i === cur ? 'true' : undefined} onClick={() => onCard(i)} />
          </div>
        ))}
      </div>
      <div className="rk-cap" aria-live="polite">
        <p key={cur} className="rk-name"><span className="rk-dot" aria-hidden="true" />{SLIDES[cur].alt}</p>
        <p className="rk-n" dir="ltr">{cur + 1} / {N}</p>
      </div>
      {big !== null && createPortal(
        <div className="ring-big" role="dialog" aria-modal="true" aria-label={SLIDES[big].alt} onClick={() => setBig(null)}>
          <img src={SLIDES[big].src} alt={SLIDES[big].alt} />
          <p>{SLIDES[big].alt}</p>
          <button type="button" className="walk-btn walk-btn-ghost" autoFocus onClick={() => setBig(null)}>סגירה</button>
        </div>,
        document.body,
      )}
    </section>
  )
}
