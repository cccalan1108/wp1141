# hw Quant Stock Picker 

此project從 Spreadsheet(.csv) 建構 純前端 SPA，流程包含：
瀏覽 → 選取個股 → 暫存(staging) → 最終送出

安裝與執行
```bash
npm i
npm run dev
```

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
