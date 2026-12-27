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
