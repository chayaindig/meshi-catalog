import { useEffect, useState } from 'react'
import { useCart, useLocation, SITE } from './data/store'
import { Link, Anchor, Logo, Toast, Icon, Arrow, wa } from './ui'
import { LightGrid, LightCell, IconRow } from './components/LightGrid'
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
  const nav = [
    <Link key="h" to="/" className="navlink" aria-current={loc === '/' ? 'page' : undefined}>בית</Link>,
    <Link key="c" to="/catalog" className="navlink" aria-current={loc.startsWith('/catalog') ? 'page' : undefined}>קטלוג השכרה</Link>,
    <Anchor key="a" id="about" className="navlink">עלינו</Anchor>,
    <Anchor key="k" id="contact" className="navlink">יצירת קשר</Anchor>,
  ]
  return (
    <header className="sticky top-0 z-30 tex border-b ln">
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

function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t ln tex-paper">
      {/* הראנר נגלל לרוחב כל הדף כשמגיעים לפוטר */}
      <div className="pt-6 md:pt-8 overflow-x-clip"><RunnerBand className="h-7 md:h-9" end="start 70%" /></div>
      <LightGrid className="grid sm:grid-cols-2 lg:grid-cols-4">
        <LightCell i={0} className="p-6 md:p-10 flex flex-col gap-3 border-b sm:border-l lg:border-b-0 ln">
          <Logo big />
        </LightCell>
        <LightCell i={1} className="p-6 md:p-10 flex flex-col gap-0.5 md:gap-2.5 border-b lg:border-b-0 lg:border-l ln">
          <p className="font-display font-bold mb-1">ניווט</p>
          {[
            <Link to="/catalog" className="group/n flex items-center gap-2 w-fit hover:text-olive">קטלוג השכרה<Arrow className="w-3.5 h-3.5 opacity-0 group-hover/n:opacity-100 transition-opacity" /></Link>,
            <Anchor id="about" className="group/n flex items-center gap-2 w-fit hover:text-olive">עלינו<Arrow className="w-3.5 h-3.5 opacity-0 group-hover/n:opacity-100 transition-opacity" /></Anchor>,
            <Anchor id="contact" className="group/n flex items-center gap-2 w-fit hover:text-olive">יצירת קשר<Arrow className="w-3.5 h-3.5 opacity-0 group-hover/n:opacity-100 transition-opacity" /></Anchor>,
            <button onClick={() => window.dispatchEvent(new Event('open-request'))} className="group/n flex items-center gap-2 w-fit text-start hover:text-olive"><Icon name="bag" className="w-4 h-4" />הבקשה שלי<Arrow className="w-3.5 h-3.5 opacity-0 group-hover/n:opacity-100 transition-opacity" /></button>,
          ].map((el, k) => <span key={k} className="navlink w-fit [&>*]:py-2 md:[&>*]:py-0">{el}</span>)}
        </LightCell>
        <LightCell i={2} className="p-6 md:p-10 flex flex-col gap-3 border-b sm:border-b-0 sm:border-l ln">
          <p className="font-display font-bold mb-1">יצירת קשר</p>
          <IconRow icon="phone" href={`tel:${SITE.phone}`}><bdi dir="ltr">{SITE.phone}</bdi></IconRow>
          <IconRow icon="mail" href={`mailto:${SITE.email}`}>{SITE.email}</IconRow>
          <IconRow icon="whatsapp" href={wa()} external>וואטסאפ</IconRow>
          <IconRow icon="instagram" href={`https://instagram.com/${SITE.instagram}`} external>אינסטגרם</IconRow>
        </LightCell>
        <LightCell i={3} className="p-6 md:p-10 flex flex-col gap-3">
          <p className="font-display font-bold mb-1">ימים ושעות</p>
          <IconRow icon="clock"><span className="block max-w-60 text-pretty">{SITE.hours}</span></IconRow>
          <IconRow icon="pickup"><span className="block max-w-60 text-pretty">{SITE.pickup}</span></IconRow>
        </LightCell>
      </LightGrid>
      <p className="border-t ln px-6 md:px-10 py-4 text-note text-muted">© משי עיצובים {year}</p>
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
      <main id="main">{loc.startsWith('/catalog') ? <Catalog /> : <Home />}</main>
      <Footer />
      <FloatWA />
      <Toast />
      <RequestDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
