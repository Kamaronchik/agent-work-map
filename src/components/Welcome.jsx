import { useTranslation } from 'react-i18next'

// Экран для нового человека: карт ещё нет
export default function Welcome({ onExample }) {
  const { t } = useTranslation()
  const steps = [t('step1'), t('step2'), t('step3')]

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="max-w-xl mx-auto px-6 py-14">
        <h1 className="font-serif text-3xl">{t('welcomeTitle')}</h1>
        <p className="mt-3 text-muted leading-relaxed">{t('welcomeText')}</p>
        <ol className="mt-8 flex flex-col gap-4">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="size-7 shrink-0 rounded-full bg-accent-soft text-accent text-sm flex items-center justify-center" aria-hidden="true">{i + 1}</span>
              <span className="leading-relaxed pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <button onClick={onExample} className="px-4 py-2 border border-accent text-accent rounded-card cursor-pointer hover:bg-accent-soft">
            {t('showExample')}
          </button>
          <a href="https://github.com/Kamaronchik/agent-work-map" className="px-4 py-2 border border-line rounded-card hover:border-ink">
            {t('getApp')}
          </a>
        </div>
      </div>
    </main>
  )
}
