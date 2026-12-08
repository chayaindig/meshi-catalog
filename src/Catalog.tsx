import { BASE } from './lib/base'
import { useEffect, useMemo, useRef, useState, Fragment } from 'react'
import { ITEMS, cart, go, useCart, useLocation, type Item } from './data/store'
import { CATALOG_MOOD } from './data/media'
import RunnerBand from './components/RunnerBand'
import { TYPES, MATERIALS, COLORS } from './data/meta'
import { Qty, showToast, wa, Icon } from './ui'

const MOOD_EVERY = 8
// צד לסירוגין: 'r' מימין (ברירת מחדל ב-RTL), 'l' משמאל
type Side = 'r' | 'l'
const LEFT = 'md:col-start-2 lg:col-start-3'
const MOOD_ALT = 'שולחן אירוע מעוצב עם פריטים מהקטלוג'
type View = 'grid' | 'table'

// "גובה 12 | קוטר 6.5" => "גובה 12 ס״מ, קוטר 6.5 ס״מ"
export const fmtDims = (d: string) => d ? d.split('|').map((s) => s.trim() + (/מטר|ס״מ/.test(s) ? '' : ' ס״מ')).join(', ') : ''

function useAdd(it: Item) {
  const lines = useCart()
  const [added, setAdded] = useState(false)
  return {
    added,
    add(v: number, q: number) {
      const prev = lines.find((l) => l.code === it.code && l.variant === v)
      cart.add(it.code, v, q)
      showToast(prev ? `עדכנו את הכמות בבקשה ל${prev.qty + q}` : `${it.name} נוסף לבקשה.`)
      setAdded(true)
      setTimeout(() => setAdded(false), 1500)
    },
  }
}

function Sizes({ it, v, setV }: { it: Item; v: number; setV: (n: number) => void }) {
  if (it.variants.length < 2) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {it.variants.map((x, i) => (
        <button key={i} aria-pressed={v === i} aria-label={`גודל ${x.label}`} onClick={() => setV(i)} className="chip !h-9 sm:!h-7 !px-3 sm:!px-2.5">{x.label}</button>
      ))}
    </div>
  )
}

// ריבועי צבע: בריחוף או בפוקוס מופיע השם מעליהם, והצבע הנבחר כתוב לידם. במגירת המובייל השם כתוב מתחת לכל ריבוע
function Swatches({ color, setColor, labeled }: { color: string; setColor: (c: string) => void; labeled?: boolean }) {
  const [hover, setHover] = useState('')
  if (labeled) {
    return (
      <div className="grid grid-cols-5 gap-x-2 gap-y-3" role="group" aria-label="צבע">
        {COLORS.map(([n, c]) => (
          <button key={n} aria-pressed={color === n} onClick={() => setColor(color === n ? '' : n)} className="flex flex-col items-center gap-1.5 min-w-0">
            <span className={`sw block ${color === n ? 'outline outline-[1.5px] outline-ink outline-offset-[3px]' : ''}`} style={{ background: c }} />
            <span className={`text-[.72rem] leading-tight text-center ${color === n ? 'font-medium text-ink' : 'text-muted'}`}>{n}</span>
          </button>
        ))}
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-wrap gap-2 items-center" role="group" aria-label="צבע" onPointerLeave={() => setHover('')}>
        {COLORS.map(([n, c]) => (
          <span key={n} className="relative">
            <button aria-label={n} aria-pressed={color === n} onClick={() => setColor(color === n ? '' : n)}
              onPointerEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover('')}
              className="sw block transition-transform duration-200 hover:scale-110" style={{ background: c }} />
            {hover === n && <span role="tooltip" className="tip">{n}</span>}
          </span>
        ))}
      </div>
      <span className="text-note whitespace-nowrap min-w-[5.5rem]" aria-live="polite">{color || <span className="text-muted">כל הצבעים</span>}</span>
    </div>
  )
}

const openItem = (code: string) => go(`/catalog?item=${code}`)

function AddBtn({ added, onClick, full }: { added: boolean; onClick: () => void; full?: boolean }) {
  return (
    <button onClick={onClick} className={`h-11 sm:h-9 px-3 border text-note font-medium whitespace-nowrap transition-colors ${full ? 'w-full' : 'flex-1 min-w-[7.5rem]'} ${added ? 'bg-olive border-olive text-cream' : 'border-ink hover:bg-ink hover:text-cream'}`}>
      {added ? 'נוסף' : 'הוספה לבקשה'}
    </button>
  )
}

function Card({ it }: { it: Item }) {
  const [v, setV] = useState(0)
  const [q, setQ] = useState(1)
  const { added, add } = useAdd(it)
  return (
    <article className="prod-cell flex flex-col border-b border-l ln min-w-0">
      <button onClick={() => openItem(it.code)} className="aspect-square w-full shrink-0 overflow-hidden p-4 md:p-8 group" aria-label={`פרטים על ${it.name}`}>
        <img src={BASE + it.images[0]} alt={`${it.name}, קוד ${it.code}`} loading="lazy" decoding="async" className="prod-img w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-500" />
      </button>
      <div className="px-3 md:px-4 flex flex-col gap-2 pb-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-body font-medium text-[0.95rem] md:text-body leading-snug">{it.name}</h3>
          <span className="text-note text-muted shrink-0">{it.code}</span>
        </div>
        {it.variants.length < 2
          ? it.variants[0].dims && <p className="text-note text-muted">{fmtDims(it.variants[0].dims)}</p>
          : <><Sizes it={it} v={v} setV={setV} /><p className="text-note text-muted">{fmtDims(it.variants[v].dims)}</p></>}
      </div>
      <div className="flex flex-wrap gap-2 border-t ln p-2 md:p-3">
        <span className="hidden sm:contents"><Qty small value={q} set={setQ} /></span>
        <AddBtn added={added} onClick={() => add(v, q)} />
        <button onClick={() => openItem(it.code)} aria-label={`פרטים על ${it.name}`} className="group/a hidden sm:grid place-items-center w-9 h-9 shrink-0 border ln hover:border-ink hover:bg-ink hover:text-cream transition-colors"><Icon name="arrow-left" className="w-4 h-4 transition-transform group-hover/a:-translate-x-0.5" /></button>
      </div>
    </article>
  )
}

// פריט גדול: 'big' = 2x2 בראש קטגוריה ולסירוגין, 'wide' = 2x1 לרוחב. כמו עמוד במגזין
function Feature({ it, size = 'big', side = 'r', lead }: { it: Item; size?: 'big' | 'wide'; side?: Side; lead?: boolean }) {
  const [v, setV] = useState(0)
  const [q, setQ] = useState(1)
  const { added, add } = useAdd(it)
  return (
    <article className={`prod-cell col-span-2 grid border-b border-l ln min-w-0 ${side === 'l' ? LEFT : ''} ${size === 'big' ? 'md:row-span-2 grid-cols-[1fr_1.1fr] md:grid-cols-1 md:grid-rows-[1fr_auto]' : 'grid-cols-[1fr_1.1fr]'}`}>
      <button onClick={() => openItem(it.code)} aria-label={`פרטים על ${it.name}`} className={`min-h-56 overflow-hidden border-l ln group ${size === 'big' ? 'md:min-h-0 p-4 md:p-12 md:border-l-0' : 'p-4 md:p-8'}`}>
        <img src={BASE + it.images[0]} alt={`${it.name}, קוד ${it.code}`} loading="lazy" decoding="async" className="prod-img w-full h-full max-h-[30rem] object-contain group-hover:scale-[1.05] group-hover:-translate-y-1 transition-transform duration-700" />
      </button>
      <div className={`p-4 md:p-6 ln flex flex-col gap-3 justify-between min-w-0 ${size === 'big' ? 'md:border-t' : ''}`}>
        <div className="flex flex-col gap-1.5">
          <span className="text-note text-muted">{it.code}{lead ? ' · הפריט המוביל' : ''}</span>
          <h3 className="font-display font-bold text-sub">{it.name}</h3>
          <p className="text-note text-muted">{[it.material, it.color].filter(Boolean).join(' · ')}{it.variants[v].dims && <><br />{fmtDims(it.variants[v].dims)}</>}</p>
          <Sizes it={it} v={v} setV={setV} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Qty small value={q} set={setQ} />
          <AddBtn added={added} onClick={() => add(v, q)} />
        </div>
      </div>
    </article>
  )
}

// תצוגת טבלה: קוד, שם, מידות, צ'יפ גודל, כמות והוספה. למעצבות ולמפיקים שעובדים מקוד
function Row({ it }: { it: Item }) {
  const [v, setV] = useState(0)
  const [q, setQ] = useState(1)
  const { added, add } = useAdd(it)
  const dims = fmtDims(it.variants[v].dims)
  return (
    <tr className="border-b ln align-middle">
      <td className="hidden md:table-cell ps-4 md:ps-10 pe-3 text-note text-muted whitespace-nowrap w-20">{it.code}</td>
      <td className="ps-3 md:ps-0 pe-1 py-2 w-16 md:w-24">
        <button onClick={() => openItem(it.code)} aria-label={`פרטים על ${it.name}`} className="prod-cell block w-14 h-14 md:w-20 md:h-20">
          <img src={BASE + it.images[0]} alt="" loading="lazy" decoding="async" className="prod-img w-full h-full object-contain" />
        </button>
      </td>
      <td className="px-2 py-3 min-w-0">
        <button onClick={() => openItem(it.code)} className="text-start font-medium leading-snug hover:text-olive">{it.name}</button>
        <p className="md:hidden text-note text-muted">{it.code}{dims && ` · ${dims}`}</p>
        <div className="mt-1.5"><Sizes it={it} v={v} setV={setV} /></div>
      </td>
      <td className="hidden md:table-cell px-3 text-note text-muted">{dims}</td>
      <td className="pe-3 md:pe-10 py-2 w-0">
        <div className="flex flex-col md:flex-row gap-1.5 md:gap-2 items-stretch">
          <Qty small value={q} set={setQ} />
          <AddBtn added={added} onClick={() => add(v, q)} />
        </div>
      </td>
    </tr>
  )
}

// אריח אווירה: גדול (2x2) או רחב (2x1), לסירוגין מימין ומשמאל. התמונות זמניות, ראו data/media.ts
function Mood({ src, size, side }: { src: string; size: 'big' | 'wide'; side: Side }) {
  return (
    <figure className={`group relative bg-rose p-3 md:p-4 border-b border-l ln min-w-0 col-span-2 ${size === 'big' ? 'md:row-span-2' : ''} ${side === 'l' ? LEFT : ''}`}>
      <div className="relative w-full h-full overflow-hidden">
        <img src={src} alt={MOOD_ALT} loading="lazy" decoding="async" className={`w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04] ${size === 'big' ? 'aspect-[4/3] md:aspect-auto' : 'aspect-[2/1] md:aspect-auto'}`} />
      </div>
      <figcaption className="absolute bottom-6 right-6 md:bottom-8 md:right-8 bg-cream px-3 py-1.5 text-note font-medium">השראה מהשולחן</figcaption>
    </figure>
  )
}

function ItemModal({ it, close }: { it: Item; close: () => void }) {
  const [v, setV] = useState(0)
  const [q, setQ] = useState(1)
  const [img, setImg] = useState(0)
  const [copied, setCopied] = useState(false)
  const { added, add } = useAdd(it)
  const closeRef = useRef<HTMLButtonElement>(null)
  const url = `${location.origin}/catalog?item=${it.code}`
  useEffect(() => {
    closeRef.current?.focus()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', k)
    const o = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [close])
  const dims = fmtDims(it.variants[v].dims)
  return (
    <div className="fixed inset-0 z-40 bg-ink/45 grid md:place-items-center md:p-6" onClick={close}>
      <div role="dialog" aria-modal="true" aria-label={it.name} onClick={(e) => e.stopPropagation()} className="bg-cream w-full md:max-w-5xl mt-auto md:mt-0 max-h-[92vh] overflow-auto grid md:grid-cols-[1.1fr_1fr] border ln">
        <div className="prod-cell md:border-l border-b md:border-b-0 ln flex flex-col">
          <img src={BASE + it.images[img]} alt={`${it.name}, קוד ${it.code}`} className="prod-img w-full aspect-square object-contain p-8 md:p-14" />
          {it.images.length > 1 && (
            <div className="flex gap-2 p-3 border-t ln">
              {it.images.map((s, i) => (
                <button key={s} onClick={() => setImg(i)} aria-label={`תמונה ${i + 1} מתוך ${it.images.length}`} className={`w-14 h-14 border ${i === img ? 'border-ink' : 'border-transparent'}`}><img src={BASE + s} alt="" className="prod-img w-full h-full object-contain" /></button>
              ))}
            </div>
          )}
        </div>
        <div className="p-5 md:p-10 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <span className="text-note text-muted">{it.code}</span>
            <button ref={closeRef} onClick={close} aria-label="סגירה" className="w-10 h-10 -m-2 grid place-items-center hover:text-olive"><Icon name="close" className="w-7 h-7 transition-transform duration-300 hover:rotate-90" /></button>
          </div>
          <h2 className="font-display font-bold text-title">{it.name}</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-t ln pt-4">
            <dt className="text-muted">סוג</dt><dd>{it.type}</dd>
            <dt className="text-muted">חומר</dt><dd>{it.material}</dd>
            <dt className="text-muted">צבע</dt><dd>{it.color}</dd>
            {dims && <><dt className="text-muted">מידות</dt><dd>{dims}</dd></>}
          </dl>
          {it.variants.length > 1 && (
            <div className="flex flex-col gap-2">
              <p className="font-medium">גודל</p>
              <Sizes it={it} v={v} setV={setV} />
            </div>
          )}
          <div className="flex gap-2 md:mt-auto">
            <Qty value={q} set={setQ} />
            <button onClick={() => add(v, q)} className="btn btn-solid flex-1 !min-h-11 !px-3">{added ? 'נוסף לבקשה' : 'הוספה לבקשה'}</button>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-note border-t ln pt-4">
            <a className="group/s flex items-center gap-2 hover:text-olive" target="_blank" rel="noreferrer" href={wa(`${it.name}, קוד ${it.code}, מהקטלוג של משי:\n${url}`)}><Icon name="share" className="w-4.5 h-4.5 transition-transform group-hover/s:-rotate-12" /><span className="link">שליחת הפריט בוואטסאפ</span></a>
            <button className="group/s flex items-center gap-2 hover:text-olive" onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800) }}><Icon name="copy" className="w-4.5 h-4.5 transition-transform group-hover/s:scale-110" /><span className="link">{copied ? 'הקישור הועתק' : 'העתקת קישור'}</span></button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Catalog() {
  const loc = useLocation()
  const params = new URLSearchParams(loc.split('?')[1] || '')
  const openCode = params.get('item')
  const current = ITEMS.find((i) => i.code === openCode)
  const [type, setType] = useState(() => new URLSearchParams(location.search).get('type') || '')
  const [mat, setMat] = useState('')
  const [color, setColor] = useState('')
  const [q, setQ] = useState('')
  const [drawer, setDrawer] = useState(false)
  const [view, setViewS] = useState<View>(() => (localStorage.getItem('meshi-view') as View) || 'grid')
  const setView = (x: View) => { setViewS(x); localStorage.setItem('meshi-view', x) }
  const [missing, setMissing] = useState(true)

  const list = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/-/g, '')
    return ITEMS.filter((i) => (!type || i.type === type) && (!mat || i.material === mat) && (!color || i.color === color)
      && (!s || i.name.includes(s) || i.code.toLowerCase().replace(/-/g, '').includes(s) || i.type.includes(s)))
  }, [type, mat, color, q])
  const filtered = !!(type || mat || color || q)
  const active = [type, mat, color].filter(Boolean).length
  const clearAll = () => { setType(''); setMat(''); setColor(''); setQ('') }

  const groups = useMemo(() => {
    const order = [...TYPES, ...new Set(list.map((i) => i.type).filter((t) => !TYPES.includes(t)))]
    return order.map((t) => [t, list.filter((i) => i.type === t)] as const).filter(([, l]) => l.length)
  }, [list])

  const close = useMemo(() => () => go('/catalog'), [])

  const TypeChips = (
    <div className="flex flex-wrap gap-1.5">
      <button aria-pressed={!type} onClick={() => setType('')} className="chip">הכל</button>
      {TYPES.map((t) => <button key={t} aria-pressed={type === t} onClick={() => setType(type === t ? '' : t)} className="chip">{t}</button>)}
    </div>
  )
  const MatChips = (
    <div className="flex flex-wrap gap-1.5">
      <button aria-pressed={!mat} onClick={() => setMat('')} className="chip">כל החומרים</button>
      {MATERIALS.map((m) => <button key={m} aria-pressed={mat === m} onClick={() => setMat(mat === m ? '' : m)} className="chip">{m}</button>)}
    </div>
  )
  const ColorSw = <Swatches color={color} setColor={setColor} />
  const ColorSwLabeled = <Swatches color={color} setColor={setColor} labeled />
  const Toggle = (
    <div className="toggle shrink-0" role="group" aria-label="תצוגה">
      <button aria-pressed={view === 'table'} onClick={() => setView('table')} className="flex items-center gap-1.5"><Icon name="list" className="w-4 h-4" /><span className="hidden sm:inline">טבלה</span><span className="sm:hidden sr-only">טבלה</span></button>
      <button aria-pressed={view === 'grid'} onClick={() => setView('grid')} className="flex items-center gap-1.5"><Icon name="grid" className="w-4 h-4" /><span className="hidden sm:inline">גריד</span><span className="sm:hidden sr-only">גריד</span></button>
    </div>
  )
  const Search = (
    <div className="relative flex-1 md:flex-none md:w-60">
      <Icon name="search" className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
      <input type="search" aria-label="חיפוש בקטלוג" placeholder="חיפוש לפי שם או קוד" value={q} onChange={(e) => setQ(e.target.value)}
        className="chip w-full !h-9 !ps-9 bg-paper outline-none placeholder:text-muted focus:border-ink [&::-webkit-search-cancel-button]:hidden" />
      {q && <button onClick={() => setQ('')} aria-label="ניקוי החיפוש" className="absolute left-1 top-1/2 -translate-y-1/2 w-7 h-7 grid place-items-center hover:text-olive"><Icon name="close" className="w-5 h-5" /></button>}
    </div>
  )

  let n = 0 // מונה רץ לאריחי האווירה
  return (
    <>
      <section className="grid lg:grid-cols-[1fr_1.4fr] border-b ln">
        <div className="px-4 md:px-10 pt-12 pb-6 md:py-20 lg:border-l ln">
          <h1 className="font-display font-black text-title">קטלוג&nbsp;השכרה</h1>
        </div>
        <div className="px-4 md:px-10 pb-10 md:py-20 flex flex-col justify-end gap-3">
          <p className="max-w-[52ch]">מרכזי שולחן, פמוטים, אגרטלים ומנורות מהמחסן שלנו. בוחרים פריטים וכמויות, שולחים בקשה, ואנחנו חוזרות עם אישור זמינות והצעת&nbsp;מחיר.</p>
          <p className="text-note text-muted">לכל פריט יש קוד. אפשר לחפש לפיו, ולשלוח לנו אותו&nbsp;בוואטסאפ.</p>
          <p className="text-note text-muted">מעצבות ומפיקים? סמנו את זה בטופס&nbsp;הבקשה.</p>
        </div>
      </section>

      {openCode && !current && missing && (
        <div role="status" className="flex items-start justify-between gap-4 px-4 md:px-10 py-4 bg-rose border-b ln text-note">
          <p>לא מצאנו פריט עם הקוד {openCode}. אולי הוא כבר לא בקטלוג. בינתיים, הנה כל&nbsp;השאר.</p>
          <button onClick={() => { setMissing(false); go('/catalog') }} aria-label="סגירה" className="shrink-0 grid place-items-center w-7 h-7"><Icon name="close" className="w-6 h-6" /></button>
        </div>
      )}

      {/* סרגל סינון */}
      <div className="sticky top-16 z-20 bg-cream border-b ln">
        <div className="hidden md:flex flex-col gap-3 px-10 py-4">
          <div className="flex items-center gap-6">
            <span className="text-note text-muted w-10 shrink-0">סוג</span>
            <div className="flex-1">{TypeChips}</div>
            {Search}
            {Toggle}
          </div>
          <div className="flex items-center gap-6">
            <span className="text-note text-muted w-10 shrink-0">חומר</span>
            {MatChips}
            <span className="text-note text-muted ms-4">צבע</span>
            {ColorSw}
          </div>
        </div>
        <div className="md:hidden flex items-center gap-2 px-4 py-2.5">
          <button onClick={() => setDrawer(true)} className="chip !h-9 gap-2 shrink-0"><Icon name="filter" className="w-4 h-4" />סינון{active > 0 && <span className="bg-olive text-cream px-1.5">{active}</span>}</button>
          {Search}
          {Toggle}
        </div>
      </div>

      {filtered && (
        <div className="flex flex-wrap items-center gap-2 px-4 md:px-10 py-3 border-b ln">
          {[[type, setType], [mat, setMat], [color, setColor]].filter(([v]) => v).map(([v, set]) => (
            <button key={v as string} onClick={() => (set as (s: string) => void)('')} aria-label={`הסרת הסינון ${v}`} className="chip !h-8 gap-1.5 bg-paper">{v as string} <Icon name="close" className="w-4 h-4" /></button>
          ))}
          {q && <button onClick={() => setQ('')} aria-label={`הסרת הסינון ${q}`} className="chip !h-8 gap-1.5 bg-paper">״{q}״ <Icon name="close" className="w-4 h-4" /></button>}
          <button onClick={clearAll} className="link text-note ms-1">ניקוי הכל</button>
        </div>
      )}

      {drawer && (
        <div className="fixed inset-0 z-40 bg-ink/45 md:hidden" onClick={() => setDrawer(false)}>
          <div role="dialog" aria-modal="true" aria-label="סינון" onClick={(e) => e.stopPropagation()} className="absolute bottom-0 inset-x-0 max-h-[88vh] overflow-auto bg-cream border-t ln p-5 flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <p className="font-display font-bold text-sub">סינון</p>
              <div className="flex items-center gap-4">
                <button onClick={() => { setType(''); setMat(''); setColor('') }} className="link text-note">ניקוי הכל</button>
                <button onClick={() => setDrawer(false)} aria-label="סגירת הסינון" className="w-9 h-9 grid place-items-center"><Icon name="close" className="w-7 h-7" /></button>
              </div>
            </div>
            <div className="flex flex-col gap-2"><p className="text-note text-muted">סוג</p>{TypeChips}</div>
            <div className="flex flex-col gap-2"><p className="text-note text-muted">חומר</p>{MatChips}</div>
            <div className="flex flex-col gap-2"><p className="text-note text-muted">צבע</p>{ColorSwLabeled}</div>
            <button onClick={() => setDrawer(false)} disabled={!list.length} className="btn btn-solid w-full">{list.length ? 'הצגת התוצאות' : 'אין פריטים מתאימים'}</button>
          </div>
        </div>
      )}

      {!list.length ? (
        <section className="px-4 md:px-10 py-20 md:py-28 flex flex-col items-start gap-5 max-w-2xl">
          <h2 className="font-display font-bold text-title">לא מצאנו פריט&nbsp;כזה</h2>
          <p className="text-muted">נסו מילה אחרת או נקו את הסינון. מחפשים משהו מסוים? כתבו לנו, אולי זה מחכה&nbsp;במחסן.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={clearAll} className="btn">ניקוי הסינון</button>
            <a className="btn btn-solid" target="_blank" rel="noreferrer" href={wa(`שלום, חיפשתי בקטלוג "${q || [type, mat, color].filter(Boolean).join(', ')}" ולא מצאתי. יש לכן משהו כזה?`)}>לשאול בוואטסאפ</a>
          </div>
        </section>
      ) : groups.map(([t, items], gi) => (
        <section key={t} aria-label={t}>
          {/* כותרת קטגוריה: השם, ואחריו ראנר שנגלל עד קצה המסך (המוטיב מדף הבית) */}
          <div className="flex items-center gap-4 md:gap-6 ps-4 md:ps-10 pt-12 md:pt-16 pb-4 border-b ln overflow-x-clip">
            <h2 className="font-display font-bold text-sub shrink-0">{t}</h2>
            <RunnerBand className="flex-1 h-6 md:h-8 me-0" />
          </div>
          {view === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 grid-flow-row-dense -ml-px">
              {items.map((it, i) => {
                n++
                const rest = items.length - i
                // אריח אווירה כל 8 פריטים, לא בסוף קבוצה (כדי שלא יישארו חורים)
                const m = n / MOOD_EVERY
                const mood = !filtered && n % MOOD_EVERY === 0 && rest >= 4
                // פריט גדול בראש הקבוצה ועוד אחד כל 9, ופריט רחב באמצע. הצד מתחלף
                const big = (i === 0 && items.length >= 4) || (i > 0 && i % 9 === 0 && rest >= 5)
                const wide = !big && i % 9 === 5 && rest >= 4
                const side: Side = (gi + Math.floor(i / 9)) % 2 ? 'l' : 'r'
                return (
                  <Fragment key={it.code}>
                    {mood && <Mood src={CATALOG_MOOD[(m - 1) % CATALOG_MOOD.length]} size={m % 2 ? 'big' : 'wide'} side={m % 2 ? (side === 'l' ? 'r' : 'l') : side} />}
                    {big ? <Feature it={it} side={side} lead={i === 0} /> : wide ? <Feature it={it} size="wide" side={side === 'l' ? 'r' : 'l'} /> : <Card it={it} />}
                  </Fragment>
                )
              })}
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="sr-only"><tr><th>קוד</th><th>תמונה</th><th>שם</th><th>מידות</th><th>כמות</th></tr></thead>
              <tbody>{items.map((it) => <Row key={it.code} it={it} />)}</tbody>
            </table>
          )}
        </section>
      ))}

      {current && <ItemModal key={current.code} it={current} close={close} />}
    </>
  )
}
