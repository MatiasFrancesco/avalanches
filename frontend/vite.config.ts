import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { INITIAL_MAP_CENTER, INITIAL_ZOOM } from './src/features/route-planner/map/initialMapView.ts'
import { tileUrlAt } from './src/features/route-planner/map/initialTile.ts'

const DEV_SERVER_PORT = 5173
const BACKEND_URL = 'http://localhost:5080'

const MAP_CHUNK_NAME = 'RouteMap'

// La mappa è in un file separato: senza precaricarlo il browser lo scoprirebbe solo dopo aver eseguito la pagina.
function preloadMapCode(): Plugin {
  return {
    name: 'preload-map-code',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const mapChunk = Object.values(bundle ?? {}).find(
          (output) => output.type === 'chunk' && output.name === MAP_CHUNK_NAME,
        )
        if (mapChunk === undefined) {
          throw new Error(`File "${MAP_CHUNK_NAME}" non trovato nella build: la mappa non può essere precaricata.`)
        }
        return [
          {
            tag: 'link',
            attrs: { rel: 'modulepreload', crossorigin: true, href: `/${mapChunk.fileName}` },
            injectTo: 'head',
          },
        ]
      },
    },
  }
}

// Il tile centrale è il contenuto più grande della pagina (LCP): scaricato con il codice, è pronto appena c'è la mappa.
function preloadMainTile(): Plugin {
  return {
    name: 'preload-main-tile',
    transformIndexHtml: () => [
      {
        tag: 'link',
        attrs: { rel: 'preload', as: 'image', fetchpriority: 'high', href: tileUrlAt(INITIAL_MAP_CENTER, INITIAL_ZOOM) },
        injectTo: 'head',
      },
    ],
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadMapCode(), preloadMainTile()],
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
