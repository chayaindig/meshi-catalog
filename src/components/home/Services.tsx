import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { SITE } from '../../data/store'
import { SERVICE_PHOTOS } from '../../data/media'
import { Link, Anchor, Arrow, Icon } from '../../ui'
import CatalogSpread from './CatalogSpread'

const ease = [0.22, 1, 0.36, 1] as const

type Step = { word: string; title: string; text: string; keys: string[]; link: string; to: 'contact' | 'catalog'; photos?: readonly [string, string, string] }
const STEPS: Step[] = [
  { word: 'עיצוב', title: 'עיצוב אירועים', text: 'קונספט, צבעים ועיצוב שולחנות מלא. מהרעיון הראשון ועד הנר האחרון על השולחן.', keys: ['קונספט', 'צבעים', 'עיצוב שולחנות'], link: 'לדבר על עיצוב', to: 'contact', photos: SERVICE_PHOTOS.design },
  { word: 'הפקה', title: 'הפקת אירועים', text: 'מפיקות את כל סוגי האירועים, בליווי צמוד. ספקים, לוח זמנים, וכל מה שצריך עד יום האירוע.', keys: ['ספקים', 'לוח זמנים', 'ליווי צמוד'], link: 'לדבר על הפקה', to: 'contact', photos: SERVICE_PHOTOS.production },
  { word: 'השכרה', title: 'השכרת ציוד', text: 'מרכזי שולחן, פמוטים, אגרטלים ומנורות מהמחסן שלנו. למעצבות, למפיקים וללקוחות פרטיים.', keys: ['מרכזי שולחן', 'פמוטים', 'אגרטלים', 'מנורות'], link: 'לקטלוג', to: 'catalog' },
]
// מתי כל תמונה עולה ומכסה את הקודמת (חלק מהגלילה בתוך הסקשן)
const RISE: [number, number][] = [[0, 0], [0.2, 0.4], [0.56, 0.76]]
const JUMP = [0.04, 0.47, 0.86]

// קומפוזיציה של שלוש תמונות שנשענות זו על זו. בריחוף (או בטאפ במובייל) אחת גדלה ועוברת למרכז
type Box = { left: string; top: string; width: string; height: string }
const BASE: Box[] = [
  { left: '33%', top: '5%', width: '62%', height: '72%' },
  { left: '5%', top: '11%', width: '38%', height: '43%' },
  { left: '15%', top: '57%', width: '45%', height: '38%' },
]
const CENTER: Box = { left: '11%', top: '7%', width: '78%', height: '86%' }

function Collage({ photos }: { photos: readonly string[] }) {
  const [on, setOn] = useState<number | null>(null)
  const still = useReducedMotion()
  return (
    <div className="relative w-full h-full tex-paper" onPointerLeave={(e) => e.pointerType === 'mouse' && setOn(null)}>
      {/* פס פשתן ורוד מאחור, כמו מפה שהתמונות מונחות עליה */}
      <span aria-hidden="true" className="absolute inset-y-0 left-[22%] w-[30%] bg-rose/70 [background-image:var(--weave)]" />
      {photos.map((src, i) => {
        const focus = on === i
        const box = focus ? CENTER : BASE[i]
        return (
          <motion.button key={src} type="button" tabIndex={-1} aria-hidden="true"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)}
            onClick={() => setOn(focus ? null : i)}
            initial={false}
            animate={{ ...box, opacity: on === null || focus ? 1 : .55, scale: on === null || focus ? 1 : .96 }}
            transition={still ? { duration: 0 } : { duration: .7, ease }}
            style={{ zIndex: focus ? 5 : i === 0 ? 1 : 2 + i }}
            className="absolute bg-[#faf8f3] p-1 md:p-1.5 shadow-[0_14px_34px_-10px_rgba(28,26,23,.38)] cursor-zoom-in">
            <img src={src} alt="" loading="lazy" decoding="async" draggable={false} className="w-full h-full object-cover" />
          </motion.button>
        )
      })}
      <p className="absolute bottom-2.5 left-3 md:bottom-4 md:left-5 z-10 flex items-center gap-1.5 text-note text-muted pointer-events-none">
        <Icon name="sparkle" className="w-3 h-3 text-olive" />
        <span className="hidden md:inline">רחפו על תמונה</span><span className="md:hidden">הקישו על תמונה</span>
      </p>
    </div>
  )
}

function Visual({ s }: { s: Step }) {
  if (!s.photos) return <CatalogSpread />
  return <Collage photos={s.photos} />
}

function StepText({ s }: { s: Step }) {
  return (
    <>
      <h3 className="font-display font-black text-[length:min(var(--text-display),23cqi)] leading-[.9] whitespace-nowrap">
        <span className="sr-only">{s.title}: </span><span aria-hidden="true">{s.word}</span>
      </h3>
      <p className="max-w-[38ch]">{s.text}</p>
      <ul className="flex flex-wrap gap-1.5" aria-label="מה זה כולל">
        {s.keys.map((k) => <li key={k} className="chip !h-8 bg-paper">{k}</li>)}
      </ul>
      {s.to === 'catalog'
        ? <Link to="/catalog" className="btn btn-solid w-fit">{s.link} <Arrow /></Link>
        : <Anchor id="contact" className="btn w-fit">{s.link} <Arrow /></Anchor>}
    </>
  )
}

function Frame({ i, p, enter, children }: { i: number; p: MotionValue<number>; enter: MotionValue<number>; children: React.ReactNode }) {
  const [a, b] = RISE[i]
  const next = RISE[i + 1]
  const y = useTransform(p, i ? [a, b] : [0, 1], i ? ['104%', '0%'] : ['0%', '0%'])
  const rot = useTransform(p, i ? [a, b] : [0, 1], i ? [5, 0] : [0, 0])
  // הכניסה של התמונה הראשונה: עולה מוטה מההירו ומתיישרת
  const eRot = useTransform(enter, [0, 1], [-8, 0])
  const eScale = useTransform(enter, [0, 1], [0.8, 1])
  const eY = useTransform(enter, [0, 1], ['22%', '0%'])
  // כשהבאה מכסה אותה: מתכווצת קצת ומחשיכה
  const shrink = useTransform(p, next ?? [0, 1], next ? [1, 0.93] : [1, 1])
  const dim = useTransform(p, next ?? [0, 1], next ? [0, 0.35] : [0, 0])
  return (
    <motion.div style={i ? { y, rotate: rot } : { rotate: eRot, scale: eScale, y: eY }} className="absolute inset-0 will-change-transform" >
      <motion.div style={{ scale: shrink }} className="relative w-full h-full overflow-hidden shadow-[0_18px_40px_rgba(28,26,23,.22)]">
        {children}
        <motion.span style={{ opacity: dim }} className="absolute inset-0 bg-ink pointer-events-none" />
      </motion.div>
    </motion.div>
  )
}

function Head({ active, onJump }: { active?: number; onJump?: (i: number) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-display font-bold text-sub">מה אנחנו&nbsp;עושות</h2>
        <p className="hidden md:block text-note text-muted">אפשר לקחת מאיתנו הכל, ואפשר רק&nbsp;חלק.</p>
      </div>
      {onJump && (
        <nav aria-label="שלושת השירותים" className="grid grid-cols-3 gap-2">
          {STEPS.map((s, i) => (
            <button key={s.word} onClick={() => onJump(i)} aria-current={active === i ? 'step' : undefined}
              className={`group text-start text-note font-medium pt-2 min-h-11 lg:min-h-0 transition-colors ${active === i ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              <span className="block h-[3px] bg-ink/15 mb-2 overflow-hidden">
                <span className={`block h-full bg-olive transition-transform duration-500 origin-right ${active === i ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-25'}`} />
              </span>
              {s.word}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}

// גרסה סטטית ל-reduced motion: שלושה בלוקים אחד מתחת לשני
function StaticServices() {
  return (
    <section id="services" className="border-b ln px-4 md:px-10 py-14 md:py-20 flex flex-col gap-12">
      <Head />
      {STEPS.map((s) => (
        <div key={s.word} className="@container grid lg:grid-cols-[1fr_1.15fr] gap-6 lg:gap-12 items-center">
          <div className="flex flex-col gap-5 order-2 lg:order-1"><StepText s={s} /></div>
          <div className="aspect-[4/3] order-1 lg:order-2"><Visual s={s} /></div>
        </div>
      ))}
      <p className="text-note text-muted">{SITE.area}</p>
    </section>
  )
}

export default function Services() {
  const still = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const [active, setActive] = useState(0)
  useMotionValueEvent(p, 'change', (v) => setActive(v < 0.34 ? 0 : v < 0.68 ? 1 : 2))
  const bar = useTransform(p, [0, 1], [0, 1])

  if (still) return <StaticServices />

  const jump = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 64
    window.scrollTo({ top: top + JUMP[i] * (el.offsetHeight - (window.innerHeight - 64)), behavior: 'smooth' })
  }
  const s = STEPS[active]

  return (
    <section ref={ref} id="services" className="relative h-[260svh] lg:h-[330svh] border-b ln">
      <div className="sticky top-16 h-[calc(100svh-4rem)] grid grid-rows-[minmax(0,1fr)_auto] lg:grid-rows-1 lg:grid-cols-[1fr_1.2fr] overflow-clip">
        {/* טקסט: מימין בדסקטופ, מתחת לתמונה במובייל */}
        <div className="@container order-2 lg:order-1 relative z-10 tex px-4 md:px-10 pt-4 pb-[5.25rem] md:pb-8 lg:py-12 flex flex-col gap-4 lg:gap-6 lg:justify-between lg:border-l ln">
          <Head active={active} onJump={jump} />
          <div className="relative min-h-[15.5rem] md:min-h-[17rem] lg:min-h-[24rem] flex flex-col justify-end">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={s.word} className="flex flex-col gap-3 lg:gap-5"
                initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: .45, ease }}>
                <StepText s={s} />
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="hidden lg:block text-note text-muted border-t ln pt-4">{SITE.area}</p>
          <motion.span style={{ scaleX: bar }} className="absolute bottom-0 inset-x-0 h-[2px] bg-olive origin-right lg:hidden" aria-hidden="true" />
        </div>

        {/* תמונות: משמאל בדסקטופ, למעלה במובייל. כל אחת עולה ומכסה את הקודמת */}
        <div className="order-1 lg:order-2 relative p-4 pb-2 md:p-8 lg:p-12 min-h-0 overflow-hidden">
          <div className="relative w-full h-full">
            {STEPS.map((st, i) => (
              <Frame key={st.word} i={i} p={p} enter={enter}><Visual s={st} /></Frame>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
