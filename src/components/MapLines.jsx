// Гибкие линии со стрелками.
// Линия сама выбирает, из какой стороны коробки выйти и в какую войти,
// поэтому после перетаскивания коробок линии остаются аккуратными.

const COLORS = [0, 1, 2, 3, 4, 5]

// Ближе к центру — толще, как ветки дерева
function strokeWidth(depth) {
  if (depth <= 1) return 2.6
  if (depth === 2) return 2
  return 1.6
}

// Кривая от коробки a к коробке b
function curve(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const sideways = Math.abs(dx) > Math.abs(dy) * 0.8 || Math.abs(dx) > (a.w + b.w) / 2 + 30

  if (sideways) {
    const s = Math.sign(dx) || 1
    const x1 = a.x + (s * a.w) / 2
    const x2 = b.x - (s * b.w) / 2
    const k = Math.max(40, Math.abs(x2 - x1) * 0.5)
    return `M ${x1} ${a.y} C ${x1 + s * k} ${a.y}, ${x2 - s * k} ${b.y}, ${x2} ${b.y}`
  }
  const s = Math.sign(dy) || 1
  const y1 = a.y + (s * a.h) / 2
  const y2 = b.y - (s * b.h) / 2
  const k = Math.max(30, Math.abs(y2 - y1) * 0.5)
  return `M ${a.x} ${y1} C ${a.x} ${y1 + s * k}, ${b.x} ${y2 - s * k}, ${b.x} ${y2}`
}

export default function MapLines({ boxes, edges, links, selectedId, width, height }) {
  return (
    <svg className="absolute inset-0 pointer-events-none" width={width} height={height} aria-hidden="true">
      <defs>
        {COLORS.map((c) => (
          <marker key={c} id={'arrow' + c} viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M 1 1.5 L 11 6 L 1 10.5 Z" fill={`var(--color-branch-${c})`} />
          </marker>
        ))}
        <marker id="arrowLink" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 Z" fill="var(--color-muted)" />
        </marker>
      </defs>

      {edges.map((e) => {
        const a = boxes[e.from]
        const b = boxes[e.to]
        if (!a || !b) return null
        return (
          <path
            key={e.from + '>' + e.to}
            d={curve(a, b)}
            fill="none"
            stroke={`var(--color-branch-${e.color})`}
            strokeWidth={strokeWidth(e.depth)}
            strokeLinecap="round"
            markerEnd={`url(#arrow${e.color})`}
          />
        )
      })}

      {/* Пунктирные связи: еле видны, пока не выбрана одна из их коробок */}
      {(links || []).map((l, i) => {
        const a = boxes[l.from]
        const b = boxes[l.to]
        if (!a || !b) return null
        const active = selectedId === l.from || selectedId === l.to
        return (
          <path
            key={'l' + i}
            d={curve(a, b)}
            fill="none"
            stroke="var(--color-muted)"
            strokeWidth={active ? 2 : 1.3}
            strokeOpacity={active ? 1 : 0.35}
            strokeDasharray="4 6"
            strokeLinecap="round"
            markerEnd="url(#arrowLink)"
          />
        )
      })}
    </svg>
  )
}
