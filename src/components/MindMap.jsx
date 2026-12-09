import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import MapNode from './MapNode.jsx'
import MapLines from './MapLines.jsx'
import { makeLayout, canvasSize } from '../data/layout.js'
import { getItem, setItem } from '../data/storage.js'

const MIN_ZOOM = 0.3
const MAX_ZOOM = 1.6

function clamp(z) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100))
}

// Сдвиги коробок, которые человек сделал руками, храним в браузере
function loadOffsets(key) {
  try {
    return JSON.parse(getItem('pos:' + key)) || {}
  } catch {
    return {}
  }
}

// Поставить коробку в центр экрана
function centerOn(el, view, id) {
  const { boxes, zoom } = view
  if (!el || !boxes[id]) return
  el.scrollLeft = boxes[id].x * zoom - el.clientWidth / 2
  el.scrollTop = boxes[id].y * zoom - el.clientHeight / 2
}

// Карта: главная идея в центре, ветки расходятся влево и вправо.
// Есть масштаб, «показать всё» и перетаскивание коробок.
export default function MindMap({ mapKey, data, nodes, selectedId, onOpen }) {
  const { t } = useTranslation()
  const scrollRef = useRef(null)
  const drag = useRef(null)
  const [offsets, setOffsets] = useState(() => loadOffsets(mapKey))
  const [zoom, setZoom] = useState(1)
  const canDrag = !window.matchMedia('(pointer: coarse)').matches

  // Раскладку считаем один раз на карту, а не на каждое движение мыши
  const layout = useMemo(() => makeLayout(data.root), [data])

  const boxes = {}
  Object.keys(layout.boxes).forEach((id) => {
    const b = layout.boxes[id]
    const o = offsets[id] || { dx: 0, dy: 0 }
    boxes[id] = { ...b, x: Math.max(b.w / 2 + 8, b.x + o.dx), y: Math.max(b.h / 2 + 8, b.y + o.dy) }
  })
  const size = canvasSize(boxes)

  // Свежие значения для обработчиков событий (обновляем после каждой отрисовки)
  const view = useRef({ boxes, zoom, size })
  useLayoutEffect(() => {
    view.current = { boxes, zoom, size }
  })

  // Вместить всю карту в экран
  function fit() {
    const el = scrollRef.current
    const { size: s } = view.current
    setZoom(clamp(Math.min(el.clientWidth / s.width, el.clientHeight / s.height)))
  }

  // При открытии карты: масштаб, чтобы было видно побольше, и главная идея по центру
  useLayoutEffect(() => {
    const el = scrollRef.current
    const { size: s } = view.current
    setZoom(clamp(Math.max(0.6, Math.min(1, el.clientWidth / s.width, el.clientHeight / s.height))))
    requestAnimationFrame(() => centerOn(scrollRef.current, view.current, data.root.id))
  }, [data])

  // Открыли коробку — показываем её по центру
  useEffect(() => {
    if (selectedId) requestAnimationFrame(() => centerOn(scrollRef.current, view.current, selectedId))
  }, [selectedId])

  // Ctrl + колёсико — масштаб
  useEffect(() => {
    const el = scrollRef.current
    function onWheel(e) {
      if (!e.ctrlKey) return
      e.preventDefault()
      setZoom((z) => clamp(z * (e.deltaY < 0 ? 1.1 : 0.9)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Запоминаем раскладку
  useEffect(() => {
    setItem('pos:' + mapKey, JSON.stringify(offsets))
  }, [offsets, mapKey])

  // Нажали на коробку: потянули — двигаем, просто отпустили — открываем
  function press(id, e) {
    drag.current = { id, x: e.clientX, y: e.clientY, base: offsets[id] || { dx: 0, dy: 0 }, moved: false }
    function move(ev) {
      const d = drag.current
      const z = view.current.zoom
      const dx = (ev.clientX - d.x) / z
      const dy = (ev.clientY - d.y) / z
      if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true
      if (d.moved) setOffsets((prev) => ({ ...prev, [d.id]: { dx: d.base.dx + dx, dy: d.base.dy + dy } }))
    }
    function up() {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      if (!drag.current.moved) onOpen(drag.current.id)
      drag.current = null
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const moved = Object.keys(offsets).length > 0

  return (
    <div className="relative flex flex-1 min-w-0">
      <div ref={scrollRef} className="flex flex-1 overflow-auto">
        <div className="relative m-auto shrink-0" style={{ width: size.width * zoom, height: size.height * zoom }}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: size.width, height: size.height, transform: `scale(${zoom})` }}>
            <MapLines boxes={boxes} edges={layout.edges} links={data.links} selectedId={selectedId} width={size.width} height={size.height} />
            {nodes.map((node) => (
              <MapNode
                key={node.id}
                node={node}
                box={boxes[node.id]}
                isRoot={node.id === data.root.id}
                selected={node.id === selectedId}
                canDrag={canDrag}
                onPress={press}
                onOpen={onOpen}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute right-3 bottom-3 flex items-center gap-1 bg-card border border-line rounded-card p-1 text-sm">
        <ToolButton label={t('zoomOut')} onClick={() => setZoom((z) => clamp(z - 0.1))}>−</ToolButton>
        <span className="w-12 text-center text-muted" aria-live="polite">{Math.round(zoom * 100)}%</span>
        <ToolButton label={t('zoomIn')} onClick={() => setZoom((z) => clamp(z + 0.1))}>+</ToolButton>
        <ToolButton onClick={fit}>{t('fit')}</ToolButton>
        {moved && <ToolButton onClick={() => setOffsets({})}>{t('resetLayout')}</ToolButton>}
      </div>
      {canDrag && <p className="absolute left-3 bottom-3 text-xs text-muted hidden md:block">{t('mapHint')}</p>}
    </div>
  )
}

function ToolButton({ label, onClick, children }) {
  return (
    <button onClick={onClick} aria-label={label} className="min-w-8 px-2 py-1 rounded hover:bg-paper cursor-pointer">
      {children}
    </button>
  )
}
