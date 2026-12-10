import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useScroll } from 'motion/react'
import { CAROUSEL } from '../../data/media'
import DollyGallery from './DollyGallery'

// תיק העבודות: רקע קבוע (תמונת המערה, לא זז), והגלילה מעיפה את המצלמה בין התמונות לעומק.
// React Bits Pro, Dolly Gallery, מחובר לגלילת העמוד. לחיצה על תמונה מגדילה אותה.
const IMAGES = CAROUSEL.map(([src, alt]) => ({ src, alt }))

export default function WalkGallery({ poster }: { poster: string }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [cur, setCur] = useState(0)
  const [big, setBig] = useState<number | null>(null)
  const [w, setW] = useState(340)
  useEffect(() => {
    const f = () => setW(innerWidth < 768 ? Math.min(260, innerWidth * .62) : Math.min(380, innerWidth * .26))
    f(); addEventListener('resize', f)
    return () => removeEventListener('resize', f)
  }, [])
  useEffect(() => {
    if (big === null) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setBig(null) }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [big])
  return (
    <section ref={ref} className="wg" style={{ height: `${Math.round(Math.max(4, IMAGES.length * .55) * 100)}svh` }} aria-labelledby="wg-h">
      <div className="wg-stage">
        <img src={poster} alt="" className="walk-media" />
        <span className="walk-shade wg-shade" aria-hidden="true" />
        <DollyGallery images={IMAGES} progress={scrollYProgress} infinite={false} grayscale={0} itemWidth={w}
          aspectRatio={3 / 4} borderRadius={18} spacing={700} spread={.75} revealRange={2.2} passRange={.8}
          onIndexChange={setCur} onTileClick={setBig} ariaLabel="תמונות מאירועים שעיצבנו" />
        <div className="wg-head">
          <h2 id="wg-h" className="walk-h"><span className="walk-thin">אירועים</span><span className="walk-heavy">שעיצבנו.</span></h2>
        </div>
        <p className="wg-cap" aria-live="polite"><span className="wg-n" dir="ltr">{cur + 1} / {IMAGES.length}</span>{IMAGES[cur].alt}</p>
        {/* לקוראי מסך ולמקלדת: רשימה רגילה של התמונות */}
        <ul className="sr-only">
          {IMAGES.map((im, i) => <li key={im.src}><button type="button" onClick={() => setBig(i)}>הגדלת התמונה: {im.alt}</button></li>)}
        </ul>
      </div>
      {big !== null && createPortal(
        <div className="ring-big" role="dialog" aria-modal="true" aria-label={IMAGES[big].alt} onClick={() => setBig(null)}>
          <img src={IMAGES[big].src} alt={IMAGES[big].alt} />
          <p>{IMAGES[big].alt}</p>
          <button type="button" className="walk-btn walk-btn-ghost" autoFocus onClick={() => setBig(null)}>סגירה</button>
        </div>,
        document.body,
      )}
    </section>
  )
}
