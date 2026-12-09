// Добавляет файл сессии в приложение.
// Запуск: node scripts/add-session.mjs путь/к/session.json
import fs from 'node:fs'
import path from 'node:path'
import { mapsDir } from './maps-dir.js'

const sessionsDir = mapsDir() // личная папка этого человека
const indexFile = path.join(sessionsDir, 'index.json')

function fail(message) {
  console.error('Ошибка:', message)
  process.exit(1)
}

const source = process.argv[2]
if (!source) fail('укажи путь к JSON-файлу сессии')

let data
try {
  data = JSON.parse(fs.readFileSync(source, 'utf8'))
} catch (e) {
  fail('файл не читается как JSON: ' + e.message)
}
if (!data.root) fail('нет главной идеи (root)')

// Проходим по всему дереву и проверяем каждую коробку
const ids = new Set()
function check(node, depth) {
  if (!node.id || !node.title || !node.what) fail('у коробки нет id, title или what: ' + JSON.stringify(node).slice(0, 100))
  if (ids.has(node.id)) fail('повторяется id: ' + node.id)
  if (depth > 4) fail('слишком глубоко (больше 4 уровней): ' + node.id)
  ids.add(node.id)
  ;(node.children || []).forEach((k) => check(k, depth + 1))
}
check(data.root, 0)
// alsoFrom: в коробку сходятся ещё несколько веток
function checkJoins(node) {
  for (const id of node.alsoFrom || []) if (!ids.has(id)) fail('alsoFrom ведёт к несуществующей коробке: ' + id)
  ;(node.children || []).forEach(checkJoins)
}
checkJoins(data.root)

for (const l of data.links || []) {
  if (!ids.has(l.from) || !ids.has(l.to)) fail('связь ведёт к несуществующей коробке: ' + l.from + ' → ' + l.to)
}

const date = data.date || new Date().toISOString().slice(0, 10)
const slug = String(data.project || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project'
const time = new Date().toISOString().slice(11, 19).replace(/:/g, '')
const fileName = `${date}-${slug}-${time}.json`

fs.mkdirSync(sessionsDir, { recursive: true })
fs.writeFileSync(path.join(sessionsDir, fileName), JSON.stringify(data, null, 2))

let index = []
if (fs.existsSync(indexFile)) index = JSON.parse(fs.readFileSync(indexFile, 'utf8'))
index.unshift({ file: fileName, title: data.title || data.root.title, date })
fs.writeFileSync(indexFile, JSON.stringify(index, null, 2))

console.log('Добавлено:', path.join(sessionsDir, fileName))
