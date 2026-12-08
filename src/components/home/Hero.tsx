import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { HERO_TILES, HERO_PHOTO } from '../../data/media'
import HeroTiles from './HeroTiles'
import { Link, Anchor, Icon, Arrow } from '../../ui'

const ease = [0.22, 1, 0.36, 1] as const

// כוכבים: sparkle מהסט בכמה גדלים. כל אחד מנצנץ בקצב משלו וזז קצת עם העכבר לפי העומק שלו
type Star = { top: string; left: string; size: string; depth: number; delay: number; tone: string; md?: boolean }
const ROSE = 'text-[#a8786a]'
const STARS: Star[] = [
  { top: '4%', left: '13%', size: 'w-10 h-10 md:w-16 md:h-16', depth: 28, delay: 0, tone: 'text-olive-deep' },
  { top: '17%', left: '24%', size: 'w-4 h-4 md:w-6 md:h-6', depth: 12, delay: 1.2, tone: ROSE },
  { top: '0%', left: '71%', size: 'w-6 h-6 md:w-9 md:h-9', depth: 18, delay: .6, tone: ROSE },
  { top: '20%', left: '84%', size: 'w-3.5 h-3.5 md:w-5 md:h-5', depth: 8, delay: 1.8, tone: 'text-olive-deep' },
  { top: '30%', left: '6%', size: 'w-5 h-5 md:w-7 md:h-7', depth: 20, delay: 2.4, tone: ROSE, md: true },
  { top: '28%', left: '88%', size: 'w-8 h-8 md:w-12 md:h-12', depth: 32, delay: .9, tone: 'text-olive-deep', md: true },
  { top: '46%', left: '93%', size: 'w-3 h-3 md:w-4 md:h-4', depth: 10, delay: 3, tone: ROSE, md: true },
]

function Sparkle({ s, mx, my, still, i }: { s: Star; mx: MotionValue<number>; my: MotionValue<number>; still: boolean | null; i: number }) {
  const x = useTransform(mx, (v) => v * s.depth)
  const y = useTransform(my, (v) => v * s.depth)
  return (
    <motion.span aria-hidden="true" style={still ? { top: s.top, left: s.left } : { top: s.top, left: s.left, x, y }}
      className={`absolute pointer-events-none ${s.md ? 'hidden md:block' : 'block'}`}>
      <motion.span className="block"
        {...(still ? {} : {
          initial: { opacity: 0, scale: 0, rotate: -90 },
          animate: { opacity: [0, 1, .5, 1], scale: [0, 1.15, .78, 1], rotate: [-90, 0, 18, 0] },
          // בלי repeatDelay: יחד עם times הוא שובר את WAAPI בכרום (Offsets must be monotonically non-decreasing). הקצב השונה לכל כוכב בא מהמשך
          transition: { duration: 4.2 + s.delay, delay: .9 + i * .12, times: [0, .18, .6, 1], repeat: Infinity, ease: 'easeInOut' },
        })}>
        <Icon name="sparkle" className={`block ${s.size} ${s.tone}`} />
      </motion.span>
    </motion.span>
  )
}

const TILT_MS = 1700 // כמה זמן הרצפה המוטה רצה לפני שמתיישרת

// מסך צר: פחות עמודות
function useNarrow() {
  const [n, setN] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768)
  useEffect(() => {
    const m = matchMedia('(max-width: 767px)')
    const f = () => setN(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return n
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const still = !!useReducedMotion()
  const narrow = useNarrow()
  // 0 = רצפה מוטה שרצה, 1 = עמודות ישרות ומרכז פתוח
  const open = useMotionValue(still ? 1 : 0)
  const [shown, setShown] = useState(still)
  const wash = useTransform(open, [.35, 1], [0, 1])
  const ghost = useTransform(open, [.6, 1], [0, .1])
  // הטקסט נחשף לפי ההתקדמות של המעבר עצמו, לא לפי טיימר נפרד (טיימר הלך לאיבוד בטעינה מלאה)
  useMotionValueEvent(open, 'change', (v) => { if (v > .45) setShown(true) })

  useEffect(() => {
    if (still) { open.set(1); setShown(true); return }
    let stop = () => {}
    let alive = true
    // מחכים שהתמונות הקטנות ייטענו (עד 1.2 שניות), כדי שהרצפה לא תרוץ ריקה
    const ready = Promise.race([
      Promise.all(HERO_TILES.map((t) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = t.src }))),
      new Promise((r) => setTimeout(r, 1200)),
    ])
    ready.then(() => {
      if (!alive) return
      const t1 = setTimeout(() => {
        const a = animate(open, 1, { type: 'spring', stiffness: 34, damping: 15, mass: 1, restDelta: .001 })
        stop = () => a.stop()
      }, TILT_MS)
      const prev = stop
      stop = () => { prev(); clearTimeout(t1) }
    })
    return () => { alive = false; stop() }
  }, [still, open])

  // עכבר: -0.5 עד 0.5 מהמרכז, מוחלק (לכוכבים)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 })
  const my = useSpring(rawY, { stiffness: 60, damping: 18 })
  useEffect(() => {
    if (still || !matchMedia('(pointer: fine)').matches) return
    const el = ref.current
    if (!el) return
    const f = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      rawX.set((e.clientX - r.left) / r.width - .5)
      rawY.set((e.clientY - r.top) / r.height - .5)
    }
    el.addEventListener('pointermove', f)
    return () => el.removeEventListener('pointermove', f)
  }, [still, rawX, rawY])

  const enter = (d: number, y = 28) => still ? {} : {
    initial: { opacity: 0, y }, animate: shown ? { opacity: 1, y: 0 } : { opacity: 0, y }, transition: { duration: .85, delay: shown ? d : 0, ease },
  }

  return (
    <section ref={ref} className="relative isolate h-[calc(100svh-4rem)] min-h-[38rem] max-h-[62rem] overflow-clip border-b ln">
      {/* שכבה 1: רצפת אריחים מוטה שמתיישרת לעמודות */}
      <HeroTiles tiles={HERO_TILES} open={open} still={still} columns={narrow ? 4 : 9} clear={narrow ? 2 : 5} shift={narrow ? .62 : .3} />

      {/* שכבה 2: הילה שמנת במרכז, כדי שהטקסט יהיה קריא. גרדיאנט בלבד, בלי blur */}
      <motion.div aria-hidden="true" style={{ opacity: wash }}
        className="absolute inset-0 pointer-events-none [background:radial-gradient(ellipse_80%_54%_at_50%_50%,rgba(237,232,222,.98)_0%,rgba(237,232,222,.93)_60%,rgba(237,232,222,0)_100%)] md:[background:radial-gradient(ellipse_34%_62%_at_50%_52%,rgba(237,232,222,.96)_0%,rgba(237,232,222,.88)_55%,rgba(237,232,222,0)_100%)]" />

      {/* שכבה 2.5: רמיזה של שולחן מעוצב, תמונה סטטית בשקיפות נמוכה שמופיעה כשהמרכז נפתח */}
      <motion.div aria-hidden="true" style={{ opacity: ghost }}
        className="absolute inset-0 pointer-events-none [mask-image:radial-gradient(ellipse_70%_60%_at_50%_55%,#000_25%,transparent_75%)] md:[mask-image:radial-gradient(ellipse_42%_70%_at_50%_55%,#000_30%,transparent_80%)]">
        <img src={HERO_PHOTO} alt="" decoding="async" className="w-full h-full object-cover mix-blend-multiply [filter:saturate(.55)_sepia(.15)]" />
      </motion.div>

      {/* שכבה 3: המרכז. המילה הענקית, שורת המשנה, והקובייה עם ה-h1 וה-CTA */}
      <div className="absolute z-20 inset-0 flex flex-col items-center justify-center px-4 pb-6 md:pb-4 text-center">
        <div className="relative flex flex-col items-center select-none">
          <span aria-hidden="true" className="block overflow-hidden pb-[.04em]">
            <motion.span {...(still ? {} : { initial: { y: '105%' }, animate: { y: shown ? '0%' : '105%' }, transition: { duration: 1, ease } })}
              className="block font-display font-black leading-[.86] whitespace-nowrap text-ink text-[clamp(7rem,min(30vw,29svh),19rem)] tracking-[-.02em]">
              משי
            </motion.span>
          </span>
          <motion.p {...enter(.25, 14)} className="mt-2 md:mt-3 flex items-center gap-3 md:gap-4 font-display font-bold text-[1.05rem] md:text-sub whitespace-nowrap">
            <span>עיצוב והפקת אירועים</span>
            <Icon name="sparkle" className="w-4 h-4 md:w-5 md:h-5 text-olive" />
            <span className="sr-only">,</span>
            <span>השכרת&nbsp;ציוד</span>
          </motion.p>
          {shown && (
            <span aria-hidden="true" className="absolute -inset-x-16 md:-inset-x-40 -inset-y-6 pointer-events-none">
              {STARS.map((st, i) => <Sparkle key={i} s={st} i={i} mx={mx} my={my} still={still} />)}
            </span>
          )}
        </div>

        <motion.div {...enter(.45)} className="mt-5 md:mt-7 w-full max-w-[34rem] flex flex-col items-center gap-4 tex border border-[var(--line)] p-4 md:p-7 shadow-[0_18px_40px_-18px_rgba(28,26,23,.25)]">
          <h1 className="font-display font-bold text-sub max-w-[24ch]">מעצבות ומפיקות אירועים, ומשכירות את מה&nbsp;שעל&nbsp;השולחן</h1>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/catalog" className="btn btn-solid">קטלוג ציוד להשכרה <Arrow /></Link>
            <Anchor id="contact" className="btn bg-cream">יצירת קשר</Anchor>
          </div>
          <p className="text-note text-muted">בוחרים פריטים, שולחים בקשה, ואנחנו חוזרות עם זמינות&nbsp;ומחיר.</p>
        </motion.div>
      </div>
    </section>
  )
}
