import { useEffect, useRef } from 'react'
import MapNode from './MapNode.jsx'
import MapLines from './MapLines.jsx'
import { makeLayout } from '../data/layout.js'

// Карта: главная идея в центре, ветки расходятся влево и вправо
export default function MindMap({ data, nodes, selectedId, onOpen }) {
  const scrollRef = useRef(null)
  const layout = makeLayout(data.root)

  // При открытии новой сессии ставим главную идею в центр экрана
  useEffect(() => {
    const el = scrollRef.current
    const root = layout.boxes[data.root.id]
    el.scrollLeft = root.x - el.clientWidth / 2
    el.scrollTop = root.y - el.clientHeight / 2
  }, [data])

  // Открыли коробку — двигаем карту, чтобы коробка была по центру
  useEffect(() => {
    if (!selectedId) return
    const el = scrollRef.current
    const box = layout.boxes[selectedId]
    el.scrollLeft = box.x - el.clientWidth / 2
    el.scrollTop = box.y - el.clientHeight / 2
  }, [selectedId])

  return (
    <div ref={scrollRef} className="flex flex-1 min-w-0 overflow-auto">
      <div className="relative m-auto shrink-0" style={{ width: layout.width, height: layout.height }}>
        <MapLines layout={layout} links={data.links} />
        {nodes.map((node) => (
          <MapNode
            key={node.id}
            node={node}
            box={layout.boxes[node.id]}
            isRoot={node.id === data.root.id}
            selected={node.id === selectedId}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  )
}
