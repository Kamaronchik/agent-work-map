// «Камера» карты: насколько сдвинута (pan) и увеличена (zoom).
// Чистые функции — легко проверить тестами.
//   экранная точка = pan + точка карты * zoom

export const MIN_ZOOM = 0.25
export const MAX_ZOOM = 2
const KEEP = 120 // сколько пикселей карты всегда остаётся на экране, чтобы её не потерять

export function clampZoom(z) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100))
}

// Не даём утащить карту целиком за край экрана
export function clampPan(pan, zoom, size, view) {
  return {
    x: Math.min(view.width - KEEP, Math.max(KEEP - size.width * zoom, pan.x)),
    y: Math.min(view.height - KEEP, Math.max(KEEP - size.height * zoom, pan.y)),
  }
}

// Увеличить/уменьшить так, чтобы точка (px, py) на экране осталась под курсором
export function zoomAt(cam, factor, px, py) {
  const zoom = clampZoom(cam.zoom * factor)
  const k = zoom / cam.zoom
  return { zoom, x: px - (px - cam.x) * k, y: py - (py - cam.y) * k }
}

// Поставить точку карты (x, y) в центр экрана
export function centerOn(cam, x, y, view) {
  return { zoom: cam.zoom, x: view.width / 2 - x * cam.zoom, y: view.height / 2 - y * cam.zoom }
}

// Вместить всю карту в экран
export function fitAll(size, view) {
  const zoom = clampZoom(Math.min(view.width / size.width, view.height / size.height) * 0.95)
  return { zoom, x: (view.width - size.width * zoom) / 2, y: (view.height - size.height * zoom) / 2 }
}
