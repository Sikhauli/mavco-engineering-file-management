import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // optimizeDeps: {
  //   exclude: ['prop-types'],
  // },
  optimizeDeps: {
    include: ['react-confirm-alert'],
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
})
