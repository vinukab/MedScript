import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// The web app calls the API via the relative `/api` base path (ADR-21). In dev,
// Vite proxies `/api` to the NestJS server so the browser and API are same-origin
// (first-party cookies, no CORS). In production the same path is handled by an
// edge rewrite (vercel.json). Override the proxy target with VITE_API_PROXY.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY ?? 'http://localhost:4000',
        changeOrigin: true,
        // strip the `/api` prefix so `/api/auth/login` -> `/auth/login` on the API
        rewrite: (p) => p.replace(/^\/api/, ''),
      },
    },
  },
})
