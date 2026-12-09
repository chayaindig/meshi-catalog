import { useEffect, useRef, useState } from 'react'
import { Anchor, Arrow, wa } from '../../ui'
import { BASE } from '../../lib/base'

// ANIMTD: mask-rise. "עלינו": כותרת שעולה מילה מילה מתוך קו, ולוח כהה עם הטקסט שעולה על תמונה שפורצת לקצה המסך.
// התמונות הן מאירועים של משי (אווירה), לא דיוקן. תמונה של מאיה ושלי עוד לא הגיעה.
const BIG = { src: `${BASE}img/real/real-candles.webp`, alt: 'שולחן ארוך עם נרות לבנים ועמרנטוס תלוי' }
const SMALL = { src: `${BASE}img/real/real-blue-candelabra.webp`, alt: 'קנדלברות זכוכית על שולחן כחול' }

function MaskRise({ text, id, play, delay = 0, stagger = 70 }: { text: string; id?: string; play: boolean; delay?: number; stagger?: number }) {
  let n = 0
  return (
    <h2 id={id} className={`mr ${play ? 'is-on' : ''}`} aria-label={text.replace(/\n/g, ' ')}>
      {text.split('\n').map((line, li) => (
        <span key={li} className="mr-line" aria-hidden="true">
          {line.split(' ').map((w, wi, arr) => {
            const d = delay + n++ * stagger
            return <span key={wi}><span className="mr-win"><span className="mr-word" style={{ transitionDelay: `${d}ms` }}>{w}</span></span>{wi < arr.length - 1 ? ' ' : ''}</span>
          })}
        </span>
      ))}
    </h2>
  )
}

export default function About() {
  const ref = useRef<HTMLElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.4 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} id="about" className={`ar ${on ? 'is-on' : ''}`} aria-labelledby="ar-title" dir="rtl">
      <MaskRise id="ar-title" text={'שתי חברות,\nאהבה אחת לעיצוב'} play={on} delay={100} />
      <p className="ar-lead">היום אנחנו מעצבות ומפיקות אירועים, וגם משכירות את הפריטים שאיתם אנחנו&nbsp;עובדות.</p>
      <figure className="ar-big">
        <div className="ar-clip"><img src={BIG.src} alt={BIG.alt} loading="lazy" decoding="async" draggable={false} /></div>
        <figure className="ar-small"><div className="ar-clip"><img src={SMALL.src} alt={SMALL.alt} loading="lazy" decoding="async" draggable={false} /></div></figure>
      </figure>
      <div className="ar-panel">
        <p className="ar-text">אנחנו מכירות הרבה שנים. לשתינו תמיד הייתה זיקה לעיצוב, ועם הזמן גילינו שכל אחת מוציאה מהשנייה את הטוב ביותר. ככה צמחנו,&nbsp;ביחד.</p>
        <div className="ar-cta">
          <Anchor id="contact" className="btn btn-solid">בואו נכיר <Arrow /></Anchor>
          <a href={wa('שלום מאיה ושלי, הגעתי מהאתר ואשמח להכיר.')} target="_blank" rel="noreferrer" className="ar-note link">או כתבו לנו בוואטסאפ</a>
        </div>
      </div>
    </section>
  )
}
