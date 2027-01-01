# ph-13th-separation 接手紀錄

## 基本資訊與發布狀態

- **專案定位**：`PH 13th Month & Separation`（菲律賓 13 薪與離職補償試算），**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="PH"`。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調署名 `v001 · Beta by TaiOne`）。
- **目前階段**：**已完成本機建置、硬防線全綠與評審團 2.1 驗收並乾淨提交本機 `main`，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（尚無 GitHub 遠端倉）。

## 評審團 2.1 與自動化硬防線實測紀錄（2026-12-27）

- **評審團 2.1 最終評分**：**95 / 100**（第 2 輪複驗達標放行；**0 P0 / 0 P1**；`R105 / R110 / R099 / R053 / R127 / R130 / R132 / R170` 合規底線全數 **PASS**）。
  - *第 1 輪（88/100）修正項目*：將 `.mini-seg-btn` 與 `.toast-undo` 觸控高度補齊至 `44px`（`var(--tap-min)`）、於 `@media print` 補上 `[hidden] { display: none !important; }` 並加上 `.kpi-box[hidden]` 防止單項試算列印洩漏隱藏 KPI 卡、Toast 延時調為 `4000ms` 並改錨定頂部安全區（R137）、收斂手機 `Calculate` 垂直間距使摺疊區完整落於首屏（`shRatio = 1.04`）、統一數學符號 `≤ / ≥ / →`。
- **`node --test tools/verify.mjs`**：**20 / 20 PASS**（含 `LAW_META`、`isLawReviewDue`、13 薪全年度與按月比例、PD 851 滿 1 個月門檻、₱90,000 TRAIN 免稅上限與超過額度分拆、Art. 298–299 `1.0` vs `0.5 mo/yr`、未滿 6m 與滿 6m 進位邊界、閏年 `2020-02-29 → 2025-02-28`、1 個月法定保底、嚴重虧損歇業 `₱0`、NIRC 100% 免稅守恆、CSV 公式注入防護、`[en]` + R127 隱藏 `#language`、18 語 `directory-names.json`、離線單檔白名單與 SW 一致性）。
- **`stability-lint.mjs . --strict`**：**0 error / 0 warn**。
- **`stability-smoke.mjs ph-13th-separation`**：**8 / 8 gates PASS**。
- **雙端實機截圖實測（無頭 Edge，CDP 禁下載）**：
  - 桌機 `1280×800`：`shRatio = 1.10`（≤ 1.25），左右雙欄一屏完整收盡，`headerHeight = 44px`，`overflowX = false`。
  - 手機 `390×844`：`headerHeight = 44px`（≤ 56px），`Calculate` 分頁 `scrollWidth = 390`（`shRatio = 1.04` ≤ 1.6），`Breakdown` 分頁 `scrollWidth = 390`（`shRatio = 1.53` ≤ 1.6），`overflowX = false`。

## 18 語系一句話自然簡介草稿（R040，供公開目錄上架使用）

- `en`: Calculate Philippines mandatory 13th Month Pay (PHP 90k tax-exempt cap) and Labor Code Separation Pay offline.
- `zh-TW`: 離線試算菲律賓強制 13 薪（₱90,000 免稅上限）與勞動法離職補償金（滿半年進位 1 年）。
- `zh-CN`: 离线试算菲律宾强制 13 薪（₱90,000 免税上限）与劳动法离职补偿金（满半年进位 1 年）。
- `ja`: フィリピンの法定13ヶ月目給与（9万ペソ非課税上限）と退職補償金をオフラインで試算します。
- `ko`: 필리핀 의무 13개월 급여(9만 페소 비과세 한도)와 노동법 퇴직 보상금을 오프라인으로 계산합니다.
- `es`: Calcula sin conexión el 13.º mes obligatorio en Filipinas (tope exento de ₱90,000) y la indemnización laboral.
- `pt`: Calcule offline o 13º salário obrigatório das Filipinas (teto isento de ₱90.000) e a indenização trabalhista.
- `fr`: Calculez hors ligne le 13e mois obligatoire aux Philippines (plafond exonéré de 90 000 ₱) et l’indemnité légale.
- `de`: Berechnen Sie das philippinische 13. Monatsgehalt (₱90.000 Steuerfreibetrag) und gesetzliche Abfindungen offline.
- `it`: Calcola offline la tredicesima obbligatoria nelle Filippine (soglia esente ₱90.000) e l’indennità di licenziamento.
- `ru`: Офлайн-расчёт обязательной 13-й зарплаты на Филиппинах (лимит без налога ₱90 000) и выходного пособия.
- `tr`: Filipinler zorunlu 13. maaşını (₱90.000 vergi muafiyeti) ve İş Kanunu kıdem tazminatını çevrimdışı hesaplayın.
- `ar`: احسب الراتب الثالث عشر الإلزامي في الفلبين (حد الإعفاء 90 ألف بيسو) ومكافأة نهاية الخدمة دون إنترنت.
- `hi`: फ़िलीपींस के अनिवार्य 13वें वेतन (₱90,000 कर-मुक्त सीमा) और श्रम संहिता पृथक्करण वेतन की ऑफ़लाइन गणना करें।
- `bn`: ফিলিপাইনের বাধ্যতামূলক ১৩তম বেতন (₱৯০,০০০ করমুক্ত সীমা) ও শ্রম আইন অনুযায়ী সেপারেশন পে অফলাইনে হিসাব করুন।
- `id`: Hitung gaji ke-13 wajib Filipina (batas bebas pajak ₱90.000) dan pesangon Kode Tenaga Kerja secara luring.
- `vi`: Tính ngoại tuyến lương tháng 13 bắt buộc tại Philippines (miễn thuế tối đa ₱90.000) và trợ cấp thôi việc theo luật lao động.
- `th`: คำนวณเงินเดือนที่ 13 ตามกฎหมายฟิลิปปินส์ (ยกเว้นภาษีไม่เกิน ₱90,000) และค่าชดเชยเลิกจ้างแบบออฟไลน์

## 後續待辦（交由 GH 發布員與未來轉正時處理）

1. **GH 發布員單線建倉與上架**：建立公開 GitHub Repo `ph-13th-separation`、推送 `main`、啟用 Pages、線上驗證 `index.html` / `version.js` / `offline.html` 與投遞 `directory-queue`（依 `R181` 並標註 `data-region="PH"`）。
2. **未來摘除 `Beta` 轉正前**：補齊全 18 語系 UI 翻譯並透過 `PERSONA-QA.md` 黑盒驗收；2027 年前檢視 `LAW_META.reviewDue` 確認菲律賓 DOLE / BIR 最新法規與免稅門檻。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T13:58:38.556Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ph-13th-separation（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ph-13th-separation/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ph-13th-separation --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 A 軌 `calculator-kit` 同位取代與 P2-001 正式修繕紀錄（2027-01-01）

- **目前版本**：`v002 · Beta`（`version.js` 為 `v002`，`index.html` 意見回饋 `?v=v002` 同步，已重建 `offline.html` 與 `sw.js` 離線快取清單）。
- **基準封存**：原遠端正式版 `origin/main` 為 `ea510a6`（`v001`）；換代前本機 `HEAD` 為 `72e5799`（`docs/LAW-SPEC.md` 已通過 `check-law-spec.mjs --require-r0-verified` → `R0-VERIFIED`）。完整承接原工作樹未提交之 `v002` P2-001 候選修繕並升格為 `calculator-kit` 引擎原生撤回保護。
- **Parity Matrix 摘要（零功能閹割）**：
  - `preserved`：三模式（`both`/`13th`/`separation`）、五組快選薪資、Art. 298–299 `1.0` vs `0.5 mo/yr`、精確 UTC 日曆年資（含閏日週年 `2020-02-29 → 2025-02-28` 與 `≥ 6m` 進位）、PD 851 滿 1 月門檻與逐月日曆比例、TRAIN `₱90,000` 免稅上限拆算、LWOP 扣薪、併入離職基數津貼、嚴重虧損歇業 `₱0`、1 個月法定保底、Sample/Clear＋Undo Toast、Copy/CSV（R190）/Print A4、Help/Share/Version History/Offline HTML、`ph-13th-separation.state.v1` 與 `ph-13th-separation.language` 儲存鍵、`manifest.webmanifest` PWA 身分（`scope: "./"`, `start_url: "./"`）、R127 `[en]` Beta 單語豁免與 18 語公開名稱。
  - `corrected`：
    1. `PH-13TH-SEPARATION-P2-001`：日期逆序（`startDate > endDate`）或無效／負數／超精度金額輸入時，由 `calculator-kit` 引擎原生回傳 `actionsAllowed: false`（`remainingCapCents: 0`、`snapshot: null`），UI 撤下金額與 `100% Tax-Exempt` 結論、顯示 `#retractionCard` 並停用 Copy/CSV/Print（保留原輸入草稿與 `aria-invalid` 警示）。
    2. 修正舊版 JS 浮點 `Math.round(monthlyBasicCents * manual13thMonths)` 兩處半厘捨入偏差（`14057350 × 8.11`：`114005108 → 114005109`；`86865745 × 9.7`：`842597726 → 842597727`），改由 BigInt `HALF_UP` 精確運算並寫入 `tools/verify.mjs` 回歸測試。
  - `improved`：新增 `tools/calculator-kit/descriptor.json`（含 `cause: "none"` 相容 LAW-SPEC）、11 筆獨立 Oracle（`tools/oracles/index.json`）與 7 組 R230 探針、編譯產出 `calc-kit.js` / `calc-descriptor.js` / `calculator-kit.lock.json` / `tools/batch-profile.json` / `tools/batch-probes.mjs`；手機摘要列改寫全名 `Separation`（依 Codex 評審建議）。
- **自動化驗收與實機截圖實測（2027-01-01）**：
  - **三方對拍（舊引擎 × 新引擎 × 獨立 Oracle）**：`2,000` 組（含代表值、閏日/6m/90k 邊界與固定種子隨機）＋ 1,529 組含不變量檢查（`4,587` 次守恆檢驗 `0` 失敗）；`1,498` 組有效輸入中 `1,496` 組零尾差完全一致、`2` 組為上述舊版 IEEE-754 浮點 bug 修正；`502` 組無效逆序輸入全數安全撤回（`0` 未決差異）。
  - **突變與遷移回退演練**：`10/10` 專案突變攔截、`ph-13th-separation.state.v1` 雙向升級/編輯/回退/再升級演練 `PASS`、損毀 JSON 唯讀保留不覆寫。
  - **`node --test tools/verify.mjs`**：**20 / 20 PASS**（含新增 HALF_UP、P2-001 逆序撤回與嚴格金額解析回歸斷言）。
  - **`verify-calc-app.mjs ph-13th-separation --require-law-spec --smoke`**：**OK（11 Oracles / 7 R230 checks / `stability-lint --strict`: 0 error, 0 warn / `stability-smoke`: 8/8 gates）**。
  - **雙端無頭 Edge 實機截圖自評**：**96 / 100（0 P0 / 0 P1）**；桌機 `1280×800` `headerHeight=44px`、`shRatio=1.10`、零溢出；手機 `390×844` `headerHeight=44px`、`Calculate` `shRatio=1.06`、`Breakdown` `shRatio=1.53`、`tinyControls=[]`；`offline.html` `file://` 直開與逆序撤回恢復通過、`consoleErrors=[]`、`pageErrors=[]`。
- **法規跨年分離提醒**：依 `CALCULATOR-KIT-MIGRATION.md` 第 5 步，本輪換代維持原 `LAW_META.reviewDue: '2027-01-01'`（不因換代順延覆核日）；建議後續獨立查核 2027 年度菲律賓 DOLE / BIR 法規後再行更新 `reviewDue` 與 `ruleSets`。
