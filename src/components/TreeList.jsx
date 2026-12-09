import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { STATUS_ICON } from '../data/status.js'

// Вид «Список»: то же дерево, но сверху вниз. Удобно на телефоне и с клавиатуры.
export default function TreeList({ data, selectedId, onOpen }) {
  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
      <ul className="max-w-2xl mx-auto">
        <Row node={data.root} depth={0} color={0} selectedId={selectedId} onOpen={onOpen} />
      </ul>
    </div>
  )
}

function Row({ node, depth, color, selectedId, onOpen }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(depth < 2) // глубокие ветки свёрнуты
  const kids = node.children || []
  const status = node.status || 'done'
  const selected = node.id === selectedId

  return (
    <li className={depth > 0 ? 'ml-4 pl-3 border-l-2' : ''} style={{ borderColor: `var(--color-branch-${color})` }}>
      <div className="flex items-start gap-1 py-1">
        {kids.length > 0 ? (
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? t('collapse') : t('expand')}
            className="w-7 h-9 shrink-0 text-muted cursor-pointer"
          >
            {open ? '▾' : '▸'}
          </button>
        ) : (
          <span className="w-7 shrink-0" />
        )}
        <button
          onClick={() => onOpen(node.id)}
          className={`flex-1 text-left rounded-card px-3 py-2 cursor-pointer ${selected ? 'bg-accent-soft' : 'hover:bg-card'}`}
        >
          <span className={`block ${depth === 0 ? 'font-serif text-xl' : 'font-medium'}`}>
            {depth > 0 && <span className={`mr-1.5 ${status === 'problem' ? 'text-problem' : 'text-muted'}`} aria-hidden="true">{STATUS_ICON[status]}</span>}
            {node.title}
          </span>
          {node.short && <span className={`block text-sm ${status === 'problem' ? 'text-problem' : 'text-muted'}`}>{node.short}</span>}
          {node.alsoFrom && node.alsoFrom.length > 0 && <span className="block text-xs text-muted mt-0.5">↳ {t('joinsHint')}</span>}
        </button>
      </div>
      {open && kids.length > 0 && (
        <ul>
          {kids.map((k) => (
            <Row key={k.id} node={k} depth={depth + 1} color={depth === 0 ? (kids.indexOf(k) % 5) + 1 : color} selectedId={selectedId} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </li>
  )
}
