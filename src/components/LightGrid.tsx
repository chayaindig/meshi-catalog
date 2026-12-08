import { createContext, useContext, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { Icon, type IconName } from '../ui'

// גריד של "כיבוי והדלקה": בריחוף על תא, התא נדלק (רקע ורוד עדין, כוכב קטן בפינה) והשאר מתעמעמים.
// במובייל אין ריחוף: כל תא נדלק פעם אחת כשהוא נכנס למסך.
const Ctx = createContext<{ on: number | null; set: (i: number | null) => void }>({ on: null, set: () => {} })

export function LightGrid({ className = '', children, as = 'div' }: { className?: string; children: React.ReactNode; as?: 'div' | 'dl' }) {
  const [on, set] = useState<number | null>(null)
  const Tag = as
  return (
    <Ctx.Provider value={{ on, set }}>
      <Tag className={className} onPointerLeave={() => set(null)}>{children}</Tag>
    </Ctx.Provider>
  )
}

export function LightCell({ i, className = '', children }: { i: number; className?: string; children: React.ReactNode }) {
  const { on, set } = useContext(Ctx)
  const still = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: .6 })
  const lit = on === i
  const dim = on !== null && !lit
  return (
    <motion.div ref={ref} onPointerEnter={(e) => e.pointerType === 'mouse' && set(i)}
      initial={false}
      animate={{ opacity: still ? 1 : !seen ? .35 : dim ? .42 : 1 }}
      transition={{ duration: still ? 0 : .45, ease: [0.22, 1, 0.36, 1] }}
      className={`relative isolate ${className}`}>
      <motion.span aria-hidden="true" initial={false} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: still ? 0 : .4 }}
        className="absolute inset-0 -z-10 bg-rose/45 [background-image:var(--weave)]" />
      <motion.span aria-hidden="true" initial={false}
        animate={lit ? { scale: 1, rotate: 0, opacity: 1 } : { scale: 0, rotate: -90, opacity: 0 }}
        transition={{ duration: still ? 0 : .5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-4 left-4 md:top-5 md:left-5">
        <Icon name="sparkle" className="block w-4 h-4 text-olive" />
      </motion.span>
      {children}
    </motion.div>
  )
}

// שורת קשר עם אייקון בעיגול שמתמלא בזית בריחוף
export function IconRow({ icon, children, href, external }: { icon: IconName; children: React.ReactNode; href?: string; external?: boolean }) {
  const body = (
    <>
      <span className="grid place-items-center w-9 h-9 shrink-0 rounded-full border ln transition-[background-color,color,border-color,scale] duration-300 group-hover/r:bg-olive group-hover/r:text-cream group-hover/r:border-olive group-hover/r:scale-110">
        <Icon name={icon} className="w-[1.05rem] h-[1.05rem] transition-transform duration-500 group-hover/r:-rotate-12" />
      </span>
      <span className="min-w-0">{children}</span>
    </>
  )
  return href
    ? <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="group/r flex items-center gap-3 w-fit min-h-11 hover:text-olive transition-colors">{body}</a>
    : <div className="group/r flex items-start gap-3 [&>span:first-child]:-mt-1.5">{body}</div>
}
