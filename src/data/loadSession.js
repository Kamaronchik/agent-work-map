// Где взять карты:
// - в HTML-файле они уже вшиты (window.__MAPS__);
// - при разработке (npm run dev) берём их с сервера.
import exampleRu from './examples/ru.json'
import exampleEn from './examples/en.json'

export async function loadMaps() {
  if (window.__MAPS__) return window.__MAPS__
  try {
    const res = await fetch('/maps.json', { cache: 'no-store' })
    return res.ok ? res.json() : []
  } catch {
    return []
  }
}

export function example(lang) {
  return { file: 'example-' + lang, data: lang === 'ru' ? exampleRu : exampleEn }
}

// Проверка: в файле должна быть главная идея (root)
export function isValid(data) {
  return Boolean(data && data.root && data.root.id && data.root.title)
}

// Все коробки по порядку (сначала главная идея, потом ветки сверху вниз).
export function allNodes(data) {
  const list = []
  function walk(node) {
    list.push(node)
    ;(node.children || []).forEach(walk)
  }
  walk(data.root)
  return list
}

// Путь от главной идеи до коробки
export function pathTo(data, id) {
  let result = []
  function walk(node, trail) {
    const next = [...trail, node]
    if (node.id === id) result = next
    ;(node.children || []).forEach((k) => walk(k, next))
  }
  walk(data.root, [])
  return result
}
