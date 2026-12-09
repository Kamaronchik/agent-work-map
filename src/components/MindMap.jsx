import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import MapNode from './MapNode.jsx'
import MapLines from './MapLines.jsx'
import { makeLayout, canvasSize } from '../data/layout.js'
import { getItem, setItem } from '../data/storage.js'
import { zoomAt, centerOn, fitAll, clampPan, clampZoom } from '../data/camera.js'

// Сдвиги коробок, которые человек сделал руками, храним в браузере
function loadOffsets(key) {
  try {
    return JSON.parse(getItem('pos:' + key)) || {}
  } catch {
    return {}
  }
}

// Карта двигается как в онлайн-картах:
// - тянешь фон мышкой или пальцем — карта едет;
// - колёсико/тачпад — двигает, Ctrl + колёсико или два пальца — масштаб;
// - стрелки на клавиатуре — двигают, + и − — масштаб.
export default function MindMap({ mapKey, data, nodes, selectedId, onOpen }) {
  const { t } = useTranslation()
  const areaRef = useRef(null)
  const [offsets, setOffsets] = useState(() => loadOffsets(mapKey))
  const [cam, setCam] = useState({ zoom: 1, x: 0, y: 0 })
  const [panning, setPanning] = useState(false)

  // Раскладку считаем один раз на карту
  const layout = useMemo(() => makeLayout(data.root), [data])

  const boxes = {}
  Object.keys(layout.boxes).forEach((id) => {
    const b = layout.boxes[id]
    const o = offsets[id] || { dx: 0, dy: 0 }
    boxes[id] = { ...b, x: b.x + o.dx, y: b.y + o.dy }
  })
  const size = canvasSize(boxes)

  // Свежие значения для обработчиков событий
  const live = useRef({ boxes, size, cam })
  useLayoutEffect(() => {
    live.current = { boxes, size, cam }
  })

  function viewSize() {
    const el = areaRef.current
    return { width: el.clientWidth, height: el.clientHeight }
  }

  // Ставим камеру, не давая потерять карту за краем
  function moveCam(next) {
    const { size: s } = live.current
    setCam({ zoom: next.zoom, ...clampPan(next, next.zoom, s, viewSize()) })
  }

  function zoomBy(factor, px, py) {
    const v = viewSize()
    moveCam(zoomAt(live.current.cam, factor, px ?? v.width / 2, py ?? v.height / 2))
  }

  // Открыли карту: масштаб побольше, главная идея по центру
  useLayoutEffect(() => {
    const v = { width: areaRef.current.clientWidth, height: areaRef.current.clientHeight }
    const { size: s, boxes: b } = live.current
    const zoom = clampZoom(Math.max(0.6, Math.min(1, v.width / s.width, v.height / s.height)))
    const root = b[data.root.id]
    setCam(centerOn({ zoom, x: 0, y: 0 }, root.x, root.y, v))
  }, [data])

  // Открыли коробку — показываем её по центру
  useEffect(() => {
    const { boxes: b, cam: c } = live.current
    if (!selectedId || !b[selectedId]) return
    const v = { width: areaRef.current.clientWidth, height: areaRef.current.clientHeight }
    setCam(centerOn(c, b[selectedId].x, b[selectedId].y, v))
  }, [selectedId])

  // Колёсико: двигать; Ctrl + колёсико (и щипок на тачпаде): масштаб у курсора
  useEffect(() => {
    const el = areaRef.current
    function onWheel(e) {
      e.preventDefault()
      const { cam: c, size: s } = live.current
      const v = { width: el.clientWidth, height: el.clientHeight }
      const r = el.getBoundingClientRect()
      let next
      if (e.ctrlKey) next = zoomAt(c, Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top)
      else next = { zoom: c.zoom, x: c.x - e.deltaX, y: c.y - e.deltaY }
      setCam({ zoom: next.zoom, ...clampPan(next, next.zoom, s, v) })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Запоминаем раскладку коробок
  useEffect(() => {
    setItem('pos:' + mapKey, JSON.stringify(offsets))
  }, [offsets, mapKey])

  // ---- Перетаскивание фона (и щипок двумя пальцами) ----
  const pointers = useRef({}) // активные пальцы/мышь: id -> { x, y }
  const gesture = useRef(null)
  const pannedAt = useRef(0) // когда закончили двигать карту

  function onAreaDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    // Захват только на фоне: если захватить нажатие на коробке, она не получит клик
    if (!e.target.closest('button')) {
      try {
        areaRef.current.setPointerCapture(e.pointerId)
      } catch {
        // бывает, если касание уже закончилось — не страшно
      }
    }
    pointers.current[e.pointerId] = { x: e.clientX, y: e.clientY }
    startGesture()
  }

  // Запоминаем, с чего начался жест: один палец — сдвиг, два — масштаб
  function startGesture() {
    const list = Object.values(pointers.current)
    const c = live.current.cam
    if (list.length === 1) gesture.current = { type: 'pan', start: list[0], cam: c, moved: false }
    if (list.length === 2) {
      const [a, b] = list
      gesture.current = { type: 'pinch', dist: Math.hypot(a.x - b.x, a.y - b.y), cam: c, moved: true }
    }
  }

  function onAreaMove(e) {
    if (!pointers.current[e.pointerId]) return
    pointers.current[e.pointerId] = { x: e.clientX, y: e.clientY }
    const g = gesture.current
    if (!g) return
    if (g.type === 'pan') {
      const dx = e.clientX - g.start.x
      const dy = e.clientY - g.start.y
      if (!g.moved && Math.abs(dx) + Math.abs(dy) < 5) return // это ещё нажатие, а не сдвиг
      g.moved = true
      setPanning(true)
      moveCam({ zoom: g.cam.zoom, x: g.cam.x + dx, y: g.cam.y + dy })
    } else {
      const [a, b] = Object.values(pointers.current)
      const r = areaRef.current.getBoundingClientRect()
      const mid = { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }
      moveCam(zoomAt(g.cam, Math.hypot(a.x - b.x, a.y - b.y) / g.dist, mid.x, mid.y))
    }
  }

  function onAreaUp(e) {
    delete pointers.current[e.pointerId]
    if (gesture.current && gesture.current.moved) {
      pannedAt.current = Date.now() // чтобы отпускание пальца не открыло коробку
    }
    setPanning(false)
    if (Object.keys(pointers.current).length > 0) startGesture()
    else gesture.current = null
  }

  // ---- Перетаскивание коробки (только мышью) ----
  function pressNode(id, e) {
    e.stopPropagation() // фон не двигаем
    const start = { x: e.clientX, y: e.clientY, base: offsets[id] || { dx: 0, dy: 0 }, moved: false }
    function move(ev) {
      const z = live.current.cam.zoom
      const dx = (ev.clientX - start.x) / z
      const dy = (ev.clientY - start.y) / z
      if (Math.abs(dx) + Math.abs(dy) > 5) start.moved = true
      if (start.moved) setOffsets((prev) => ({ ...prev, [id]: { dx: start.base.dx + dx, dy: start.base.dy + dy } }))
    }
    function up() {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      if (!start.moved) onOpen(id)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  function openNode(id) {
    if (Date.now() - pannedAt.current > 300) onOpen(id)
  }

  // Клавиатура: стрелки двигают, + и − меняют масштаб (когда панель закрыта)
  function onKey(e) {
    if (selectedId) return
    const step = 80
    const c = live.current.cam
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }
    if (moves[e.key]) {
      e.preventDefault()
      moveCam({ zoom: c.zoom, x: c.x + moves[e.key][0], y: c.y + moves[e.key][1] })
    }
    if (e.key === '+' || e.key === '=') zoomBy(1.2)
    if (e.key === '-') zoomBy(1 / 1.2)
  }

  const moved = Object.keys(offsets).length > 0

  return (
    <div className="relative flex-1 min-w-0">
      <div
        ref={areaRef}
        tabIndex={0}
        aria-label={t('mapArea')}
        onPointerDown={onAreaDown}
        onPointerMove={onAreaMove}
        onPointerUp={onAreaUp}
        onPointerCancel={onAreaUp}
        onKeyDown={onKey}
        className={`absolute inset-0 overflow-hidden select-none ${panning ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ touchAction: 'none' }}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ width: size.width, height: size.height, transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.zoom})` }}
        >
          <MapLines boxes={boxes} edges={layout.edges} links={data.links} selectedId={selectedId} width={size.width} height={size.height} />
          {nodes.map((node) => (
            <MapNode
              key={node.id}
              node={node}
              box={boxes[node.id]}
              isRoot={node.id === data.root.id}
              selected={node.id === selectedId}
              onPress={pressNode}
              onOpen={openNode}
            />
          ))}
        </div>
      </div>

      <div className="absolute right-3 bottom-3 flex items-center gap-1 bg-card border border-line rounded-card p-1 text-sm">
        <ToolButton label={t('zoomOut')} onClick={() => zoomBy(1 / 1.2)}>−</ToolButton>
        <span className="w-12 text-center text-muted" aria-live="polite">{Math.round(cam.zoom * 100)}%</span>
        <ToolButton label={t('zoomIn')} onClick={() => zoomBy(1.2)}>+</ToolButton>
        <ToolButton onClick={() => setCam(fitAll(size, viewSize()))}>{t('fit')}</ToolButton>
        {moved && <ToolButton onClick={() => setOffsets({})}>{t('resetLayout')}</ToolButton>}
      </div>
      <p className="absolute left-3 bottom-3 text-xs text-muted hidden md:block pointer-events-none">
        {t('mapHint')}
      </p>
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
