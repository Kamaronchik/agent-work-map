// Раскладка mind map: главная идея в центре,
// ветки первого уровня делятся на правую и левую стороны,
// каждая следующая ступень уходит дальше от центра.
// Высота коробки зависит от длины текста, поэтому текст не обрезается.
// Если у коробки есть alsoFrom — в неё сходятся несколько веток.

export const BOX_W = 200
export const ROOT_W = 240
const COL = 255 // расстояние между ступенями по горизонтали
const GAP = 24 // промежуток между коробками по вертикали
const PAD = 40 // отступ от края холста
const COLORS = 5 // цвета веток в теме: --color-branch-1 ... 5

// Сколько строк займёт текст (примерно: символов в строке)
function lines(text, perLine, max) {
  if (!text) return 0
  return Math.min(max, Math.ceil(text.length / perLine))
}

// Высота коробки по её тексту
export function boxHeight(node, isRoot) {
  if (isRoot) return 34 + lines(node.title, 17, 3) * 26 + lines(node.short, 30, 2) * 17
  return 22 + lines(node.title, 21, 3) * 20 + lines(node.short, 29, 2) * 17
}

export function makeLayout(root) {
  const boxes = {} // id -> { x, y, w, h, color, depth }
  const edges = [] // { from, to, color, depth }
  const parentOf = {}
  const sizes = {}

  // Сколько места по высоте занимает ветка
  function size(node) {
    const own = boxHeight(node, false) + GAP
    const kids = node.children || []
    const sum = kids.reduce((s, k) => s + size(k), 0)
    sizes[node.id] = Math.max(own, sum)
    return sizes[node.id]
  }

  boxes[root.id] = { x: 0, y: 0, w: ROOT_W, h: boxHeight(root, true), color: 0, depth: 0 }

  function place(node, depth, top, side, parentId, color) {
    const space = sizes[node.id]
    const extra = (ROOT_W - BOX_W) / 2
    boxes[node.id] = { x: side * (depth * COL + extra), y: top + space / 2, w: BOX_W, h: boxHeight(node, false), color, depth }
    parentOf[node.id] = parentId
    edges.push({ from: parentId, to: node.id, color, depth })
    const kids = node.children || []
    const kidsSum = kids.reduce((s, k) => s + sizes[k.id], 0)
    let childTop = top + (space - kidsSum) / 2
    kids.forEach((child) => {
      place(child, depth + 1, childTop, side, node.id, color)
      childTop += sizes[child.id]
    })
  }

  const kids = root.children || []
  kids.forEach(size)

  // Делим ветки на две стороны так, чтобы по высоте они были примерно равны
  const total = kids.reduce((s, k) => s + sizes[k.id], 0)
  let acc = 0
  let half = 0
  while (half < kids.length && acc + sizes[kids[half].id] / 2 <= total / 2) {
    acc += sizes[kids[half].id]
    half++
  }
  if (half === 0 && kids.length > 0) half = 1

  function placeSide(list, side, firstIndex) {
    const height = list.reduce((s, k) => s + sizes[k.id], 0)
    let top = -height / 2
    list.forEach((node, i) => {
      place(node, 1, top, side, root.id, ((firstIndex + i) % COLORS) + 1)
      top += sizes[node.id]
    })
  }
  placeSide(kids.slice(0, half), 1, 0)
  placeSide(kids.slice(half), -1, half)

  // Слияние: коробку с alsoFrom ставим посередине всех её родителей
  function shift(node, dy) {
    boxes[node.id].y += dy
    ;(node.children || []).forEach((k) => shift(k, dy))
  }
  function merge(node) {
    ;(node.children || []).forEach(merge)
    const extra = (node.alsoFrom || []).filter((id) => boxes[id])
    if (extra.length === 0) return
    const parents = [parentOf[node.id], ...extra]
    const avg = parents.reduce((s, id) => s + boxes[id].y, 0) / parents.length
    shift(node, avg - boxes[node.id].y)
    extra.forEach((id) => edges.push({ from: id, to: node.id, color: boxes[node.id].color, depth: boxes[node.id].depth }))
  }
  merge(root)

  // Сдвигаем всё, чтобы координаты начинались с нуля
  const all = Object.values(boxes)
  const minX = Math.min(...all.map((b) => b.x - b.w / 2))
  const minY = Math.min(...all.map((b) => b.y - b.h / 2))
  all.forEach((b) => {
    b.x = b.x - minX + PAD
    b.y = b.y - minY + PAD
  })

  return { boxes, edges }
}

// Размер холста под все коробки (с учётом перетаскивания)
export function canvasSize(boxes) {
  const all = Object.values(boxes)
  return {
    width: Math.max(...all.map((b) => b.x + b.w / 2)) + PAD,
    height: Math.max(...all.map((b) => b.y + b.h / 2)) + PAD,
  }
}
