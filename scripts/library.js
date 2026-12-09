// Собирает HTML-файлы карт: открываются двойным кликом, сервер не нужен.
//   index.html      — все карты человека
//   <имя>.html      — одна карта (её можно скинуть другу)
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const viewerFile = path.join(appDir, 'dist', 'index.html')

// Все карты из папки, новые сверху
export function readMaps(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((file) => {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
        return data.root ? { file, data } : null
      } catch {
        return null
      }
    })
    .filter(Boolean)
    .sort((a, b) => String(b.data.savedAt || b.data.date).localeCompare(String(a.data.savedAt || a.data.date)))
}

// Просмотрщик собирается один раз (npm run build)
function viewer() {
  if (!fs.existsSync(viewerFile)) {
    console.log('Собираю просмотрщик (один раз)...')
    spawnSync('npm', ['run', 'build'], { cwd: appDir, stdio: 'ignore', shell: true })
  }
  if (!fs.existsSync(viewerFile)) throw new Error('не получилось собрать просмотрщик: запусти npm run build в ' + appDir)
  return fs.readFileSync(viewerFile, 'utf8')
}

// Вставляем данные прямо в HTML. "<" экранируем, чтобы текст не закрыл тег script.
function withMaps(html, maps) {
  const json = JSON.stringify(maps).replace(/</g, '\\u003c')
  return html.replace('</head>', `<script>window.__MAPS__ = ${json}</script></head>`)
}

export function writeHtml(dir) {
  const html = viewer()
  const maps = readMaps(dir)
  // Убираем старые HTML и пишем заново
  fs.readdirSync(dir).filter((f) => f.endsWith('.html')).forEach((f) => fs.unlinkSync(path.join(dir, f)))
  fs.writeFileSync(path.join(dir, 'index.html'), withMaps(html, maps))
  maps.forEach((m) => fs.writeFileSync(path.join(dir, m.file.replace(/\.json$/, '.html')), withMaps(html, [m])))
  return path.join(dir, 'index.html')
}
