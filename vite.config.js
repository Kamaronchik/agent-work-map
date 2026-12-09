import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { mapsDir } from './scripts/maps-dir.js'

// Отдаёт карты из личной папки пользователя по адресу /sessions/...
function personalMaps() {
  return {
    name: 'personal-maps',
    configureServer(server) {
      server.middlewares.use('/sessions', (req, res) => {
        const name = path.basename(decodeURIComponent(req.url.split('?')[0])) // только имя файла, без ../
        const file = path.join(mapsDir(), name)
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (fs.existsSync(file)) {
          res.end(fs.readFileSync(file))
        } else if (name === 'index.json') {
          res.end('[]') // карт ещё нет
        } else {
          res.statusCode = 404
          res.end('{}')
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), personalMaps()],
  server: { port: 5180 },
})
