import { describe, it, expect } from 'vitest'
import { zoomAt, centerOn, fitAll, clampPan, clampZoom, MAX_ZOOM } from '../src/data/camera.js'

const view = { width: 1000, height: 600 }

describe('камера карты', () => {
  it('при масштабе точка под курсором остаётся на месте', () => {
    const cam = { zoom: 1, x: 50, y: 20 }
    const next = zoomAt(cam, 1.5, 400, 300)
    // точка карты под курсором до и после
    const before = { x: (400 - cam.x) / cam.zoom, y: (300 - cam.y) / cam.zoom }
    const after = { x: (400 - next.x) / next.zoom, y: (300 - next.y) / next.zoom }
    expect(after.x).toBeCloseTo(before.x)
    expect(after.y).toBeCloseTo(before.y)
  })

  it('масштаб не выходит за пределы', () => {
    expect(clampZoom(10)).toBe(MAX_ZOOM)
  })

  it('центрирует коробку', () => {
    const cam = centerOn({ zoom: 2, x: 0, y: 0 }, 100, 50, view)
    expect(cam.x + 100 * 2).toBe(500)
    expect(cam.y + 50 * 2).toBe(300)
  })

  it('«показать всё» вмещает карту в экран', () => {
    const size = { width: 2000, height: 800 }
    const cam = fitAll(size, view)
    expect(cam.x).toBeGreaterThanOrEqual(0)
    expect(cam.x + size.width * cam.zoom).toBeLessThanOrEqual(view.width)
    expect(cam.y + size.height * cam.zoom).toBeLessThanOrEqual(view.height)
  })

  it('карту нельзя утащить целиком за экран', () => {
    const p = clampPan({ x: -99999, y: 99999 }, 1, { width: 500, height: 500 }, view)
    expect(p.x + 500).toBeGreaterThan(0)
    expect(p.y).toBeLessThan(view.height)
  })
})
