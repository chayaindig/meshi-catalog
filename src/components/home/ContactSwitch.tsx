import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { SITE } from '../../data/store'
import { Icon, Arrow, Title, wa, type IconName } from '../../ui'

// "איך נוח לכם לדבר איתנו?": בוחרים ערוץ, והמשפט, השורה הגדולה והכפתור מתחלפים יחד.
// בטלפון ובמייל יש גם כפתור העתקה.
type Channel = { key: string; label: string; icon: IconName; line: string; value: string; href: string; action: string; copy?: boolean; external?: boolean }
const CHANNELS: Channel[] = [
  { key: 'wa', label: 'וואטסאפ', icon: 'whatsapp', line: 'הכי פשוט. כתבו לנו מה אתם מתכננים, ונחזור אליכם.', value: SITE.phone, href: wa('שלום מאיה ושלי, הגעתי מהאתר ואשמח לדבר על אירוע.'), action: 'לשלוח וואטסאפ', external: true },
  { key: 'tel', label: 'טלפון', icon: 'phone', line: 'מעדיפים לדבר? חייגו אלינו, ואם לא תפסתם, נחזור אליכם.', value: SITE.phone, href: `tel:${SITE.phone}`, action: 'להתקשר', copy: true },
  { key: 'mail', label: 'מייל', icon: 'mail', line: 'יש לכם רשימה, השראות או תמונות? הכי נוח לשלוח במייל.', value: SITE.email, href: `mailto:${SITE.email}`, action: 'לשלוח מייל', copy: true },
  { key: 'ig', label: 'אינסטגרם', icon: 'instagram', line: 'רוצים לראות עוד שולחנות שעיצבנו? הכל אצלנו באינסטגרם.', value: '@' + SITE.instagram, href: `https://instagram.com/${SITE.instagram}`, action: 'לאינסטגרם שלנו', external: true },
]
const ease = [0.22, 1, 0.36, 1] as const

// שורה שמתגלגלת: כל תו עולה מלמטה בהפרש קטן, כמו לוח מתחלף
function Roll({ text, className = '' }: { text: string; className?: string }) {
  const still = useReducedMotion()
  return (
    <span className={`relative block overflow-hidden pb-[.08em] ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={text} className="block whitespace-nowrap" dir="ltr"
          initial={still ? false : 'in'} animate="show" exit={still ? undefined : 'out'}
          transition={{ staggerChildren: still ? 0 : .025 }}>
          {[...text].map((ch, i) => (
            <motion.span key={i} className="inline-block"
              variants={{ in: { y: '105%', opacity: 0 }, show: { y: '0%', opacity: 1 }, out: { y: '-105%', opacity: 0 } }}
              transition={{ duration: .55, ease }}>
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export default function ContactSwitch() {
  const [i, setI] = useState(0)
  const [copied, setCopied] = useState(false)
  const t = useRef(0)
  const c = CHANNELS[i]
  useEffect(() => { setCopied(false) }, [i])

  const copy = async () => {
    try { await navigator.clipboard.writeText(c.value) } catch { /* דפדפן בלי הרשאה: לא קורס */ }
    setCopied(true)
    clearTimeout(t.current)
    t.current = window.setTimeout(() => setCopied(false), 1800)
  }
  // חיצים במקלדת עוברים בין הערוצים
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const d = e.key === 'ArrowLeft' ? 1 : -1 // RTL: שמאלה = הבא
    const n = (i + d + CHANNELS.length) % CHANNELS.length
    setI(n)
    ;(e.currentTarget.children[n] as HTMLElement)?.focus()
  }
  const long = c.value.length > 14

  return (
    <div className="flex flex-col gap-7 md:gap-9 min-w-0">
      <div className="flex flex-col gap-6">
        <Title text="איך נוח לכם|לדבר איתנו?" />
        {/* הבורר: פס פשתן ורוד שנע מתחת לערוץ שנבחר */}
        <div role="radiogroup" aria-label="דרך ליצירת קשר" onKeyDown={onKey} className="grid grid-cols-4 border ln bg-paper p-1 w-full max-w-[30rem] shrink-0">
          {CHANNELS.map((ch, k) => (
            <button key={ch.key} role="radio" aria-checked={i === k} tabIndex={i === k ? 0 : -1} onClick={() => setI(k)}
              className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 min-h-12 px-1 text-note font-medium transition-colors ${i === k ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              {i === k && <motion.span layoutId="contact-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} className="absolute inset-0 bg-rose [background-image:var(--weave)] shadow-[0_6px_14px_-8px_rgba(28,26,23,.45)]" />}
              <Icon name={ch.icon} className="relative w-4.5 h-4.5" />
              <span className="relative">{ch.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 min-w-0" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={c.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .3, ease }}
            className="text-muted max-w-[44ch]">{c.line}</motion.p>
        </AnimatePresence>
        <a href={c.href} {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})} className="block w-fit max-w-full hover:text-olive transition-colors" aria-label={`${c.label}: ${c.value}`}>
          <Roll text={c.value} className={`font-display font-black leading-none tracking-[-.01em] ${long ? 'text-[clamp(1.55rem,7.4vw,4.4rem)]' : 'text-[clamp(2.6rem,11vw,6.2rem)]'}`} />
        </a>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 border-t ln pt-5">
        <p className="text-note text-muted">אין פעילות בשבת. נחזור אליכם&nbsp;אחריה.</p>
        <div className="flex flex-wrap gap-3">
          <AnimatePresence initial={false}>
            {c.copy && (
              <motion.button key="copy" type="button" onClick={copy} layout
                initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }} transition={{ duration: .25 }}
                className={`btn ${copied ? '!bg-olive !border-olive !text-cream' : ''}`}>
                <Icon name="copy" className="w-4.5 h-4.5" />{copied ? 'הועתק' : 'העתקה'}
              </motion.button>
            )}
          </AnimatePresence>
          <motion.a layout href={c.href} {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})} className="btn btn-solid min-w-[12rem]">
            <Icon name={c.icon} className="w-5 h-5" />
            <span className="relative overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={c.action} className="block" initial={{ y: '110%' }} animate={{ y: '0%' }} exit={{ y: '-110%' }} transition={{ duration: .4, ease }}>{c.action}</motion.span>
              </AnimatePresence>
            </span>
            <Arrow />
          </motion.a>
        </div>
      </div>
    </div>
  )
}
