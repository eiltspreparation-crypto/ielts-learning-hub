import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Dipublikasikan di https://eiltspreparation-crypto.github.io/ielts-learning-hub/
// Routing memakai HashRouter agar refresh halaman tidak 404 di GitHub Pages.
export default defineConfig({
  base: '/ielts-learning-hub/',
  plugins: [react(), tailwindcss()],
})
