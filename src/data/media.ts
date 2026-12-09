import { BASE } from '../lib/base'
// ============================================================
// r() = תמונות אמיתיות של משי. Freepik זמני נשאר רק בחלק מאריחי ההירו (design-, prod-).
// כשיגיעו עוד תמונות אמיתיות: מחליפים את האריחים האלה, כאן בלבד.
// ============================================================
// תמונות אמיתיות מתיק העבודות של משי (8.12.2026)
const r = (n: string) => `${BASE}img/real/real-${n}.webp`

export const STOCK_IS_TEMP = true

// הירו: רמיזה ברקע. השולחן הארוך בוורוד עתיק עם הקנדלברות, מתיק העבודות
export const HERO_PHOTO = r('arch')
// הירו: האירוע הוורוד מתיק העבודות (9.12.2026). [תמונה, תיאור, מיקוד החיתוך]
export const HERO_EVENT: { src: string; alt: string; pos: string }[] = [
  { src: r('pink-hall'), alt: 'אולם עם שולחנות ארוכים במפות ורודות, כיסאות עץ ועצים בין השולחנות', pos: '50% 88%' },
  { src: r('pink-lamps'), alt: 'שולחן ורוד עם מנורות אהיל, פמוטי זהב גבוהים וכדים בעיטור זהב', pos: '50% 75%' },
  { src: r('pink-flowers'), alt: 'שולחן ארוך עם סידורי ורדים ורודים ונרות לבנים', pos: '50% 50%' },
  { src: r('pink-table'), alt: 'מפה בגוון שמפניה, צלחות ורודות, מנורות אהיל ופרחים ורודים', pos: '50% 50%' },
]
// שלושת השירותים: קומפוזיציה של 3 תמונות [גדולה, עליונה, תחתונה]. השכרה נבנית בקוד (CatalogSpread)
export const SERVICE_PHOTOS = {
  design: [r('cave'), r('blue'), r('candles')],
  production: [r('hall'), r('signage'), r('arch')],
} as const

// קרוסלת "השראה מהשולחן": [נתיב, תיאור קצר של מה שרואים בתמונה]
export const CAROUSEL: [string, string][] = [
  [r('pink-lamps'), 'אהילים ופמוטי זהב בוורוד'],
  [r('cave'), 'שולחן ארוך במערה'],
  [r('pink-flowers'), 'ורדים ונרות לבנים'],
  [r('blue-lamps'), 'אהילים כחולים במערה'],
  [r('blue'), 'הורטנזיות כחולות'],
  [r('pink-table'), 'שמפניה וורוד'],
  [r('hall'), 'אולם בוורוד עתיק'],
  [r('blue-candelabra'), 'קנדלברות זכוכית'],
  [r('candles'), 'נרות ועמרנטוס'],
  [r('arch'), 'קנדלברות בקשת'],
  [r('signage'), 'שלטי כניסה באריחים'],
]

// אריחי אווירה גדולים בקטלוג
export const CATALOG_MOOD = [r('pink-lamps'), r('cave'), r('candles'), r('blue-lamps'), r('pink-flowers'), r('blue'), r('hall'), r('blue-candelabra'), r('arch'), r('pink-table')]

// אריחי ההירו (רצפה מוטה שמתיישרת): גרסאות 500px מ-img/tiles. product = מוצר על רקע לבן, מוצג ב-multiply על שמנת
export type HeroTile = { src: string; product?: boolean }
const t = (n: string, product?: boolean): HeroTile => ({ src: `${BASE}img/tiles/${n}.webp`, product })
export const HERO_TILES: HeroTile[] = [
  t('real-arch'), t('design-01'), t('M-017', true), t('real-cave'), t('prod-03'), t('real-candles'),
  t('M-020', true), t('real-blue'), t('design-10'), t('real-hall'), t('M-035', true), t('design-04'),
  t('real-signage'), t('M-064', true), t('design-07'), t('real-cave'), t('design-03'), t('M-012', true),
  t('real-blue'), t('M-067', true),
]
