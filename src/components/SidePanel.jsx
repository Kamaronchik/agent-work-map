import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

// Панель слева: Claude объясняет выбранную коробку
export default function SidePanel({ node, path, links, findTitle, onOpen, onClose, onPrev, onNext }) {
  const { t } = useTranslation()

  // Esc — закрыть, стрелки — листать
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowUp' && onPrev) onPrev()
      if (e.key === 'ArrowDown' && onNext) onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext])

  const status = node.status || 'done'
  const kids = node.children || []
  const related = links.filter((l) => l.from === node.id || l.to === node.id)

  return (
    <aside className="fixed inset-0 z-40 bg-card overflow-y-auto p-6 sm:static sm:w-[400px] sm:shrink-0 sm:border-r sm:border-line">
      <div className="flex items-start justify-between gap-4">
        <p className="text-xs text-muted">
          {path.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ' › '}
              <button onClick={() => onOpen(p.id)} className="hover:text-ink cursor-pointer">{p.title}</button>
            </span>
          ))}
        </p>
        <button onClick={onClose} className="text-muted hover:text-ink cursor-pointer px-1" aria-label={t('close')}>✕</button>
      </div>

      <p className={`mt-4 text-xs uppercase tracking-wide ${status === 'problem' ? 'text-problem' : 'text-accent'}`}>
        {t('status_' + status)}
      </p>
      <h2 className="font-serif text-2xl mt-1">{node.title}</h2>

      {node.what && <Block title={t('what')}><p className="leading-relaxed whitespace-pre-line">{node.what}</p></Block>}
      {node.why && <Block title={t('why')}><p className="leading-relaxed whitespace-pre-line">{node.why}</p></Block>}

      {/* Где написано: файл может быть строкой или { path, note } */}
      {node.files && node.files.length > 0 && (
        <Block title={t('files')}>
          {node.files.map((f) => {
            const file = typeof f === 'string' ? { path: f } : f
            return <Item key={file.path} name={file.path} note={file.note} />
          })}
        </Block>
      )}

      {/* Хуки и методы: { name, note } */}
      {node.uses && node.uses.length > 0 && (
        <Block title={t('uses')}>
          {node.uses.map((u) => (
            <Item key={u.name} name={u.name} note={u.note} />
          ))}
        </Block>
      )}

      {node.code && (
        <Block title={t('code')}>
          <pre className="bg-paper border border-line rounded-card p-3 text-sm overflow-x-auto"><code>{node.code}</code></pre>
          {node.codeNote && <p className="mt-2 text-sm text-muted">{node.codeNote}</p>}
        </Block>
      )}

      {node.alsoFrom && node.alsoFrom.length > 0 && (
        <Block title={t('joins')}>
          {[path[path.length - 2]?.id, ...node.alsoFrom].filter(Boolean).map((id) => (
            <LinkButton key={id} onClick={() => onOpen(id)}>{findTitle(id)}</LinkButton>
          ))}
        </Block>
      )}

      {kids.length > 0 && (
        <Block title={t('branches')}>
          {kids.map((k) => (
            <LinkButton key={k.id} onClick={() => onOpen(k.id)}>{k.title}</LinkButton>
          ))}
        </Block>
      )}

      {related.length > 0 && (
        <Block title={t('relatedTo')}>
          {related.map((l, i) => {
            const other = l.from === node.id ? l.to : l.from
            return <LinkButton key={i} onClick={() => onOpen(other)}>{findTitle(other)}{l.label ? ' — ' + l.label : ''}</LinkButton>
          })}
        </Block>
      )}

      <div className="mt-8 flex justify-between gap-3">
        <NavButton disabled={!onPrev} onClick={onPrev}>← {t('prev')}</NavButton>
        <NavButton disabled={!onNext} onClick={onNext}>{t('next')} →</NavButton>
      </div>
    </aside>
  )
}

function Block({ title, children }) {
  return (
    <div className="mt-5">
      <p className="text-sm font-medium text-muted mb-1">{title}</p>
      {children}
    </div>
  )
}

// Строка «название — пояснение» (для файлов и хуков)
function Item({ name, note }) {
  return (
    <div className="mt-1.5">
      <code className="text-sm bg-paper border border-line rounded px-1.5 py-0.5">{name}</code>
      {note && <span className="text-sm text-muted"> — {note}</span>}
    </div>
  )
}

function LinkButton({ onClick, children }) {
  return (
    <button onClick={onClick} className="block text-left mt-1 text-accent underline cursor-pointer">{children}</button>
  )
}

function NavButton({ disabled, onClick, children }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="px-4 py-2 border border-line rounded-card cursor-pointer disabled:opacity-40 disabled:cursor-default hover:border-accent"
    >
      {children}
    </button>
  )
}
