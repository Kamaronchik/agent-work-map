// Подключает приложение к агенту этого человека.
// Запуск: npm run setup  (запусти ещё раз, если перенёс папку)
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { mapsDir } from './maps-dir.js'
import { writeHtml } from './library.js'

const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..').split(path.sep).join('/')
const rules = appDir + '/EXPLAIN.md'

// 1. Личная папка для карт
fs.mkdirSync(mapsDir(), { recursive: true })
console.log('Карты будут храниться здесь:', mapsDir())

// Собираем просмотрщик и файл со всеми картами
console.log('Собираю просмотрщик...')
spawnSync('npm', ['run', 'build'], { cwd: appDir, stdio: 'ignore', shell: true })
const index = writeHtml(mapsDir())
console.log('Все твои карты:', index)

// 2. Claude Code: создаём скилл, он сам срабатывает на «покажи, что ты сделал»
const claudeDir = path.join(os.homedir(), '.claude')
if (fs.existsSync(claudeDir)) {
  const skillDir = path.join(claudeDir, 'skills', 'explain-work')
  fs.mkdirSync(skillDir, { recursive: true })
  const skill = `---
name: explain-work
description: Show the user what the agent did in the current or last project as a mind map (main idea in the center, branches out, click a box for a plain-language explanation). Use when the user says "покажи, что ты сделал", "объясни поэтапно", "что ты сделал", "show me what you did", "explain step by step".
---

Read and follow \`${rules}\`. There, \`<APP_DIR>\` = \`${appDir}\`.
If that file does not exist, the app was moved: tell the user to run \`npm run setup\` in its new folder.
`
  fs.writeFileSync(path.join(skillDir, 'SKILL.md'), skill)
  console.log('Claude Code подключён: скилл explain-work создан.')
} else {
  console.log('Claude Code не найден — пропускаю скилл.')
}

// 3. Другие агенты (Codex, Cursor и т.д.): строка для их файла правил
console.log('\nДля других агентов добавь эту строку в AGENTS.md / .cursorrules / CLAUDE.md:\n')
console.log(`When I ask to show or explain what you did, follow the rules in ${rules}`)
console.log('\nГотово. Открой файл со всеми картами двойным кликом:', index)
