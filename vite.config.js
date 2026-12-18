import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  publicDir: 'public',
  // Les originaux arrivent pendant le dev : ne pas les surveiller (EBUSY sur Windows).
  server: { host: true, port: 5173, watch: { ignored: ['**/photos/**', '**/public/img/**'] } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 800
  }
})
