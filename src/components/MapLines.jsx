// Стрелки от родителя к ветке и пунктирные связи

export default function MapLines({ layout, links }) {
  const { boxes, edges, width, height } = layout

  const arrows = edges.map((e) => {
    const p = boxes[e.from]
    const c = boxes[e.to]
    const x1 = p.x + (e.side * p.w) / 2
    const x2 = c.x - (e.side * c.w) / 2 - e.side * 4 // чуть не доходим — место для наконечника
    const mid = (x1 + x2) / 2
    const d = `M ${x1} ${p.y} C ${mid} ${p.y}, ${mid} ${c.y}, ${x2} ${c.y}`
    return <path key={e.from + e.to} d={d} fill="none" stroke="var(--color-ink)" strokeWidth="1.5" markerEnd="url(#arrow)" />
  })

  const dashed = (links || []).map((l, i) => {
    const a = boxes[l.from]
    const b = boxes[l.to]
    if (!a || !b) return null
    const down = b.y > a.y
    const y1 = a.y + (down ? a.h / 2 : -a.h / 2)
    const y2 = b.y + (down ? -b.h / 2 : b.h / 2)
    const d = `M ${a.x} ${y1} C ${a.x} ${(y1 + y2) / 2}, ${b.x} ${(y1 + y2) / 2}, ${b.x} ${y2}`
    return (
      <path key={'l' + i} d={d} fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeDasharray="5 5">
        <title>{l.label}</title>
      </path>
    )
  })

  return (
    <svg className="absolute inset-0 pointer-events-none" width={width} height={height}>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" />
        </marker>
      </defs>
      {arrows}
      {dashed}
    </svg>
  )
}
