// Одна коробка на карте. Её можно нажать (открыть объяснение)
// или потянуть мышкой/пальцем — линии пойдут за ней.
export default function MapNode({ node, box, isRoot, selected, onPress, onOpen }) {
  const color = `var(--color-branch-${box.color})`
  const problem = node.status === 'problem'
  const look = isRoot ? 'bg-accent-soft' : 'bg-card'

  return (
    <button
      onPointerDown={(e) => onPress(node.id, e)}
      onClick={(e) => e.detail === 0 && onOpen(node.id)} // Enter с клавиатуры
      className={`absolute rounded-card border text-left cursor-grab select-none ${look} ${selected ? 'border-ink' : 'border-line'}`}
      style={{
        left: box.x - box.w / 2,
        top: box.y - box.h / 2,
        width: box.w,
        height: box.h,
        borderLeft: isRoot ? undefined : `5px solid ${color}`,
        borderWidth: selected ? 2 : undefined,
        borderLeftWidth: isRoot ? undefined : 5,
        touchAction: 'none',
      }}
    >
      <span className="block px-3">
        <span className={`block leading-snug line-clamp-2 ${isRoot ? 'font-serif text-xl text-center' : 'font-medium'}`}>
          {node.title}
        </span>
        {node.short && (
          <span className={`block mt-0.5 text-xs truncate ${problem ? 'text-problem' : 'text-muted'} ${isRoot ? 'text-center' : ''}`}>
            {problem ? '! ' : ''}{node.short}
          </span>
        )}
      </span>
    </button>
  )
}
