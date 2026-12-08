import { BASE as ROOT } from '../../lib/base'
import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ITEMS } from '../../data/store'
import { Link, Title, Arrow } from '../../ui'

// "מה יש במחסן": ראנר פשתן שנגלל ונפרש לאורך השולחן בזמן הגלילה.
// הגליל נוסע מימין לשמאל, הבד נפרש אחריו עם קפלים שעוד לא התיישרו, והפריטים "מונחים" עליו כשהוא עובר.
// [קטגוריה, פריט מוביל]
// [קטגוריה, פריט, איפה נגמר החפץ בתמונה (0..1 מלמעלה), גובה התמונה ביחס לאזור]. כך כל חפץ "עומד" בדיוק על קו הבד
const CATS: [string, string, number, number][] = [
  ['פמוטים', 'M-016', .88, 118], ['אגרטלים', 'M-035', .79, 100], ['מרכזי שולחן', 'M-012', .8, 112],
  ['מנורות', 'M-020', .91, 122], ['אהילים', 'M-067', .65, 150], ['פריטי אווירה', 'M-064', .79, 118],
]
const BASE = 67 // קו העמידה על הבד, באחוזים מגובה הבמה
const AREA = 60 // גובה האזור שמעל הקו
const item = (code: string) => ITEMS.find((i) => i.code === code)!

// קפלים: כל 'FOLD' פיקסלים קו כהה וקו בהיר, כמו בד שהיה מקופל
const FOLD = 'repeating-linear-gradient(90deg, transparent 0 calc(var(--fold) - 10px), rgba(28,26,23,.07) calc(var(--fold) - 10px) calc(var(--fold) - 2px), rgba(255,255,255,.35) calc(var(--fold) - 2px) var(--fold))'

function Cloth({ folds }: { folds?: MotionValue<number> }) {
  return (
    <div className="absolute inset-0 bg-rose [background-image:var(--weave)] shadow-[0_22px_30px_-18px_rgba(28,26,23,.45)]">
      {/* שני פסי זית ארוגים לאורך השוליים, מהסרט של סבב 2 */}
      <span className="absolute inset-x-0 top-[9%] h-[3px] bg-olive/80" />
      <span className="absolute inset-x-0 top-[9%] mt-[7px] h-px bg-olive/50" />
      <span className="absolute inset-x-0 bottom-[9%] h-[3px] bg-olive/80" />
      <span className="absolute inset-x-0 bottom-[9%] mb-[7px] h-px bg-olive/50" />
      {/* תפר קטן ממש בשוליים */}
      <span className="absolute inset-x-0 top-1.5 border-t border-dashed border-ink/20" />
      <span className="absolute inset-x-0 bottom-1.5 border-t border-dashed border-ink/20" />
      {/* קפלים שמתיישרים ככל שהבד נפרש */}
      <motion.span style={{ opacity: folds, backgroundImage: FOLD }} className="absolute inset-0 [--fold:22vw] md:[--fold:14vw]" />
      {/* פרנזים בקצוות */}
      <span className="absolute inset-y-[6%] -right-3 w-3 [background:repeating-linear-gradient(0deg,var(--color-rose)_0_2px,transparent_2px_5px)]" />
      <span className="absolute inset-y-[6%] -left-3 w-3 [background:repeating-linear-gradient(0deg,var(--color-rose)_0_2px,transparent_2px_5px)]" />
    </div>
  )
}

function Piece({ cat, code, bot, size, at, p, still }: { cat: string; code: string; bot: number; size: number; at: number; p: MotionValue<number>; still: boolean }) {
  const it = item(code)
  // הפריט "מונח" על הבד ברגע שהגליל עובר את מרכז המשבצת שלו
  // טווחים תמיד בתוך 0..1 ועולים (אחרת האנימציה המואצת של motion נשברת)
  const r = (a: number, b: number) => { const lo = Math.min(.98, Math.max(0, at + a)); return [lo, Math.min(1, Math.max(lo + .01, at + b))] }
  const o = useTransform(p, r(-.03, .02), [0, 1])
  const y = useTransform(p, r(-.03, .03), [-40, 0])
  const sh = useTransform(p, r(-.02, .04), [.3, 1])
  // פריט שכבר פרוש כשהסקשן נכנס: מוצג מההתחלה
  const fixed = still || at <= .02
  return (
    <Link to={`/catalog?type=${encodeURIComponent(cat)}`} aria-label={`${cat}, לקטלוג`}
      className="group relative block h-full w-[var(--slot)] shrink-0 outline-offset-[-6px]">
      {/* התמונה עצמה היא האלמנט שזז, ובלי עטיפה מבודדת, כדי ש-multiply יעבוד על הבד (זכוכית שקופה נראית אמיתית) */}
      <motion.img src={ROOT + it.images[0]} alt="" loading="lazy" decoding="async" draggable={false}
        style={{ ...(fixed ? {} : { opacity: o, y }), height: `${size * AREA / 100}%`, bottom: `${100 - BASE - (1 - bot) * size * AREA / 100}%` }}
        className="absolute z-10 left-1/2 -translate-x-1/2 w-auto max-w-none mix-blend-multiply transition-[translate,scale] duration-500 ease-[cubic-bezier(.22,1,.36,1)] origin-bottom group-hover:-translate-y-3 group-hover:scale-[1.05]" />
      {/* צל על הבד, מתכווץ כשהפריט מתרומם */}
      <motion.span aria-hidden="true" style={fixed ? undefined : { opacity: o, scaleX: sh }}
        className="absolute top-[67%] left-1/2 -translate-x-1/2 w-[50%] h-5 -mt-3 [background:radial-gradient(closest-side,rgba(28,26,23,.3),transparent)] transition-transform duration-500 group-hover:scale-x-75" />
      <motion.span style={fixed ? undefined : { opacity: o }} className="absolute z-10 top-[71%] inset-x-0 flex flex-col items-center gap-1 text-center">
        <span className="relative font-display font-bold text-sub leading-none whitespace-nowrap">
          {cat}
          <span aria-hidden="true" className="absolute -bottom-1 inset-x-0 h-px bg-ink scale-x-0 transition-transform duration-500 group-hover:scale-x-100" />
        </span>
        <span className="text-note text-ink/60 whitespace-nowrap">{it.name}, {code}</span>
      </motion.span>
    </Link>
  )
}

export default function Runner() {
  const still = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [dims, setDims] = useState({ vw: 1280, track: 3000, slot: 400 })
  const n = CATS.length

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => {
      const vw = el.clientWidth
      const slot = vw < 768 ? vw * .68 : Math.min(vw * .27, 460)
      setDims({ vw, slot, track: slot * (n + 1) + (vw < 768 ? 48 : 120) })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [n])

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // כמה בד כבר נפרש (בפיקסלים מימין) והיכן המצלמה
  const open = useTransform(p, [0, .92], [dims.vw * .5, dims.track])
  // המצלמה זזה דרך right ולא transform: transform היה מבודד את ה-multiply של התמונות מהבד
  const cam = useTransform(open, (o) => -Math.max(0, Math.min(dims.track - dims.vw, o - dims.vw * .72)))
  const clip = useTransform(open, (o) => `inset(-40% 0 -40% ${Math.max(0, dims.track - o)}px)`)
  const rollX = useTransform(open, (o) => -o)
  // הגליל קטן ככל שנפרש יותר בד
  const rollW = useTransform(p, [0, .92], [dims.vw < 768 ? 34 : 54, dims.vw < 768 ? 14 : 20])
  const rollFade = useTransform(p, [.9, .97], [1, 0])
  const spin = useTransform(open, (o) => `${o * .9}px 0`)
  const folds = useTransform(p, [0, 1], [1, .35])
  const pad = dims.vw < 768 ? 24 : 60
  // באיזו נקודת גלילה הגליל מגיע למרכז המשבצת i
  const at = (i: number) => {
    const pos = pad + dims.slot * (i + .5)
    return .92 * (pos - dims.vw * .5) / (dims.track - dims.vw * .5)
  }

  const head = (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4 px-4 md:px-10">
      <div className="flex flex-col gap-3">
        <Title text="מה יש|במחסן" />
        <p className="text-muted">גללו לאורך השולחן, ובחרו מאיפה&nbsp;להתחיל.</p>
      </div>
      <Link to="/catalog" className="link w-fit flex items-center gap-2 py-2.5 md:py-0">לכל הקטלוג <Arrow /></Link>
    </div>
  )

  const track = (motionOn: boolean) => (
    <div className="relative h-full" style={{ width: dims.track, ['--slot' as string]: `${dims.slot}px` }}>
      {/* הבד, נחשף לפי הגליל */}
      <motion.div style={motionOn ? { clipPath: clip } : undefined} className="absolute inset-x-0 top-[50%] h-[34%]">
        <Cloth folds={motionOn ? folds : undefined} />
      </motion.div>
      {/* הפריטים מונחים על הבד */}
      <div className="absolute inset-0 flex">
        <span className="w-[var(--pad)] shrink-0" />
        {CATS.map(([cat, code, bot, size], i) => <Piece key={cat} cat={cat} code={code} bot={bot} size={size} at={at(i)} p={p} still={!motionOn} />)}
        <div className="relative h-full w-[var(--slot)] shrink-0">
          <Link to="/catalog" className="absolute z-10 top-[67%] -translate-y-1/2 left-1/2 -translate-x-1/2 btn btn-solid whitespace-nowrap">כל&nbsp;הפריטים <Arrow /></Link>
        </div>
      </div>
      {/* הגליל */}
      {motionOn && (
        <motion.div aria-hidden="true" style={{ x: rollX, width: rollW, opacity: rollFade, backgroundPosition: spin }}
          className="absolute top-[47%] h-[40%] right-0 translate-x-1/2 rounded-full
            [background:repeating-linear-gradient(90deg,rgba(28,26,23,.05)_0_2px,transparent_2px_9px),linear-gradient(90deg,#b99a8e_0%,#ecd8d0_32%,#f6e8e2_45%,#e6cfc6_62%,#a98a7e_100%)]
            shadow-[-10px_16px_18px_-8px_rgba(28,26,23,.35)]">
          <span className="absolute inset-x-[18%] top-0 h-[10px] -translate-y-1/2 rounded-[50%] bg-[#d9bfb4] border border-ink/10" />
          <span className="absolute inset-x-[18%] bottom-0 h-[10px] translate-y-1/2 rounded-[50%] bg-[#c9aea3] border border-ink/10" />
        </motion.div>
      )}
    </div>
  )

  if (still) {
    return (
      <section ref={ref} className="border-b ln py-14 md:py-20 flex flex-col gap-8" aria-label="מה יש במחסן">
        {head}
        <div ref={stage} className="overflow-x-auto h-[28rem] md:h-[34rem] [--pad:24px] md:[--pad:60px]">{track(false)}</div>
      </section>
    )
  }

  return (
    <section ref={ref} className="relative h-[280svh] md:h-[300svh] border-b ln" aria-label="מה יש במחסן">
      <div className="sticky top-16 h-[calc(100svh-4rem)] flex flex-col pt-10 md:pt-14 overflow-clip depth">
        {head}
        <div ref={stage} className="relative flex-1 min-h-0 [--pad:24px] md:[--pad:60px]">
          {/* השולחן: משטח שמנת עם קו קצה עדין */}
          <span aria-hidden="true" className="absolute inset-x-0 top-[44%] bottom-0 bg-gradient-to-b from-paper/0 via-paper/70 to-paper" />
          <span aria-hidden="true" className="absolute inset-x-0 top-[44%] h-px bg-ink/10" />
          <motion.div style={{ right: cam }} className="absolute top-0 bottom-0">
            {track(true)}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
