import { BASE } from '../../lib/base'
import { ITEMS } from '../../data/store'

// הדמיה של קטלוג מודפס פתוח, בנויה בקוד מהמוצרים האמיתיים (multiply על נייר)
const PAGES = [['M-017', 'M-061', 'M-022', 'M-012'], ['M-035', 'M-025', 'M-016', 'M-032']]
const get = (c: string) => ITEMS.find((i) => i.code === c)!
const dim = (d: string) => d.split('|')[0]?.trim()

function Page({ codes, n, side }: { codes: string[]; n: number; side: 'r' | 'l' }) {
  return (
    <div className={`@container relative bg-[#f6f2ea] flex flex-col min-w-0 ${side === 'r' ? 'shadow-[inset_14px_0_18px_-14px_rgba(28,26,23,.35)]' : 'shadow-[inset_-14px_0_18px_-14px_rgba(28,26,23,.35)]'}`}>
      <div className="flex items-center justify-between px-[6cqi] pt-[5cqi] pb-[3cqi] border-b border-[var(--line)] mx-[4cqi]">
        <span className="font-display font-bold text-note">משי</span>
        <span className="text-note text-muted">{n}</span>
      </div>
      <div className="grid grid-cols-1 @[15rem]:grid-cols-2 flex-1 px-[4cqi] pb-[4cqi]">
        {codes.map((c, i) => {
          const it = get(c)
          return (
            <div key={c} className={`flex flex-col items-center justify-end gap-1 py-[3cqi] min-h-0 ${i > 1 ? 'hidden @[15rem]:flex' : ''}`}>
              <img src={BASE + it.images[0]} alt="" loading="lazy" className="w-full flex-1 min-h-0 object-contain mix-blend-multiply" />
              <span className="text-note leading-none whitespace-nowrap">{c}</span>
              <span className="hidden @[15rem]:block text-note text-muted leading-none whitespace-nowrap">{dim(it.variants[0].dims)}{/מטר/.test(it.variants[0].dims) ? '' : ' ס״מ'}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function CatalogSpread() {
  return (
    <div className="relative w-full h-full bg-rose grid place-items-center overflow-hidden" role="img" aria-label="הדמיה של קטלוג ההשכרה של משי, עם קוד ומידות לכל פריט">
      <div className="relative w-[88%] max-w-[44rem] aspect-[4/3] lg:aspect-[3/2.1]">
        {/* דף רופף מתחת */}
        <div className="absolute inset-[4%_18%_-2%_30%] bg-paper rotate-[7deg] shadow-[0_8px_24px_rgba(28,26,23,.18)]" />
        <div className="absolute inset-0 grid grid-cols-2 -rotate-[3deg] shadow-[0_18px_40px_rgba(28,26,23,.25)]">
          <Page codes={PAGES[0]} n={12} side="r" />
          <Page codes={PAGES[1]} n={13} side="l" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-ink/25" aria-hidden="true" />
        </div>
        {/* תווית קטנה מוטה, כמו פתק על הקטלוג */}
        <span className="absolute -bottom-4 right-[6%] rotate-[4deg] bg-cream border border-ink px-3 py-1.5 text-note font-medium whitespace-nowrap shadow-[0_8px_24px_rgba(28,26,23,.16)]">קוד לכל פריט</span>
      </div>
    </div>
  )
}
