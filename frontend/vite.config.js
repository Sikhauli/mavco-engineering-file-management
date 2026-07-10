import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@emotion/react': path.resolve(__dirname, 'node_modules', '@emotion/react'),
      '@emotion/styled': path.resolve(__dirname, 'node_modules', '@emotion/styled'),
    },
  },
  optimizeDeps: {
    include: ['react-confirm-alert'],
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  server: {
    allowedHosts: ['sb-7eejdru8wlj3.vercel.run'], // ✅ Add this line
  },
})
