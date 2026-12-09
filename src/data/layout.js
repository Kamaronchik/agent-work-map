// Раскладка mind map: главная идея в центре,
// ветки первого уровня делятся на правую и левую стороны,
// каждая следующая ступень уходит дальше от центра.
// Если у коробки есть alsoFrom — в неё сходятся несколько веток.

export const BOX_W = 196
export const BOX_H = 78
export const ROOT_W = 240
export const ROOT_H = 100
const COL = 250 // расстояние между ступенями по горизонтали
const ROW = 104 // высота одного места под карточку
const PAD = 40 // отступ от края холста
const COLORS = 5 // сколько цветов веток в теме (--color-branch-1 ... 5)

// Сколько «листьев» в ветке — столько места она займёт по высоте
function leaves(node) {
  const kids = node.children || []
  if (kids.length === 0) return 1
  return kids.reduce((sum, k) => sum + leaves(k), 0)
}

export function makeLayout(root) {
  const boxes = {} // id -> { x, y, w, h, side, color, depth }
  const edges = [] // { from, to, color, depth }
  const parentOf = {} // id -> id родителя в дереве

  boxes[root.id] = { x: 0, y: 0, w: ROOT_W, h: ROOT_H, side: 0, color: 0, depth: 0 }

  const kids = root.children || []
  const half = Math.ceil(kids.length / 2)

  function place(node, depth, top, side, parentId, color) {
    const height = leaves(node) * ROW
    const extra = (ROOT_W - BOX_W) / 2 // корень шире обычной карточки
    boxes[node.id] = {
      x: side * (depth * COL + extra),
      y: top + height / 2,
      w: BOX_W,
      h: BOX_H,
      side,
      color,
      depth,
    }
    parentOf[node.id] = parentId
    edges.push({ from: parentId, to: node.id, color, depth })
    let childTop = top
    ;(node.children || []).forEach((child) => {
      place(child, depth + 1, childTop, side, node.id, color)
      childTop += leaves(child) * ROW
    })
  }

  // Ставим одну сторону сверху вниз. Каждая ветка первого уровня получает свой цвет.
  function placeSide(list, side, firstIndex) {
    const total = list.reduce((sum, k) => sum + leaves(k), 0) * ROW
    let top = -total / 2
    list.forEach((node, i) => {
      const color = ((firstIndex + i) % COLORS) + 1
      place(node, 1, top, side, root.id, color)
      top += leaves(node) * ROW
    })
  }

  placeSide(kids.slice(0, half), 1, 0)
  placeSide(kids.slice(half), -1, half)

  // Слияние: коробку с alsoFrom ставим по середине всех её родителей
  // и двигаем вместе с ней все её ветки.
  function shift(node, dy) {
    boxes[node.id].y += dy
    ;(node.children || []).forEach((k) => shift(k, dy))
  }
  function merge(node) {
    ;(node.children || []).forEach(merge)
    const extra = node.alsoFrom || []
    if (extra.length === 0) return
    const parents = [parentOf[node.id], ...extra].filter((id) => boxes[id])
    const avg = parents.reduce((sum, id) => sum + boxes[id].y, 0) / parents.length
    shift(node, avg - boxes[node.id].y)
    extra.forEach((id) => {
      if (boxes[id]) edges.push({ from: id, to: node.id, color: boxes[node.id].color, depth: boxes[node.id].depth })
    })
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
