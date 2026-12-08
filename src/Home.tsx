import { SITE, GALLERY } from './data/store'
import { Anchor, Title, Icon, Arrow, type IconName } from './ui'
import { LightGrid, LightCell, IconRow } from './components/LightGrid'
import Hero from './components/home/Hero'
import Services from './components/home/Services'
import Carousel from './components/home/Carousel'
import Runner from './components/home/Runner'
import ContactSwitch from './components/home/ContactSwitch'

// תמונה של מאיה ושלי. כשתגיע: נתיב ל-WebP. עד אז מסגרת שומרת מקום. אסור תמונת מאגר או AI של אנשים
const ABOUT_IMG: string | null = null

function Marquee() {
  const t = ['עיצוב אירועים', 'הפקת אירועים', 'השכרת ציוד', 'ירושלים, מודיעין והסביבה']
  return (
    <div className="overflow-hidden border-b ln py-3.5 bg-ink text-cream" aria-hidden="true">
      <div className="marquee">
        {Array.from({ length: 2 }).map((_, k) => (
          <div key={k} className="flex items-center">
            {Array.from({ length: 4 }).flatMap((_, i) => t.map((w) => (
              <span key={i + w} className="flex items-center gap-6 px-3 whitespace-nowrap font-display font-bold text-body">
                {w}<Icon name="sparkle" className="w-4 h-4 text-rose" />
              </span>
            )))}
          </div>
        ))}
      </div>
    </div>
  )
}

// עלינו: גרסה ג מהתוכן (בלי הנושא הרפואי), עד שמאיה ושלי יאשרו נוסח
function About() {
  return (
    <section id="about" className="grid md:grid-cols-[1.3fr_1fr] border-b ln scroll-mt-16">
      <div className="px-4 md:px-10 py-14 md:py-24 flex flex-col justify-end gap-6 order-2 md:order-1 md:border-l ln">
        <Title text="שתי חברות,|אהבה אחת לעיצוב" className="!text-[clamp(2rem,4.3vw,3.6rem)] !leading-[1.02]" />
        <p className="max-w-[46ch]">אנחנו מכירות הרבה שנים. לשתינו תמיד הייתה זיקה לעיצוב, ועם הזמן גילינו שכל אחת מוציאה מהשנייה את הטוב ביותר. ככה צמחנו,&nbsp;ביחד.</p>
        <p className="max-w-[46ch] text-muted">היום אנחנו מעצבות ומפיקות אירועים, וגם משכירות את הפריטים שאיתם אנחנו&nbsp;עובדות.</p>
        <Anchor id="contact" className="link w-fit flex items-center gap-2 py-2.5 md:py-0">בואו נכיר <Arrow /></Anchor>
      </div>
      <div className="order-1 md:order-2 border-b md:border-b-0 ln p-6 md:p-12 grid place-items-center">
        {ABOUT_IMG
          ? <img src={ABOUT_IMG} alt="מאיה ושלי, השותפות של משי עיצובים" loading="lazy" className="w-full max-w-md aspect-[4/5] object-cover rounded-t-full" />
          : (
            // שומר מקום: מסגרת קשת כמו מראה, בפשתן ורוד, עם שני כוכבים. מתחלף בתמונה האמיתית בלי לשנות פריסה
            <figure className="relative w-full max-w-[22rem] md:max-w-md aspect-[4/5]">
              <span aria-hidden="true" className="absolute inset-0 rounded-t-full border border-ink/40 translate-x-3 translate-y-3 md:translate-x-4 md:translate-y-4" />
              <div className="absolute inset-0 rounded-t-full overflow-hidden bg-rose [background-image:var(--weave)] shadow-[0_24px_50px_-24px_rgba(28,26,23,.45)] grid place-items-center">
                <span aria-hidden="true" className="absolute inset-[7%] rounded-t-full border border-cream/80" />
                <div className="relative flex flex-col items-center gap-3 text-center px-8">
                  <span className="flex items-end gap-1" aria-hidden="true">
                    <Icon name="sparkle" className="w-8 h-8 text-olive" />
                    <Icon name="sparkle" className="w-4 h-4 text-olive mb-4" />
                  </span>
                  <span className="font-display font-black text-[clamp(2.5rem,6vw,4rem)] leading-none">מאיה ושלי</span>
                  <figcaption className="text-note text-ink/70">כאן תיכנס תמונה שלנו</figcaption>
                </div>
              </div>
            </figure>
          )}
      </div>
    </section>
  )
}

// גלריית אירועים: רק תמונות אמיתיות. מוסתרת עד ש-SITE.showGallery דולק
function Gallery() {
  if (!SITE.showGallery || !GALLERY.length) return null
  return (
    <section className="border-b ln">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-4 md:px-10 py-14 md:py-20 border-b ln">
        <div className="flex flex-col gap-4">
          <Title text="אירועים|שעיצבנו" />
          <p className="text-muted">כמה מהשולחנות שעיצבנו&nbsp;והפקנו.</p>
        </div>
        <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noreferrer" className="link">עוד אירועים באינסטגרם</a>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 -ml-px">
        {GALLERY.map(([src, cap]) => (
          <figure key={src} className="border-b border-l ln">
            <img src={src} alt={cap ? `שולחן מעוצב ב${cap}` : 'שולחן אירוע שעיצבה משי עיצובים'} loading="lazy" className="w-full aspect-square object-cover" />
            {cap && <figcaption className="px-4 py-3 text-note text-muted">{cap}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  const rows: [string, IconName, React.ReactNode, string?, boolean?][] = [
    ['ימים ושעות', 'clock', SITE.hours],
    ['אזור', 'pin', SITE.area],
    ['איסוף ציוד', 'pickup', SITE.pickup, undefined, true],
  ]
  return (
    <section id="contact" className="grid lg:grid-cols-[1.6fr_1fr] scroll-mt-16">
      <div className="px-4 md:px-10 py-16 md:py-24 lg:border-l ln min-w-0">
        <ContactSwitch />
      </div>
      <LightGrid as="dl" className="grid sm:grid-cols-2 lg:grid-cols-1 border-t lg:border-t-0 ln -ml-px content-start">
        {rows.map(([k, icon, v, href, wide], i) => (
          <LightCell key={k} i={i} className={`px-4 md:px-8 py-6 border-b border-l ln ${wide ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
            <dt className="text-note text-muted mb-2.5">{k}</dt>
            <dd><IconRow icon={icon} href={href} external={!!href && href.startsWith('http')}>{v}</IconRow></dd>
          </LightCell>
        ))}
      </LightGrid>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Services />
      <Carousel />
      <Runner />
      <About />
      <Gallery />
      <Contact />
    </>
  )
}
