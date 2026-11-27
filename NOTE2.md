# note2

Jeff 自己版本的 iPhone 備忘錄，桌面程式（Electron）。

底是 Beaver Notes 4.4.0 的 Electron 版（`main-legacy` 分支，MIT）。上游的 `main` 已經改成 Tauri（要 Rust），
所以這裡不跟上游的新版，只留 `upstream` remote 備查。

## 跑起來

- 開：`note2-start.cmd`（從原始碼跑，改檔會自動重載），log 在 `data\note2.log`
- 套件：`npx yarn@1.22.22 install`（這台沒裝 yarn，一律用 npx 叫）
- 打包安裝檔：`npx yarn@1.22.22 build` 之後跑 electron-builder（還沒試過）

## 看畫面（給 AI 用）

啟動前設 `NOTE2_DEBUG_PORT=9333`，就能用 `agent-browser connect 9333` 連進視窗截圖、點按鈕。
要開發人員工具再加 `NOTE2_DEVTOOLS=1`。

## 已經砍掉的（2026-11-27）

- 語言只剩繁體中文（`packages/renderer/src/assets/locales/zh.json`，檔名沒改但內容是繁中）
- 編輯器只留：標題三級、粗體/斜體/底線/刪除線、核對清單/項目符號/編號、表格、圖片、連結
- 拿掉：設定頁、同步、匯出分享、上鎖、標籤、封存、指令面板、斜線選單、錄音、影片、檔案、內嵌網頁、
  手繪、公式、Mermaid、標註、註腳、程式碼區塊、文字顏色、字級、閱讀模式、自動更新（原本會更新成 Beaver）
- 資料夾不能選顏色和表情符號
- **舊備忘錄裡如果有被拿掉的區塊，打開會是空的**
- 還沒清：`store/note.js` 裡上鎖、標籤、同步的程式（畫面已經碰不到）；`utils/sync.js`、`store/passwd.js`、`store/label.js`
- 程式名稱還是 Beaver Notes（改了資料夾路徑會跟著變，等要換名字時一起搬資料）

## 結構

- `packages/main`：Electron 主程序
- `packages/preload`：橋接
- `packages/renderer`：畫面（Vue 3 + TipTap + Tailwind）

## 改的原則

自己加的東西放新檔案，少動原版檔案。
