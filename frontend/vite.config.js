import { reactRouter } from '@react-router/dev/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [reactRouter()],
  server: {
    // "localhost" (non 127.0.0.1): portale e API devono stare sullo stesso host
    // perché il cookie di sessione e quello CSRF siano condivisi.
    host: 'localhost',
    port: 5173,
    strictPort: true,
  },
  build: {
    // Niente mappe del sorgente pubblicate in produzione.
    sourcemap: false,
  },
})
