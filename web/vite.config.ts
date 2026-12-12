import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/TripSync/' : '/',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    target: 'es2020',
    cssCodeSplit: true,
    reportCompressedSize: false,
  },
}))
