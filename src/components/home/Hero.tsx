import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { HERO_EVENT } from '../../data/media'
import { BASE } from '../../lib/base'
import { Link, Anchor, Icon, Arrow } from '../../ui'

const ease = [0.22, 1, 0.36, 1] as const

// הירו שקט (9.12.2026, אחרי שמאיה ושלי אמרו שהאריחים עמוסים):
// מימין הלוגו, הכותרת וההנעה לפעולה. משמאל האירוע הוורוד מתיק העבודות, תמונה אחת גדולה,
// ומתחתיה עוד שלוש תמונות מאותו אירוע שאפשר להחליף ביניהן.
// SEO: הלוגו הוא תמונה דקורטיבית, וה-h1 הוא טקסט אמיתי עם שם העסק ומה הוא עושה.
export default function Hero() {
  const still = !!useReducedMotion()
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  const cur = HERO_EVENT[i]
  // התמונות מתחלפות לבד כל 5 שניות. עוצרות בריחוף, ולחיצה על תמונה קטנה מתחילה את הספירה מחדש
  useEffect(() => {
    if (still || hold) return
    const id = window.setTimeout(() => { if (!document.hidden) setI((k) => (k + 1) % HERO_EVENT.length) }, 5000)
    return () => clearTimeout(id)
  }, [i, still, hold])
  const up = (d: number) => still ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: .9, delay: d, ease } }

  return (
    <section className="relative grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:h-[calc(100svh-4rem)] lg:min-h-[38rem] lg:max-h-[60rem] border-b ln overflow-clip">
      {/* טקסט: הלוגו בגדול, ומתחתיו ה-h1 */}
      <div className="relative z-10 tex flex flex-col justify-center items-center lg:items-start text-center lg:text-start gap-5 md:gap-6 px-6 md:px-12 xl:px-16 pt-10 pb-9 lg:py-12 lg:border-l ln">
        <motion.img src={BASE + 'logo-mark.svg'} alt="" aria-hidden="true" {...up(.1)}
          className="w-[min(62vw,15rem)] md:w-[17rem] xl:w-[19rem] h-auto select-none" draggable={false} />
        <motion.h1 {...up(.3)} className="font-display font-bold text-[1.15rem] md:text-sub leading-snug flex flex-wrap justify-center lg:justify-start items-center gap-x-3 gap-y-1">
          <span className="sr-only">משי עיצובים: </span>
          <span>עיצוב והפקת אירועים</span>
          <Icon name="sparkle" className="w-4 h-4 md:w-5 md:h-5 text-olive" />
          <span>השכרת&nbsp;ציוד</span>
        </motion.h1>
        <motion.p {...up(.42)} className="max-w-[34ch] text-muted">מעצבות ומפיקות אירועים, ומשכירות את מה שעל השולחן. מאזור&nbsp;ירושלים.</motion.p>
        <motion.div {...up(.54)} className="flex flex-wrap justify-center lg:justify-start gap-3 mt-1">
          <Link to="/catalog" className="btn btn-solid">קטלוג ציוד להשכרה <Arrow /></Link>
          <Anchor id="contact" className="btn">יצירת קשר</Anchor>
        </motion.div>
      </div>

      {/* האירוע */}
      <motion.figure onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={() => setHold(false)}
        className="relative min-h-[26rem] aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-0 overflow-hidden bg-rose"
        {...(still ? {} : { initial: { clipPath: 'inset(100% 0 0 0)' }, animate: { clipPath: 'inset(0% 0 0 0)' }, transition: { duration: 1.2, delay: .15, ease } })}>
        <AnimatePresence initial={false}>
          <motion.img key={cur.src} src={cur.src} alt={cur.alt} decoding="async" fetchPriority={i === 0 ? 'high' : undefined}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ objectPosition: cur.pos }}
            initial={still ? false : { opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ opacity: { duration: .8 }, scale: { duration: 2.4, ease } }} />
        </AnimatePresence>
        {/* הצללה עדינה למטה, כדי שהתמונות הקטנות והכיתוב יבלטו */}
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/45 to-transparent pointer-events-none" />
        <figcaption className="absolute bottom-4 right-4 md:bottom-6 md:right-6 text-note text-cream/90">מתוך אירוע שעיצבנו</figcaption>
        <div className="absolute bottom-3 left-3 md:bottom-5 md:left-5 flex gap-2" role="group" aria-label="תמונות נוספות מהאירוע">
          {HERO_EVENT.map((p, k) => (
            <button key={p.src} onClick={() => setI(k)} aria-label={`תמונה ${k + 1}: ${p.alt}`} aria-pressed={i === k}
              className={`w-12 h-12 md:w-16 md:h-16 overflow-hidden border-2 transition-[border-color,opacity,translate] duration-300 ${i === k ? 'border-cream -translate-y-1' : 'border-cream/30 opacity-75 hover:opacity-100 hover:-translate-y-0.5'}`}>
              <img src={p.src} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </motion.figure>
    </section>
  )
}
