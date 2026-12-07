import { useState } from 'react'

const inventory = [
  {
    id: 'linux',
    host: 'app-lab-01',
    os: 'Linux',
    service: 'LabSync',
    version: '2.3.1',
    fixedVersion: '2.3.4',
    advisory: 'LAB-ADV-001',
    affectedVersions: ['2.3.0', '2.3.1', '2.3.2', '2.3.3'],
    finding: '一般使用者可執行一支帶有 SUID 的舊維護工具。',
    conditions: '低權限帳號可執行 · 檔案由系統帳號擁有 · 設有 SUID',
    mitigation: '移除維護工具的非必要 SUID 設定，並以專用服務帳號執行。',
  },
  {
    id: 'windows',
    host: 'build-lab-02',
    os: 'Windows',
    service: 'LabRunner',
    version: '4.0.2',
    fixedVersion: '4.0.3',
    advisory: 'LAB-ADV-002',
    affectedVersions: ['4.0.0', '4.0.1', '4.0.2'],
    finding: '服務的執行檔路徑含空白且未加引號，安裝目錄權限也超出需求。',
    conditions: '服務使用高權限帳號 · 路徑未加引號 · 目錄 ACL 允許不必要的寫入',
    mitigation: '為服務執行檔路徑加上引號，收緊目錄 ACL，並採用低權限服務帳號。',
  },
] as const

export function SystemLab() {
  const [hostIndex, setHostIndex] = useState(0)
  const [remediated, setRemediated] = useState(false)
  const [hardened, setHardened] = useState(false)
  const host = inventory[hostIndex]
  const version = remediated ? host.fixedVersion : host.version
  const affected = host.affectedVersions.some((candidate) => candidate === version)

  return (
    <>
      <div className="lab-controls">
        <label className="field">
          模擬主機
          <select value={hostIndex} onChange={(event) => {
            setHostIndex(Number(event.target.value))
            setRemediated(false)
            setHardened(false)
          }}>
            {inventory.map((item, index) => (
              <option key={item.id} value={index}>{item.os} · {item.host}</option>
            ))}
          </select>
        </label>
        <button className={remediated ? 'button' : 'button primary'} type="button" onClick={() => setRemediated(!remediated)}>
          {remediated ? '還原套件版本' : '套用修補並重新比對'}
        </button>
        <label><input type="checkbox" checked={hardened} onChange={(event) => setHardened(event.target.checked)} />套用最小權限設定</label>
      </div>
      <div className="lab-output">
        <pre className="terminal">{[
          'ASSET INVENTORY / 內建樣本',
          `主機       ${host.host} (${host.os})`,
          `套件版本   ${host.service} ${version}`,
          `通報編號   ${host.advisory}（虛構 CVE 比對樣本）`,
          `受影響版本 ${host.affectedVersions.join(', ')}`,
          `比對結果   ${affected ? '版本落在影響範圍，安排更新。' : '版本已更新，未命中本通報。'}`,
          '',
          'PRIVILEGE AUDIT / 權限稽核',
          hardened ? '稽核結果   設定符合此樣本的最小權限基準。' : host.finding,
          hardened ? '風險條件   已由權限設定修補。' : `風險條件   ${host.conditions}`,
        ].join('\n')}</pre>
        <p className="callout">{host.mitigation}版本更新與權限稽核各自需要驗證。</p>
      </div>
    </>
  )
}

const webScenarios = {
  xss: {
    label: 'XSS · 文字輸出',
    principle: '檢查留言欄中的標記字元會被當作文字顯示，還是進入 HTML 渲染流程。',
    vulnerable: 'renderAsMarkup(comment)',
    patched: 'commentNode.textContent = comment',
    sample: '<標記字元> 歡迎來到練習站',
    before: '瀏覽器原本會把標記字元交給 HTML 解析器。',
    after: '留言完整顯示為純文字，標記字元保留原樣。',
    defense: '在輸出位置使用符合情境的編碼。可用純文字 API 的欄位，直接設定 textContent。',
  },
  csrf: {
    label: 'CSRF · 狀態變更',
    principle: '檢查伺服器能否拒絕缺少驗證資訊的設定更新請求。',
    vulnerable: 'if (sessionIsValid) savePreferences(request)',
    patched: 'requireValidSession(request)\nrequireCsrfToken(request)\nsavePreferences(request)',
    sample: '狀態變更請求 · 工作階段有效 · CSRF 欄位缺失',
    before: '模擬結果 200。只檢查工作階段，偏好設定被更新。',
    after: '模擬結果 403。缺少有效 CSRF 欄位，偏好設定未變更。',
    defense: '在伺服器驗證 CSRF token，並以 SameSite cookie 作為額外保護。',
  },
  idor: {
    label: 'IDOR · 物件授權',
    principle: '寄存了兩筆由不同帳號擁有的資料。檢查讀取規則是否確認資料的擁有者。',
    vulnerable: 'return reports.findById(reportId)',
    patched: 'return reports.findByOwnerAndId(currentUser.id, reportId)',
    sample: '目前帳號 demo-a · 選取 demo-b 擁有的樣本報告',
    before: '模擬結果 200。資料只以編號比對，跨帳號讀取被允許。',
    after: '模擬結果 404。帳號在合法讀取範圍內找不到這筆報告。',
    defense: '在伺服器對每筆資料執行物件層授權，並對跨帳號請求建立測試。',
  },
} as const

type WebScenario = keyof typeof webScenarios

export function WebLab() {
  const [scenario, setScenario] = useState<WebScenario>('xss')
  const [patched, setPatched] = useState(false)
  const [result, setResult] = useState(false)
  const lesson = webScenarios[scenario]

  return (
    <>
      <div className="lab-controls">
        <label className="field">
          安全情境
          <select value={scenario} onChange={(event) => {
            setScenario(event.target.value as WebScenario)
            setResult(false)
          }}>
            {Object.entries(webScenarios).map(([key, item]) => (
              <option value={key} key={key}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="field">
          程式版本
          <select value={patched ? 'patched' : 'vulnerable'} onChange={(event) => {
            setPatched(event.target.value === 'patched')
            setResult(false)
          }}>
            <option value="vulnerable">Vulnerable Code · 原始程式</option>
            <option value="patched">Patched Code · 修補程式</option>
          </select>
        </label>
        <button className="button primary" type="button" onClick={() => setResult(true)}>測試情境</button>
      </div>
      <div className="lab-output">
        <p>{lesson.principle}</p>
        <pre className="terminal">{patched ? lesson.patched : lesson.vulnerable}</pre>
        <p><strong>測試資料</strong> {lesson.sample}</p>
        {result && <p className="callout" role="status">{patched ? lesson.after : lesson.before}</p>}
        {patched && <p>{lesson.defense}</p>}
      </div>
    </>
  )
}

const mockAccounts = [
  { name: "O'Neil", password: 'training-only', team: '系統維運' },
  { name: 'Lin', password: 'training-only', team: '網路防禦' },
  { name: 'Chen', password: 'training-only', team: '應用安全' },
]

export function SqlLab() {
  const [mode, setMode] = useState<'search' | 'login'>('search')
  const [parameterized, setParameterized] = useState(false)
  const [name, setName] = useState("O'Neil")
  const [password, setPassword] = useState('')
  const search = mode === 'search'
  const plainTextQuote = name.includes("'") || (!search && password.includes("'"))
  const matched = mockAccounts.filter((account) => search
    ? account.name.toLowerCase().includes(name.trim().toLowerCase())
    : account.name === name && account.password === password)
  const condition = search ? 'CONTAINS(name)' : 'EQUALS(name) AND CHECK_CREDENTIAL'
  const firstQuote = name.indexOf("'")
  const literal = firstQuote === -1 ? name : name.slice(0, firstQuote)
  const binding = parameterized
    ? `└─ 參數綁定  ?1 = ${JSON.stringify(name)}${search ? '' : '，?2 = [練習密碼]'}`
    : [
      `├─ 拼接後的姓名常值  ${JSON.stringify(literal)}`,
      plainTextQuote ? '└─ 引號邊界衝突  解析模型在此停止' : '└─ 文字與結構使用相同的字串通道',
    ].join('\n   ')
  const tree = [`READ ${search ? '練習員工清單' : '練習帳號'}`, `└─ FILTER  ${condition}`, `   ${binding}`].join('\n')

  let outcome = search
    ? `符合條件的樣本共 ${matched.length} 筆。`
    : (matched.length ? '練習帳號驗證通過。' : '練習帳號驗證未通過。')

  if (!parameterized && plainTextQuote) {
    outcome = '模型標記了引號邊界衝突。切換到參數化查詢，觀察含撇號的文字如何安全比對。'
  }

  return (
    <>
      <div className="lab-controls">
        <label className="field">
          查詢情境
          <select value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}>
            <option value="search">搜尋員工</option>
            <option value="login">帳號驗證</option>
          </select>
        </label>
        <label className="field">
          查詢建構方式
          <select value={parameterized ? 'bound' : 'concat'} onChange={(event) => setParameterized(event.target.value === 'bound')}>
            <option value="concat">字串拼接</option>
            <option value="bound">Parameterized Queries · 參數化查詢</option>
          </select>
        </label>
        <label className="field">
          {search ? '姓名關鍵字' : '練習帳號'}
          <input value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
        </label>
        {!search && (
          <label className="field">
            練習密碼
            <input type="password" value={password} maxLength={120} autoComplete="off" onChange={(event) => setPassword(event.target.value)} />
          </label>
        )}
      </div>
      <div className="lab-output">
        {!search && <p>練習帳號為 <code>O'Neil</code>，練習密碼為 <code>training-only</code>。</p>}
        <pre className="terminal" aria-label="即時查詢樹">{tree}</pre>
        <p className="callout" role="status">{outcome}</p>
        {(parameterized || !plainTextQuote) && search && matched.length > 0 && (
          <table className="data-table">
            <thead><tr><th scope="col">姓名</th><th scope="col">小組</th></tr></thead>
            <tbody>{matched.map((account) => <tr key={account.name}><td>{account.name}</td><td>{account.team}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </>
  )
}

type CookieContext = 'same-site' | 'cross-site-get' | 'cross-site-subrequest'
type SameSitePolicy = 'None' | 'Lax' | 'Strict'

export function SessionLab() {
  const [https, setHttps] = useState(false)
  const [httpOnly, setHttpOnly] = useState(false)
  const [secure, setSecure] = useState(false)
  const [sameSite, setSameSite] = useState<SameSitePolicy>('Lax')
  const [context, setContext] = useState<CookieContext>('same-site')
  const accepted = (sameSite !== 'None' || secure) && (!secure || https)
  const sameSiteAllowsRequest = context === 'same-site' || sameSite === 'None'
    || (sameSite === 'Lax' && context === 'cross-site-get')
  const attached = accepted && sameSiteAllowsRequest
  const visibleOnWire = attached && !https
  const readableByScript = accepted && !httpOnly
  const flags = ['session=DEMO', 'Path=/', `SameSite=${sameSite}`]
  if (httpOnly) flags.push('HttpOnly')
  if (secure) flags.push('Secure')

  return (
    <>
      <div className="lab-controls">
        <label className="field">
          傳輸協定
          <select value={https ? 'https' : 'http'} onChange={(event) => setHttps(event.target.value === 'https')}>
            <option value="http">HTTP</option>
            <option value="https">HTTPS</option>
          </select>
        </label>
        <label className="field">
          請求情境
          <select value={context} onChange={(event) => setContext(event.target.value as CookieContext)}>
            <option value="same-site">同站請求</option>
            <option value="cross-site-get">跨站連入 · 頂層 GET 導覽</option>
            <option value="cross-site-subrequest">跨站子請求</option>
          </select>
        </label>
        <label className="field">
          SameSite
          <select value={sameSite} onChange={(event) => setSameSite(event.target.value as SameSitePolicy)}>
            <option value="Lax">Lax</option>
            <option value="Strict">Strict</option>
            <option value="None">None</option>
          </select>
        </label>
        <label><input type="checkbox" checked={httpOnly} onChange={(event) => setHttpOnly(event.target.checked)} /> HttpOnly</label>
        <label><input type="checkbox" checked={secure} onChange={(event) => setSecure(event.target.checked)} /> Secure</label>
      </div>
      <div className="lab-output">
        <pre className="terminal">{`Set-Cookie: ${flags.join('; ')}`}</pre>
        <table className="data-table">
          <thead><tr><th scope="col">檢查點</th><th scope="col">模擬結果</th></tr></thead>
          <tbody>
            <tr><th scope="row">可設定 Cookie</th><td>{accepted ? '可以' : '拒絕。Secure 需要 HTTPS，SameSite=None 也需要 Secure。'}</td></tr>
            <tr><th scope="row">請求帶有 Cookie</th><td>{attached ? '附帶' : '此請求未附帶'}</td></tr>
            <tr><th scope="row">傳輸中可見明文</th><td>{visibleOnWire ? 'HTTP 明文含有 Cookie，可能讓工作階段憑證外洩。' : '此請求中看不到 Cookie 明文。'}</td></tr>
            <tr><th scope="row">網站自己的 JavaScript 可讀取</th><td>{readableByScript ? '可讀取' : '無法讀取'}</td></tr>
          </tbody>
        </table>
        <p className="callout">試著切換 HTTPS 與 HttpOnly。HTTPS 保護傳輸，HttpOnly 限制在頁面中直接讀取 Cookie。用跨站子請求比較 SameSite 各模式。</p>
      </div>
    </>
  )
}
