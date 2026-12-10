import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'

// סצנה נעוצה: הווידאו מתקדם עם הגלילה, כאילו הולכים בתוך האירוע.
// בטלפון ובתנועה מופחתת אין גלילה של הווידאו: בטלפון הוא מתנגן לבד בלולאה, ובתנועה מופחתת רואים רק תמונה.
export function Scene({ src, poster, len = 3, label, children }: { src: string; poster: string; len?: number; label: string; children: (p: MotionValue<number>) => React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [mode, setMode] = useState<'scrub' | 'loop' | 'still'>('scrub')

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setMode('still')
    else if (matchMedia('(max-width: 767px)').matches) setMode('loop')
  }, [])

  useEffect(() => {
    const v = vid.current
    if (!v || mode !== 'scrub') return
    let raf = 0, cur = 0, run = false
    const tick = () => {
      const d = v.duration || 0
      if (d) {
        const target = Math.min(p.get(), .999) * d
        cur += (target - cur) * .18
        if (Math.abs(v.currentTime - cur) > .015) v.currentTime = cur
      }
      raf = run ? requestAnimationFrame(tick) : 0
    }
    const io = new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run && !raf) raf = requestAnimationFrame(tick) })
    if (ref.current) io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [mode, p])

  return (
    <section ref={ref} className="walk-scene" style={{ height: mode === 'scrub' ? `${len * 100}svh` : undefined }} aria-label={label}>
      <div className="walk-stage">
        {mode === 'still'
          ? <img src={poster} alt="" className="walk-media" />
          : <video ref={vid} className="walk-media" src={src} poster={poster} muted playsInline preload="auto" aria-hidden="true"
              {...(mode === 'loop' ? { autoPlay: true, loop: true } : {})} />}
        <span className="walk-shade" aria-hidden="true" />
        {children(p)}
      </div>
    </section>
  )
}

// טקסט שנכנס מטשטוש לחדות ויוצא בחזרה, לפי מיקום הגלילה בתוך הסקשן
export function Beat({ p, r, className = '', children }: { p: MotionValue<number>; r: [number, number, number, number]; className?: string; children: React.ReactNode }) {
  // כשהטווח מתחיל ב-0,0 הטקסט גלוי כבר בתחילת הסצנה
  const first = r[0] === r[1]
  const inp = first ? [r[1], r[2], r[3]] : r
  const opacity = useTransform(p, inp, first ? [1, 1, 0] : [0, 1, 1, 0])
  const y = useTransform(p, inp, first ? [0, 0, -40] : [40, 0, 0, -40])
  const blur = useTransform(p, inp, first ? [0, 0, 12] : [12, 0, 0, 12])
  const filter = useTransform(blur, (b) => `blur(${b}px)`)
  return <motion.div className={`walk-beat ${className}`} style={{ opacity, y, filter }}>{children}</motion.div>
}
