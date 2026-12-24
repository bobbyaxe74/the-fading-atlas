import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative paths, so the build works under github.io/the-fading-atlas/ as well as at a domain root.
  base: './',
  plugins: [react()],
})
