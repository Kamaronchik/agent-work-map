import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { STATUS_ICON } from '../data/status.js'

// Панель слева: агент объясняет выбранную коробку
export default function SidePanel({ node, path, links, findTitle, onOpen, onClose, onPrev, onNext }) {
  const { t } = useTranslation()
  const ref = useRef(null)

  // Новая коробка — читаем с начала, фокус на панель (удобно с клавиатуры и экранного диктора)
  useEffect(() => {
    ref.current.scrollTop = 0
    ref.current.focus({ preventScroll: true })
  }, [node])

  // Esc — закрыть, стрелки влево/вправо — листать
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && onPrev) onPrev()
      if (e.key === 'ArrowRight' && onNext) onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext])

  const status = node.status || 'done'
  const kids = node.children || []
  const related = links.filter((l) => l.from === node.id || l.to === node.id)
  const parent = path.length > 1 ? path[path.length - 2].id : null
  const joins = node.alsoFrom && node.alsoFrom.length > 0 ? [parent, ...node.alsoFrom] : []

  return (
    <aside
      ref={ref}
      tabIndex={-1}
      aria-label={node.title}
      className="fixed inset-0 z-40 bg-card overflow-y-auto p-6 outline-none sm:static sm:w-[420px] sm:shrink-0 sm:border-r sm:border-line"
    >
      <div className="flex items-start justify-between gap-4">
        <nav className="text-xs text-muted" aria-label={t('path')}>
          {path.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ' › '}
              <button onClick={() => onOpen(p.id)} className="hover:text-ink underline-offset-2 hover:underline cursor-pointer">{p.title}</button>
            </span>
          ))}
        </nav>
        <button onClick={onClose} className="text-muted hover:text-ink cursor-pointer px-2 -mr-2 text-lg" aria-label={t('close')}>✕</button>
      </div>

      <p className={`mt-4 text-sm ${status === 'problem' ? 'text-problem' : 'text-muted'}`}>
        {STATUS_ICON[status]} {t('status_' + status)}
      </p>
      <h2 className="font-serif text-2xl mt-1">{node.title}</h2>

      {node.what && <Block title={t('what')}><p className="leading-relaxed whitespace-pre-line">{node.what}</p></Block>}
      {node.why && <Block title={t('why')}><p className="leading-relaxed whitespace-pre-line">{node.why}</p></Block>}

      {node.files && node.files.length > 0 && (
        <Block title={t('files')}>
          {node.files.map((f) => {
            const file = typeof f === 'string' ? { path: f } : f
            const name = file.lines ? `${file.path}:${file.lines}` : file.path
            return <Item key={name} name={name} note={file.note} />
          })}
        </Block>
      )}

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

      {joins.length > 0 && (
        <Block title={t('joins')}>
          {joins.map((id) => <LinkButton key={id} onClick={() => onOpen(id)}>{findTitle(id)}</LinkButton>)}
        </Block>
      )}

      {kids.length > 0 && (
        <Block title={t('branches')}>
          {kids.map((k) => <LinkButton key={k.id} onClick={() => onOpen(k.id)}>{k.title}</LinkButton>)}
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
      <p className="mt-3 text-xs text-muted hidden sm:block">{t('keysHint')}</p>
    </aside>
  )
}

function Block({ title, children }) {
  return (
    <section className="mt-5">
      <h3 className="text-sm font-medium text-muted mb-1">{title}</h3>
      {children}
    </section>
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
    <button onClick={onClick} className="block text-left mt-1 py-0.5 text-accent underline underline-offset-2 cursor-pointer">{children}</button>
  )
}

function NavButton({ disabled, onClick, children }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="px-4 py-2 border border-line rounded-card cursor-pointer disabled:opacity-40 disabled:cursor-default hover:border-ink"
    >
      {children}
    </button>
  )
}
