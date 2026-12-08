// עותק מותאם של TiltedTiles (vendor/TiltedTiles.tsx נשאר כמו שהוא).
// ההבדל: הזוויות, ההגדלה ופתיחת המרכז נשלטים מ-MotionValue אחד, open (0 = רצפה מוטה, 1 = עמודות ישרות עם רווח באמצע).
// רק transform ו-opacity. בלי blur.
import { useMemo } from 'react'
import { motion, useAnimationFrame, useMotionValue, useTransform, type MotionValue, type TransformTemplate } from 'motion/react'
import type { HeroTile } from '../../data/media'
import '../vendor/tilted-tiles.css'

type Props = {
  tiles: HeroTile[]
  open: MotionValue<number>
  columns: number
  clear: number // כמה עמודות באמצע נעלמות כשנפתח
  shift: number // בכמה מרוחב עמודה זזות עמודות הצד החוצה
  still?: boolean
  tilesPerColumn?: number
  duration?: number // שניות לסבב גלילה מלא במצב המוטה
}

const REPEATS = 3
const ASPECT = 0.8

function Strip({ sources, progress, rising, lead, x, opacity }: {
  sources: HeroTile[]; progress: MotionValue<number>; rising: boolean; lead: number; x: MotionValue<string>; opacity: MotionValue<number>
}) {
  const span = 100 / REPEATS
  const y = useTransform(progress, (p) => `${(rising ? -p : p - 1) * span}%`)
  const list = useMemo(() => Array.from({ length: REPEATS }, () => sources).flat(), [sources])
  return (
    <motion.div className="tilted-tiles-strip" style={{ paddingTop: `${lead}%`, x, opacity }}>
      <motion.div className="tilted-tiles-track" style={{ y, rowGap: 'var(--gap)' }}>
        {list.map((t, i) => (
          <div key={i} className="tilted-tiles-tile"
            style={{
              aspectRatio: ASPECT, borderRadius: 'var(--radius)', backgroundImage: `url(${t.src})`,
              ...(t.product
                ? { backgroundColor: '#efe9df', backgroundBlendMode: 'multiply', backgroundSize: '86% auto' }
                : { backgroundColor: '#e6d8cf' }),
            }} />
        ))}
      </motion.div>
    </motion.div>
  )
}

function Column({ i, columns, clear, shift, open, progress, sources }: {
  i: number; columns: number; clear: number; shift: number; open: MotionValue<number>; progress: MotionValue<number>; sources: HeroTile[]
}) {
  const mid = (columns - 1) / 2
  const side = i < mid ? -1 : 1
  const inner = Math.abs(i - mid) < clear / 2
  // עמודות האמצע נעלמות וזזות קצת החוצה, עמודות הצד זזות החוצה כדי לפתוח את המרכז
  const x = useTransform(open, (o) => `${side * (inner ? .6 : shift) * 100 * o}%`)
  const opacity = useTransform(open, inner ? [.15, .7] : [0, 1], inner ? [1, 0] : [1, 1])
  return <Strip sources={sources} progress={progress} rising={i % 2 === 0} lead={14 * (2 - (i % 3))} x={x} opacity={opacity} />
}

export default function HeroTiles({ tiles, open, columns, clear, shift, still, tilesPerColumn = 6, duration = 22 }: Props) {
  const progress = useMotionValue(0.35)
  // גלילה רציפה, ומאטה כשהעמודות מתיישרות
  useAnimationFrame((_, delta) => {
    if (still) return
    const speed = 1 - open.get() * .7
    const next = progress.get() + (delta / 1000 / duration) * speed
    progress.set(next - Math.floor(next))
  })

  const rx = useTransform(open, [0, 1], [40, 0])
  const ry = useTransform(open, [0, 1], [16, 0])
  const rz = useTransform(open, [0, 1], [-20, 0])
  const s = useTransform(open, [0, 1], [1.9, 1])
  const ox = useTransform(open, [0, 1], [-40, 0])
  const template = useMemo<TransformTemplate>(() => ({ rotateX: a, rotateY: b, rotate: c, scale: d, x: e }) =>
    `translate(-50%, -50%) rotateX(${a}) rotateY(${b}) rotate(${c}) scale(${d}) translate3d(${e}, 0, 0)`, [])

  const strips = useMemo(() => {
    const n = tiles.length
    return Array.from({ length: columns }, (_, c) =>
      Array.from({ length: tilesPerColumn }, (_, t) => tiles[(c * 5 + t * 7 + (c % 2) * 3) % n]))
  }, [tiles, columns, tilesPerColumn])

  return (
    <div style={{ position: 'absolute', inset: 0 }} className="tilted-tiles [perspective:1600px] [--gap:10px] md:[--gap:14px] [--radius:12px] md:[--radius:16px]
      [mask-image:linear-gradient(to_bottom,transparent_0%,#000_12%,#000_86%,transparent_100%)]" aria-hidden="true">
      <motion.div className="tilted-tiles-plane w-[108%] h-[150%] gap-x-[var(--gap)]"
        transformTemplate={template}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, rotateX: rx, rotateY: ry, rotate: rz, scale: s, x: ox }}>
        {strips.map((src, i) => (
          <Column key={i} i={i} columns={columns} clear={clear} shift={shift} open={open} progress={progress} sources={src} />
        ))}
      </motion.div>
    </div>
  )
}
