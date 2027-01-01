# ph-13th-separation 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `ph-13th-separation` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 為菲律賓受僱勞工與 HR 提供一個零上傳、離線可用的即時工具，精確拆算 **PD 851 強制 13 薪（含 RA 10963 ₱90,000 免稅天花板）** 與 **Labor Code Art. 298–299 離職補償金**，消除「把 ₱90k 上限誤套用到離職補償」或「半年進位規則算錯」的常見誤差。

### 🏛️ 不可動憲法原則
- **法規口徑憲法**：
  1. 13 薪僅計**基本薪資（Basic Salary）÷ 12**（滿 1 個月方享法定資格），與其他年度獎金共用 **₱90,000/年** TRAIN 免稅額度（超額部分方計入應稅所得）。
  2. 離職補償依授權事由區分 **1.0 個月／年**（Redundancy／Labor-Saving Devices）與 **0.5 個月／年**（Retrenchment／Non-Loss Closure／Disease），**未滿整年達 ≥ 6 個月進位 1 年**，且受 **1 個月薪資法定保底**保障（嚴重營業虧損歇業除外）；非自願授權事由依 NIRC Sec. 32(B)(6)(b) **100% 免所得稅**。
- **計算與隱私底線**：金額一律採整數 centavos（`1 PHP = 100 centavos`）計算零尾差，日期一律用 `Date.UTC()` 計算；所有薪資與日期僅留本機 `localStorage`，零外部依賴、零上傳。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」——新 App 出廠前必先於 AI 內部完成「硬防線全綠 ⇄ 獨立唯讀評審團 2.1 雙端截圖實測（≥ 90 分且零 P0/P1）」閉環。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜**單月實作日曆比例 vs 固定 30 日**：若入職／離職落在月中，13 薪採用當年度各月實際工作天數 ÷ 該月總天數加總乘以月基本薪（滿月恆為整倍數，確保 12/12 剛好等於 1 個月薪資零尾差）；實務上若公司採固定 `313/12` 或 `26.083` 扣減無薪假，使用者可在展開「Bonuses, LWOP & Art. 298 Exceptions」直接輸入 `LWOP Basic Deduction (PHP)` 覆寫。
- `2026-12-27`｜**分離試算模式列印保護**：為符合 R161 不讓 `[hidden]` 蓋掉手機隱藏面板之 `@media print` 輸出，同時避免在 `13th Month Only` 或 `Separation Only` 單項模式下印出被隱藏的 `.kpi-box[hidden]`，於 `style.css` 將 `[hidden] { display: none !important; }` 同步保留在 `@media screen` 與 `@media print`（因 `#panelResult` 切換不依賴 `[hidden]` 屬性，可安全兼顧）。
- `2026-12-27`｜**Beta 單語豁免**：依 `R127` 暫以 `[en]` 上線且隱藏 `#language`，已備齊 `tools/directory-names.json` 與 `HANDOFF.md` 18 語簡介；未來摘 `Beta` 轉正前再補 18 語 UI。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- **雙模並存設計（Combined / 13th Only / Separation Only）**：菲律賓實務裁員 Final Pay 通常同時結算「按比例 13 薪」與「離職補償」，預設 `13th + Separation` 讓使用者一鍵看懂兩者的合併給付與各自不同的免稅規則，同時支援單獨試算 13 薪或離職補償。
- **例外項目預設收折**：其他年度獎金、LWOP 扣薪、併入離職補償基數之固定津貼、嚴重虧損歇業（Art. 298）預設收折於 `<details id="exceptionsDetails">`，守住 80/20 首屏極簡。

### 踩坑與解法（防重踩）
- **2027-01-01｜舊版 JS 浮點半厘捨入誤差與無效日期 `remainingCapCents` 洩漏（`calculator-kit` 換代抓蟲）**：
  - `Math.round(14057350 * 8.11)` 因 IEEE-754 表達為 `114005108.49999999` 少算 1 centavo（正解 `114005109`）；`Math.round(86865745 * 9.7)` 同理少算 1 centavo（正解 `842597727`）。改由 BigInt DAG `mulDivRound(..., HALF_UP)` 完全消除。
  - 舊版在日期逆序（`startDate > endDate`）時雖將總額歸零，仍回傳 `remainingCapCents: 9000000`；現由 `descriptor.json` 透過 `activeDateSpanGuard` 統一撤回全部必要輸出並令 `actionsAllowed: false`、`snapshot: null`。
- **2027-01-01｜內嵌 `<input>` 手機 `44px` 熱區與紅框同步**：`.money-input-wrap` 外框雖達 `45px`，仍須替內層 `<input>` 加 `min-height: var(--tap-min)` 才能讓無頭量測 `tinyControls` 歸零；紅框警示須補 `.money-input-wrap:has(input[aria-invalid="true"]) { border-color: var(--danger); }`，並為 `.date-grid` / `.manual-grid` 加 `align-items: start` 防止單側錯誤訊息拉歪鄰欄。
- **2026-12-27｜巢狀寫入鎖死鎖預防**：已取得外層寫入鎖後呼叫 `new.mjs` 前須設定 `$env:WEBAPP_LOCK_TOKEN`，否則 `new.mjs` 內部 `siblingWriter` 會等自己釋放鎖而逾時 30s。
- **2026-12-27｜`body` 單欄 Grid R170 警告與 `size="1"`**：`body` 若設為 `display: grid` 且頁內含 `<input type="date">`，須同步為 `body` 補上 `grid-template-columns: minmax(0, 1fr)` 並為所有 `<input>`（含 `type="date"`）加上 `size="1"`。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- **不做與 `ph-train-net` 重複的每月薪資扣繳全表**：`ph-train-net` 已專責每月 SSS/PhilHealth/Pag-IBIG/TRAIN 實領計算；本 App 專注於年度 13 薪 ₱90k 上限與離職補償金，避免功能重疊膨脹。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
