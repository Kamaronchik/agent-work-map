// Проверка карты, которую написал агент.
// Возвращает список ошибок. Пустой список — всё хорошо.
// Если передать projectDir — ещё и сверяет файлы и строки с реальным проектом.
import fs from 'node:fs'
import path from 'node:path'

export function validate(data, projectDir) {
  const errors = []
  if (!data || !data.root) return ['нет главной идеи (root)']

  const ids = new Set()
  const parentOf = {}

  function check(node, depth, parentId) {
    if (!node.id || !node.title || !node.what) {
      errors.push('у коробки нет id, title или what: ' + JSON.stringify(node).slice(0, 80))
      return
    }
    if (ids.has(node.id)) errors.push('повторяется id: ' + node.id)
    if (depth > 4) errors.push('слишком глубоко (больше 4 уровней): ' + node.id)
    ids.add(node.id)
    parentOf[node.id] = parentId
    ;(node.children || []).forEach((k) => check(k, depth + 1, node.id))
  }
  check(data.root, 0, null)

  // alsoFrom: сходиться могут только соседи (дети одного родителя)
  function checkJoins(node) {
    for (const id of node.alsoFrom || []) {
      if (!ids.has(id)) errors.push('alsoFrom ведёт к несуществующей коробке: ' + id)
      else if (parentOf[id] !== parentOf[parentOf[node.id]]) {
        errors.push(`alsoFrom "${id}" должен быть соседом "${parentOf[node.id]}" (у них один родитель)`)
      }
    }
    ;(node.children || []).forEach(checkJoins)
  }
  checkJoins(data.root)

  for (const l of data.links || []) {
    if (!ids.has(l.from) || !ids.has(l.to)) errors.push('связь ведёт к несуществующей коробке: ' + l.from + ' → ' + l.to)
  }

  // Сверка с проектом: файл есть? строки есть?
  if (projectDir) {
    function checkFiles(node) {
      for (const f of node.files || []) {
        const file = typeof f === 'string' ? { path: f } : f
        const full = path.join(projectDir, file.path)
        if (!fs.existsSync(full)) {
          errors.push(`файл не найден в проекте: ${file.path} (коробка ${node.id})`)
          continue
        }
        if (file.lines && fs.statSync(full).isFile()) {
          const total = fs.readFileSync(full, 'utf8').split('\n').length
          const [from, to] = String(file.lines).split('-').map(Number)
          if (!from || from > total || (to && (to < from || to > total))) {
            errors.push(`строки ${file.lines} вне файла ${file.path} (в нём ${total} строк)`)
          }
        }
      }
      ;(node.children || []).forEach(checkFiles)
    }
    checkFiles(data.root)
  }

  return errors
}

// Сколько файлов упомянуто в карте
export function countFiles(node) {
  return (node.files || []).length + (node.children || []).reduce((s, k) => s + countFiles(k), 0)
}
