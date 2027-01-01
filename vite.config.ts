import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { catalog } from './src/services/catalog'
export default defineConfig({
  base: './',
  plugins: [catalog(), react(), tailwind()],
  build: { assetsInlineLimit: 0 },
})
