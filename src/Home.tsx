import { SITE } from './data/store'
import { Icon, type IconName } from './ui'
import { LightGrid, LightCell, IconRow } from './components/LightGrid'
import Hero from './components/home/Hero'
import Services from './components/home/Services'
import Carousel from './components/home/Carousel'
import Runner from './components/home/Runner'
import ContactSwitch from './components/home/ContactSwitch'
import About from './components/home/About'
import EventSlideshow from './components/home/EventSlideshow'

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
      <EventSlideshow />
      <Contact />
    </>
  )
}
