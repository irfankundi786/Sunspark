import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localApi } from './server/vitePlugin.js'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    localApi(),
  ],
})
