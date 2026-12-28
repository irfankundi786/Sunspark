import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localApi } from './server/vitePlugin.js'
import { prerender } from './server/prerender.js'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    localApi(),
    prerender(),
  ],
  define: { __BUILD_YEAR__: new Date().getFullYear() },
})
