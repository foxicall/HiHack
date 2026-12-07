# HiHack Cyber Labs

HiHack 是繁體中文的資安防禦學習平台。11 個實驗涵蓋偵察、服務掃描、資訊列舉、權限風險、Web 與 SQL 安全、入侵偵測、Snort、封包分析、工作階段保護及密碼學。每個實驗包含原理、互動演練和防禦檢查清單。

實驗在瀏覽器內使用固定的教學資料與模擬狀態。終端機顯示模擬結果，網路工具讀取範例資料集，SQL 實驗用視覺化查詢結構說明參數化查詢。完成狀態、測驗分數及筆記儲存在目前網站的瀏覽器本機空間，也可透過 JSON 匯出及匯入。

## 本機開發

需要 Node.js 20.19 以上的 20.x，或 Node.js 22.12 以上，以及 npm。GitHub Actions 使用 Node.js 20。

```sh
npm install
npm run dev
```

開啟 Vite 終端機顯示的本機網址。同步鎖定檔內的依賴時，可改用 `npm ci`。

```sh
npm run typecheck
npm run build
npm run preview
```

`build` 先檢查 TypeScript，再將靜態網站與 PWA 資產輸出到 `dist/`。可用 `preview` 測試正式版。以 HTTPS 或 localhost 開啟正式版後，支援的瀏覽器可安裝 PWA。首次傳輸與快取完成後，同一網址即可離線開啟。

## 部署

**GitHub Pages**：在儲存庫的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。工作流程會在推送到 `main` 時建置及部署，也可在 **Actions** 手動執行。

**Vercel**：匯入儲存庫並選擇 **Vite** 框架。建置指令使用 `npm run build`，輸出目錄使用 `dist`。

GitHub Actions 依 `GITHUB_REPOSITORY` 產生儲存庫子路徑（例如 `/HiHack/`）。實驗與進度頁使用雜湊路由，例如 `/HiHack/#/lab/recon`，可直接開啟或重新載入。本機與 Vercel 建置預設使用相對資產路徑。網站由靜態檔案提供，執行實驗無需 API 金鑰或後端。
