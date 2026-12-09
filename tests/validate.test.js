import { describe, it, expect } from 'vitest'
import path from 'node:path'
import { validate } from '../scripts/validate.js'
import ru from '../src/data/examples/ru.json'
import en from '../src/data/examples/en.json'

const project = path.resolve(__dirname, '..') // само приложение как проект для сверки

function map(children, extra = {}) {
  return { root: { id: 'root', title: 'R', what: 'x', children }, ...extra }
}

describe('проверка карты', () => {
  it('примеры проходят проверку', () => {
    expect(validate(ru)).toEqual([])
    expect(validate(en)).toEqual([])
  })

  it('русский и английский примеры устроены одинаково', () => {
    const shape = (n) => ({ id: n.id, also: n.alsoFrom || [], kids: (n.children || []).map(shape) })
    expect(shape(ru.root)).toEqual(shape(en.root))
    expect(ru.links).toEqual(en.links.map((l, i) => ({ ...l, label: ru.links[i].label })))
  })

  it('ловит повторы id', () => {
    const errors = validate(map([{ id: 'a', title: 'A', what: 'x' }, { id: 'a', title: 'B', what: 'x' }]))
    expect(errors.join()).toContain('повторяется id')
  })

  it('ловит связь в никуда', () => {
    const errors = validate(map([{ id: 'a', title: 'A', what: 'x' }], { links: [{ from: 'a', to: 'zzz' }] }))
    expect(errors.join()).toContain('несуществующей')
  })

  it('alsoFrom только от соседей', () => {
    const bad = map([
      { id: 'a', title: 'A', what: 'x', children: [{ id: 'm', title: 'M', what: 'x', alsoFrom: ['c'] }] },
      { id: 'b', title: 'B', what: 'x', children: [{ id: 'c', title: 'C', what: 'x' }] },
    ])
    expect(validate(bad).join()).toContain('соседом')
  })

  it('сверяет файлы и строки с проектом', () => {
    const ok = map([{ id: 'a', title: 'A', what: 'x', files: [{ path: 'package.json', lines: '1-3' }] }])
    expect(validate(ok, project)).toEqual([])
    const noFile = map([{ id: 'a', title: 'A', what: 'x', files: ['src/nope.js'] }])
    expect(validate(noFile, project).join()).toContain('файл не найден')
    const badLines = map([{ id: 'a', title: 'A', what: 'x', files: [{ path: 'package.json', lines: '900-950' }] }])
    expect(validate(badLines, project).join()).toContain('вне файла')
  })
})
