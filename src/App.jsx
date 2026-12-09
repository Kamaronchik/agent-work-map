import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Header from './components/Header.jsx'
import MindMap from './components/MindMap.jsx'
import SidePanel from './components/SidePanel.jsx'
import Welcome from './components/Welcome.jsx'
import { loadIndex, loadSession, isValid, allNodes } from './data/loadSession.js'

export default function App() {
  const { t, i18n } = useTranslation()
  const [sessions, setSessions] = useState([])
  const [current, setCurrent] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null)

  // При запуске: берём список сессий и открываем самую новую (первую)
  useEffect(() => {
    loadIndex()
      .then((list) => {
        setSessions(list)
        if (list.length > 0) pick(list[0].file)
        else setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  function show(json) {
    if (!isValid(json)) throw new Error('bad')
    setData(json)
    setOpenId(null)
    setError('')
  }

  function pick(file) {
    setCurrent(file)
    setLoading(true)
    loadSession(file)
      .then(show)
      .catch(() => setError(t('badFile')))
      .finally(() => setLoading(false))
  }

  // Пример для нового человека
  function showExample() {
    fetch(i18n.language === 'ru' ? '/example.ru.json' : '/example.en.json')
      .then((res) => res.json())
      .then(show)
      .catch(() => setError(t('badFile')))
  }

  // Открыть любой JSON-файл с компьютера
  function onFile(e) {
    const file = e.target.files[0]
    if (!file) return
    file.text().then((text) => {
      try {
        show(JSON.parse(text))
      } catch {
        setError(t('badFile'))
      }
    })
    e.target.value = ''
  }

  const nodes = data ? allNodes(data) : []
  const index = nodes.findIndex((n) => n.id === openId)
  const opened = index >= 0 ? nodes[index] : null

  function findTitle(id) {
    const found = nodes.find((n) => n.id === id)
    return found ? found.title : id
  }

  // Путь от главной идеи до открытой коробки (для «хлебных крошек»)
  function pathTo(id) {
    const result = []
    function walk(node, trail) {
      const next = [...trail, node]
      if (node.id === id) result.push(...next)
      ;(node.children || []).forEach((k) => walk(k, next))
    }
    walk(data.root, [])
    return result
  }

  return (
    <div className="h-screen flex flex-col">
      <Header sessions={sessions} current={current} onPick={pick} onFile={onFile} onExample={showExample} />

      {loading && <p className="p-6 text-muted">{t('loading')}</p>}
      {error && <p className="p-6 text-problem">{error}</p>}
      {!loading && !data && !error && <Welcome onExample={showExample} />}

      {data && !loading && (
        <>
          <p className="px-4 sm:px-6 py-3 text-sm text-muted border-b border-line">
            {data.project} · {data.date} · <span className="text-ink">{data.request}</span>
          </p>
          <div className="flex flex-1 min-h-0">
            {opened && (
              <SidePanel
                node={opened}
                path={pathTo(opened.id)}
                links={data.links || []}
                findTitle={findTitle}
                onOpen={setOpenId}
                onClose={() => setOpenId(null)}
                onPrev={index > 0 ? () => setOpenId(nodes[index - 1].id) : null}
                onNext={index < nodes.length - 1 ? () => setOpenId(nodes[index + 1].id) : null}
              />
            )}
            <MindMap data={data} nodes={nodes} selectedId={openId} onOpen={setOpenId} />
          </div>
        </>
      )}
    </div>
  )
}
