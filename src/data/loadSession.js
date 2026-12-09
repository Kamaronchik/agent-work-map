// Загружает список сессий и саму сессию из папки public/sessions

export async function loadIndex() {
  const res = await fetch('/sessions/index.json', { cache: 'no-store' })
  if (!res.ok) return []
  return res.json()
}

export async function loadSession(file) {
  const res = await fetch('/sessions/' + file, { cache: 'no-store' })
  if (!res.ok) throw new Error('not found')
  return res.json()
}

// Проверка: в файле должна быть главная идея (root)
export function isValid(data) {
  return data && data.root && data.root.id && data.root.title
}

// Все узлы по порядку (сначала главная идея, потом ветки сверху вниз).
// Нужно для кнопок «Назад / Дальше».
export function allNodes(data) {
  const list = []
  function walk(node) {
    list.push(node)
    ;(node.children || []).forEach(walk)
  }
  walk(data.root)
  return list
}
