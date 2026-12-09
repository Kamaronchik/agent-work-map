import { describe, it, expect } from 'vitest'
import { makeLayout } from '../src/data/layout.js'
import ru from '../src/data/examples/ru.json'

// Две коробки перекрываются?
function overlap(a, b) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2
}

describe('раскладка', () => {
  const { boxes, edges } = makeLayout(ru.root)
  const list = Object.entries(boxes)

  it('коробки не налезают друг на друга', () => {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        expect(overlap(list[i][1], list[j][1]), `${list[i][0]} и ${list[j][0]}`).toBe(false)
      }
    }
  })

  it('все координаты внутри холста', () => {
    for (const [, b] of list) {
      expect(b.x - b.w / 2).toBeGreaterThanOrEqual(0)
      expect(b.y - b.h / 2).toBeGreaterThanOrEqual(0)
    }
  })

  it('коробка слияния стоит посередине своих родителей', () => {
    const avg = (boxes.r1.y + boxes.r2.y + boxes.r3.y) / 3
    expect(boxes.code.y).toBeCloseTo(avg)
  })

  it('в коробку слияния ведут три стрелки', () => {
    expect(edges.filter((e) => e.to === 'code').length).toBe(3)
  })

  it('длинный заголовок делает коробку выше', () => {
    const short = makeLayout({ id: 'r', title: 'R', what: 'x', children: [{ id: 'a', title: 'A', what: 'x' }] })
    const long = makeLayout({ id: 'r', title: 'R', what: 'x', children: [{ id: 'a', title: 'Очень длинное название коробки, которое не влезет в одну строку', what: 'x' }] })
    expect(long.boxes.a.h).toBeGreaterThan(short.boxes.a.h)
  })
})
