你是前端協作助理。**除非我明確指名某檔案與段落，否則不可修改**任何其他檔案與程式。
不要更名現有 class、id、CSS 變數、檔名與 public assets 路徑。
不要改動我未指定的 HTML 結構階層
請以「最小差異」：只新增必要程式、或只在標示區塊內改動。
回覆採「Patch」格式：只貼出要改的檔名與完整新片段；不用重貼整檔。
回覆末段附上「驗證清單」— 我可以用來快速檢查是否沒壞到其它區塊。


工作三步驟
1) READ-ONLY 掃描
   指令：「僅閱讀並摘要我指定檔案/選段的現況與相依處，不進行修改」
2) PATCH 提案
   指令：「在我標示的檔案與區塊內，做最小幅度修改。用 `PATCH <filename>` 區塊回覆。」
3) VERIFY 驗證
   指令：「列出影響面、可回滾點、手動檢查步驟；如果需要建置/重整、請提醒。」  

這三步驟可合併在一則訊息中完成，但回覆仍要依序列出三個段落。


情境 1：把 KPI 區改成「即時時間」顯示
需求：`<time id="sotdDate">` 每秒更新；保留風格；不動其他 KPI 文案。

Prompt
```
[READ-ONLY]
請閱讀 index.html 內 hero 區的 KPI，與 src/main.ts 內關於 sotdDate 的程式。
不要改。摘要目前：
1) sotdDate 元素型別與位置
2) 是否已有 setInterval 之類邏輯
3) 任何會受影響的 CSS selector

[PATCH]
請在不更動其他功能的前提下實作：
1) index.html：確保 KPI 內有 <time id="sotdDate" class="pill soft" aria-live="polite">--</time>
2) src/main.ts：新增 startClock(el) 每秒更新 YYYY-MM-DD HH:mm:ss；若是 <time> 同步更新 dateTime 屬性；其餘檔案不動。
3) styles.css：只微調 #sotdDate 膠囊字級與內距（放大一點），其他樣式不變。

以「最小差異」方式回覆，使用 PATCH 區塊。只貼變更段落。

[VERIFY]
列出：
影響到的 selector 與潛在相衝
我在瀏覽器該如何驗證（步驟）
如要回滾，說明可刪除的程式段落
```

建議驗證清單
載入頁面 1 秒內時間更新；切分頁再回來仍持續；控制台無錯。
切換淺/深色主題後膠囊對比無問題。
Lighthouse / A11y：`<time>` 有 `aria-live="polite"`，不造成干擾。

Commit message
```
feat(kpi): show live clock in <time id="sotdDate"> with safe minimal patch
```

情境 2：卡片標題不要遮住圖片（改為卡片下緣白底標題）
需求：保留圖片hover放大；`figcaption` 由絕對定位改為卡片 footer。

Prompt
```
[READ-ONLY]
閱讀 styles.css 內與 .shot, .shot img, .shot figcaption 相關規則。不要改，摘要目前：
是否採用 position:absolute 疊在圖片上
hover 效果如何寫
邊框與圓角是否需要同步

[PATCH]
請將 .shot figcaption 改為「卡片下緣 footer」：
移除絕對定位，改為區塊排版（position: static）
保留圖片 aspect-ratio 與 hover 放大
加 1px 上邊框、柔和陰影，圓角只在卡片底緣
僅允許改動 .shot, .shot img, .shot figcaption 三段 CSS，
其他 selector 不得更動；HTML 結構不變

用 PATCH 區塊回覆。

[VERIFY]
告訴我如何檢查在 1100px/700px 的 RWD 斷點卡片仍為 3/2 欄，
以及 hover 不會把 footer 撐開。
```

情境 3：新增 About Me 區塊（不影響現有版面與網格）
需求：在 `</main>` 之前加入 About 區；樣式使用既有變數與卡片風格。

Prompt
```
[READ-ONLY]
請檢視 index.html 結構與 styles.css 現有卡片、排版、公用變數。
不要修改，僅摘要可複用的 token

[PATCH]
在 index.html 的最後一個 section 之後、</main> 前，新增：
<section id="about" class="section about">…</section>
包含：一張可選頭像 <img>（無檔案時隱藏）、自我介紹兩段文字、列表與三個 chip 連結。
並在 styles.css 最後新增 .about-grid/.about-card 等樣式：
使用現有變數；RWD < 760px 改為單欄
不覆蓋既有 selector

用 PATCH 區塊回覆（HTML+CSS）。其餘檔案不改。

[VERIFY]
列出：新增 selector 清單；確認與 .shots-grid 無交集；提供快速檢查步驟。
```

Commit message
```
feat(about): add responsive About Me section using existing design tokens
```

