import { useState } from 'react';
import { Activity, Search, ShieldCheck, Terminal } from 'lucide-react';
import TerminalSim from '../TerminalSim';

const reconFixtures = [
  {
    domain: 'training.example',
    whois: [
      ['網域', 'TRAINING.EXAMPLE', '註冊資訊的查詢對象'],
      ['註冊商', 'Example Registrar', '網域註冊的管理機構'],
      ['聯絡資料', 'REDACTED FOR PRIVACY', '遮罩可減少個人資訊暴露'],
      ['到期日', '2029-09-18', '可據此安排內部續約提醒'],
    ],
    dns: [
      ['A', '192.0.2.20', '指向公開網站的 IPv4 位址'],
      ['AAAA', '2001:db8::20', '指向公開網站的 IPv6 位址'],
      ['MX', '10 mail.training.example', '收信主機與優先順序'],
      ['TXT', 'v=spf1 -all', '此教材網域禁止所有來源寄送郵件'],
    ],
    osint: [
      ['文件作者', '研發部共用帳號', '匯出前應移除作者欄位'],
      ['文件產生工具', 'Example Writer 3.2', '公開文件可暴露軟體版本'],
      ['內部名稱', 'lab-files.internal', '移除檔案屬性中的內部主機名稱'],
    ],
  },
  {
    domain: 'library.example',
    whois: [
      ['網域', 'LIBRARY.EXAMPLE', '註冊資訊的查詢對象'],
      ['註冊商', 'Example Registrar', '網域註冊的管理機構'],
      ['聯絡資料', 'hostmaster@library.example', '使用專用角色信箱可減少個人資訊暴露'],
      ['到期日', '2028-02-08', '可據此安排內部續約提醒'],
    ],
    dns: [
      ['A', '198.51.100.14', '指向公開網站的 IPv4 位址'],
      ['CNAME', 'catalog → www.library.example', '以別名表示網站入口'],
      ['MX', '10 mail.library.example', '收信主機與優先順序'],
      ['TXT', 'v=spf1 mx -all', '僅允許教材中的 MX 主機寄送郵件'],
    ],
    osint: [
      ['文件作者', '未保留', '已清除作者欄位'],
      ['文件產生工具', '未保留', '已清除應用程式版本資訊'],
      ['內部名稱', '未保留', '已清除內部主機名稱'],
    ],
  },
];

const reconViews = [
  { id: 'whois', label: 'WHOIS', help: '觀察註冊商、聯絡欄位與到期資訊。' },
  { id: 'dns', label: 'DNS', help: '比較不同 DNS 記錄對應的名稱解析或寄信政策。' },
  { id: 'osint', label: 'OSINT 中繼資料', help: '檢查公開文件的屬性，找出可在發佈前移除的資訊。' },
] as const;

export function ReconLab() {
  const [domain, setDomain] = useState(0);
  const [view, setView] = useState<(typeof reconViews)[number]['id']>('whois');
  const activeView = reconViews.find((item) => item.id === view);
  const fixture = reconFixtures[domain];

  return (
    <>
      <div className="lab-controls">
        <label className="field">教材網域
          <select value={domain} onChange={(event) => setDomain(Number(event.target.value))}>
            {reconFixtures.map(({ domain }, index) => <option key={domain} value={index}>{domain}</option>)}
          </select>
        </label>
        <div className="lab-controls" role="group" aria-label="紀錄類型">
          {reconViews.map((item) => (
            <button type="button" key={item.id} className={view === item.id ? 'button primary' : 'button'}
              aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>
          ))}
        </div>
      </div>
      <div className="lab-output">
        <div className="table-scroll">
          <table className="data-table" aria-label={activeView?.label}>
            <thead><tr><th scope="col">欄位</th><th scope="col">公開資料</th><th scope="col">解讀</th></tr></thead>
            <tbody>
              {fixture[view].map(([field, value, context]) => (
                <tr key={field}><th scope="row">{field}</th><td><code>{value}</code></td><td>{context}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="callout">{activeView?.help}</p>
      </div>
    </>
  );
}

const scans = [
  {
    flag: '-sS',
    label: '連線狀態',
    lines: [
      '192.168.1.10  22/tcp   open      ssh',
      '192.168.1.10  80/tcp   closed    http',
      '192.168.1.20  443/tcp  open      https',
      '192.168.1.20  445/tcp  filtered  smb',
    ],
    takeaway: 'open 表示服務正在接受連線。closed 表示主機可達但該埠沒有服務。filtered 表示過濾規則讓狀態無法確認。',
  },
  {
    flag: '-sV',
    label: '服務識別',
    lines: [
      '192.168.1.10  22/tcp   SSH     TrainingSSH 3.1',
      '192.168.1.20  443/tcp  HTTPS   Example Web 2.4',
    ],
    takeaway: '服務橫幅有助於盤點，但可能被修改或隱藏。修補前應從資產管理系統確認實際版本。',
  },
  {
    flag: '-O',
    label: '作業系統推測',
    lines: [
      '192.168.1.10  Linux 類指紋     信心：高',
      '192.168.1.20  Windows 類指紋   信心：低',
    ],
    takeaway: '網路指紋只能推測作業系統。防火牆或代理服務都可能影響觀測結果。',
  },
] as const;

export function ScanLab() {
  const [selected, setSelected] = useState(0);
  const [result, setResult] = useState(0);
  const record = scans[result];
  return (
    <>
      <div className="lab-controls">
        <label className="field">教材子網
          <input value="192.168.1.0/24" readOnly />
        </label>
        <label className="field">Nmap 紀錄類型
          <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
            {scans.map(({ flag, label }, index) => <option key={flag} value={index}>{flag} · {label}</option>)}
          </select>
        </label>
        <button type="button" className="button primary" onClick={() => setResult(selected)}>
          <Terminal size={16} aria-hidden="true" /> 讀取模擬掃描
        </button>
      </div>
      <div className="lab-output" aria-live="polite">
        <TerminalSim title="Nmap · 教材紀錄" prompt={`[192.168.1.0/24] ${record.flag} · ${record.label}`} lines={record.lines} />
        <p className="callout">{record.takeaway}</p>
      </div>
    </>
  );
}

const enumerationFixtures = [
  {
    protocol: 'SMB',
    exposed: [String.raw`Guest → \\training-fs\public · 可列出檔案`, '可見資料：組織架構.pdf、設備清單.csv'],
    repaired: ['Guest → 拒絕存取', '文件僅授權給已驗證的對應群組'],
    defense: '關閉來賓存取，並以群組權限分隔機敏資料。修補後用最低權限身分重新驗證。',
  },
  {
    protocol: 'SNMP',
    exposed: ['網路觀察者 → 可讀裝置資訊', '可見資料：裝置名稱、韌體版本、介面描述'],
    repaired: ['未授權觀察者 → 無可讀資料', '僅允許管理網段上的 SNMPv3 驗證與加密連線'],
    defense: '用 SNMPv3 的驗證與加密保護管理資料，並限制管理介面的來源。',
  },
  {
    protocol: 'Directory',
    exposed: ['匿名目錄訪客 → 可列出可見項目', '可見資料：部門名稱、服務帳號標籤、群組名稱'],
    repaired: ['匿名目錄訪客 → 無可讀資料', '已驗證的讀取者僅能檢視業務需要的屬性'],
    defense: '關閉匿名讀取，稽核目錄存取控制清單與敏感屬性。',
  },
];

export function EnumerationLab() {
  const [protocol, setProtocol] = useState(0);
  const [repaired, setRepaired] = useState(false);
  const fixture = enumerationFixtures[protocol];

  return (
    <>
      <div className="lab-controls">
        <label className="field">教材服務
          <select value={protocol} onChange={(event) => setProtocol(Number(event.target.value))}>
            {enumerationFixtures.map(({ protocol }, index) => <option key={protocol} value={index}>{protocol}</option>)}
          </select>
        </label>
        <label className="field">存取政策
          <select value={repaired ? 'patched' : 'exposed'} onChange={(event) => setRepaired(event.target.value === 'patched')}>
            <option value="exposed">開放教材設定</option>
            <option value="patched">套用最小權限</option>
          </select>
        </label>
      </div>
      <div className="lab-output" aria-live="polite">
        <TerminalSim title="存取控制 · 教材紀錄" prompt={`[${fixture.protocol}] 低權限檢視`}
          lines={repaired ? fixture.repaired : fixture.exposed} />
        <p className="callout">{fixture.defense}</p>
      </div>
    </>
  );
}

interface LogEvent {
  time: string;
  source: string;
  detail: string;
  anomaly: boolean;
}

const logStreams: Record<string, { name: string; hint: string; explanation: string; events: LogEvent[] }> = {
  auth: {
    name: 'Auth',
    hint: '找出同一來源在短時間內連續失敗的登入事件。',
    explanation: '198.51.100.23 在 12 秒內連續登入失敗三次，應關聯來源與帳號，再檢查有無後續成功登入。',
    events: [
      { time: '09:30:01', source: '192.0.2.10', detail: 'Accepted login · trainer', anomaly: false },
      { time: '09:30:10', source: '198.51.100.23', detail: 'Failed login · trainee', anomaly: true },
      { time: '09:30:16', source: '198.51.100.23', detail: 'Failed login · trainee', anomaly: true },
      { time: '09:30:22', source: '198.51.100.23', detail: 'Failed login · trainee', anomaly: true },
      { time: '09:33:47', source: '192.0.2.10', detail: 'Accepted login · trainee', anomaly: false },
    ],
  },
  apache: {
    name: 'Apache',
    hint: '找出同一來源連續存取不存在路徑的事件。',
    explanation: '203.0.113.44 多次收到 404。先比對正常導覽及近期部署，再判斷是否需要調查異常路徑探測。',
    events: [
      { time: '10:20:01', source: '192.0.2.10', detail: '200 · /', anomaly: false },
      { time: '10:20:08', source: '203.0.113.44', detail: '404 · /sample-a', anomaly: true },
      { time: '10:20:09', source: '203.0.113.44', detail: '404 · /sample-b', anomaly: true },
      { time: '10:20:11', source: '192.0.2.10', detail: '200 · /training', anomaly: false },
      { time: '10:20:12', source: '203.0.113.44', detail: '404 · /sample-c', anomaly: true },
    ],
  },
};

export function DetectionLab() {
  const [stream, setStream] = useState('auth');
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const data = logStreams[stream];
  const correct = data.events.every((event, index) => selected.includes(index) === event.anomaly);

  return (
    <>
      <div className="lab-controls">
        <label className="field">日誌來源
          <select value={stream} onChange={(event) => {
            setStream(event.target.value);
            setSelected([]);
            setChecked(false);
          }}>
            {Object.entries(logStreams).map(([key, { name }]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
      </div>
      <p>{data.hint}</p>
      <div className="lab-output">
        <div className="table-scroll">
          <table className="data-table" aria-label={`${data.name} 教材日誌`}>
            <thead><tr><th scope="col">標記</th><th scope="col">時間</th><th scope="col">來源</th><th scope="col">事件</th></tr></thead>
            <tbody>
              {data.events.map((event, index) => (
                <tr key={event.time}>
                  <td>
                    <input type="checkbox" aria-label={`標記 ${event.time} ${event.detail}`} checked={selected.includes(index)}
                      onChange={(change) => {
                        setSelected(change.target.checked ? [...selected, index] : selected.filter((value) => value !== index));
                        setChecked(false);
                      }} />
                  </td>
                  <td><code>{event.time}</code></td><td><code>{event.source}</code></td><td>{event.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="lab-controls">
          <button type="button" className="button primary" disabled={!selected.length} onClick={() => setChecked(true)}>
            <Search size={16} aria-hidden="true" /> 檢查標記
          </button>
        </div>
        {checked && (
          <p className="callout" role="status">
            {correct ? `正確。 ${data.explanation}` : '還有事件需要調整。比對來源、事件結果與發生時間後再試一次。'}
          </p>
        )}
      </div>
    </>
  );
}

const snortPackets = [
  { id: 'P-01', protocol: 'tcp', port: '80', payload: 'GET /training' },
  { id: 'P-02', protocol: 'tcp', port: '80', payload: 'POST /status' },
  { id: 'P-03', protocol: 'tcp', port: '443', payload: 'TLS Application Data（加密）' },
  { id: 'P-04', protocol: 'udp', port: '53', payload: 'training.example' },
];

export function SnortLab() {
  const [protocol, setProtocol] = useState('tcp');
  const [port, setPort] = useState('80');
  const [content, setContent] = useState('/training');
  const evaluate = (packet: (typeof snortPackets)[number]) => (
    packet.protocol === protocol &&
    (port === 'any' || packet.port === port) &&
    packet.payload.includes(content)
  );
  const ruleHeader = `alert ${protocol} any any -> any ${port}`;
  const matchOption = content ? ` content:"${content}";` : '';
  const rule = `${ruleHeader} (msg:"Training traffic";${matchOption} sid:1000001; rev:1;)`;
  const matches = snortPackets.filter(evaluate).length;

  return (
    <>
      <div className="lab-controls">
        <label className="field">協定
          <select value={protocol} onChange={(event) => setProtocol(event.target.value)}>
            <option value="tcp">TCP</option><option value="udp">UDP</option>
          </select>
        </label>
        <label className="field">目的埠
          <select value={port} onChange={(event) => setPort(event.target.value)}>
            <option value="any">any</option><option value="53">53 · DNS</option>
            <option value="80">80 · HTTP</option><option value="443">443 · HTTPS</option>
          </select>
        </label>
        <label className="field">內容條件
          <select value={content} onChange={(event) => setContent(event.target.value)}>
            <option value="">不限內容</option><option value="/training">/training</option>
            <option value="/status">/status</option><option value="training.example">training.example</option>
          </select>
        </label>
      </div>
      <div className="lab-output">
        <TerminalSim title="Snort · 產生的規則" lines={[rule]} />
        <div className="table-scroll">
          <table className="data-table" aria-label="封包比對結果">
            <thead><tr><th scope="col">封包</th><th scope="col">目的服務</th><th scope="col">教材摘要</th><th scope="col">結果</th></tr></thead>
            <tbody>
              {snortPackets.map((packet) => (
                <tr key={packet.id}>
                  <th scope="row">{packet.id}</th>
                  <td><code>{packet.protocol.toUpperCase()}/{packet.port}</code></td>
                  <td>{packet.payload}</td>
                  <td>{evaluate(packet) ? '比對成功' : '無符合'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="callout" role="status">
          <Activity size={16} aria-hidden="true" /> {matches} / {snortPackets.length} 個封包符合條件。嘗試移除內容條件，觀察警報數量的變化。
        </p>
      </div>
    </>
  );
}

const packetFixtures = [
  {
    id: '01', time: '0.000', protocol: 'HTTP', port: '80', info: 'POST /training/login', source: '192.0.2.12',
    lines: ['POST /training/login HTTP/1.1', 'Host: training.example', 'Content-Type: application/x-www-form-urlencoded',
      '', 'username=demo&password=sample-only'],
    takeaway: 'HTTP 明文可見帳號與密碼欄位。教材中的值是預先寫入的範例資料。',
  },
  {
    id: '02', time: '0.035', protocol: 'HTTP', port: '80', info: '200 OK', source: '192.0.2.20',
    lines: ['HTTP/1.1 200 OK', 'Content-Type: text/plain', '', 'Training session created'],
    takeaway: 'HTTP 回應內容也是明文，伺服器回傳的敏感資料同樣可能外洩。',
  },
  {
    id: '03', time: '1.000', protocol: 'TLS', port: '443', info: 'Client Hello', source: '192.0.2.12',
    lines: ['TLS handshake · Client Hello', 'Supported Versions: TLS 1.3', 'Server Name: training.example'],
    takeaway: '未使用 ECH 時，Client Hello 仍可能顯示伺服器名稱。IP 位址和連接埠也可見。',
  },
  {
    id: '04', time: '1.052', protocol: 'TLS', port: '443', info: 'Application Data', source: '192.0.2.12',
    lines: ['TLS 1.3 · Application Data', 'Encrypted record: 6f 92 b1 48 0d 31 …', '內容未解密'],
    takeaway: '建立 TLS 後，應用層帳號及密碼不可直接從擷取記錄讀出。排錯時可先檢視連線時間與 TLS 版本。',
  },
];

export function PacketLab() {
  const [filter, setFilter] = useState('all');
  const [selection, setSelection] = useState('01');
  const visiblePackets = packetFixtures.filter((packet) => filter === 'all' || packet.protocol === filter);
  const packet = visiblePackets.find(({ id }) => id === selection) ?? visiblePackets[0];

  return (
    <>
      <div className="lab-controls">
        <label className="field">顯示協定
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">全部封包</option><option value="HTTP">HTTP</option><option value="TLS">HTTPS / TLS</option>
          </select>
        </label>
      </div>
      <div className="lab-output">
        <div className="table-scroll">
          <table className="data-table" aria-label="教材封包清單">
            <thead><tr><th scope="col">封包</th><th scope="col">時間（秒）</th><th scope="col">來源</th><th scope="col">埠</th><th scope="col">摘要</th></tr></thead>
            <tbody>
              {visiblePackets.map((item) => (
                <tr key={item.id}>
                  <td><button className={packet.id === item.id ? 'button primary' : 'button'} type="button"
                    aria-pressed={packet.id === item.id} onClick={() => setSelection(item.id)}>{item.id}</button></td>
                  <td>{item.time}</td><td><code>{item.source}</code></td><td>{item.port}</td><td>{item.info}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TerminalSim title={`封包 ${packet.id} · ${packet.protocol} 詳細資訊`} lines={packet.lines} />
        <p className="callout" role="status"><ShieldCheck size={16} aria-hidden="true" /> {packet.takeaway}</p>
      </div>
    </>
  );
}
