// Удаляет карту. Запуск: npm run remove -- <часть имени файла>
import fs from 'node:fs'
import path from 'node:path'
import { mapsDir } from './maps-dir.js'
import { readMaps, writeHtml } from './library.js'

const part = process.argv[2]
const dir = mapsDir()
const maps = readMaps(dir)

if (!part) {
  console.log('Карты:')
  maps.forEach((m) => console.log(' ', m.file, '—', m.data.title || m.data.root.title))
  console.log('\nУдалить: npm run remove -- <часть имени>')
  process.exit(0)
}

const found = maps.filter((m) => m.file.includes(part))
if (found.length !== 1) {
  console.error(found.length === 0 ? 'Не нашёл такую карту.' : 'Подходит несколько карт, уточни имя:\n' + found.map((m) => '  ' + m.file).join('\n'))
  process.exit(1)
}
fs.unlinkSync(path.join(dir, found[0].file))
writeHtml(dir)
console.log('Удалено:', found[0].file)
