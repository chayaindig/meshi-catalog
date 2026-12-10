import { ITEMS } from '../data/store'
import { BASE } from '../lib/base'
import { Link } from '../ui'

// פריט אמיתי מהקטלוג שעומד על הראנר. לחיצה פותחת אותו בקטלוג.
export default function TableItem({ code, top }: { code: string; top: string }) {
  const it = ITEMS.find((i) => i.code === code)
  if (!it) return null
  return (
    <Link to={`/catalog?item=${code}`} className="titem" style={{ top }} aria-label={`${it.name} בקטלוג`}>
      <img src={BASE + it.images[0]} alt="" loading="lazy" decoding="async" draggable={false} />
      <span>{it.name}</span>
    </Link>
  )
}
