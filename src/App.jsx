import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Header from './components/Header.jsx'
import MindMap from './components/MindMap.jsx'
import TreeList from './components/TreeList.jsx'
import SidePanel from './components/SidePanel.jsx'
import Welcome from './components/Welcome.jsx'
import { getItem, setItem } from './data/storage.js'
import { loadMaps, example, isValid, allNodes, pathTo } from './data/loadSession.js'

// На телефоне по умолчанию список, на компьютере — карта
function startView() {
  return getItem('view') || (window.innerWidth < 768 ? 'list' : 'map')
}

export default function App() {
  const { t, i18n } = useTranslation()
  const [maps, setMaps] = useState([])
  const [current, setCurrent] = useState(null) // { file, data }
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null)
  const [view, setView] = useState(startView)

  // При запуске: все карты, открываем самую новую
  useEffect(() => {
    loadMaps().then((list) => {
      setMaps(list)
      if (list.length > 0) setCurrent(list[0])
      setLoading(false)
    })
  }, [])

  function show(map) {
    if (!isValid(map.data)) {
      setError(t('badFile'))
      return
    }
    setCurrent(map)
    setOpenId(null)
    setError('')
  }

  function pick(file) {
    const found = maps.find((m) => m.file === file)
    if (found) show(found)
  }

  function changeView(v) {
    setView(v)
    setItem('view', v)
  }

  // Открыть любой JSON-файл с компьютера
  function onFile(e) {
    const file = e.target.files[0]
    if (!file) return
    file.text().then((text) => {
      try {
        show({ file: 'file:' + file.name, data: JSON.parse(text) })
      } catch {
        setError(t('badFile'))
      }
    })
    e.target.value = ''
  }

  const data = current ? current.data : null
  const nodes = data ? allNodes(data) : []
  const index = nodes.findIndex((n) => n.id === openId)
  const opened = index >= 0 ? nodes[index] : null

  function findTitle(id) {
    const found = nodes.find((n) => n.id === id)
    return found ? found.title : id
  }

  return (
    <div className="h-dvh flex flex-col">
      <Header
        maps={maps}
        current={current ? current.file : ''}
        onPick={pick}
        onExample={() => show(example(i18n.language))}
        onFile={onFile}
        view={view}
        onView={changeView}
      />

      {loading && <p className="p-6 text-muted">{t('loading')}</p>}
      {error && <p className="px-6 py-3 text-problem" role="alert">{error}</p>}
      {!loading && !data && <Welcome onExample={() => show(example(i18n.language))} />}

      {data && !loading && (
        <>
          <InfoBar data={data} file={current.file} />
          <div className="flex flex-1 min-h-0">
            {opened && (
              <SidePanel
                node={opened}
                path={pathTo(data, opened.id)}
                links={data.links || []}
                findTitle={findTitle}
                onOpen={setOpenId}
                onClose={() => setOpenId(null)}
                onPrev={index > 0 ? () => setOpenId(nodes[index - 1].id) : null}
                onNext={index < nodes.length - 1 ? () => setOpenId(nodes[index + 1].id) : null}
              />
            )}
            {view === 'map' ? (
              <MindMap key={current.file} mapKey={current.file} data={data} nodes={nodes} selectedId={openId} onOpen={setOpenId} />
            ) : (
              <TreeList key={current.file} data={data} selectedId={openId} onOpen={setOpenId} />
            )}
          </div>
        </>
      )}
    </div>
  )
}

// Строка под шапкой: что за проект, просьба и сверена ли карта с кодом
function InfoBar({ data, file }) {
  const { t } = useTranslation()
  const v = data.verified
  let badge = t('notVerified')
  if (file.startsWith('example')) badge = t('exampleBadge')
  else if (v && v.commit) badge = t('verifiedCommit', { commit: v.commit, count: v.files })
  else if (v) badge = t('verifiedFiles', { count: v.files })

  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 sm:px-6 py-2.5 text-sm border-b border-line">
      <span className="text-muted">{data.project} · {data.date}</span>
      <span className="flex-1 min-w-48">{data.request}</span>
      <span className={`text-xs px-2 py-0.5 rounded-full border ${v ? 'border-branch-2 text-branch-2' : 'border-line text-muted'}`}>{badge}</span>
    </div>
  )
}
