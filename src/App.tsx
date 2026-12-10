import { useEffect, useRef, useState } from 'react'
import { useCart, useLocation, SITE } from './data/store'
import { Link, Anchor, Logo, Toast, Icon, wa } from './ui'
import { watchOrphans } from './lib/noOrphans'
import RunnerBand from './components/RunnerBand'
import Home from './Home'
import Catalog from './Catalog'
import RequestDrawer from './RequestDrawer'

// תאימות לאחור: קבצים ישנים ייבאו את אלה מכאן
export { Link, Logo } from './ui'

function Header({ onCart }: { onCart: () => void }) {
  const lines = useCart()
  const loc = useLocation()
  const n = lines.reduce((s, l) => s + l.qty, 0)
  const [menu, setMenu] = useState(false)
  useEffect(() => setMenu(false), [loc])
  // בדף הבית, מעל סצנות ההליכה, הכותרת שקופה ולבנה
  const [over, setOver] = useState(false)
  useEffect(() => {
    if (loc !== '/') { setOver(false); return }
    const f = () => { const e = document.querySelector<HTMLElement>('.finale'); setOver(!!e && scrollY < e.offsetTop - 64) }
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f)
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f) }
  }, [loc])
  const nav = [
    <Link key="h" to="/" className="navlink" aria-current={loc === '/' ? 'page' : undefined}>בית</Link>,
    <Link key="c" to="/catalog" className="navlink" aria-current={loc.startsWith('/catalog') ? 'page' : undefined}>קטלוג השכרה</Link>,
    <Anchor key="a" id="about" className="navlink">עלינו</Anchor>,
    <Anchor key="k" id="contact" className="navlink">יצירת קשר</Anchor>,
  ]
  return (
    <header className={`${loc === '/' ? 'fixed inset-x-0' : 'sticky'} top-0 z-30 transition-colors duration-300 ${over ? 'hdr-over' : 'tex border-b ln'}`}>
      <div className="flex items-center justify-between gap-4 h-16 px-4 md:px-10">
        <Link to="/" className="shrink-0"><Logo /></Link>
        <nav aria-label="ראשי" className="hidden md:flex gap-9 text-[0.95rem] [&_a]:py-1 [&_a:hover]:text-olive">{nav}</nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label={menu ? 'סגירת התפריט' : undefined} className="md:hidden h-10 px-3 text-[0.95rem]">{menu ? 'סגירה' : 'תפריט'}</button>
          <button onClick={onCart} aria-label={`הבקשה שלי, ${n} פריטים`} className="group flex items-center gap-2.5 h-10 ps-3 pe-1 border ln text-[0.95rem] font-medium hover:border-ink transition-colors">
            <Icon name="bag" className="w-4.5 h-4.5 transition-transform duration-300 group-hover:-rotate-12" />
            <span className="hidden sm:inline">הבקשה שלי</span>
            <span className="sm:hidden">בקשה</span>
            <span key={n} className={`grid place-items-center min-w-8 h-8 px-1.5 text-note transition-colors ${n ? 'bg-olive text-cream bump' : 'bg-ink/8'}`}>{n}</span>
          </button>
        </div>
      </div>
      {menu && (
        <nav aria-label="ראשי" className="md:hidden border-t ln flex flex-col font-display font-bold text-sub [&_a]:px-5 [&_a]:py-4 [&_a]:min-h-14 [&_a]:border-b [&_a]:border-[var(--line)]">{nav}</nav>
      )}
    </header>
  )
}

// ANIMTD: reveal-footer. הפוטר יושב מאחורי הדף, והדף נגלל ומתרומם ממנו וחושף אותו.
function Footer() {
  const year = new Date().getFullYear()
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const f = ref.current
    if (!f) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { f.style.setProperty('--p', '1'); return }
    let raf = 0
    const tick = () => {
      raf = 0
      const end = document.querySelector('.page-end')
      if (!end) return
      const b = end.getBoundingClientRect().bottom
      const p = Math.min(Math.max((innerHeight - b) / Math.max(f.offsetHeight, 1), 0), 1)
      f.style.setProperty('--p', p.toFixed(4))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  const menu = [
    <Link to="/catalog">קטלוג השכרה</Link>,
    <Anchor id="about">עלינו</Anchor>,
    <Anchor id="contact">יצירת קשר</Anchor>,
    <button type="button" onClick={() => window.dispatchEvent(new Event('open-request'))}>הבקשה שלי</button>,
  ]
  const toTop = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  return (
    <footer ref={ref} className="rf" dir="rtl">
      <div className="rf-say">
        <p className="rf-close">עיצוב והפקת אירועים<br />והשכרת ציוד</p>
        <p className="rf-tag">{SITE.area}</p>
      </div>
      <nav className="rf-menu" aria-label="תפריט תחתון">
        {menu.map((el, i) => <span key={i} className="rf-link" style={{ ['--i' as string]: i }}>{el}</span>)}
      </nav>
      <div className="rf-contact">
        <a href={`tel:${SITE.phone}`}><Icon name="phone" className="w-[18px] h-[18px]" /><bdi dir="ltr">{SITE.phone}</bdi></a>
        <a href={`mailto:${SITE.email}`}><Icon name="mail" className="w-[18px] h-[18px]" /><bdi dir="ltr">{SITE.email}</bdi></a>
        <a href={wa()} target="_blank" rel="noreferrer"><Icon name="whatsapp" className="w-[18px] h-[18px]" />וואטסאפ</a>
        <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noreferrer"><Icon name="instagram" className="w-[18px] h-[18px]" />אינסטגרם</a>
        <p className="rf-hours"><Icon name="clock" className="w-[18px] h-[18px]" />{SITE.hours}</p>
      </div>
      <span className="rf-line" aria-hidden="true" />
      <div className="rf-name" aria-hidden="true"><span>משי עיצובים</span></div>
      <p className="rf-legal">© משי עיצובים <bdi dir="ltr">{year}</bdi></p>
      <button type="button" className="rf-top" onClick={toTop}><span className="rf-arr" aria-hidden="true">↑</span>למעלה</button>
    </footer>
  )
}

function FloatWA() {
  return (
    <a href={wa('שלום מאיה ושלי, הגעתי מהאתר ואשמח לדבר על אירוע.')} target="_blank" rel="noreferrer" aria-label="כתבו לנו בוואטסאפ"
      className="group fixed z-30 bottom-5 right-4 md:right-6 w-13 h-13 grid place-items-center rounded-full bg-olive text-cream hover:bg-olive-deep hover:scale-105 shadow-[0_8px_24px_rgba(28,26,23,.22)] transition-[background-color,scale]">
      <Icon name="whatsapp" className="w-7 h-7 transition-transform duration-300 group-hover:-rotate-12" />
    </a>
  )
}

export default function App() {
  const loc = useLocation()
  const [cartOpen, setCartOpen] = useState(false)
  useEffect(() => watchOrphans(), [])
  useEffect(() => {
    const f = () => setCartOpen(true)
    window.addEventListener('open-request', f)
    return () => window.removeEventListener('open-request', f)
  }, [])
  useEffect(() => { if (location.hash) document.querySelector(location.hash)?.scrollIntoView() }, [loc])
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-50 focus:bg-ink focus:text-cream focus:px-4 focus:py-2">דילוג לתוכן הראשי</a>
      <Header onCart={() => setCartOpen(true)} />
      <div className="page-end">
        <main id="main">{loc.startsWith('/catalog') ? <Catalog /> : <Home />}</main>
        {/* הראנר נגלל לרוחב הדף לפני שהפוטר נחשף */}
        <div className="pt-6 md:pt-8 pb-6 md:pb-8 overflow-x-clip"><RunnerBand className="h-7 md:h-9" end="start 70%" /></div>
      </div>
      <Footer />
      <FloatWA />
      <Toast />
      <RequestDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
