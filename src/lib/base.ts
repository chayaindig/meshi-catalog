// כתובת הבסיס של האתר: '/' מקומית, '/meshi-catalog/' ב-GitHub Pages. כל נתיב לקובץ ב-public עובר דרך כאן
export const BASE = import.meta.env.BASE_URL
export const asset = (p: string) => BASE + p.replace(/^\//, '')
