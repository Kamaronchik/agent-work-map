import { useTranslation } from 'react-i18next'
import { STATUS_ICON } from '../data/status.js'

// Одна коробка на карте. Нажать — открыть объяснение.
// Потянуть мышкой — линии пойдут за ней. Пальцем коробку не тянем: палец двигает карту.
export default function MapNode({ node, box, isRoot, selected, onPress, onOpen }) {
  const { t } = useTranslation()
  const status = node.status || 'done'
  const color = `var(--color-branch-${box.color})`

  return (
    <button
      onPointerDown={(e) => e.pointerType === 'mouse' && onPress(node.id, e)}
      onClick={(e) => (e.detail === 0 || e.pointerType === 'touch' || e.pointerType === 'pen') && onOpen(node.id)} // мышь открывает в onPress
      aria-label={`${node.title}. ${t('status_' + status)}`}
      title={node.title}
      className={`absolute rounded-card text-left px-3 py-2.5 cursor-pointer select-none ${isRoot ? 'bg-accent-soft text-center' : 'bg-card'}`}
      style={{
        left: box.x - box.w / 2,
        top: box.y - box.h / 2,
        width: box.w,
        height: box.h,
        border: `${selected ? 2 : 1}px solid var(--color-${selected ? 'ink' : 'line'})`,
        borderLeft: isRoot ? undefined : `5px solid ${color}`,
      }}
    >
      <span className={`block line-clamp-3 ${isRoot ? 'font-serif text-xl leading-[26px]' : 'font-medium text-[15px] leading-5'}`}>
        {!isRoot && <span aria-hidden="true" className={`mr-1.5 ${status === 'problem' ? 'text-problem' : 'text-muted'}`}>{STATUS_ICON[status]}</span>}
        {node.title}
      </span>
      {node.short && (
        <span className={`block mt-0.5 text-xs leading-[17px] line-clamp-2 ${status === 'problem' ? 'text-problem' : 'text-muted'}`}>
          {node.short}
        </span>
      )}
    </button>
  )
}
