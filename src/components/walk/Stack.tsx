import { motion, useTransform, type MotionValue } from 'motion/react'
import { Link, Anchor, Arrow } from '../../ui'

// "מה אנחנו עושות": הכותרת והכפתורים קבועים, ושלושת השירותים נערמים אחד על השני לפי הגלילה.
// כל כרטיס עולה מלמטה, והקודם מתכווץ מעט ונשאר מאחוריו, כך שרואים את הערימה.
const ITEMS = [
  { t: 'עיצוב אירועים', d: 'קונספט, צבעים ועיצוב שולחנות מלא. מהרעיון הראשון ועד הנר האחרון על השולחן.' },
  { t: 'הפקת אירועים', d: 'מפיקות את כל סוגי האירועים, בליווי צמוד. ספקים, לוח זמנים, וכל מה שצריך עד יום האירוע.' },
  { t: 'השכרת ציוד', d: 'מרכזי שולחן, פמוטים, אגרטלים ומנורות מהמחסן שלנו. למעצבות, למפיקים וללקוחות פרטיים.' },
]

// מתי כל כרטיס נכנס, בתוך הגלילה של הסצנה (0 עד 1)
const IN: [number, number][] = [[.3, .38], [.5, .58], [.7, .78]]

function Card({ p, i, n }: { p: MotionValue<number>; i: number; n: number }) {
  const [a, b] = IN[i]
  // כמה כרטיסים כבר עלו מעליו: 0, 1 או 2
  const above = useTransform(p, (v) => IN.slice(i + 1).reduce((s, [x, y]) => s + Math.min(1, Math.max(0, (v - x) / (y - x))), 0))
  const enter = useTransform(p, [a, b], [1, 0])
  const y = useTransform([enter, above] as MotionValue<number>[], ([e, k]: number[]) => `calc(${e * 110}% + ${-k * 14}px)`)
  const scale = useTransform(above, (k) => 1 - k * .05)
  const opacity = useTransform(p, [a, a + (b - a) * .4], [0, 1])
  return (
    <motion.article className="stk-card" style={{ y, scale, opacity, zIndex: i + 1 }} aria-label={`${i + 1} מתוך ${n}`}>
      <span className="stk-num" aria-hidden="true">{i + 1}/{n}</span>
      <h3 className="stk-t">{ITEMS[i].t}</h3>
      <p className="stk-d">{ITEMS[i].d}</p>
    </motion.article>
  )
}

export default function Stack({ p }: { p: MotionValue<number> }) {
  return (
    <div className="glass stk">
      <h2 className="glass-h"><span className="walk-thin">מה אנחנו</span> <span className="walk-heavy">עושות</span></h2>
      <div className="stk-deck">
        {ITEMS.map((_, i) => <Card key={i} p={p} i={i} n={ITEMS.length} />)}
      </div>
      <div className="walk-ctas"><Anchor id="contact" className="walk-btn">לדבר איתנו <Arrow /></Anchor><Link to="/catalog" className="walk-btn walk-btn-ghost">לקטלוג</Link></div>
    </div>
  )
}
