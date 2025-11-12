import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import spaFallback from './vite-plugin-spa-fallback.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), spaFallback()],
  server: {
    port: 8000,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        secure: false,
        cookieDomainRewrite: 'localhost',
      },
      '/auth': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
      },
      '/health': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
      '/protected': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
      },
    },
  },
  preview: {
    port: 8000,
  },
  build: {
    // Ensure clean URLs work in production build
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
})
