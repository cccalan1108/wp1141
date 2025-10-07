📊 Quant Stock Picker 專案說明

此專案是一個以 Spreadsheet（.csv） 為資料來源所構建的 純前端單頁應用（SPA），流程包含：

瀏覽 → 選取個股 → 暫存（staging） → 最終送出。

--------------------------------------------------------------------------
⚙️ 安裝與執行

```bash
npm install
npm run dev
```

執行後可於瀏覽器開啟 http://localhost:5173 進行測試。

--------------------------------------------------------------------------
📁 資料設定

原始資料放於 src/public/data/stocks.csv，

程式同時支援以 Vite 匯入 或 fetch 載入資料，

並自動嘗試多路徑讀取（/data/*, /public/data/*, /src/public/data/*）。


--------------------------------------------------------------------------
🧩 系統架構

UI 框架：Material UI

路由管理：React Router DOM

狀態管理：context/AppStateContext.tsx（負責 items、filters、stage、finalSubmission）

資料處理層：hooks/useCsvData.ts（Vite ?raw 匯入 + fetch 備援、轉換數值、enrichScores）

決策輔助模組：

components/FilterBar.tsx：搜尋、篩選與排序

utils/scoring.ts：z-score 與綜合評分邏輯

主要頁面：Browse / Detail / Stage / Final


--------------------------------------------------------------------------
💾 結果輸出

暫存區（Staging）以陣列記錄：[{ symbol, weight }...]

最終提交（Final）階段會輸出 portfolio.csv，並將送出記錄存入 finalSubmission。


--------------------------------------------------------------------------
資料放置
原始 CSV 置於：`src/public/data/stocks.csv`。
程式同時支援以Vite 匯入與fetch兩種方式載入，並嘗試 `/data/*`、`/public/data/*`、`/src/public/data/*` 多路徑讀取

架構說明
UI：Material UI；route：react-router-dom
狀態管理：`context/AppStateContext.tsx`（items / filters / stage / finalSubmission）
資料層：`hooks/useCsvData.ts`（Vite ?raw 匯入 + fetch 後援；載入 + 轉數值 + enrichScores）
決策輔助：`components/FilterBar.tsx`（搜尋/篩選/排序）、`utils/scoring.ts`（z-score、綜合分數）
四頁：`pages/Browse|Detail|Stage|Final.tsx`

Staging / Final
Staging：`stage[] = [{ symbol, weight }...]`。
Final：輸出 `portfolio.csv` 並記錄 `finalSubmission`
