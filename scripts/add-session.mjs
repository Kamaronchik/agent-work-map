// Добавляет карту, которую написал агент.
// Запуск: node scripts/add-session.mjs карта.json --project путь/к/проекту
//   --project  папка проекта: файлы и строки из карты сверяются с ней (по умолчанию — текущая папка)
//   --no-check не сверять файлы (если работа была не в проекте)
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { mapsDir } from './maps-dir.js'
import { validate, countFiles } from './validate.js'
import { writeHtml } from './library.js'

const args = process.argv.slice(2)
const source = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--project')
const projectIndex = args.indexOf('--project')
const projectDir = projectIndex >= 0 ? path.resolve(args[projectIndex + 1]) : process.cwd()
const noCheck = args.includes('--no-check')

function fail(message) {
  console.error('Ошибка:', message)
  process.exit(1)
}

if (!source) fail('укажи путь к JSON-файлу карты')

let data
try {
  data = JSON.parse(fs.readFileSync(source, 'utf8'))
} catch (e) {
  fail('файл не читается как JSON: ' + e.message)
}

const errors = validate(data, noCheck ? null : projectDir)
if (errors.length > 0) {
  console.error('Карта не прошла проверку:\n- ' + errors.join('\n- '))
  process.exit(1)
}

// Запоминаем, с каким коммитом сверяли
let commit = null
try {
  commit = execSync('git rev-parse --short HEAD', { cwd: projectDir, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
} catch {
  commit = null // не git-проект
}
data.savedAt = new Date().toISOString()
data.verified = noCheck ? null : { commit, files: countFiles(data.root) }

const dir = mapsDir()
fs.mkdirSync(dir, { recursive: true })
const date = data.date || data.savedAt.slice(0, 10)
const slug = String(data.project || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project'
const time = data.savedAt.slice(11, 19).replace(/:/g, '')
const name = `${date}-${slug}-${time}`
fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(data, null, 2))

const index = writeHtml(dir)
console.log('Карта сохранена:', path.join(dir, name + '.html'))
console.log('Все карты:', index)
