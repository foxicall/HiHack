export const categories = ['Network', 'Systems', 'Web', 'Defense', 'Crypto'] as const

export type Category = (typeof categories)[number]
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export const categoryLabels: Record<Category, string> = {
  Network: '網路安全',
  Systems: '系統安全',
  Web: '網頁安全',
  Defense: '偵測與防禦',
  Crypto: '密碼學',
}

export const difficultyLabels: Record<Difficulty, string> = {
  beginner: '入門',
  intermediate: '進階',
  advanced: '高階',
}

export type LabQuestion = {
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export type Lab = {
  id: string
  title: string
  subtitle: string
  category: Category
  difficulty: Difficulty
  duration: number
  description: string
  concept: string[]
  checklist: string[]
  questions: LabQuestion[]
}

export const labs: Lab[] = [
  {
    id: 'recon',
    title: '網路偵察',
    subtitle: 'Network Reconnaissance',
    category: 'Network',
    difficulty: 'beginner',
    duration: 8,
    description: '從模擬網域的 WHOIS、DNS 與公開文件中辨認對外資產與資訊暴露。',
    concept: [
      'WHOIS 或 RDAP 提供網域的註冊資訊。DNS 的 A 與 AAAA 記錄指向位址，MX 記錄則指向處理郵件的主機名稱。這些線索能協助盤點對外資產。',
      '公開文件的中繼資料可能保留作者、軟體版本或組織名稱。公開資料也可能過期，盤點時應記錄來源和時間，並與組織內的資產紀錄交叉比對。',
    ],
    checklist: [
      '為每個公開網域、子網域與服務指定負責人，建立定期複查週期。',
      '清理已停用服務的 DNS 記錄，確認郵件路由與網域續約設定。',
      '發布文件前移除多餘的作者、位置與設備中繼資料。',
    ],
    questions: [
      {
        prompt: '要確認某個網域由哪一部主機處理郵件，應先查看哪種記錄？',
        options: ['A 記錄', 'MX 記錄', 'AAAA 記錄'],
        answer: 1,
        explanation: 'MX 記錄列出接收該網域郵件的主機名稱及其優先順序。',
      },
      {
        prompt: '一份三年前發布的 PDF 提到一個服務名稱。下一步應該怎麼做？',
        options: ['直接列為現行服務', '將整個網域標成已停用', '記錄來源與日期，向資產負責人確認'],
        answer: 2,
        explanation: '公開文件能提供盤點線索。正式資產紀錄與負責人可協助確認服務現況。',
      },
    ],
  },
  {
    id: 'scan',
    title: '網路服務掃描',
    subtitle: 'Network Service Scanning',
    category: 'Network',
    difficulty: 'beginner',
    duration: 10,
    description: '使用模擬掃描主控台比較連接埠狀態、服務辨識與作業系統推測。',
    concept: [
      '開放的連接埠表示有服務正在接受連線，關閉表示該埠未開放。當觀測點無法從回應判斷是否開放，掃描結果可能顯示 filtered。',
      '模擬器以 -sS、-sV 與 -O 表示連接埠觀察、服務版本辨識與作業系統推測。版本與系統指紋會受代理、防火牆與服務回應影響，需要用資產清單複核。',
    ],
    checklist: [
      '記錄服務預期開放的埠、協定與可存取網段。',
      '關閉閒置的服務，將管理介面限制在受控網段。',
      '以伺服器實際安裝的套件與設定確認版本，安排修補。',
    ],
    questions: [
      {
        prompt: '模擬主機的 TCP 443 顯示 filtered。這個結果代表什麼？',
        options: ['現有回應不足以判定埠是否開放', '主機已確認執行 HTTPS', '服務已確認停用'],
        answer: 0,
        explanation: '過濾規則可能擋下探測或回應，讓觀測端無法確定連接埠的實際狀態。',
      },
      {
        prompt: '要決定是否需要修補一項服務，應優先採信哪項資訊？',
        options: ['常見埠號對應表', '伺服器套件清單與供應商修補公告', '作業系統指紋推測'],
        answer: 1,
        explanation: '安裝版本、組建資訊與供應商公告能反映回補修正和支援狀態。',
      },
    ],
  },
  {
    id: 'enumeration',
    title: '資訊列舉',
    subtitle: 'Information Enumeration',
    category: 'Systems',
    difficulty: 'intermediate',
    duration: 10,
    description: '檢查模擬 SMB 分享、SNMP 資訊與目錄服務的可見範圍，辨認過度授權。',
    concept: [
      'SMB 分享、SNMP 管理資料與目錄服務常包含裝置、帳號及組織資訊。即使內容是唯讀，未受控的可見範圍仍會洩露系統結構。',
      '可見的名稱與實際可讀的資料應分別納入權限檢查。以角色比較應有權限和實際可見項目，有助於找出匿名存取與過寬的群組授權。',
    ],
    checklist: [
      '停用不需要的訪客或匿名存取，複核群組成員與分享權限。',
      '使用具驗證與加密的 SNMPv3 設定，將管理流量限制在管理網段。',
      '限制目錄服務的欄位與查詢範圍，定期稽核權限變更。',
    ],
    questions: [
      {
        prompt: '訪客可以查看內部設備清單，但沒有修改權限。應如何評估？',
        options: ['唯讀權限代表風險已解除', '需要先確認設備使用的作業系統', '設備名稱仍可能洩露資產結構，應檢查授權'],
        answer: 2,
        explanation: '設備名稱、群組和服務分布屬於資訊資產，應依角色與業務需要限制可見範圍。',
      },
      {
        prompt: '哪項措施能同時保護 SNMP 管理流量並縮小可存取範圍？',
        options: ['採用具驗證與加密的 SNMPv3 並限制管理網段', '允許所有內部網段使用同一個唯讀設定', '只更換設備的顯示名稱'],
        answer: 0,
        explanation: 'SNMPv3 的驗證和加密能保護傳輸，管理網段限制則能縮小服務的暴露範圍。',
      },
    ],
  },
  {
    id: 'system',
    title: '入侵電腦系統',
    subtitle: 'System Exploitation & Privilege Escalation',
    category: 'Systems',
    difficulty: 'advanced',
    duration: 15,
    description: '比對模擬資產與虛構安全公告，分析 Linux 與 Windows 的高權限設定風險。',
    concept: [
      '安全公告的適用條件可能包含產品版本、組建、功能是否啟用與配置。表面上的版本相同仍可能因供應商已回補修正而有不同結論。',
      'Linux 的 SUID 可以讓程式以檔案擁有者的有效身分執行。Windows 服務的帳號、啟動路徑與目錄權限也會影響執行邊界。應優先複核高權限設定與低權限可寫範圍的重疊。',
    ],
    checklist: [
      '以供應商的安全公告驗證組建版本、受影響條件與修補狀態。',
      '盤點 SUID 檔案並確認用途，移除缺乏業務必要性的特殊權限。',
      '驗證 Windows 服務執行檔的完整路徑引號、資料夾 ACL 與服務帳號權限。',
      '修補後重新檢查設定，保存變更與驗證紀錄。',
    ],
    questions: [
      {
        prompt: '資產版本看似符合公告，但供應商可能已回補修補程式。怎麼確認？',
        options: ['依據版本字串關閉所有發現', '比對套件組建、供應商公告與配置條件', '只查看主機名稱'],
        answer: 1,
        explanation: '回補修正可能出現在相同上游版本的不同組建中，仍需核對公告適用條件。',
      },
      {
        prompt: '哪項 Windows 服務設定最值得優先複核？',
        options: ['僅本機系統可讀取服務記錄', '服務的顯示名稱含空格', '高權限服務的執行路徑經過一般使用者可寫的目錄'],
        answer: 2,
        explanation: '低權限可寫位置與高權限執行路徑重疊，會削弱權限邊界。',
      },
    ],
  },
  {
    id: 'web',
    title: '網頁應用程式安全',
    subtitle: 'Web Application Security',
    category: 'Web',
    difficulty: 'intermediate',
    duration: 12,
    description: '比較 XSS、CSRF 與 IDOR 的模擬結果，查看修補如何改變程式行為。',
    concept: [
      'XSS 風險出現在頁面把不受信任的內容當成可執行的頁面結構。以安全的文字輸出 API 和符合上下文的編碼維持內容與程式的界線。',
      'CSRF 利用瀏覽器可能自動附帶的登入憑證，將外部觸發轉成狀態變更請求。IDOR 則出現在伺服器接受物件識別碼卻缺少物件層級授權檢查。',
    ],
    checklist: [
      '依輸出上下文使用安全 API 或編碼，並以 CSP 提供額外保護。',
      '對狀態變更請求驗證 CSRF 權杖或採用框架的 CSRF 保護機制。',
      '逐一驗證請求者對所讀取或變更物件的權限。',
    ],
    questions: [
      {
        prompt: '使用者提供的暱稱要以純文字顯示。哪個做法能降低 XSS 風險？',
        options: ['使用以文字節點輸出資料的 API', '先截斷暱稱再當作 HTML 渲染', '替暱稱欄位更換更隨機的名稱'],
        answer: 0,
        explanation: '文字節點將輸入保留為文字，避免瀏覽器把它解讀成 HTML 結構。',
      },
      {
        prompt: '伺服器收到已登入使用者要求讀取另一個帳戶的文件。應驗證什麼？',
        options: ['文件識別碼的長度', '使用者是否具有該文件的讀取權限', '頁面上的下載按鈕是否可見'],
        answer: 1,
        explanation: '任一物件請求都應在伺服器端驗證使用者對該物件的權限。',
      },
    ],
  },
  {
    id: 'sql',
    title: '資料庫注入攻擊',
    subtitle: 'SQL Injection Lab',
    category: 'Web',
    difficulty: 'intermediate',
    duration: 10,
    description: '檢視登入和搜尋的模擬查詢樹，切換參數化模式並觀察輸入所在的位置。',
    concept: [
      '當程式直接拼接資料和查詢文字，輸入中的符號可能改變資料庫對查詢結構的解讀。查詢樹能幫助觀察條件、欄位與資料值之間的關係。',
      '參數化查詢將 SQL 模板與資料值個別傳入。若應用程式支援按不同欄位排序，可用固定的允許清單選擇欄位名稱。',
    ],
    checklist: [
      '登入、搜尋與資料寫入一律使用預備陳述式或 ORM 的參數綁定介面。',
      '對排序欄位、方向及其他結構選項使用固定的允許清單。',
      '限制應用程式資料庫帳號的權限，避免外露資料庫錯誤細節。',
      '用含撇號及其他合法標點的名稱測試登入與搜尋流程。',
    ],
    questions: [
      {
        prompt: '搜尋字串含有合法的撇號。參數化查詢應如何處理？',
        options: ['刪除撇號後再進行查詢', '把整段搜尋字直接加入 SQL 範本', '保留搜尋字，將其綁定為一個資料值'],
        answer: 2,
        explanation: '參數綁定保留合法輸入，SQL 模板的結構也會維持固定。',
      },
      {
        prompt: '使用者可以選擇排序欄位時，應如何處理欄位名稱？',
        options: ['將介面選項對應到預先允許的欄位名稱', '接受任意表單字串作為欄位名稱', '僅在前端隱藏未授權的欄位選項'],
        answer: 0,
        explanation: '欄位名稱屬於查詢結構。用固定對應表能限制實際採用的識別字。',
      },
    ],
  },
  {
    id: 'detection',
    title: '簡易入侵偵測',
    subtitle: 'Basic Intrusion Detection',
    category: 'Defense',
    difficulty: 'beginner',
    duration: 10,
    description: '篩選模擬 Apache 與驗證記錄，從時間序列標記登入嘗試與異常請求。',
    concept: [
      '單次登入失敗可能來自輸入錯誤。短時間內的重複失敗、同一來源嘗試多個帳號，或多次失敗後突然成功，值得與平常行為比對。',
      'Apache 存取記錄中的來源、時間、路徑與狀態碼能補充驗證記錄。分析時應統一時區並交叉比對來源，保留足以判斷情境的上下文。',
    ],
    checklist: [
      '保留有時間戳記、來源、帳號與結果的結構化記錄，避免記錄憑證。',
      '為登入失敗設定觀察區間與門檻，並針對正常尖峰調整規則。',
      '確認異常登入後複核帳號活動，依應變程序限制存取或撤銷工作階段。',
    ],
    questions: [
      {
        prompt: '哪組事件最適合優先複核登入活動？',
        options: ['白天出現一次拼錯密碼', '同一來源短時間內多次失敗後成功', '服務在排定的維護時間重新啟動'],
        answer: 1,
        explanation: '時間高度集中且在多次失敗後取得成功，需要確認是否為合法使用者。',
      },
      {
        prompt: '將 Apache 記錄與驗證記錄放在同一時間線前，應先檢查什麼？',
        options: ['兩個系統是否使用相同的記錄檔名', 'Apache 記錄是否使用粗體標示', '時間格式、時區與來源欄位的意義'],
        answer: 2,
        explanation: '一致的時間與欄位解讀能避免把無關的事件連在一起。',
      },
    ],
  },
  {
    id: 'snort',
    title: 'Snort 快速建置',
    subtitle: 'Snort IDS Rule Builder & Simulator',
    category: 'Defense',
    difficulty: 'intermediate',
    duration: 12,
    description: '組合 Snort 告警規則，觀察協定、方向與目的埠如何影響模擬封包比對。',
    concept: [
      'Snort 規則標頭定義動作、協定、來源、方向與目的地。選項則能補充訊息、規則識別碼及更細的比對條件。',
      '模擬流量能驗證規則是否命中預期項目。測試應同時涵蓋預期命中與應放行的封包，藉此發現常見誤報與漏報。',
    ],
    checklist: [
      '為規則設定清楚的告警訊息與唯一 SID，記錄變更版本。',
      '用預期命中、方向相反、協定不同及正常封包驗證比對範圍。',
      '將告警與記錄佐證結合，再依事件應變流程判斷優先順序。',
    ],
    questions: [
      {
        prompt: '一條規則要求 TCP 的目的埠為 443。哪個封包符合這兩個條件？',
        options: ['來源埠 51000、目的埠 443 的 TCP 封包', '來源埠 443、目的埠 51000 的 TCP 封包', '來源埠 51000、目的埠 443 的 UDP 封包'],
        answer: 0,
        explanation: '目的埠與來源埠用途不同，TCP 與 UDP 也需依規則標頭區分。',
      },
      {
        prompt: '要確認新規則是否可能誤報，測試資料應包含什麼？',
        options: ['只包含應命中的封包', '同時包含應命中的封包與正常流量', '只複製近期最嚴重的告警紀錄'],
        answer: 1,
        explanation: '相近的正常流量能驗證規則範圍，避免條件過寬而產生誤報。',
      },
    ],
  },
  {
    id: 'packet',
    title: '監聽實作',
    subtitle: 'Packet Sniffing & Traffic Analysis',
    category: 'Network',
    difficulty: 'beginner',
    duration: 9,
    description: '逐筆檢視模擬封包，比較 HTTP 明文表單欄位與 HTTPS 加密資料。',
    concept: [
      'HTTP 內容以明文傳輸時，能觀察該網段流量的一方可能讀取表單內容和 Cookie。TLS 會保護 HTTP 請求與回應中承載的資料。',
      'TLS 連線仍留有來源和目的位址、時間、流量大小等網路層資訊。分析時應區分可見的連線線索和受保護的應用內容。',
    ],
    checklist: [
      '以 HTTPS 保護整段工作階段，並設定 HSTS，讓相容瀏覽器優先使用 HTTPS。',
      '確認憑證名稱、期限與信任鏈，修正頁面中的 HTTP 混合內容。',
      '限制封包擷取權限與保存範圍，依資料治理政策處理擷取檔。',
    ],
    questions: [
      {
        prompt: '觀察正常的 HTTPS 流量時，哪項資料仍可用於基本連線分析？',
        options: ['表單的密碼欄位', '回應中的私人訊息', '封包時間與目的 IP 位址'],
        answer: 2,
        explanation: 'TLS 保護應用層內容，網路仍需要位址與其他連線資訊來傳送封包。',
      },
      {
        prompt: '模擬 HTTP 封包顯示登入表單有明文字段。主要修補措施為何？',
        options: ['在整段工作階段強制使用 HTTPS', '將表單欄位名稱縮短', '修改登入按鈕的文字'],
        answer: 0,
        explanation: 'HTTPS 將登入資料與後續工作階段流量放在 TLS 保護下。',
      },
    ],
  },
  {
    id: 'session',
    title: '連線劫持',
    subtitle: 'Session Hijacking',
    category: 'Web',
    difficulty: 'intermediate',
    duration: 10,
    description: '切換傳輸協定與 Cookie 旗標，檢視工作階段在不同情境的暴露。',
    concept: [
      '工作階段識別碼代表伺服器端的登入狀態。未受保護的傳輸、過度寬鬆的 Cookie 設定及長時間有效的工作階段，都會擴大識別碼暴露後的影響。',
      'HttpOnly 限制腳本讀取 Cookie，Secure 要求安全傳輸，SameSite 控制在不同跨站情境中發送 Cookie 的方式。三項設定各自保護不同的邊界。',
    ],
    checklist: [
      '對工作階段 Cookie 啟用 HttpOnly 和 Secure，依登入流程選擇適當的 SameSite 設定。',
      '登入、權限變更與可疑活動後更新工作階段識別碼。',
      '設定合理的閒置與絕對逾時，登出時在伺服器端撤銷工作階段。',
    ],
    questions: [
      {
        prompt: '哪個旗標限制一般頁面腳本直接讀取工作階段 Cookie？',
        options: ['SameSite', 'HttpOnly', 'Secure'],
        answer: 1,
        explanation: 'HttpOnly 限制腳本直接讀取 Cookie，瀏覽器仍會按規則將其附加到請求。',
      },
      {
        prompt: '登出後，應如何確保舊的工作階段識別碼失效？',
        options: ['只更新頁面標題', '將 Cookie 改成另一個顯示名稱', '在伺服器端撤銷該工作階段並清除本機 Cookie'],
        answer: 2,
        explanation: '伺服器端撤銷能使舊識別碼失去對應的有效工作階段。',
      },
    ],
  },
  {
    id: 'crypto',
    title: '密碼學實作',
    subtitle: 'Cryptography Lab',
    category: 'Crypto',
    difficulty: 'intermediate',
    duration: 14,
    description: '操作 AES、RSA、SHA-256、bcrypt、凱撒位移與 Base64，辨認各工具的用途。',
    concept: [
      'AES 使用共享金鑰，AES-GCM 同時提供加密與完整性驗證。RSA-OAEP 使用公鑰加密與私鑰解密，通常用於少量資料，例如包裝對稱金鑰。',
      'SHA-256 產生固定長度的摘要。bcrypt 將鹽值與計算成本納入密碼雜湊，降低預先計算與大量猜測的效率。Base64 是資料編碼，凱撒位移適用於示範古典替換法。',
    ],
    checklist: [
      '依用途選擇標準加密或雜湊 API，使用安全亂數產生金鑰與必要的隨機值。',
      '使用 AES-GCM 時，確保同一把金鑰下的每次加密採用不同的 nonce。',
      '儲存密碼時採用具鹽值與合理成本的密碼雜湊函式。',
      '保護私鑰與對稱金鑰，規劃金鑰輪替並避免寫入應用程式記錄。',
    ],
    questions: [
      {
        prompt: '兩名使用者採用相同密碼。哪個機制能讓他們各自儲存的雜湊不同？',
        options: ['每次 bcrypt 雜湊使用不同的鹽值', '統一編碼成 Base64', '計算一次不含鹽值的 SHA-256'],
        answer: 0,
        explanation: '各自的隨機鹽值使相同密碼也能得到不同的雜湊。',
      },
      {
        prompt: '要用同一把 AES-GCM 金鑰加密第二筆訊息，應如何選用 nonce？',
        options: ['和首次加密使用相同的 nonce', '選用該金鑰下未使用過的 nonce', '把金鑰內容直接複製成 nonce'],
        answer: 1,
        explanation: '同一把金鑰下重複使用 nonce 會破壞 AES-GCM 的安全保證。',
      },
    ],
  },
]
