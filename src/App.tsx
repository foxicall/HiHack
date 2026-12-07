import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, ComponentType, FormEvent } from 'react'
import {
  Activity, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpFromLine, BookOpen,
  Check, ChevronRight, ClipboardCheck, Clock3, Database, FileText, FlaskConical,
  Globe2, LayoutDashboard, LockKeyhole, Menu, Network, Radar as RadarIcon, ScanLine,
  Search, Server, Shield, ShieldCheck, SquareTerminal, Target, Wifi, X,
} from 'lucide-react'
import { categories, categoryLabels, difficultyLabels, labs } from './data/labs'
import type { Category, Lab } from './data/labs'
import { Radar } from './components/Radar'
import { ReconLab, ScanLab, EnumerationLab, DetectionLab, SnortLab, PacketLab } from './components/labs/NetworkLabs'
import { SystemLab, WebLab, SqlLab, SessionLab } from './components/labs/SecurityLabs'
import { CryptoLab } from './components/labs/CryptoLab'
import { emptyLabProgress, loadProgress, maxNoteLength, parseProgress, saveProgress, serializeProgress } from './progress'
import type { LabProgress, Progress } from './progress'

const labIcons: Record<string, typeof Network> = {
  recon: RadarIcon, scan: ScanLine, enumeration: Network, system: SquareTerminal,
  web: Globe2, sql: Database, detection: Activity, snort: Shield, packet: Wifi,
  session: LockKeyhole, crypto: LockKeyhole,
}
const categoryIcons: Record<Category, typeof Network> = {
  Network, Systems: Server, Web: Globe2, Defense: Shield, Crypto: LockKeyhole,
}
const simulators: Record<string, ComponentType> = {
  recon: ReconLab, scan: ScanLab, enumeration: EnumerationLab, system: SystemLab,
  web: WebLab, sql: SqlLab, detection: DetectionLab, snort: SnortLab, packet: PacketLab,
  session: SessionLab, crypto: CryptoLab,
}

const labLink = (id: string) => `#/lab/${id}`
const categoryLink = (category: Category) => `#/labs/${category}`
const labNumber = (id: string) => String(labs.findIndex(lab => lab.id === id) + 1).padStart(2, '0')
const currentPath = () => window.location.hash.slice(1) || '/'

export function App() {
  const [path, setPath] = useState(currentPath)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const [initial] = useState(loadProgress)
  const [progress, setProgress] = useState(initial.progress)
  const [storageError, setStorageError] = useState(initial.error)
  const [notice, setNotice] = useState('')
  const importRef = useRef<HTMLInputElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const [pendingImport, setPendingImport] = useState<Progress | null>(null)

  useEffect(() => {
    function navigate() {
      setPath(currentPath())
      setMenuOpen(false)
      setNotice('')
      window.scrollTo(0, 0)
      mainRef.current?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    sidebarRef.current?.querySelector<HTMLElement>('.nav-link.is-active, .nav-link')?.focus()

    function closeWithEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuRef.current?.focus()
    }

    window.addEventListener('keydown', closeWithEscape)
    return () => window.removeEventListener('keydown', closeWithEscape)
  }, [menuOpen])

  function persist(next: Progress) {
    setProgress(next)
    try {
      saveProgress(next)
      setStorageError('')
    } catch {
      setStorageError('無法寫入本機儲存空間。請匯出進度以保留這次的變更。')
    }
  }

  function updateLab(id: string, updates: Partial<LabProgress>) {
    persist({ ...progress, [id]: { ...(progress[id] ?? emptyLabProgress), ...updates } })
  }

  function exportProgress() {
    const url = URL.createObjectURL(new Blob([serializeProgress(progress)], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'hihack-progress.json'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('進度已匯出。')
  }

  async function readImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setPendingImport(null)
    try {
      if (file.size > 1_000_000) throw new Error('進度檔超過 1 MB，無法匯入。')
      setPendingImport(parseProgress(await file.text()))
      setNotice('')
    } catch (error) {
      setNotice(error instanceof SyntaxError ? 'JSON 格式錯誤，請選擇有效的進度檔。' :
        error instanceof Error ? error.message : '無法讀取進度檔。')
    }
  }

  const activeLab = path.startsWith('/lab/') ? labs.find(lab => lab.id === path.slice(5)) : undefined
  const category = categories.find(item => path === `/labs/${item}`)
  const catalog = path === '/labs' || Boolean(category)
  const progressPage = path === '/progress'
  const overview = path === '/'
  const completed = labs.filter(lab => progress[lab.id]?.completed).length
  const nextLab = labs.find(lab => !progress[lab.id]?.completed)
  const crumb = activeLab?.title ?? (progressPage ? '學習進度' : catalog ? (category ? categoryLabels[category] : '實驗模組') : '總覽')

  function navLink(href: string, label: string, Icon: typeof Network, active: boolean) {
    return <a className={active ? 'nav-link is-active' : 'nav-link'} href={href} aria-current={active ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
      <Icon size={17} aria-hidden="true" /><span>{label}</span>{active && <span className="nav-marker" />}
    </a>
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); mainRef.current?.focus() }}>跳至內容</a>
      <aside id="site-navigation" ref={sidebarRef} className={menuOpen ? 'sidebar sidebar-open' : 'sidebar'} aria-label="網站導覽">
        <a className="brand" href="#/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><Shield size={27} strokeWidth={1.65} /><span>+</span></span>
          <span><strong>HiHack<span>.</span></strong><small>Cyber Defense Lab</small></span>
        </a>
        <nav aria-label="學習工作區">
          <p className="nav-heading">工作區</p>
          {navLink('#/', '總覽', LayoutDashboard, overview)}
          {navLink('#/labs', '實驗模組', FlaskConical, catalog && !category)}
          {navLink('#/progress', '學習進度', Target, progressPage)}
        </nav>
        <nav aria-label="課程分類">
          <p className="nav-heading">課程分類</p>
          {categories.map(item => <div key={item}>{navLink(categoryLink(item), categoryLabels[item], categoryIcons[item], item === category)}</div>)}
        </nav>
        <a className="sidebar-progress" href="#/progress" onClick={() => setMenuOpen(false)}>
          <span className="sidebar-progress-label"><span>課程進度</span><strong>{completed} / {labs.length}</strong></span>
          <progress value={completed} max={labs.length} aria-label="課程進度" />
          <span>查看學習紀錄 <ChevronRight size={14} /></span>
        </a>
      </aside>
      <div className="app-workspace">
        <header className="topbar">
          <button className="icon-button mobile-menu" type="button" ref={menuRef} aria-label={menuOpen ? '關閉選單' : '開啟選單'}
            aria-expanded={menuOpen} aria-controls="site-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <a className="mobile-brand" href="#/" onClick={() => setMenuOpen(false)}>HiHack<span>.</span></a>
          <div className="breadcrumbs"><a href="#/">工作區</a><ChevronRight size={14} /><span>{crumb}</span></div>
          <div className="environment-label"><span /> 模擬環境</div>
        </header>
        <main className="main-content" id="main-content" tabIndex={-1} ref={mainRef}>
          {storageError && <p className="callout" role="status">{storageError}</p>}
          {overview && <>
            <div className="page-heading">
              <h1>資安實驗室</h1>
              <p>從偵察到防禦，在隔離的模擬環境中練習資安技能。</p>
            </div>
            <section className="mission-panel" aria-labelledby="mission-title">
              <div className="mission-copy">
                <div className="mission-tag"><RadarIcon size={15} /> {nextLab ? '下一個實驗' : '課程已完成'}</div>
                <h2 id="mission-title">{nextLab ? nextLab.title : '所有實驗已完成'}</h2>
                <p>{nextLab ? nextLab.description : '回顧測驗結果、防禦清單和實驗筆記。'}</p>
                <a className="button primary" href={nextLab ? labLink(nextLab.id) : '#/progress'}>
                  {nextLab ? '開始實驗' : '查看學習進度'} <ArrowRight size={17} />
                </a>
              </div>
              <div className="mission-radar">
                <Radar progress={progress} activeId={nextLab?.id} />
                <div className="radar-label"><span />訓練雷達</div>
                <div className="radar-caption"><i />待完成 <i />下一個／已完成</div>
              </div>
            </section>
            <ProgressMetrics progress={progress} />
          </>}
          {catalog && <div className="page-heading">
            <h1>{category ? categoryLabels[category] : '實驗模組'}</h1>
            <p>選擇實驗，閱讀原理、操作模擬器並檢查防禦措施。</p>
          </div>}
          {(overview || catalog) && <LabCatalog key={path} category={category} progress={progress} overview={overview} />}
          {activeLab && <LabDetail key={activeLab.id} lab={activeLab} record={progress[activeLab.id] ?? emptyLabProgress}
            update={updates => updateLab(activeLab.id, updates)} />}
          {progressPage && <>
            <div className="page-heading page-heading-with-actions">
              <div><h1>學習進度</h1><p>查看完成紀錄、測驗分數與筆記。</p></div>
              <div className="action-row">
                <button className="button" onClick={() => importRef.current?.click()}><ArrowUpFromLine size={16} />匯入 JSON</button>
                <button className="button" onClick={exportProgress}><ArrowDownToLine size={16} />匯出 JSON</button>
                <input type="file" accept=".json,application/json" ref={importRef} onChange={readImport} hidden />
              </div>
            </div>
            {notice && <p className="callout" role="status">{notice}</p>}
            {pendingImport && <div className="callout import-confirm" role="group" aria-label="確認匯入">
              <p>匯入將取代目前的進度、測驗分數及筆記。</p>
              <div className="action-row">
                <button className="button primary" onClick={() => {
                  persist(pendingImport)
                  setPendingImport(null)
                  setNotice('進度已匯入。')
                }}>確認匯入</button>
                <button className="button" onClick={() => setPendingImport(null)}>取消</button>
              </div>
            </div>}
            <ProgressMetrics progress={progress} />
            <section className="progress-panel" aria-labelledby="progress-list-title">
              <h2 id="progress-list-title">模組紀錄</h2>
              <ul>{labs.map(lab => {
                const item = progress[lab.id]
                return <li key={lab.id}><a href={labLink(lab.id)}>
                  <span className="record-name">{lab.title}<small>{lab.subtitle}</small></span>
                  <span className={item?.completed ? 'completed-text' : 'muted'}>{item?.completed ? '已完成' : '待完成'}</span>
                  <span>{item?.score != null ? `${item.score} / ${lab.questions.length}` : '未測驗'}</span>
                  <span>{item?.note ? '有筆記' : '—'}</span>
                  <ChevronRight size={16} />
                </a></li>
              })}</ul>
            </section>
          </>}
          {!overview && !catalog && !activeLab && !progressPage && <div className="page-heading"><h1>找不到這個頁面</h1><a className="button" href="#/labs">瀏覽實驗模組 <ArrowRight size={16} /></a></div>}
          <footer className="workspace-footer"><ShieldCheck size={16} /> 教學資料與模擬器皆在瀏覽器內執行</footer>
        </main>
      </div>
    </div>
  )
}

function ProgressMetrics({ progress }: { progress: Progress }) {
  const completed = labs.filter(lab => progress[lab.id]?.completed).length
  const graded = labs.filter(lab => progress[lab.id]?.score != null)
  const correct = graded.reduce((sum, lab) => sum + (progress[lab.id]?.score ?? 0), 0)
  const answered = graded.reduce((sum, lab) => sum + lab.questions.length, 0)
  const notes = labs.filter(lab => progress[lab.id]?.note.trim()).length

  return <dl className="progress-metrics" aria-label="學習摘要">
    <div><dt>實驗模組</dt><dd>{labs.length}<small>個</small></dd></div>
    <div><dt>已完成</dt><dd>{completed}<small> / {labs.length}</small></dd></div>
    <div><dt>測驗答對率</dt><dd>{answered ? Math.round(correct / answered * 100) : '—'}{answered > 0 && <small>%</small>}</dd></div>
    <div><dt>實驗筆記</dt><dd>{notes}<small>個模組</small></dd></div>
  </dl>
}

function LabCatalog({ category, progress, overview }: { category?: Category; progress: Progress; overview: boolean }) {
  const [filter, setFilter] = useState<Category | 'all'>(category ?? 'all')
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const shown = labs.filter(lab => (filter === 'all' || lab.category === filter) &&
    [lab.title, lab.subtitle, lab.description, categoryLabels[lab.category], `lab ${labNumber(lab.id)}`].some(text => text.toLowerCase().includes(term)))

  function chooseFilter(value: Category | 'all') {
    if (!overview) {
      const destination = value === 'all' ? '#/labs' : categoryLink(value)
      if (window.location.hash !== destination) {
        window.location.hash = destination
        return
      }
    }
    setFilter(value)
  }

  return <section className="catalog" aria-label="實驗模組">
    <div className="catalog-heading">
      {overview ? <h2>實驗模組 <span>{shown.length}</span></h2> : <p>{shown.length} 個模組</p>}
      <label className="search-field"><Search size={17} aria-hidden="true" />
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="搜尋模組…" aria-label="搜尋模組" />
      </label>
    </div>
    <div className="filters" aria-label="篩選課程分類">
      <button type="button" aria-pressed={filter === 'all'} onClick={() => chooseFilter('all')}>全部模組</button>
      {categories.map(item => <button key={item} type="button" aria-pressed={filter === item}
        onClick={() => chooseFilter(item)}>{categoryLabels[item]}</button>)}
    </div>
    {shown.length ? <div className="lab-grid grid">
      {shown.map(lab => {
        const Icon = labIcons[lab.id]
        const done = progress[lab.id]?.completed
        return <a key={lab.id} className="lab-card" href={labLink(lab.id)}>
          <div className="lab-card-top">
            <Icon size={21} strokeWidth={1.65} aria-hidden="true" />
            <span>LAB {labNumber(lab.id)}</span>
            {done && <span className="completed-text card-complete"><Check size={15} />已完成</span>}
            <ArrowRight className="card-arrow" size={18} />
          </div>
          <div><h3>{lab.title}</h3><div className="lab-subtitle" lang="en">{lab.subtitle}</div></div>
          <p>{lab.description}</p>
          <div className="lab-card-meta">
            <span className={`difficulty ${lab.difficulty}`}><i />{difficultyLabels[lab.difficulty]}</span>
            <span><Clock3 size={14} />{lab.duration} 分鐘</span>
          </div>
        </a>
      })}
    </div> : <div className="empty-state">沒有符合條件的實驗。<button className="button" onClick={() => { chooseFilter('all'); setQuery('') }}>清除篩選</button></div>}
  </section>
}

const tabs = [
  { id: 'concept', label: '理論原理', icon: BookOpen },
  { id: 'sandbox', label: '模擬演練', icon: FlaskConical },
  { id: 'defense', label: '防禦清單', icon: ShieldCheck },
  { id: 'quiz', label: '測驗', icon: ClipboardCheck },
  { id: 'notes', label: '筆記', icon: FileText },
] as const
type Tab = (typeof tabs)[number]['id']

function LabDetail({ lab, record, update }: { lab: Lab; record: LabProgress; update: (updates: Partial<LabProgress>) => void }) {
  const [tab, setTab] = useState<Tab>('concept')
  const sandboxTabRef = useRef<HTMLButtonElement>(null)
  const Simulator = simulators[lab.id]
  const next = labs[labs.indexOf(lab) + 1]

  return <article className="lab-detail">
    <a className="back-link" href="#/labs"><ArrowLeft size={16} /> 實驗模組</a>
    <header className="page-heading page-heading-with-actions detail-heading">
      <div>
        <div className="detail-meta"><span>LAB {labNumber(lab.id)}</span><span>{categoryLabels[lab.category]}</span><span><Clock3 size={15} />{lab.duration} 分鐘</span></div>
        <h1>{lab.title}</h1>
        <p>{lab.description}</p>
      </div>
      <button className={record.completed ? 'button complete-button' : 'button primary'} type="button"
        aria-pressed={record.completed} onClick={() => update({ completed: !record.completed })}>
        <Check size={18} />{record.completed ? '已完成' : '標記完成'}
      </button>
    </header>
    <nav className="detail-tabs" aria-label="實驗內容">
      {tabs.map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-pressed={tab === id} ref={id === 'sandbox' ? sandboxTabRef : undefined}
        onClick={() => setTab(id)}><Icon size={16} />{label}</button>)}
    </nav>
    <section className="detail-panel" aria-labelledby="detail-panel-title" hidden={tab !== 'concept'}>
      <h2 id="detail-panel-title">理論原理</h2>
      <div className="lesson-copy">{lab.concept.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      <button className="button primary" onClick={() => {
        setTab('sandbox')
        sandboxTabRef.current?.focus()
      }}>進入模擬演練 <ArrowRight size={16} /></button>
    </section>
    <section className="detail-panel" aria-label="模擬演練" hidden={tab !== 'sandbox'}>
      <div className="panel-heading"><h2>模擬演練</h2><span className="environment-label"><span /> 模擬資料</span></div>
      <Simulator />
    </section>
    <section className="detail-panel" aria-label="防禦清單" hidden={tab !== 'defense'}>
      <div className="panel-heading"><h2>防禦與修補對策</h2><span className="muted">{record.checks.length} / {lab.checklist.length} 已檢查</span></div>
      <ul className="checklist">{lab.checklist.map((item, index) => {
        const checked = record.checks.includes(index)
        return <li key={item}><label><input type="checkbox" checked={checked} onChange={() =>
          update({ checks: checked ? record.checks.filter(check => check !== index) : [...record.checks, index] })} />{item}</label></li>
      })}</ul>
    </section>
    <section className="detail-panel" aria-label="測驗" hidden={tab !== 'quiz'}>
      <Quiz lab={lab} score={record.score} save={score => update({ score })} />
    </section>
    <section className="detail-panel" aria-label="筆記" hidden={tab !== 'notes'}>
      <div className="panel-heading"><h2>實驗筆記</h2><span className="muted">{record.note.length} / {maxNoteLength}</span></div>
      <label className="field notes-field">觀察與修補重點
        <textarea rows={8} maxLength={maxNoteLength} value={record.note} placeholder="記下你觀察到的現象與防禦措施…"
          onChange={event => update({ note: event.target.value })} />
      </label>
      <p className="muted">輸入時自動儲存於此瀏覽器。</p>
    </section>
    <div className="detail-next">
      {next ? <a className="button" href={labLink(next.id)}>下一個實驗 · {next.title} <ArrowRight size={16} /></a> :
        <a className="button" href="#/progress">查看學習進度 <ArrowRight size={16} /></a>}
    </div>
  </article>
}

function Quiz({ lab, score, save }: { lab: Lab; score: number | null; save: (score: number) => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    save(lab.questions.filter((question, index) => answers[index] === question.answer).length)
    setSubmitted(true)
  }

  return <form onSubmit={submit}>
    <div className="panel-heading"><h2>模組測驗</h2>{score !== null && <span className="muted" role="status">最近得分 {score} / {lab.questions.length}</span>}</div>
    <div className="quiz-questions">
      {lab.questions.map((question, index) => <fieldset key={question.prompt} disabled={submitted}>
        <legend>{question.prompt}</legend>
        {question.options.map((option, choice) => <label key={option}>
          <input type="radio" required name={`question-${index}`} checked={answers[index] === choice}
            onChange={() => setAnswers({ ...answers, [index]: choice })} />{option}
        </label>)}
        {submitted && <p className="callout">{answers[index] === question.answer ? '答對了。' : '答錯了。'}{question.explanation}</p>}
      </fieldset>)}
    </div>
    {!submitted ? <button className="button primary" type="submit">提交答案</button> :
      <button className="button" type="button" onClick={() => { setAnswers({}); setSubmitted(false) }}>重新測驗</button>}
  </form>
}
