'use strict';

// (A) Region-locked PH labor benefit tool (Beta v001): single-language [en] per R127.
// Browser language preferences safely fall back to 'en'.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "PH 13th Month & Separation",
    "regionBadge": "PH",
    "help": "Help & PH Rules",
    "close": "Close",
    "language": "Language",
    "auto": "Automatic",
    "share": "Share tool",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "undo": "Undo",
    "clearedToast": "Cleared inputs.",
    "sampleToast": "Loaded PHP 45,000 sample (5y 7m → 6 credited yrs).",
    "copiedToast": "Benefit summary copied.",
    "csvToast": "Exported CSV computation sheet.",
    "tabCalc": "Calculate",
    "tabBreakdown": "Breakdown",
    "tabRules": "PH Rules",
    "reviewWarning": "Statutory review due ({date}): Verify latest DOLE and BIR advisories. Calculator remains open for reference.",
    "liveStripLabel": "Est. Total Payout",
    "inputCardTitle": "Pay & Service Inputs",
    "loadSample": "Sample",
    "clear": "Clear",
    "modeLabel": "Computation scope",
    "modeBoth": "13th + Separation",
    "mode13th": "13th Month Only",
    "modeSep": "Separation Only",
    "salaryLabel": "Monthly Basic Salary (PHP)",
    "causeLabel": "Authorized Cause (Labor Code Art. 298–299)",
    "causeRedundancy": "1.0 mo / yr",
    "causeRedundancySub": "Redundancy · Labor-Saving",
    "causeRetrenchment": "0.5 mo / yr",
    "causeRetrenchmentSub": "Retrenchment · Closure · Disease",
    "tenureModeLabel": "Service tenure input",
    "tenureDates": "Exact Dates",
    "tenureManual": "Years & Months",
    "startDateLabel": "Hire Date",
    "endDateLabel": "Last Working Day",
    "manualYearsLabel": "Full Years",
    "manualMonthsLabel": "Extra Months (0–11)",
    "manual13thMonthsLabel": "Year Months for 13th-Mo",
    "exceptionsSummary": "Bonuses, LWOP & Art. 298 Exceptions",
    "otherBonusesLabel": "Other 13th-Mo / Annual Bonuses (PHP/yr)",
    "otherBonusesHint": "Shares the PHP 90,000/yr TRAIN tax-exempt ceiling with 13th-month pay.",
    "lwopLabel": "Unpaid Leave / LWOP Basic Deduction (PHP)",
    "sepAllowLabel": "Integrated Allowances for Separation Base (PHP/mo)",
    "sepAllowHint": "Fixed allowances integrated into final rate (separation pay only; excluded from PD 851 13th month).",
    "seriousLossesLabel": "Closure due to serious business losses (Art. 298 — ₱0 separation pay)",
    "heroTotalLabel": "Total Estimated Payout",
    "hero13thLabel": "13th Month Pay (PD 851)",
    "heroSepLabel": "Separation Pay (Art. 298–299)",
    "sheetTitle": "Computation Sheet",
    "copySummary": "Copy",
    "exportCsv": "CSV",
    "printSheet": "Print A4",
    "colItem": "Benefit / Tax Component",
    "colBasis": "Statutory Basis",
    "colAmount": "Amount (PHP)",
    "rowBasicEarned": "Calendar-Year Basic Salary Earned",
    "rowLwop": "Less: Unpaid Leave / LWOP",
    "row13thPay": "13th Month Pay (Earned ÷ 12)",
    "rowOtherBonus": "Other Annual Bonuses",
    "row13thExempt": "Tax-Exempt Portion (≤ ₱90,000 cap)",
    "row13thTaxable": "Taxable Excess (> PHP 90,000 cap)",
    "rowSepBase": "Separation Pay Base Rate / mo",
    "rowSepYears": "Credited Service Years",
    "rowSepPay": "Statutory Separation Pay",
    "rowTotalExempt": "Total Tax-Exempt Payout",
    "rowTotalTaxable": "Subject to Income Tax (Bonus > 90k)",
    "rowTotalPayout": "Total Estimated Payout",
    "retractionTitle": "Calculation paused — fix highlighted input",
    "disclaimerText": "For local estimation only — not official legal, HR, or tax advice. Based on Philippine PD 851 (13th Month Pay), Labor Code Arts. 298–299 (0.5 vs 1.0 month/yr, ≥6 months rounded up, 1-month floor), and TRAIN Law RA 10963 / NIRC Sec. 32(B) (PHP 90,000 bonus cap; 100% separation pay exemption for involuntary causes).",
    "rulesTitle": "Philippine Statutory Reference",
    "guideIntro": "Compute Philippine mandatory 13th Month Pay (PD 851, Total Basic Earned ÷ 12) with the PHP 90,000 TRAIN Law tax-exempt ceiling, alongside Labor Code Arts. 298–299 Separation Pay (1.0 vs 0.5 month per year of service, fraction >= 6 months rounded up, 1-month statutory minimum).",
    "guidePrivacy": "100% offline & private: salary figures and dates never leave your device.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online."
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-AU":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-CA":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-GB":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-NZ":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-SG":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-US":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-AT":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-CH":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-BE":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CA":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CH":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"es-MX":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Partilhar resultado","shareCopied":"Resultado e link copiados"},"pt-BR":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"nl-BE":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"tl":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
