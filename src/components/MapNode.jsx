// Одна коробка на карте
export default function MapNode({ node, box, isRoot, selected, onOpen }) {
  const dot = node.status === 'problem' ? 'bg-problem' : node.status === 'skipped' ? 'bg-line' : 'bg-accent'
  const look = isRoot ? 'bg-accent-soft border-accent border-2' : selected ? 'bg-card border-accent border-2' : 'bg-card border-line border'

  return (
    <button
      onClick={() => onOpen(node.id)}
      className={`absolute rounded-card px-3 text-left cursor-pointer hover:border-accent ${look}`}
      style={{ left: box.x - box.w / 2, top: box.y - box.h / 2, width: box.w, height: box.h }}
    >
      <span className={`flex items-center gap-2 font-medium leading-snug ${isRoot ? 'font-serif text-lg' : ''}`}>
        {!isRoot && <span className={`size-2 shrink-0 rounded-full ${dot}`} />}
        <span className="line-clamp-2">{node.title}</span>
      </span>
      {node.short && <span className="block mt-0.5 text-xs text-muted truncate">{node.short}</span>}
    </button>
  )
}
