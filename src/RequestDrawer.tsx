import { BASE } from './lib/base'
import { useEffect, useRef, useState } from 'react'
import { ITEMS, cart, go, useCart } from './data/store'
import { wa, Icon } from './ui'

// נערכים מהפאנל (request.note1 עד note3), נוסח הבריף
const NOTES = ['הזמינות תאושר סופית על ידינו.', 'מינימום הזמנה 300 שקלים.', 'איסוף עצמי. משלוח בתיאום.']

type Errors = Partial<Record<'name' | 'phone' | 'date' | 'cart', string>>
const ddmmyyyy = (iso: string) => iso.split('-').reverse().join('.')

function validate(f: FormData, empty: boolean): Errors {
  const e: Errors = {}
  const name = String(f.get('name') || '').trim()
  const phone = String(f.get('phone') || '').replace(/\D/g, '')
  const date = String(f.get('date') || '')
  if (!name) e.name = 'איך לפנות אליכם? כתבו שם.'
  if (!phone) e.phone = 'צריך טלפון כדי שנוכל לחזור אליכם.'
  else if (phone.length < 9 || phone.length > 10) e.phone = 'המספר נראה חסר. בדקו שיש בו 9 או 10 ספרות.'
  if (!date) e.date = 'בחרו תאריך אירוע, כדי שנבדוק זמינות.'
  else if (date < new Date().toISOString().slice(0, 10)) e.date = 'התאריך הזה כבר עבר. בדקו שבחרתם את התאריך הנכון.'
  if (empty) e.cart = 'הבקשה ריקה. הוסיפו לפחות פריט אחד מהקטלוג.'
  return e
}

export default function RequestDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lines = useCart()
  const [step, setStep] = useState<'list' | 'form' | 'done'>('list')
  const [sent, setSent] = useState<{ no: number; name: string; date: string } | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    const o = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [open, onClose])

  useEffect(() => { if (!open && step === 'done') setStep('list') }, [open, step])

  if (!open) return null
  const units = lines.reduce((s, l) => s + l.qty, 0)

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const errs = validate(f, !lines.length)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSending(true)
    // שלב הפיתוח: כאן תיווצר רשומה ב-Supabase ויישלח מייל לשתי השותפות. כרגע מספר זמני.
    setTimeout(() => {
      const no = 1000 + Math.floor(Math.random() * 9000)
      setSent({ no, name: String(f.get('name')), date: ddmmyyyy(String(f.get('date'))) })
      cart.clear()
      setSending(false)
      setStep('done')
    }, 500)
  }

  const title = step === 'form' ? 'פרטי האירוע' : step === 'done' ? 'הבקשה נשלחה' : 'הבקשה שלי'
  const errCount = Object.keys(errors).length
  const field = (n: 'name' | 'phone' | 'date' | 'place', label: string, type: string, req: boolean, ph?: string, help?: string) => (
    <label className="flex flex-col gap-1.5">
      <span className="font-medium">{label}{req && ' *'}</span>
      <input name={n} type={type} placeholder={ph} aria-invalid={n !== 'place' && !!errors[n]} className="field" dir={type === 'tel' ? 'ltr' : undefined} style={type === 'tel' ? { textAlign: 'right' } : undefined} />
      {help && <span className="text-note text-muted">{help}</span>}
      {n !== 'place' && errors[n] && <span className="text-note text-[#8a3b2f]">{errors[n]}</span>}
    </label>
  )

  return (
    <div className="fixed inset-0 z-50 bg-ink/45" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="absolute inset-y-0 left-0 w-full sm:w-[460px] bg-cream sm:border-r ln flex flex-col">
        <div className="flex justify-between items-center h-16 shrink-0 px-5 border-b ln">
          <p className="font-display font-bold text-sub">{title}</p>
          <button ref={closeRef} onClick={onClose} aria-label="סגירה" className="w-10 h-10 -me-2 grid place-items-center hover:text-olive"><Icon name="close" className="w-7 h-7 transition-transform duration-300 hover:rotate-90" /></button>
        </div>

        {step === 'done' && sent ? (
          <div className="flex-1 overflow-auto p-6 flex flex-col gap-5">
            <h2 className="font-display font-bold text-title">תודה, הבקשה&nbsp;אצלנו</h2>
            <p className="border-y ln py-4">מספר הבקשה: <b className="font-medium">{sent.no}</b></p>
            <p>הבקשה הגיעה למאיה ולשלי. נבדוק זמינות לתאריך שלכם ונחזור עם אישור והצעת&nbsp;מחיר.</p>
            <a href={wa(`שלום מאיה ושלי, שלחתי עכשיו בקשה באתר.\nמספר בקשה: ${sent.no}\nשם: ${sent.name}\nתאריך האירוע: ${sent.date}`)} target="_blank" rel="noreferrer" className="btn btn-solid">
              <Icon name="whatsapp" className="w-6 h-6" /> שליחת הודעה בוואטסאפ
            </a>
            <p className="text-note text-muted -mt-2">ככה הבקשה תגיע אלינו גם לטלפון, עם&nbsp;המספר&nbsp;שלה.</p>
            <button onClick={() => { onClose(); go('/catalog'); window.scrollTo(0, 0) }} className="btn">חזרה לקטלוג</button>
            <p className="text-note text-muted">אין פעילות בשבת. בקשה שנשלחת בשבת נטפל בה&nbsp;אחריה.</p>
          </div>
        ) : step === 'form' ? (
          <form onSubmit={submit} noValidate className="flex-1 overflow-auto p-5 flex flex-col gap-4">
            {errCount > 1 && <p role="alert" className="bg-rose px-4 py-3 text-note">חסרים כמה פרטים. סימנו לכם אותם&nbsp;למטה.</p>}
            {errors.cart && <p role="alert" className="bg-rose px-4 py-3 text-note">{errors.cart}</p>}
            {field('name', 'שם מלא', 'text', true, 'שם ושם משפחה')}
            {field('phone', 'טלפון', 'tel', true, '050-0000000')}
            {field('date', 'תאריך האירוע', 'date', true, undefined, 'כדי שנבדוק זמינות לתאריך הזה')}
            {field('place', 'מקום האירוע', 'text', false, 'אולם, עיר או כתובת')}
            <fieldset className="flex flex-col gap-2">
              <legend className="font-medium mb-1.5">סוג לקוח</legend>
              <label className="flex gap-2.5 items-center"><input type="radio" name="kind" value="private" defaultChecked className="accent-olive w-4 h-4" /> לקוח פרטי</label>
              <label className="flex gap-2.5 items-center"><input type="radio" name="kind" value="pro" className="accent-olive w-4 h-4" /> מעצבת או מפיק אירועים</label>
            </fieldset>
            <label className="flex flex-col gap-1.5">
              <span className="font-medium">הערות</span>
              <textarea name="notes" rows={3} placeholder="סגנון, צבעים, מתי נוח לאסוף, או כל דבר שחשוב שנדע" className="field !h-auto py-3" />
            </label>
            <p className="text-note text-muted">* שדה חובה</p>
            <ul className="text-note border-y ln py-3 space-y-1">{NOTES.map((n) => <li key={n}>{n}</li>)}</ul>
            <button disabled={sending} className="btn btn-solid w-full">{sending ? 'שולחים' : 'שליחת הבקשה'}</button>
            <p className="text-note text-muted text-center -mt-1">נחזור אליכם עם אישור זמינות והצעת&nbsp;מחיר.</p>
            <p className="text-note text-muted text-center">הפרטים משמשים רק לטיפול&nbsp;בבקשה.</p>
            <button type="button" onClick={() => setStep('list')} className="link text-note w-fit mx-auto">חזרה לרשימה</button>
          </form>
        ) : !lines.length ? (
          <div className="flex-1 p-6 flex flex-col gap-4">
            <h2 className="font-display font-bold text-title">הבקשה עדיין&nbsp;ריקה</h2>
            <p className="text-muted">בחרו פריטים מהקטלוג, והם יחכו&nbsp;לכם&nbsp;כאן.</p>
            <button onClick={() => { onClose(); go('/catalog'); window.scrollTo(0, 0) }} className="btn btn-solid w-fit">לקטלוג</button>
          </div>
        ) : (
          <>
            <p className="px-5 py-3 border-b ln text-note bg-paper">זו עדיין לא הזמנה. שולחים לנו את הרשימה, ואנחנו בודקות זמינות וחוזרות&nbsp;אליכם.</p>
            <div className="flex-1 overflow-auto">
              {lines.map((l, i) => {
                const it = ITEMS.find((x) => x.code === l.code)!
                const v = it.variants[l.variant]
                return (
                  <div key={l.code + l.variant} className="flex gap-3 px-5 py-3 border-b ln items-center">
                    <div className="prod-cell w-16 h-16 shrink-0"><img src={BASE + it.images[0]} alt="" className="prod-img w-full h-full object-contain" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium leading-snug line-clamp-2">{it.name}</p>
                      <p className="text-note text-muted">{it.code}{v.label && ` · ${v.label}`}</p>
                      <button onClick={() => cart.set(i, 0)} aria-label={`הסרת ${it.name} מהבקשה`} className="link text-note text-muted py-2 -my-2">הסרה</button>
                    </div>
                    <div className="flex items-center border ln h-9 text-note shrink-0">
                      <button className="w-8 h-full grid place-items-center hover:bg-ink/5" onClick={() => cart.set(i, l.qty - 1)} aria-label="הפחתה"><Icon name="minus" className="w-5 h-5" /></button>
                      <span className="w-8 text-center">{l.qty}</span>
                      <button className="w-8 h-full grid place-items-center hover:bg-ink/5" onClick={() => cart.set(i, l.qty + 1)} aria-label="הוספה"><Icon name="plus" className="w-5 h-5" /></button>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="p-5 border-t ln flex flex-col gap-3">
              <p className="text-note text-muted">{lines.length} פריטים, {units} יחידות</p>
              <button onClick={() => { setErrors({}); setStep('form') }} className="btn btn-solid w-full">להמשך, פרטי האירוע</button>
              <p className="text-note text-center">בלי תשלום ובלי&nbsp;התחייבות.</p>
              <p className="text-note text-muted text-center">הרשימה נשמרת בדפדפן הזה, אפשר לחזור אליה אחר&nbsp;כך.</p>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
