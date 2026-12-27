# ph-13th-separation 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 地區分類與語系例外

- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 代碼 `data-region="PH"`（Philippines）。
- **分類依據**：綁定菲律賓勞動法與稅法常數——《總統令第 851 號》（PD 851）13 薪公式（年度基本薪資總額 ÷ 12、服務滿 1 個月門檻）、《TRAIN 稅改法案》（RA 10963 / NIRC Sec. 32(B)(7)(e)）年終獎金暨 13 薪合計 **₱90,000** 免稅上限，以及《菲律賓勞動法典》第 298–299 條離職補償（1.0 vs 0.5 月／年、未滿整年滿 6 個月進位 1 年、1 個月法定保底、嚴重虧損歇業豁免及 NIRC Sec. 32(B)(6)(b) 非自願離職補償 100% 免稅）。
- **Beta 期單語豁免（R127）**：目前版本為 `v001 · Beta`，介面採單語 `[en]`（隱藏 `#language` 保持頂列 `44px` 單行），並已於 `tools/directory-names.json` 補齊全部 18 語系公開名稱。未來摘除 `Beta` 轉正式版前，必補齊全 18 語系 UI 翻譯並通過 `PERSONA-QA.md` 黑盒驗收。

## 開發與交付底線

- 每次開工依序先讀本檔、`README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（第一、二層絕不擅改真人原話與憲法）、`docs/RIGHTS.md` 及 Git 工作區，不主動跨讀其他 App。
- 核心法規常數 `LAW_META` 定義於 `calc.js`（`region: 'PH'`, `taxYear: '2025-2026'`, `reviewDue: '2027-01-01'`）；金額全面以整數 centavos（1 PHP = 100 centavos）運算確保零尾差，日曆天期與年資全面使用 `Date.UTC()`。
- 改動後必跑：`node tools/prepare-preview.mjs` → `node --test tools/verify.mjs` → `node ../webapp-kit/tools/stability-lint.mjs . --strict` → `node ../webapp-kit/tools/stability-smoke.mjs .`。
- 公開收錄時在 `webApps` 目錄標記 `data-region="PH"`。
