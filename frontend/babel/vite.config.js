import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Pre-bundle pdfjs-dist so Vite can resolve the worker entry file correctly.
  optimizeDeps: {
    include: ['pdfjs-dist', 'pdfjs-dist/legacy/build/pdf.worker.js']
  }
  ,
  build: {
    rollupOptions: {
      // Ensure worker file is treated as an asset so it ends up in the build output
      // and can be referenced by the runtime via the URL we import above.
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.includes('pdf.worker')) {
            return 'assets/[name]-[hash][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  }
})

