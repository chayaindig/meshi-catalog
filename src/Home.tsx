import { SITE } from './data/store'
import { type IconName } from './ui'
import { IconRow } from './components/LightGrid'
import Hero from './components/home/Hero'
import Services from './components/home/Services'
import Carousel from './components/home/Carousel'
import Runner from './components/home/Runner'
import ContactSwitch from './components/home/ContactSwitch'
import About from './components/home/About'
import TableItem from './components/TableItem'
import EventSlideshow from './components/home/EventSlideshow'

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
  return (
    <>
      <Hero />
      <div className="relative"><Services /><TableItem code="M-017" top="calc(100svh * .55)" /></div>
      <div className="relative"><Carousel /><TableItem code="M-061" top="74%" /></div>
      <div className="relative"><Runner /><TableItem code="M-010" top="calc(100svh * .2)" /></div>
      <About />
      <div className="relative"><EventSlideshow /><TableItem code="M-048" top="38%" /></div>
      <div className="relative"><Contact /><TableItem code="M-076" top="30%" /></div>
    </>
  )
}
