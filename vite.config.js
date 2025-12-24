import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/places': 'http://localhost:3000',
      '/user-places': 'http://localhost:3000'
    }
  }
})
