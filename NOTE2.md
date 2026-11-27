# note2

Jeff 自己版本的 iPhone 備忘錄，桌面程式（Electron）。

底是 Beaver Notes 4.4.0 的 Electron 版（`main-legacy` 分支，MIT）。上游的 `main` 已經改成 Tauri（要 Rust），
所以這裡不跟上游的新版，只留 `upstream` remote 備查。

## 跑起來

- 開：`note2-start.cmd`（從原始碼跑，改檔會自動重載），log 在 `data\note2.log`
- 套件：`npx yarn@1.22.22 install`（這台沒裝 yarn，一律用 npx 叫）
- 打包安裝檔：`npx yarn@1.22.22 build` 之後跑 electron-builder（還沒試過）

## 結構

- `packages/main`：Electron 主程序
- `packages/preload`：橋接
- `packages/renderer`：畫面（Vue 3 + TipTap + Tailwind）

## 改的原則

自己加的東西放新檔案，少動原版檔案。
