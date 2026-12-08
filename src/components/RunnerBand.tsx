import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'

// המוטיב של הראנר מ"מה יש במחסן", בגרסה דקה: פס פשתן ורוד שנגלל מימין לשמאל כשמגיעים אליו בגלילה.
// גליל קטן נוסע בקצה הבד ונעלם כשהבד נפרש עד הסוף. משמש כמפריד בקטלוג ובראש הפוטר.
export default function RunnerBand({ className = 'h-8 md:h-10', start = 'start end', end = 'start 55%' }: { className?: string; start?: string; end?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: [start, end] as never })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: .001 })
  const clip = useTransform(p, (v) => `inset(-60% 0 -60% ${(1 - v) * 100}%)`)
  const rollLeft = useTransform(p, (v) => `${(1 - v) * 100}%`)
  const rollOp = useTransform(p, [0, .04, .93, 1], [0, 1, 1, 0])
  const folds = useTransform(p, [0, 1], [1, .25])

  return (
    <div ref={ref} aria-hidden="true" className={`relative ${className}`}>
      <motion.div style={still ? undefined : { clipPath: clip }} className="absolute inset-0">
        <div className="absolute inset-0 bg-rose [background-image:var(--weave)] shadow-[0_10px_16px_-10px_rgba(28,26,23,.4)]">
          <span className="absolute inset-x-0 top-[24%] h-[2px] bg-olive/80" />
          <span className="absolute inset-x-0 bottom-[24%] h-[2px] bg-olive/80" />
          <span className="absolute inset-x-0 top-1 border-t border-dashed border-ink/20" />
          <span className="absolute inset-x-0 bottom-1 border-t border-dashed border-ink/20" />
          {/* קפלים שמתיישרים ככל שהבד נפרש */}
          <motion.span style={still ? { opacity: .25 } : { opacity: folds }}
            className="absolute inset-0 [background:repeating-linear-gradient(90deg,transparent_0_calc(18vw-8px),rgba(28,26,23,.07)_calc(18vw-8px)_calc(18vw-2px),rgba(255,255,255,.35)_calc(18vw-2px)_18vw)] md:[background:repeating-linear-gradient(90deg,transparent_0_calc(10vw-8px),rgba(28,26,23,.07)_calc(10vw-8px)_calc(10vw-2px),rgba(255,255,255,.35)_calc(10vw-2px)_10vw)]" />
          {/* פרנזים בקצה הימני, שם הבד מתחיל */}
          <span className="absolute inset-y-[8%] -right-2 w-2 [background:repeating-linear-gradient(0deg,var(--color-rose)_0_2px,transparent_2px_5px)]" />
        </div>
      </motion.div>
      {/* הגליל */}
      {!still && (
        <motion.span style={{ left: rollLeft, opacity: rollOp }}
          className="absolute -top-[18%] -bottom-[18%] w-3 md:w-4 -translate-x-1/2 rounded-full
            [background:repeating-linear-gradient(90deg,rgba(28,26,23,.05)_0_2px,transparent_2px_6px),linear-gradient(90deg,#b99a8e_0%,#ecd8d0_32%,#f6e8e2_45%,#e6cfc6_62%,#a98a7e_100%)]
            shadow-[-6px_8px_10px_-6px_rgba(28,26,23,.35)]" />
      )}
    </div>
  )
}
