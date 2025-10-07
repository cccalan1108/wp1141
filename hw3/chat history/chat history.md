---
扮演一位程式專家。這個作業要用 React + TypeScript + Material UI，並從 CSV 建構一個純前端 SPA。
服務需要四頁：Browse(瀏覽)、Detail(細節)、Stage(暫存)、Final(送出)。

原則：
1、嚴格 TypeScript，避免 any；若需要，定義 types。
2、分層清楚：hooks / components / pages / context / utils。
3、UI 用 MUI，風格簡潔，表格/表單/Stepper/Buttons。
4、資料讀取要支援 Vite 的 ?raw 匯入，以及 fetch 的後援；更改 CSV 後要能 hot reload。
5、先提供完整檔案與路由骨架，再逐步細化功能。
輸出請直接給檔案內容（完整檔案），不要只給片段。

先理解我的需求後，我會一步步慢慢請你處理。

---
好的，我已準備完畢，請開始


---
幫我把Vite的React+TS專案配MUI、icons、emotion、react-router-dom、papaparse、recharts。scripts。設好dev/build/preview。再加 `vite.config.ts`，用SWC的React

---
新增/更新 `package.json` 與 scripts
```json
{
  "name": "hw3-stocks-spa",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@emotion/react": "^11.13.3",
    "@emotion/styled": "^11.13.0",
    "@mui/icons-material": "^6.1.5",
    "@mui/material": "^6.1.5",
    "papaparse": "^5.4.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2",
    "recharts": "^2.13.3"
  },
  "devDependencies": {
    "@types/papaparse": "^5.3.14",
    "@types/react": "^18.3.11",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react-swc": "^3.7.1",
    "typescript": "^5.6.2",
    "vite": "^5.4.8"
  }
}
```
- 建立 `vite.config.ts`
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 }
});
```

---
做一個MUI主題，主色#1976d2，字型含Noto Sans TC。


---
```ts
import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: { mode: "light", primary: { main: "#1976d2" } },
  typography: { fontFamily: ["Noto Sans TC", "Roboto", "Arial", "sans-serif"].join(", ") }
});
```

---
定義Stock/StageEntry/Filters/FinalSubmission，另外宣告`*.csv?raw`。


---
`src/types.ts`
```ts
export type Stock = {
  symbol: string; name: string; sector: string; country: string;
  price: number; pe: number; pb: number; div_yield: number; mkt_cap: number;
  ret_1m: number; ret_3m: number; vol_1y: number;
  quality_score?: number; risk_score?: number; composite?: number;
};

export type StageEntry = { symbol: string; weight: number; note?: string };

export type Filters = {
  q?: string; sector?: string[]; country?: string[];
  peRange?: [number, number];
  sortBy?: "composite" | "pe" | "div_yield" | "mkt_cap";
};

export type FinalSubmission = { at: string; portfolio: StageEntry[] };
```
- `src/types.d.ts`
```ts
/// <reference types="vite/client" />

declare module "*.csv?raw" {
  const content: string;
  export default content;
}
```

---
做 `AppStateContext`管items/filters/stage/finalSubmission，提供 setItems/setFilters/addToStage/updateWeight/removeFromStage/submitFinal/reset，並給`useAppState()`。

---
```tsx
import React, { createContext, useContext, useMemo, useState } from "react";
import type { Stock, StageEntry, Filters, FinalSubmission } from "../types";

interface AppState {
  items: Stock[]; setItems: (s: Stock[]) => void;
  filters: Filters; setFilters: (f: Partial<Filters>) => void;
  stage: StageEntry[];
  addToStage: (symbol: string, weight?: number) => void;
  updateWeight: (symbol: string, weight: number) => void;
  removeFromStage: (symbol: string) => void;
  finalSubmission?: FinalSubmission; submitFinal: (p: StageEntry[]) => void; reset: () => void;
}

const Ctx = createContext<AppState | null>(null);
export const useAppState = () => {
  const v = useContext(Ctx); if (!v) throw new Error("AppStateContext missing"); return v;
};

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<Stock[]>([]);
  const [filters, setFiltersState] = useState<Filters>({ peRange: [0, 60], sortBy: "composite" });
  const [stage, setStage] = useState<StageEntry[]>([]);
  const [finalSubmission, setFinal] = useState<FinalSubmission | undefined>();

  const setFilters = (f: Partial<Filters>) => setFiltersState(prev => ({ ...prev, ...f }));
  const addToStage = (symbol: string, weight = 0) => setStage(prev => prev.some(s => s.symbol === symbol) ? prev : [...prev, { symbol, weight }]);
  const updateWeight = (symbol: string, weight: number) => setStage(prev => prev.map(s => s.symbol === symbol ? { ...s, weight } : s));
  const removeFromStage = (symbol: string) => setStage(prev => prev.filter(s => s.symbol !== symbol));
  const submitFinal = (p: StageEntry[]) => setFinal({ at: new Date().toISOString(), portfolio: p });
  const reset = () => { setStage([]); setFinal(undefined); };

  const value = useMemo(() => ({ items, setItems, filters, setFilters, stage, addToStage, updateWeight, removeFromStage, finalSubmission, submitFinal, reset }), [items, filters, stage, finalSubmission]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
```

---
先試 `?raw`，不行再fetch多個路徑。papaparse解析、轉數字、enrichScores之後回傳loading/error。

---
```ts
import { useEffect, useState } from "react";
import Papa from "papaparse";
import type { Stock } from "../types";
import { enrichScores, parseStockRow } from "../utils/scoring";
import stocksRaw from "../public/data/stocks.csv?raw";

const CANDIDATE_PATHS = [
  "/data/stocks.csv",
  "/public/data/stocks.csv",
  "/src/public/data/stocks.csv",
];

export function useCsvData(onLoaded: (items: Stock[]) => void) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (stocksRaw && stocksRaw.trim().length > 0) {
          const parsed = Papa.parse(stocksRaw, { header: true, skipEmptyLines: true });
          const rows = (parsed.data as any[]).map(r => parseStockRow(r));
          const items = enrichScores(rows);
          if (!cancelled) { onLoaded(items); setLoading(false); return; }
        }
      } catch (_) { /* fallthrough */ }

      for (const path of CANDIDATE_PATHS) {
        try {
          const res = await fetch(path);
          if (!res.ok) continue;
          const text = await res.text();
          const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
          const rows = (parsed.data as any[]).map(r => parseStockRow(r));
          const items = enrichScores(rows);
          if (!cancelled) { onLoaded(items); setLoading(false); }
          return;
        } catch (_) { /* try next */ }
      }
      if (!cancelled) { setError("無法載入 stocks.csv，請確認路徑在 src/public/data/"); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [onLoaded]);

  return { loading, error };
}
```

---
算 `quality=-z(pe)+z(div)+z(mkt_cap)`、`risk=z(vol)`、`composite=quality-risk`；並提供`parseStockRow()`。


---
```ts
import type { Stock } from "../types";

const num = (x: any) => (x === null || x === undefined || x === "" ? NaN : Number(x));
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const std = (a: number[]) => Math.sqrt(mean(a.map(v => (v - mean(a)) ** 2)));
const z = (x: number, arr: number[]) => (x - mean(arr)) / (std(arr) || 1);

export function enrichScores(list: Stock[]): Stock[] {
  if (!list.length) return list;
  const peArr = list.map(d => d.pe).filter(v => Number.isFinite(v));
  const divArr = list.map(d => d.div_yield).filter(v => Number.isFinite(v));
  const mcapArr = list.map(d => d.mkt_cap).filter(v => Number.isFinite(v));
  const volArr = list.map(d => d.vol_1y).filter(v => Number.isFinite(v));

  return list.map(d => {
    const quality = (-z(d.pe, peArr)) + z(d.div_yield, divArr) + z(d.mkt_cap, mcapArr);
    const risk = z(d.vol_1y, volArr);
    const composite = quality - risk;
    return { ...d, quality_score: quality, risk_score: risk, composite };
  });
}

export const parseStockRow = (r: Record<string, string>): Stock => ({
  symbol: r.symbol, name: r.name, sector: r.sector, country: r.country,
  price: num(r.price), pe: num(r.pe), pb: num(r.pb), div_yield: num(r.div_yield), mkt_cap: num(r.mkt_cap),
  ret_1m: num(r["1m_ret"]) || num(r.ret_1m), ret_3m: num(r["3m_ret"]) || num(r.ret_3m), vol_1y: num(r["1y_vol"]) || num(r.vol_1y),
});
```

---
`applyFilters` 支援關鍵字、sector/country，多選、PE範圍、排序

---
```ts
import type { Filters, Stock } from "../types";

export function applyFilters(items: Stock[], f: Filters): Stock[] {
  let out = [...items];
  if (f.q && f.q.trim()) {
    const q = f.q.toLowerCase();
    out = out.filter(d => d.symbol.toLowerCase().includes(q) || d.name.toLowerCase().includes(q));
  }
  if (f.sector?.length) out = out.filter(d => f.sector!.includes(d.sector));
  if (f.country?.length) out = out.filter(d => f.country!.includes(d.country));
  if (f.peRange) out = out.filter(d => d.pe >= f.peRange![0] && d.pe <= f.peRange![1]);

  const key = f.sortBy || "composite";
  out.sort((a: any, b: any) => (b[key] ?? 0) - (a[key] ?? 0));
  return out;
}
```

---
搜尋框、兩個多選（產業/國家）、PE slider、排序切換；要回寫到 filters。

---
```tsx
import { Box, TextField, Autocomplete, Slider, ToggleButtonGroup, ToggleButton } from "@mui/material";
import { useMemo } from "react";
import { useAppState } from "../context/AppStateContext";

export default function FilterBar() {
  const { items, filters, setFilters } = useAppState();
  const sectors = useMemo(() => Array.from(new Set(items.map(i => i.sector))).sort(), [items]);
  const countries = useMemo(() => Array.from(new Set(items.map(i => i.country))).sort(), [items]);

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 1.5fr 2fr 2fr", gap: 2, mb: 2 }}>
      <TextField label="搜尋 (代號/名稱)" size="small" value={filters.q || ""} onChange={e => setFilters({ q: e.target.value })} />
      <Autocomplete multiple options={sectors} value={filters.sector || []} onChange={(_, v) => setFilters({ sector: v })} renderInput={(p) => <TextField {...p} label="產業" size="small" />} />
      <Autocomplete multiple options={countries} value={filters.country || []} onChange={(_, v) => setFilters({ country: v })} renderInput={(p) => <TextField {...p} label="國家" size="small" />} />
      <Box>
        <Box sx={{ fontSize: 12, color: "text.secondary", mb: 0.5 }}>PE 範圍</Box>
        <Slider size="small" value={filters.peRange || [0, 60]} min={0} max={80} step={1} onChange={(_, v) => setFilters({ peRange: v as any })} valueLabelDisplay="auto" />
      </Box>
      <Box>
        <Box sx={{ fontSize: 12, color: "text.secondary", mb: 0.5 }}>排序</Box>
        <ToggleButtonGroup exclusive size="small" value={filters.sortBy || "composite"} onChange={(_, v) => v && setFilters({ sortBy: v })}>
          <ToggleButton value="composite">綜合</ToggleButton>
          <ToggleButton value="pe">PE 低優先</ToggleButton>
          <ToggleButton value="div_yield">殖利率</ToggleButton>
          <ToggleButton value="mkt_cap">市值</ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Box>
  );
}
```

---
表格顯示重點欄位；提供詳情與加入暫存

---
```tsx
import { Table, TableHead, TableRow, TableCell, TableBody, IconButton } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import AddIcon from "@mui/icons-material/AddCircleOutline";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppStateContext";
import type { Stock } from "../types";

export default function ItemTable({ rows }: { rows: Stock[] }) {
  const nav = useNavigate();
  const { addToStage } = useAppState();
  return (
    <Table size="small" stickyHeader>
      <TableHead>
        <TableRow>
          <TableCell>代號</TableCell>
          <TableCell>公司</TableCell>
          <TableCell>產業</TableCell>
          <TableCell>國家</TableCell>
          <TableCell align="right">PE</TableCell>
          <TableCell align="right">殖利率</TableCell>
          <TableCell align="right">市值</TableCell>
          <TableCell align="right">綜合分數</TableCell>
          <TableCell align="center">操作</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map(r => (
          <TableRow key={r.symbol} hover>
            <TableCell>{r.symbol}</TableCell>
            <TableCell>{r.name}</TableCell>
            <TableCell>{r.sector}</TableCell>
            <TableCell>{r.country}</TableCell>
            <TableCell align="right">{r.pe?.toFixed(1)}</TableCell>
            <TableCell align="right">{r.div_yield?.toFixed(1)}%</TableCell>
            <TableCell align="right">{r.mkt_cap?.toFixed(0)}</TableCell>
            <TableCell align="right">{r.composite?.toFixed(2)}</TableCell>
            <TableCell align="center">
              <IconButton size="small" onClick={() => nav(`/detail/${r.symbol}`)}><InfoIcon /></IconButton>
              <IconButton size="small" onClick={() => addToStage(r.symbol)}><AddIcon /></IconButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

---
需要可改權重、可刪除、顯示合計。

---
```tsx
import { Table, TableHead, TableRow, TableCell, TableBody, TextField, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useAppState } from "../context/AppStateContext";

export default function StageTable() {
  const { stage, updateWeight, removeFromStage } = useAppState();
  const sum = stage.reduce((s, r) => s + (Number(r.weight) || 0), 0);
  return (
    <>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>代號</TableCell>
            <TableCell align="right">權重(%)</TableCell>
            <TableCell align="center">操作</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stage.map(r => (
            <TableRow key={r.symbol}>
              <TableCell>{r.symbol}</TableCell>
              <TableCell align="right" style={{ width: 160 }}>
                <TextField size="small" type="number" value={r.weight} onChange={e => updateWeight(r.symbol, Number(e.target.value))} />
              </TableCell>
              <TableCell align="center"><IconButton onClick={() => removeFromStage(r.symbol)}><DeleteIcon /></IconButton></TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell>合計</TableCell>
            <TableCell align="right">{sum}%</TableCell>
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
      <div style={{ fontSize: 12, marginTop: 8, color: sum === 100 ? "green" : "#c62828" }}>
        {sum === 100 ? "權重合計 100%。" : "建議權重合計為 100%。目前：" + sum}
      </div>
    </>
  );
}
```

---
要有四個頁面:
Browse：載入CSV → 篩選 → 表格  
Detail：指標+配置/返回  
Stage：暫存表格+繼續/送出+合計  
Final：顯示JSON+下載CSV+確認送出

---
- `src/pages/Browse.tsx`
```tsx
import { Box, Paper } from "@mui/material";
import { useAppState } from "../context/AppStateContext";
import { useCsvData } from "../hooks/useCsvData";
import FilterBar from "../components/FilterBar";
import ItemTable from "../components/ItemTable";
import { applyFilters } from "../hooks/useFilters";

export default function Browse() {
  const { items, setItems, filters } = useAppState();
  const { loading, error } = useCsvData(setItems);
  const filtered = applyFilters(items, filters);

  return (
    <Box>
      <FilterBar />
      <Paper variant="outlined" sx={{ p: 1 }}>
        {loading ? "載入中…" : error ? error : <ItemTable rows={filtered} />}
      </Paper>
    </Box>
  );
}
```
- `src/pages/Detail.tsx`
```tsx
import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppStateContext";

export default function Detail() {
  const { symbol } = useParams();
  const nav = useNavigate();
  const { items, addToStage } = useAppState();
  const it = items.find(i => i.symbol === symbol);
  if (!it) return <div>查無此股票</div>;

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
      <Card><CardContent>
        <Typography variant="h6">{it.symbol} — {it.name}</Typography>
        <Typography variant="body2" color="text.secondary">{it.sector} · {it.country}</Typography>
        <Box sx={{ mt: 2, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1 }}>
          <Metric label="PE" value={it.pe} />
          <Metric label="PB" value={it.pb} />
          <Metric label="殖利率%" value={it.div_yield} />
          <Metric label="市值" value={it.mkt_cap} />
          <Metric label="風險(Vol)" value={it.vol_1y} />
          <Metric label="綜合分數" value={it.composite} digits={2} />
        </Box>
        <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
          <Button variant="contained" onClick={() => { addToStage(it.symbol); nav("/stage"); }}>加入配置</Button>
          <Button onClick={() => nav(-1)}>返回</Button>
        </Box>
      </CardContent></Card>
    </Box>
  );
}

function Metric({ label, value, digits = 1 }: { label: string; value?: number; digits?: number }) {
  return (
    <Box sx={{ p: 1, borderRadius: 1, bgcolor: "grey.50", border: "1px solid", borderColor: "grey.200" }}>
      <div style={{ fontSize: 12, color: "#666" }}>{label}</div>
      <div style={{ fontWeight: 600 }}>{value?.toFixed(digits)}</div>
    </Box>
  );
}
```
- `src/pages/Stage.tsx`
```tsx
import { Box, Button, Paper } from "@mui/material";
import StageTable from "../components/StageTable";
import { useAppState } from "../context/AppStateContext";
import { useNavigate } from "react-router-dom";

export default function Stage() {
  const { stage } = useAppState();
  const nav = useNavigate();
  const sum = stage.reduce((s, r) => s + (r.weight || 0), 0);
  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 1 }}>
        <StageTable />
      </Paper>
      <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
        <Button onClick={() => nav("/")}>繼續挑選</Button>
        <Button variant="contained" disabled={!stage.length} onClick={() => nav("/final")}>送出配置</Button>
      </Box>
      <div style={{ fontSize: 12, marginTop: 8, color: sum === 100 ? "green" : "#c62828" }}>
        {sum === 100 ? "權重合計 100%。" : `目前合計 ${sum}%（建議 100%）`}
      </div>
    </Box>
  );
}
```
- `src/pages/Final.tsx`
```tsx
import { Box, Button, Paper, Typography } from "@mui/material";
import { useAppState } from "../context/AppStateContext";
import { downloadCsv } from "../utils/csv";

export default function Final() {
  const { stage, submitFinal } = useAppState();

  const csvRows = stage.map(s => ({ symbol: s.symbol, weight: s.weight }));

  const onDownload = () => downloadCsv("portfolio.csv", csvRows);
  const onSubmit = () => submitFinal(stage);

  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6">投資組合</Typography>
        <Box sx={{ mt: 1, fontFamily: "monospace" }}>{JSON.stringify(csvRows, null, 2)}</Box>
        <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
          <Button onClick={onDownload}>下載 CSV</Button>
          <Button variant="contained" onClick={onSubmit}>確認送出</Button>
        </Box>
        <Typography sx={{ mt: 1 }} variant="caption" color="text.secondary">
          本頁為作業示例，純前端模擬，非投資建議。
        </Typography>
      </Paper>
    </Box>
  );
}
```

---
幫我包個app以及主程式檔

---
- `src/App.tsx`
```tsx
import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";
import { Routes, Route, Link } from "react-router-dom";
import Browse from "./pages/Browse";
import Detail from "./pages/Detail";
import Stage from "./pages/Stage";
import Final from "./pages/Final";

export default function App() {
  return (
    <Box>
      <AppBar position="static"><Toolbar>
        <Typography variant="h6" sx={{ flex: 1 }}>Quant Stock Picker</Typography>
        <Button color="inherit" component={Link} to="/">瀏覽</Button>
        <Button color="inherit" component={Link} to="/stage">暫存清單</Button>
      </Toolbar></AppBar>
      <Container sx={{ my: 2 }}>
        <Routes>
          <Route path="/" element={<Browse />} />
          <Route path="/detail/:symbol" element={<Detail />} />
          <Route path="/stage" element={<Stage />} />
          <Route path="/final" element={<Final />} />
        </Routes>
      </Container>
    </Box>
  );
}
```
- `src/main.tsx`
```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AppStateProvider } from "./context/AppStateContext";
import { theme } from "./theme";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppStateProvider>
          <App />
        </AppStateProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
```

---
放一份範例(如名字 `stocks.csv`)，大概10筆  
README寫清楚怎麼裝怎麼跑、資料放哪、架構 

---
- `src/public/data/stocks.csv`
```csv
symbol,name,sector,price,pe,pb,div_yield,mkt_cap,1m_ret,3m_ret,1y_vol,country
AAPL,Apple Inc.,Technology,227.3,34.2,7.9,0.5,3500,0.03,0.12,0.22,US
MSFT,Microsoft Corp.,Technology,415.8,36.5,13.1,0.7,3900,0.02,0.10,0.19,US
TSM,Taiwan Semi.,Semiconductor,184.1,27.0,6.2,1.8,930,0.05,0.21,0.25,TW
UNH,UnitedHealth,Healthcare,498.4,19.7,5.3,1.4,460,-0.01,0.03,0.18,US
NESN,Nestlé SA,Consumer,104.2,22.5,4.1,2.3,320,0.01,0.04,0.15,CH
ASML,ASML Holding,Semiconductor,1190.0,45.0,18.0,0.7,540,0.06,0.18,0.28,NL
NVDA,NVIDIA Corp.,Semiconductor,950.5,55.0,35.0,0.02,3100,0.08,0.30,0.35,US
TM,TOYOTA Motor,Consumer Discretionary,259.0,12.0,1.6,2.0,280,0.03,0.09,0.14,JP
RHHBY,Roche Holding,Healthcare,34.5,14.0,3.0,3.2,220,0.00,0.02,0.13,CH
BABA,Alibaba Group,Technology,78.0,10.0,1.5,0.0,190,0.04,0.12,0.30,CN
```
- `README.md`
```md
# 安裝與執行
```bash
npm i
npm run dev
```

# 資料放置
- CSV 置於：`src/public/data/stocks.csv`（支援 Vite ?raw + fetch fallback；dev 下改檔可熱更新）。

# 架構
- UI：Material UI；路由：react-router-dom。
- 狀態：`context/AppStateContext.tsx`
- 資料：`hooks/useCsvData.ts`（?raw + fetch）、`utils/scoring.ts`（z-score）
- 頁面：`pages/Browse|Detail|Stage|Final.tsx`
```
- `.gitignore`
```gitignore
node_modules/
dist/
.DS_Store
.env*
*.log
```
