import { SITE, ITEMS } from './data/store'
import { type IconName, Link, Arrow, Anchor } from './ui'
import { IconRow } from './components/LightGrid'
import ContactSwitch from './components/home/ContactSwitch'
import About from './components/home/About'
import Gate from './components/walk/Gate'
import WalkGallery from './components/walk/WalkGallery'
import Stack from './components/walk/Stack'
import { Scene, Beat } from './components/walk/Scene'
import { BASE } from './lib/base'

// "נכנסים לאירוע": הגלילה מזיזה את המצלמה לאורך השולחנות האמיתיים של מאיה ושלי.
// שלוש סצנות נעוצות, ובסוף ההליכה הקטלוג, שהוא העיקר.
const V = (n: number) => BASE + `img/walk/walk-${n}.mp4`
const P = (n: number) => BASE + `img/walk/poster-${n}.webp`
const SHOW = ['M-017', 'M-061', 'M-010', 'M-048', 'M-076', 'M-020', 'M-016', 'M-068']

function Contact() {
  const rows: [string, IconName, React.ReactNode, string?, boolean?][] = [
    ['ימים ושעות', 'clock', SITE.hours],
    ['אזור', 'pin', SITE.area],
    ['איסוף ציוד', 'pickup', SITE.pickup, undefined, true],
  ]
  return (
    <section id="contact" className="screen grid lg:grid-cols-[1.6fr_1fr] lg:items-center gap-10 lg:gap-16 px-4 md:px-10 py-16 md:py-20 scroll-mt-16">
      <div className="min-w-0">
        <ContactSwitch />
      </div>
      <dl className="grid sm:grid-cols-2 lg:grid-cols-1 gap-8 content-center">
        {rows.map(([k, icon, v, href, wide]) => (
          <div key={k} className={wide ? 'sm:col-span-2 lg:col-span-1' : ''}>
            <dt className="text-note text-muted mb-2">{k}</dt>
            <dd><IconRow icon={icon} href={href} external={!!href && href.startsWith('http')}>{v}</IconRow></dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default function Home() {
  const show = SHOW.map((c) => ITEMS.find((i) => i.code === c)!).filter(Boolean)
  return (
    <>
      <Gate sources={[V(1), V(2), V(3)]} />

      <Scene src={V(1)} poster={P(1)} len={3.2} label="פתיחה">
        {(p) => (
          <>
            <Beat p={p} r={[0, 0, .26, .36]} className="walk-center">
              <h1 className="walk-h">
                <span className="sr-only">משי עיצובים: </span>
                <span className="walk-thin">עיצוב והפקת אירועים</span>
                <span className="walk-heavy">והשכרת&nbsp;ציוד.</span>
              </h1>
              <p className="walk-sub">מעצבות ומפיקות אירועים, ומשכירות את מה שעל השולחן. מאזור&nbsp;ירושלים.</p>
              <div className="walk-ctas">
                <Link to="/catalog" className="walk-btn">לקטלוג הציוד <Arrow /></Link>
                <Anchor id="contact" className="walk-btn walk-btn-ghost">יצירת קשר</Anchor>
              </div>
            </Beat>
            <Beat p={p} r={[.4, .5, .9, 1]} className="walk-center">
              <p className="walk-list">
                <span>קונספט וצבעים.</span>
                <span>הפקה מלאה, עד יום האירוע.</span>
                <span>פריטים מהמחסן שלנו.</span>
                <span className="walk-heavy">שולחן אחד שלם.</span>
              </p>
              <p className="walk-hint">ממשיכים לגלול, ונעבור יחד לאורך&nbsp;השולחן</p>
            </Beat>
          </>
        )}
      </Scene>

      <Scene src={V(2)} poster={P(2)} len={4.6} label="מה אנחנו עושות">
        {(p) => (
          <>
            <Beat p={p} r={[0, .08, .18, .24]} className="walk-center">
              <span className="walk-pill">מתחילות מהשולחן</span>
              <h2 className="walk-h"><span className="walk-thin">כל פרט על השולחן</span><span className="walk-heavy">נבחר&nbsp;בכוונה.</span></h2>
            </Beat>
            <Beat p={p} r={[.24, .3, .96, 1]} className="walk-side">
              <Stack p={p} />
            </Beat>
          </>
        )}
      </Scene>

      <Scene src={V(3)} poster={P(3)} len={2} label="אירוע אחר, עולם אחר">
        {(p) => (
          <Beat p={p} r={[.08, .25, .75, .95]} className="walk-center">
            <h2 className="walk-h"><span className="walk-thin">אירוע אחר,</span><span className="walk-heavy">עולם&nbsp;אחר.</span></h2>
          </Beat>
        )}
      </Scene>

      <WalkGallery poster={P(3)} />

      <section className="finale" aria-labelledby="finale-h">
        <div className="finale-head">
          <h2 id="finale-h" className="walk-h finale-h"><span className="walk-thin">ועכשיו,</span><span className="walk-heavy">המחסן&nbsp;פתוח.</span></h2>
          <p className="finale-sub">כל מה שראיתם על השולחנות, ועוד, להשכרה. בוחרים פריטים, שולחים בקשה, ואנחנו חוזרות&nbsp;אליכם.</p>
          <Link to="/catalog" className="walk-btn walk-btn-dark">לכל הקטלוג <Arrow /></Link>
        </div>
        <ul className="finale-grid">
          {show.map((it) => (
            <li key={it.code}>
              <Link to={`/catalog?item=${it.code}`} className="finale-item">
                <span className="finale-img"><img src={BASE + it.images[0]} alt="" loading="lazy" decoding="async" /></span>
                <span className="finale-name">{it.name}</span>
                <span className="finale-code">{it.code}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <About />
      <Contact />
    </>
  )
}
