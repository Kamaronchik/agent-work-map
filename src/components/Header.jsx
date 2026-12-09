import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { setItem } from '../data/storage.js'

// Шапка: поиск и выбор карты, вид (карта/список), пример, файл, язык
export default function Header({ maps, current, onPick, onExample, onFile, view, onView }) {
  const { t, i18n } = useTranslation()
  const [query, setQuery] = useState('')

  function switchLang() {
    const next = i18n.language === 'ru' ? 'en' : 'ru'
    i18n.changeLanguage(next)
    setItem('lang', next)
    document.documentElement.lang = next
  }

  // Поиск по названию, проекту и просьбе
  const q = query.trim().toLowerCase()
  const found = maps.filter((m) => {
    const d = m.data
    return !q || [d.title, d.project, d.request, d.root.title].join(' ').toLowerCase().includes(q)
  })

  // Группы по проектам
  const groups = {}
  found.forEach((m) => {
    const name = m.data.project || '—'
    if (!groups[name]) groups[name] = []
    groups[name].push(m)
  })

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 sm:px-6 py-3 border-b border-line">
      <p className="font-serif text-lg mr-auto">{t('appTitle')}</p>

      {maps.length > 0 && (
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search')}
            aria-label={t('search')}
            className="bg-card border border-line rounded-card px-3 py-1.5 text-sm w-32 sm:w-40"
          />
          <select
            value={current}
            onChange={(e) => onPick(e.target.value)}
            aria-label={t('session')}
            className="bg-card border border-line rounded-card px-2 py-1.5 text-sm flex-1 sm:w-64 min-w-0"
          >
            {!found.some((m) => m.file === current) && <option value={current}>{t('chooseMap')}</option>}
            {Object.keys(groups).map((name) => (
              <optgroup key={name} label={name}>
                {groups[name].map((m) => (
                  <option key={m.file} value={m.file}>
                    {m.data.date} · {m.data.title || m.data.root.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-wrap gap-2 text-sm">
        <div className="flex border border-line rounded-card overflow-hidden" role="group" aria-label={t('view')}>
          <Toggle active={view === 'map'} onClick={() => onView('map')}>{t('viewMap')}</Toggle>
          <Toggle active={view === 'list'} onClick={() => onView('list')}>{t('viewList')}</Toggle>
        </div>
        <Button onClick={onExample}>{t('example')}</Button>
        <label className="border border-line rounded-card px-3 py-1.5 cursor-pointer hover:border-ink focus-within:outline-2 focus-within:outline-accent">
          {t('openFile')}
          <input type="file" accept=".json" className="sr-only" onChange={onFile} />
        </label>
        <Button onClick={switchLang} label={t('switchLang')}>{i18n.language === 'ru' ? 'EN' : 'RU'}</Button>
      </div>
    </header>
  )
}

function Button({ onClick, label, children }) {
  return (
    <button onClick={onClick} aria-label={label} className="border border-line rounded-card px-3 py-1.5 cursor-pointer hover:border-ink">
      {children}
    </button>
  )
}

function Toggle({ active, onClick, children }) {
  return (
    <button onClick={onClick} aria-pressed={active} className={`px-3 py-1.5 cursor-pointer ${active ? 'bg-ink text-paper' : 'hover:bg-card'}`}>
      {children}
    </button>
  )
}
