// Раскладка mind map: главная идея в центре,
// ветки первого уровня делятся на правую и левую стороны,
// каждая следующая ступень уходит дальше от центра.

export const BOX_W = 190
export const BOX_H = 76
export const ROOT_W = 250
export const ROOT_H = 96
const COL = 250 // расстояние между ступенями по горизонтали
const ROW = 96 // высота одного места под карточку
const PAD = 40 // отступ от края холста

// Сколько «листьев» в ветке — столько места она займёт по высоте
function leaves(node) {
  const kids = node.children || []
  if (kids.length === 0) return 1
  return kids.reduce((sum, k) => sum + leaves(k), 0)
}

export function makeLayout(root) {
  const boxes = {} // id -> { x, y, w, h, side }
  const edges = [] // { from, to, side }

  boxes[root.id] = { x: 0, y: 0, w: ROOT_W, h: ROOT_H, side: 0 }

  const kids = root.children || []
  const half = Math.ceil(kids.length / 2)
  const right = kids.slice(0, half)
  const left = kids.slice(half)

  // Ставим одну сторону: сверху вниз
  function placeSide(list, side) {
    const total = list.reduce((sum, k) => sum + leaves(k), 0) * ROW
    let top = -total / 2
    list.forEach((node) => {
      place(node, 1, top, side, root.id)
      top += leaves(node) * ROW
    })
  }

  function place(node, depth, top, side, parentId) {
    const height = leaves(node) * ROW
    const extra = (ROOT_W - BOX_W) / 2 // корень шире обычной карточки
    boxes[node.id] = {
      x: side * (depth * COL + extra),
      y: top + height / 2,
      w: BOX_W,
      h: BOX_H,
      side,
    }
    edges.push({ from: parentId, to: node.id, side })
    let childTop = top
    ;(node.children || []).forEach((child) => {
      place(child, depth + 1, childTop, side, node.id)
      childTop += leaves(child) * ROW
    })
  }

  placeSide(right, 1)
  placeSide(left, -1)

  // Сдвигаем всё, чтобы координаты начинались с нуля
  const all = Object.values(boxes)
  const minX = Math.min(...all.map((b) => b.x - b.w / 2))
  const minY = Math.min(...all.map((b) => b.y - b.h / 2))
  const maxX = Math.max(...all.map((b) => b.x + b.w / 2))
  const maxY = Math.max(...all.map((b) => b.y + b.h / 2))
  all.forEach((b) => {
    b.x = b.x - minX + PAD
    b.y = b.y - minY + PAD
  })

  return {
    boxes,
    edges,
    width: maxX - minX + PAD * 2,
    height: maxY - minY + PAD * 2,
  }
}
