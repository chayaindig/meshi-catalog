import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// build ל-GitHub Pages: npm run build:gh (האתר יושב תחת /meshi-catalog/)
export default defineConfig(({ mode }) => ({ base: mode === 'gh' ? '/meshi-catalog/' : '/', plugins: [react(), tailwindcss()], server: { port: 5271 } }))
