import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const DEV_SERVER_PORT = 5173
const BACKEND_URL = 'http://localhost:5080'

export default defineConfig({
  plugins: [react()],
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true,
    proxy: {
      '/api': BACKEND_URL,
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    unstubGlobals: true,
  },
})
