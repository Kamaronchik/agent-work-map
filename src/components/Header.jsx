import { useTranslation } from 'react-i18next'

// Шапка: выбор сессии, открыть файл, язык
export default function Header({ sessions, current, onPick, onFile, onExample }) {
  const { t, i18n } = useTranslation()

  function switchLang() {
    const next = i18n.language === 'ru' ? 'en' : 'ru'
    i18n.changeLanguage(next)
    localStorage.setItem('lang', next)
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-line">
      <p className="font-serif text-lg">{t('appTitle')}</p>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {sessions.length > 0 && (
          <select
            value={current}
            onChange={(e) => onPick(e.target.value)}
            className="bg-card border border-line rounded-card px-2 py-1.5 max-w-56"
            aria-label={t('session')}
          >
            {sessions.map((s) => (
              <option key={s.file} value={s.file}>{s.date} · {s.title}</option>
            ))}
          </select>
        )}
        <button onClick={onExample} className="border border-line rounded-card px-3 py-1.5 cursor-pointer hover:border-accent">
          {t('example')}
        </button>
        <label className="border border-line rounded-card px-3 py-1.5 cursor-pointer hover:border-accent">
          {t('openFile')}
          <input type="file" accept=".json" className="hidden" onChange={onFile} />
        </label>
        <button onClick={switchLang} className="border border-line rounded-card px-3 py-1.5 cursor-pointer hover:border-accent">
          {i18n.language === 'ru' ? 'EN' : 'RU'}
        </button>
      </div>
    </header>
  )
}
