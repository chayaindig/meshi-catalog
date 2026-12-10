import { useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'motion/react'
import { CAROUSEL } from '../../data/media'
import { Link, Title, Arrow } from '../../ui'

const TILT = [-3, 2.2, -1.4, 3, -2.4, 1.6, -3.2, 2.6, -1.8, 1.2]
const SPEED = 0.045 // פיקסלים לאלפית שנייה

// קרוסלת פולרואידים שזזה כל הזמן. עוצרת בריחוף, אפשר לגרור באצבע או בעכבר
export default function Carousel() {
  const still = useReducedMotion()
  const track = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const [hold, setHold] = useState(false)
  const drag = useRef<{ x0: number; v0: number; moved: boolean } | null>(null)

  const wrap = (v: number) => {
    const half = (track.current?.scrollWidth ?? 0) / 2
    if (!half) return v
    while (v <= -half) v += half
    while (v > 0) v -= half
    return v
  }
  useAnimationFrame((_, dt) => {
    if (still || hold || drag.current) return
    x.set(wrap(x.get() - SPEED * Math.min(dt, 50)))
  })

  const list = [...CAROUSEL, ...CAROUSEL]
  return (
    <section className="screen relative py-14 md:py-16 overflow-clip" aria-label="השראה מהשולחן">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-4 md:px-10 mb-6 md:mb-10">
        <Title text="השראה|מהשולחן" />
        <Link to="/catalog" className="btn btn-solid w-fit">לכל הקטלוג <Arrow /></Link>
      </div>
      <div dir="ltr" className="cursor-grab active:cursor-grabbing select-none touch-pan-y"
        onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onPointerDown={(e) => { drag.current = { x0: e.clientX, v0: x.get(), moved: false }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x0; if (Math.abs(dx) > 4) d.moved = true; x.set(wrap(d.v0 + dx)) }}
        onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
        <motion.div ref={track} style={{ x }} className="flex w-max py-6 md:py-8">
          {list.map(([src, cap], i) => (
            <figure key={i} aria-hidden={i >= CAROUSEL.length ? true : undefined}
              style={{ rotate: `${TILT[i % TILT.length]}deg` }}
              className={`group shrink-0 w-[13rem] md:w-[17.5rem] mx-3 md:mx-5 bg-[#faf8f3] p-2 md:p-2.5 pb-3 md:pb-4 shadow-[0_10px_26px_rgba(28,26,23,.17)] transition-transform duration-500 hover:!rotate-0 hover:-translate-y-2 ${i % 2 ? 'mt-8' : ''}`}>
              <div className="overflow-hidden">
                <img src={src} alt={cap} loading="lazy" decoding="async" draggable={false}
                  className="w-full aspect-[4/5] object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
              </div>
              <figcaption dir="rtl" className="mt-2.5 text-note text-muted text-center">{cap}</figcaption>
            </figure>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
