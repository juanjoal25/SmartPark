import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false, // No abrir automáticamente
    cors: true,
    proxy: {
      // Proxy para Firebase (solución alternativa)
      '/firebaseapi': {
        target: 'https://firestore.googleapis.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/firebaseapi/, '')
      }
    }
  },
  define: {
    'process.env': {}
  }
})