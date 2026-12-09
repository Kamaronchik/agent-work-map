import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import MapNode from './MapNode.jsx'
import MapLines from './MapLines.jsx'
import { makeLayout, canvasSize } from '../data/layout.js'

// Карта: главная идея в центре, ветки расходятся влево и вправо.
// Коробки можно перетаскивать — линии гнутся следом.
export default function MindMap({ data, nodes, selectedId, onOpen }) {
  const { t } = useTranslation()
  const scrollRef = useRef(null)
  const drag = useRef(null) // что сейчас тянем
  const [offsets, setOffsets] = useState({}) // id -> { dx, dy } насколько сдвинули руками

  const layout = makeLayout(data.root)

  // Итоговые места коробок = раскладка + сдвиг руками (не уходим за левый/верхний край)
  const boxes = {}
  Object.keys(layout.boxes).forEach((id) => {
    const b = layout.boxes[id]
    const o = offsets[id] || { dx: 0, dy: 0 }
    boxes[id] = { ...b, x: Math.max(b.w / 2 + 8, b.x + o.dx), y: Math.max(b.h / 2 + 8, b.y + o.dy) }
  })
  const size = canvasSize(boxes)

  // Новая сессия: сбрасываем сдвиги и ставим главную идею в центр экрана
  useEffect(() => {
    setOffsets({})
    const el = scrollRef.current
    const root = layout.boxes[data.root.id]
    el.scrollLeft = root.x - el.clientWidth / 2
    el.scrollTop = root.y - el.clientHeight / 2
  }, [data])

  // Открыли коробку — двигаем карту, чтобы коробка была по центру
  useEffect(() => {
    if (!selectedId) return
    const el = scrollRef.current
    const box = boxes[selectedId]
    el.scrollLeft = box.x - el.clientWidth / 2
    el.scrollTop = box.y - el.clientHeight / 2
  }, [selectedId])

  // Нажали на коробку: если потянули — двигаем, если просто отпустили — открываем
  function press(id, e) {
    drag.current = { id, x: e.clientX, y: e.clientY, base: offsets[id] || { dx: 0, dy: 0 }, moved: false }

    function move(ev) {
      const d = drag.current
      const dx = ev.clientX - d.x
      const dy = ev.clientY - d.y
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
        <div className="relative m-auto shrink-0" style={{ width: size.width, height: size.height }}>
          <MapLines boxes={boxes} edges={layout.edges} links={data.links} width={size.width} height={size.height} />
          {nodes.map((node) => (
            <MapNode
              key={node.id}
              node={node}
              box={boxes[node.id]}
              isRoot={node.id === data.root.id}
              selected={node.id === selectedId}
              onPress={press}
              onOpen={onOpen}
            />
          ))}
        </div>
      </div>
      {moved && (
        <button onClick={() => setOffsets({})} className="absolute right-4 bottom-4 bg-card border border-line rounded-card px-3 py-1.5 text-sm cursor-pointer hover:border-ink">
          {t('resetLayout')}
        </button>
      )}
    </div>
  )
}
