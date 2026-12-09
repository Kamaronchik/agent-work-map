import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { mapsDir } from './scripts/maps-dir.js'
import { readMaps } from './scripts/library.js'

// В режиме разработки отдаём карты из личной папки по адресу /maps.json.
// В собранной версии карты вшиваются прямо в HTML (см. scripts/library.js).
function personalMaps() {
  return {
    name: 'personal-maps',
    configureServer(server) {
      server.middlewares.use('/maps.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(readMaps(mapsDir())))
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), personalMaps()],
  server: { port: 5180 },
  test: { environment: 'node' },
})
