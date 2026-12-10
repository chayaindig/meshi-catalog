import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { BASE } from '../../lib/base'
import { Link } from '../../ui'

// מסך כניסה: הלוגו, מונה טעינה של הסרטונים, "נכנסים לאירוע" ודילוג ישר לקטלוג
export default function Gate({ sources }: { sources: string[] }) {
  const [open, setOpen] = useState(() => sessionStorage.getItem('meshi-in') !== '1')
  const [pct, setPct] = useState(0)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (!open) return
    document.documentElement.style.overflow = 'hidden'
    // התקדמות לפי בתים שירדו מכל שלושת הסרטונים, כדי שהקו והלוגו יתמלאו ברצף ולא בקפיצות
    const got = sources.map(() => 0), tot = sources.map(() => 0)
    const tick = () => {
      const t = tot.reduce((a, b) => a + b, 0)
      setPct(t ? Math.min(100, Math.round((got.reduce((a, b) => a + b, 0) / t) * 100)) : 0)
    }
    sources.forEach((s, i) => fetch(s).then(async (r) => {
      tot[i] = Number(r.headers.get('content-length')) || 1
      const rd = r.body?.getReader()
      if (!rd) { await r.blob(); got[i] = tot[i]; return }
      for (;;) { const { done, value } = await rd.read(); if (done) break; got[i] += value.length; tick() }
      got[i] = tot[i]
    }).catch(() => { tot[i] = tot[i] || 1; got[i] = tot[i] }).finally(tick))
    return () => { document.documentElement.style.overflow = '' }
  }, [open, sources])
  const enter = () => {
    sessionStorage.setItem('meshi-in', '1')
    setLeaving(true)
    document.documentElement.style.overflow = ''
    setTimeout(() => setOpen(false), 900)
  }
  if (!open) return null
  return createPortal(
    <div className={`gate ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="כניסה לאתר">
      <img src={BASE + 'img/walk/poster-1.webp'} alt="" className="gate-bg" />
      <span className="walk-shade" aria-hidden="true" />
      <div className="gate-in">
        {/* הלוגו מתמלא מימין לשמאל יחד עם הקו שמתחתיו */}
        <div className="gate-mark" style={{ ['--g' as string]: pct / 100 }}>
          <img src={BASE + 'logo-mark.svg'} alt="משי עיצובים" className="gate-logo gate-logo-base" />
          <img src={BASE + 'logo-mark.svg'} alt="" aria-hidden="true" className="gate-logo gate-logo-fill" />
        </div>
        <span className="gate-line" role="progressbar" aria-label="טעינת האתר" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} style={{ ['--g' as string]: pct / 100 }} />
        <div className="gate-btns">
          <button type="button" className="walk-btn" onClick={enter} autoFocus>נכנסים לאירוע</button>
          <Link to="/catalog" className="walk-btn walk-btn-ghost">ישר לקטלוג</Link>
        </div>
      </div>
    </div>,
    document.body,
  )
}
