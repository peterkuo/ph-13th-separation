'use strict';

(() => {
  const STORAGE_KEY = 'ph-13th-separation.state.v1';
  const LANG_KEY = 'ph-13th-separation.language';

  const el = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');

  const SAMPLE_STATE = {
    mode: 'both',
    cause: 'redundancy',
    tenureMode: 'dates',
    monthlyBasicCents: 4500000,
    sepAllowanceCents: 0,
    otherBonusesCents: 0,
    lwopDeductionCents: 0,
    startDate: '2021-01-15',
    endDate: '2026-08-31',
    manualYears: 5,
    manualMonths: 7,
    manual13thMonths: 8,
    seriousLosses: false
  };

  let state = loadState();
  let undoSnapshot = null;
  let toastTimer = 0;

  // Track invalid raw user drafts so invalid text stays visible while outputs retract safely.
  const fieldErrors = new Map();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            mode: ['both', '13th', 'separation'].includes(parsed.mode) ? parsed.mode : 'both',
            cause: parsed.cause === 'retrenchment' ? 'retrenchment' : 'redundancy',
            tenureMode: parsed.tenureMode === 'manual' ? 'manual' : 'dates',
            monthlyBasicCents: Number.isFinite(parsed.monthlyBasicCents) ? Math.max(0, Math.round(parsed.monthlyBasicCents)) : 4500000,
            sepAllowanceCents: Number.isFinite(parsed.sepAllowanceCents) ? Math.max(0, Math.round(parsed.sepAllowanceCents)) : 0,
            otherBonusesCents: Number.isFinite(parsed.otherBonusesCents) ? Math.max(0, Math.round(parsed.otherBonusesCents)) : 0,
            lwopDeductionCents: Number.isFinite(parsed.lwopDeductionCents) ? Math.max(0, Math.round(parsed.lwopDeductionCents)) : 0,
            startDate: parseIsoDateUTC(parsed.startDate) ? parsed.startDate : '2021-01-15',
            endDate: parseIsoDateUTC(parsed.endDate) ? parsed.endDate : '2026-08-31',
            manualYears: Number.isFinite(parsed.manualYears) ? Math.min(60, Math.max(0, Math.floor(parsed.manualYears))) : 5,
            manualMonths: Number.isFinite(parsed.manualMonths) ? Math.min(11, Math.max(0, Math.floor(parsed.manualMonths))) : 7,
            manual13thMonths: Number.isFinite(parsed.manual13thMonths) ? Math.min(12, Math.max(0, parsed.manual13thMonths)) : 8,
            seriousLosses: Boolean(parsed.seriousLosses)
          };
        }
      }
    } catch {}
    return { ...SAMPLE_STATE };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function showToast(message, undoHandler = null, durationMs = 4000) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    if (toastUndo) {
      if (typeof undoHandler === 'function') {
        toastUndo.hidden = false;
        toastUndo.onclick = () => {
          undoHandler();
          hideToast();
        };
      } else {
        toastUndo.hidden = true;
        toastUndo.onclick = null;
      }
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, durationMs);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    if (!toast) return;
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }

  function formatInputPhp(cents) {
    if (!cents) return '';
    return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
  }

  function setFieldError(inputId, message) {
    if (message) fieldErrors.set(inputId, message);
    else fieldErrors.delete(inputId);
  }

  function isFieldRelevant(inputId) {
    const show13th = state.mode === 'both' || state.mode === '13th';
    const showSep = state.mode === 'both' || state.mode === 'separation';
    if (inputId === 'startDate' || inputId === 'endDate') return state.tenureMode === 'dates';
    if (inputId === 'manualYears' || inputId === 'manualMonths') return state.tenureMode === 'manual';
    if (inputId === 'manual13thMonths') return state.tenureMode === 'manual' && show13th;
    if (inputId === 'otherBonuses' || inputId === 'lwopDeduction') return show13th;
    if (inputId === 'sepAllowance') return showSep;
    return true;
  }

  function getActiveFieldError() {
    for (const [inputId, msg] of fieldErrors.entries()) {
      if (isFieldRelevant(inputId)) return { inputId, msg };
    }
    return null;
  }

  function syncFieldErrorDom() {
    const managedIds = [
      'monthlySalary', 'otherBonuses', 'lwopDeduction', 'sepAllowance',
      'startDate', 'endDate', 'manualYears', 'manualMonths', 'manual13thMonths'
    ];
    for (const inputId of managedIds) {
      const input = el(inputId);
      if (!input) continue;
      const errId = inputId + 'FieldError';
      const existing = el(errId);
      const msg = isFieldRelevant(inputId) ? fieldErrors.get(inputId) : null;
      if (!msg) {
        existing?.remove();
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-errormessage');
        continue;
      }
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-errormessage', errId);
      const anchor = input.closest('.money-input-wrap') || input;
      if (existing) {
        existing.textContent = msg;
      } else {
        const note = document.createElement('small');
        note.id = errId;
        note.className = 'field-error';
        note.setAttribute('role', 'alert');
        note.textContent = msg;
        anchor.insertAdjacentElement('afterend', note);
      }
    }
  }

  function clearAllFieldErrors() {
    fieldErrors.clear();
    syncFieldErrorDom();
  }

  // Wire single-language [en] safely per R127 (hidden #language kept for contract safety)
  const language = el('language');
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  if (el('version')) el('version').textContent = RELEASE;
  if (language) {
    language.add(new Option('', 'auto'));
    for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));
    language.onchange = () => {
      choice = matchLanguage(language.value);
      try {
        if (choice) localStorage.setItem(LANG_KEY, choice);
        else localStorage.removeItem(LANG_KEY);
      } catch {}
      translate();
    };
  }

  function translate() {
    const code = choice || detectLanguage(navigator.languages, navigator.language);
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    if (language && language.options[0]) {
      language.options[0].textContent = t.auto;
      language.value = choice || 'auto';
      language.setAttribute('aria-label', t.language);
    }
    for (const id of ['help', 'close']) {
      const node = el(id);
      if (node && t[id]) node.setAttribute('aria-label', t[id]);
    }
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key]) node.textContent = t[key];
    }
    const moreApps = el('moreApps');
    if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'ph-13th-separation', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    const metaEl = el('dialogLawMeta');
    if (metaEl && typeof LAW_META !== 'undefined') {
      metaEl.textContent = `Region: ${LAW_META.region} · Tax Year: ${LAW_META.taxYear} · Effective: ${LAW_META.effectiveFrom} · Review Due: ${LAW_META.reviewDue} · Authorities: ${LAW_META.authority}`;
    }
  }

  function updateReviewBanner() {
    const banner = el('lawReviewBanner');
    const text = el('lawReviewText');
    if (!banner || !text) return;
    const overdue = isLawReviewDue(new Date());
    banner.hidden = !overdue;
    if (overdue) {
      text.textContent = messages.en.reviewWarning.replace('{date}', LAW_META.reviewDue);
    }
  }

  function syncInputsFromState() {
    if (!fieldErrors.has('monthlySalary')) el('monthlySalary').value = formatInputPhp(state.monthlyBasicCents);
    if (!fieldErrors.has('otherBonuses')) el('otherBonuses').value = formatInputPhp(state.otherBonusesCents);
    if (!fieldErrors.has('lwopDeduction')) el('lwopDeduction').value = formatInputPhp(state.lwopDeductionCents);
    if (!fieldErrors.has('sepAllowance')) el('sepAllowance').value = formatInputPhp(state.sepAllowanceCents);
    if (!fieldErrors.has('startDate')) el('startDate').value = state.startDate;
    if (!fieldErrors.has('endDate')) el('endDate').value = state.endDate;
    if (!fieldErrors.has('manualYears')) el('manualYears').value = String(state.manualYears);
    if (!fieldErrors.has('manualMonths')) el('manualMonths').value = String(state.manualMonths);
    if (!fieldErrors.has('manual13thMonths')) el('manual13thMonths').value = String(state.manual13thMonths);
    el('seriousLossesToggle').checked = state.seriousLosses;

    for (const btn of document.querySelectorAll('.seg-btn[data-mode]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
    }
    for (const btn of document.querySelectorAll('.cause-btn[data-cause]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.cause === state.cause));
    }
    for (const btn of document.querySelectorAll('.mini-seg-btn[data-tenure]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.tenure === state.tenureMode));
    }
    for (const btn of document.querySelectorAll('.preset-btn[data-preset]')) {
      const presetCents = Number(btn.dataset.preset) * 100;
      btn.setAttribute('aria-pressed', String(!fieldErrors.has('monthlySalary') && state.monthlyBasicCents === presetCents));
    }

    const show13th = state.mode === 'both' || state.mode === '13th';
    const showSep = state.mode === 'both' || state.mode === 'separation';

    el('causeGroup').hidden = !showSep;
    el('datesBox').hidden = state.tenureMode !== 'dates';
    el('manualBox').hidden = state.tenureMode !== 'manual';
    el('manual13thWrap').hidden = !show13th;

    el('otherBonusesWrap').hidden = !show13th;
    el('lwopWrap').hidden = !show13th;
    el('sepAllowanceWrap').hidden = !showSep;
    el('seriousLossesWrap').hidden = !showSep;
  }

  let latestResult = null;

  function renderRetracted(message) {
    latestResult = null;
    const readout = el('tenureReadout');
    readout.classList.add('is-error');
    readout.textContent = message;

    el('retractionCard').hidden = false;
    el('retractionReason').textContent = message;
    el('heroCard').hidden = true;
    el('breakdownCard').hidden = true;

    const strip = el('mobileLiveStrip');
    strip.classList.add('is-error');
    el('mobileStripTotal').textContent = 'Pending';
    el('mobileStripSub').textContent = `${message} →`;

    for (const id of ['copyBtn', 'csvBtn', 'printBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function render() {
    syncFieldErrorDom();
    const activeErr = getActiveFieldError();
    if (activeErr) {
      renderRetracted(activeErr.msg);
      return;
    }

    const res = evaluateBenefits(state);
    if (!res.actionsAllowed || !res.tenure.valid) {
      const msg = res.errorField === 'endDate' || res.errorField === 'startDate'
        ? 'Last working day must be on or after Hire Date.'
        : 'Fix highlighted input before calculating.';
      renderRetracted(msg);
      return;
    }

    latestResult = res;
    el('retractionCard').hidden = true;
    el('heroCard').hidden = false;
    el('breakdownCard').hidden = false;
    el('mobileLiveStrip').classList.remove('is-error');
    for (const id of ['copyBtn', 'csvBtn', 'printBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const { tenure, thirteenth, separation, totals, causeSpec } = res;

    // Tenure readout pill
    const readout = el('tenureReadout');
    readout.classList.remove('is-error');
    const roundTag = tenure.roundedUp ? `≥ 6m rounded up → ${tenure.creditedYears} yrs` : `< 6m → ${tenure.creditedYears} yrs`;
    const ymd = state.tenureMode === 'dates'
      ? `${tenure.years}y ${tenure.months}m ${tenure.days}d`
      : `${tenure.years}y ${tenure.months}m`;
    const proTag = `${tenure.yearMonthsEquivalent.toFixed(2)} mos${tenure.targetYear ? ` in ${tenure.targetYear}` : ''}`;
    if (state.mode === '13th') {
      readout.textContent = tenure.eligible13th
        ? `13th-Month Service: ${proTag} (PD 851 eligible)`
        : `13th-Month Service: ${proTag} (< 1 mo PD 851 minimum)`;
    } else if (state.mode === 'separation') {
      readout.textContent = `Tenure: ${ymd} (${roundTag})`;
    } else {
      readout.textContent = `Tenure: ${ymd} (${roundTag}) · 13th-Mo: ${proTag}`;
    }

    // Hero card
    const heroLabel = state.mode === '13th'
      ? 'Total 13th-Month & Bonus Pool'
      : state.mode === 'separation'
        ? 'Total Statutory Separation Pay'
        : 'Total Estimated Payout';
    el('heroTotalLabel').textContent = heroLabel;
    el('heroTotalOutput').textContent = formatPhp(totals.grossPayoutCents);

    const statusPill = el('heroStatusPill');
    if (totals.taxableExcessCents > 0) {
      statusPill.textContent = `${formatPhp(totals.taxableExcessCents)} Taxable > 90k`;
      statusPill.classList.add('is-warn');
    } else if (totals.grossPayoutCents === 0 && separation.seriousLosses && state.mode !== '13th') {
      statusPill.textContent = 'Art. 298 Loss Closure';
      statusPill.classList.add('is-warn');
    } else {
      statusPill.textContent = '100% Tax-Exempt';
      statusPill.classList.remove('is-warn');
    }

    el('kpi13thBox').hidden = !totals.include13th;
    el('kpiSepBox').hidden = !totals.includeSep;

    el('kpi13thVal').textContent = formatPhp(thirteenth.totalPoolCents);
    el('kpi13thSub').textContent = !tenure.eligible13th
      ? 'Below 1-month PD 851 threshold'
      : thirteenth.taxableExcessCents > 0
        ? `Exempt ${formatPhp(thirteenth.exemptCents)} · Taxable ${formatPhp(thirteenth.taxableExcessCents)}`
        : `${formatPhp(thirteenth.remainingCapCents)} left of ₱90k tax cap`;

    el('kpiSepVal').textContent = formatPhp(separation.payoutCents);
    el('kpiSepSub').textContent = separation.seriousLosses
      ? 'Serious losses closure (Art. 298 exempt)'
      : separation.floorApplied
        ? `1-mo statutory floor (${causeSpec.rateLabel})`
        : `${separation.creditedYears} yrs × ${causeSpec.rateLabel} · Tax-Exempt`;

    // Mobile sticky strip (spell out "Separation" for clarity)
    el('mobileStripTotal').textContent = formatPhp(totals.grossPayoutCents);
    el('mobileStripSub').textContent = state.mode === '13th'
      ? `Exempt ${formatPhp(thirteenth.exemptCents)} · View Breakdown →`
      : state.mode === 'separation'
        ? `${separation.creditedYears} credited yrs (${causeSpec.rateLabel}) · View Breakdown →`
        : `13th ${formatPhp(thirteenth.totalPoolCents)} · Separation ${formatPhp(separation.payoutCents)} · View Breakdown →`;

    // Breakdown table visibility & values
    const show13 = totals.include13th;
    const showSep = totals.includeSep;

    el('trBasicEarned').hidden = !show13;
    el('bBasicEarned').textContent = `${tenure.yearMonthsEquivalent.toFixed(2)} mos`;
    el('vBasicEarned').textContent = formatPhp(thirteenth.rawBasicEarnedCents);

    el('trLwop').hidden = !show13 || thirteenth.lwopDeductionCents <= 0;
    el('vLwop').textContent = `-${formatPhp(thirteenth.lwopDeductionCents)}`;

    el('tr13thPay').hidden = !show13;
    el('b13thPay').textContent = tenure.eligible13th ? 'PD 851 (÷ 12)' : 'PD 851 (< 1 mo)';
    el('v13thPay').textContent = formatPhp(thirteenth.gross13thCents);

    el('trOtherBonus').hidden = !show13 || thirteenth.otherBonusesCents <= 0;
    el('vOtherBonus').textContent = formatPhp(thirteenth.otherBonusesCents);

    el('tr13thExempt').hidden = !show13;
    el('b13thExempt').textContent = 'RA 10963 (≤ ₱90k)';
    el('v13thExempt').textContent = formatPhp(thirteenth.exemptCents);

    el('tr13thTaxable').hidden = !show13;
    el('b13thTaxable').textContent = thirteenth.taxableExcessCents > 0 ? 'Excess above ₱90k' : 'None (within ₱90k)';
    el('v13thTaxable').textContent = formatPhp(thirteenth.taxableExcessCents);

    el('trSepBase').hidden = !showSep;
    el('bSepBase').textContent = state.sepAllowanceCents > 0 ? 'Basic + Allowance' : 'Monthly Basic';
    el('vSepBase').textContent = formatPhp(separation.sepBaseCents);

    el('trSepYears').hidden = !showSep;
    el('bSepYears').textContent = tenure.roundedUp
      ? `≥ 6m rounded up × ${causeSpec.rateLabel}`
      : `< 6m kept × ${causeSpec.rateLabel}`;
    el('vSepYears').textContent = `${separation.creditedYears} yrs`;

    el('trSepPay').hidden = !showSep;
    el('bSepPay').textContent = separation.seriousLosses
      ? 'Art. 298 Loss Closure'
      : separation.floorApplied
        ? '1-mo floor · 100% Exempt'
        : 'NIRC 100% Exempt';
    el('vSepPay').textContent = formatPhp(separation.payoutCents);

    el('trTotalExempt').hidden = !(show13 && showSep);
    el('vTotalExempt').textContent = formatPhp(totals.taxExemptCents);

    el('trTotalTaxable').hidden = !(show13 && showSep) && totals.taxableExcessCents <= 0;
    el('vTotalTaxable').textContent = formatPhp(totals.taxableExcessCents);

    el('bTotalPayout').textContent = state.mode === 'both' ? '13th + Separation' : state.mode === '13th' ? '13th + Bonuses' : 'Separation Pay';
    el('vTotalPayout').textContent = formatPhp(totals.grossPayoutCents);

    el('footCeilingNote').textContent = show13
      ? `RA 10963 ₱90,000 Tax-Exempt Ceiling: ${formatPhp(thirteenth.exemptCents)} used, ${formatPhp(thirteenth.remainingCapCents)} remaining.`
      : 'Scope set to Separation Pay only (switch to "13th + Separation" for Final Pay combined view).';
    el('footLegalNote').textContent = showSep
      ? `${causeSpec.legalBasis} · Separation pay for involuntary authorized causes is 100% income tax-exempt (NIRC Sec. 32(B)(6)(b)).`
      : 'PD 851 mandates 13th-month pay for rank-and-file employees with at least 1 month of service during the calendar year.';
  }

  function switchTab(targetPanelId) {
    const map = [
      { tab: el('tabCalc'), panel: el('panelCalc') },
      { tab: el('tabBreakdown'), panel: el('panelResult') },
      { tab: el('tabRules'), panel: el('panelRules') }
    ];
    for (const item of map) {
      const active = item.panel.id === targetPanelId;
      item.tab.setAttribute('aria-selected', String(active));
      item.panel.classList.toggle('is-active', active);
    }
  }

  el('tabCalc').onclick = () => switchTab('panelCalc');
  el('tabBreakdown').onclick = () => switchTab('panelResult');
  el('tabRules').onclick = () => switchTab('panelRules');
  el('mobileLiveStrip').onclick = () => switchTab('panelResult');

  for (const btn of document.querySelectorAll('.seg-btn[data-mode]')) {
    btn.onclick = () => {
      state.mode = btn.dataset.mode;
      saveState();
      syncInputsFromState();
      render();
    };
  }

  for (const btn of document.querySelectorAll('.cause-btn[data-cause]')) {
    btn.onclick = () => {
      state.cause = btn.dataset.cause;
      saveState();
      syncInputsFromState();
      render();
    };
  }

  for (const btn of document.querySelectorAll('.mini-seg-btn[data-tenure]')) {
    btn.onclick = () => {
      state.tenureMode = btn.dataset.tenure;
      saveState();
      syncInputsFromState();
      render();
    };
  }

  for (const btn of document.querySelectorAll('.preset-btn[data-preset]')) {
    btn.onclick = () => {
      setFieldError('monthlySalary', null);
      state.monthlyBasicCents = Number(btn.dataset.preset) * 100;
      saveState();
      syncInputsFromState();
      render();
    };
  }

  function bindMoneyInput(inputId, stateKey, maxPhp, label) {
    el(inputId).oninput = e => {
      const strict = parsePhpStrict(e.target.value, maxPhp);
      if (strict.status === 'missing') {
        setFieldError(inputId, null);
        state[stateKey] = 0;
        saveState();
      } else if (strict.status === 'ok') {
        setFieldError(inputId, null);
        state[stateKey] = strict.cents;
        saveState();
      } else {
        setFieldError(inputId, strict.status === 'outOfRange'
          ? `${label} must be between ₱0 and ₱${maxPhp.toLocaleString('en-US')}.`
          : `Enter a valid ${label.toLowerCase()} (digits, optional commas, up to 2 decimals).`);
      }
      if (inputId === 'monthlySalary') {
        for (const btn of document.querySelectorAll('.preset-btn[data-preset]')) {
          const presetCents = Number(btn.dataset.preset) * 100;
          btn.setAttribute('aria-pressed', String(!fieldErrors.has('monthlySalary') && state.monthlyBasicCents === presetCents));
        }
      }
      render();
    };
  }

  bindMoneyInput('monthlySalary', 'monthlyBasicCents', 10_000_000, 'Monthly basic salary');
  bindMoneyInput('otherBonuses', 'otherBonusesCents', 120_000_000, 'Other annual bonuses');
  bindMoneyInput('lwopDeduction', 'lwopDeductionCents', 120_000_000, 'LWOP deduction');
  bindMoneyInput('sepAllowance', 'sepAllowanceCents', 10_000_000, 'Integrated allowances');

  function validateDatePair() {
    const startRaw = el('startDate').value;
    const endRaw = el('endDate').value;
    const startOk = Boolean(parseIsoDateUTC(startRaw));
    const endOk = Boolean(parseIsoDateUTC(endRaw));

    if (!startOk) {
      setFieldError('startDate', 'Enter a valid Hire Date (YYYY-MM-DD).');
    } else {
      setFieldError('startDate', null);
    }
    if (!endOk) {
      setFieldError('endDate', 'Enter a valid Last Working Day (YYYY-MM-DD).');
    } else if (startOk && startRaw > endRaw) {
      setFieldError('endDate', '⚠ Hire date must be ≤ last working day.');
    } else {
      setFieldError('endDate', null);
    }

    if (startOk && endOk && startRaw <= endRaw) {
      state.startDate = startRaw;
      state.endDate = endRaw;
      saveState();
    }
    render();
  }

  el('startDate').oninput = validateDatePair;
  el('startDate').onchange = validateDatePair;
  el('endDate').oninput = validateDatePair;
  el('endDate').onchange = validateDatePair;

  function bindIntInput(inputId, stateKey, min, max, label) {
    el(inputId).oninput = e => {
      const raw = String(e.target.value ?? '').trim();
      if (!raw) {
        setFieldError(inputId, null);
        state[stateKey] = 0;
        saveState();
        render();
        return;
      }
      if (!/^\d+$/.test(raw)) {
        setFieldError(inputId, `${label} must be a whole number (${min}–${max}).`);
        render();
        return;
      }
      const val = Number.parseInt(raw, 10);
      if (!Number.isFinite(val) || val < min || val > max) {
        setFieldError(inputId, `${label} must be between ${min} and ${max}.`);
        render();
        return;
      }
      setFieldError(inputId, null);
      state[stateKey] = val;
      saveState();
      render();
    };
  }

  bindIntInput('manualYears', 'manualYears', 0, 60, 'Full years');
  bindIntInput('manualMonths', 'manualMonths', 0, 11, 'Extra months');

  el('manual13thMonths').oninput = e => {
    const raw = String(e.target.value ?? '').trim();
    if (!raw) {
      setFieldError('manual13thMonths', null);
      state.manual13thMonths = 0;
      saveState();
      render();
      return;
    }
    if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) {
      setFieldError('manual13thMonths', 'Enter year months from 0 to 12 (up to 2 decimals).');
      render();
      return;
    }
    const val = Number.parseFloat(raw);
    if (!Number.isFinite(val) || val < 0 || val > 12) {
      setFieldError('manual13thMonths', 'Year months for 13th-month pay must be between 0 and 12.');
      render();
      return;
    }
    setFieldError('manual13thMonths', null);
    state.manual13thMonths = Math.round(val * 100) / 100;
    saveState();
    render();
  };

  el('seriousLossesToggle').onchange = e => {
    state.seriousLosses = e.target.checked;
    saveState();
    render();
  };

  el('sampleBtn').onclick = () => {
    undoSnapshot = { ...state };
    clearAllFieldErrors();
    state = { ...SAMPLE_STATE };
    saveState();
    syncInputsFromState();
    render();
    showToast(messages.en.sampleToast, () => {
      if (!undoSnapshot) return;
      clearAllFieldErrors();
      state = undoSnapshot;
      undoSnapshot = null;
      saveState();
      syncInputsFromState();
      render();
    });
  };

  el('clearBtn').onclick = () => {
    undoSnapshot = { ...state };
    clearAllFieldErrors();
    state = {
      ...state,
      monthlyBasicCents: 0,
      sepAllowanceCents: 0,
      otherBonusesCents: 0,
      lwopDeductionCents: 0,
      manualYears: 0,
      manualMonths: 0,
      manual13thMonths: 0,
      seriousLosses: false
    };
    saveState();
    syncInputsFromState();
    render();
    showToast(messages.en.clearedToast, () => {
      if (!undoSnapshot) return;
      clearAllFieldErrors();
      state = undoSnapshot;
      undoSnapshot = null;
      saveState();
      syncInputsFromState();
      render();
    });
  };

  async function copyText(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? successMsg : messages.en.shareFailed);
    } catch {
      showToast(messages.en.shareFailed);
    }
  }

  el('copyBtn').onclick = () => {
    if (!latestResult || !latestResult.actionsAllowed) return;
    const { thirteenth, separation, totals, causeSpec } = latestResult;
    const lines = ['PH 13th Month & Separation Breakdown (2025-2026)'];
    if (totals.include13th) {
      lines.push(`13th Month Pay (PD 851): ${formatPhp(thirteenth.gross13thCents)}`);
      if (thirteenth.otherBonusesCents > 0) lines.push(`Other Annual Bonuses: ${formatPhp(thirteenth.otherBonusesCents)}`);
      lines.push(`Bonus Pool Tax-Exempt (<= PHP 90k): ${formatPhp(thirteenth.exemptCents)}`);
      if (thirteenth.taxableExcessCents > 0) lines.push(`Bonus Taxable Excess (> PHP 90k): ${formatPhp(thirteenth.taxableExcessCents)}`);
    }
    if (totals.includeSep) {
      lines.push(`Separation Pay (${separation.creditedYears} yrs × ${causeSpec.rateLabel}): ${formatPhp(separation.payoutCents)} [100% Tax-Exempt]`);
    }
    lines.push(`Total Tax-Exempt Payout: ${formatPhp(totals.taxExemptCents)}`);
    lines.push(`Subject to Income Tax: ${formatPhp(totals.taxableExcessCents)}`);
    lines.push(`Total Estimated Payout: ${formatPhp(totals.grossPayoutCents)}`);
    copyText(lines.join('\n'), messages.en.copiedToast);
  };

  el('csvBtn').onclick = () => {
    if (!latestResult || !latestResult.actionsAllowed) return;
    const { tenure, thirteenth, separation, totals, causeSpec } = latestResult;
    const rows = [
      ['Benefit / Tax Component', 'Statutory Basis', 'Amount (PHP)']
    ];
    if (totals.include13th) {
      rows.push(
        ['Calendar-Year Basic Earned', `${tenure.yearMonthsEquivalent.toFixed(2)} mos`, (thirteenth.rawBasicEarnedCents / 100).toFixed(2)],
        ['Less Unpaid Leave / LWOP', 'PD 851 Basic Only', (-thirteenth.lwopDeductionCents / 100).toFixed(2)],
        ['13th Month Pay', 'PD 851 (Earned / 12)', (thirteenth.gross13thCents / 100).toFixed(2)],
        ['Other Annual Bonuses', 'RA 10963 Pool', (thirteenth.otherBonusesCents / 100).toFixed(2)],
        ['Tax-Exempt Portion (<= PHP 90k)', 'RA 10963 Sec. 32(B)(7)(e)', (thirteenth.exemptCents / 100).toFixed(2)],
        ['Taxable Excess (> PHP 90k)', 'TRAIN Graduated Tax', (thirteenth.taxableExcessCents / 100).toFixed(2)]
      );
    }
    if (totals.includeSep) {
      rows.push(
        ['Separation Pay Base Rate / mo', 'Basic + Integrated', (separation.sepBaseCents / 100).toFixed(2)],
        ['Credited Service Years', `${causeSpec.rateLabel} (>=6m rounded up)`, String(separation.creditedYears)],
        ['Statutory Separation Pay', 'Art. 298-299 / NIRC 100% Exempt', (separation.payoutCents / 100).toFixed(2)]
      );
    }
    rows.push(
      ['Total Tax-Exempt Payout', 'NIRC Sec. 32(B)', (totals.taxExemptCents / 100).toFixed(2)],
      ['Subject to Income Tax', 'Bonus > PHP 90,000', (totals.taxableExcessCents / 100).toFixed(2)],
      ['Total Estimated Payout', 'Combined Gross', (totals.grossPayoutCents / 100).toFixed(2)]
    );
    const csvBody = '\uFEFF' + rows.map(r => r.map(sanitizeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([csvBody], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'ph-13th-separation-sheet.csv');
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(messages.en.csvToast);
  };

  el('printBtn').onclick = () => {
    if (!latestResult || !latestResult.actionsAllowed) return;
    window.print();
  };

  el('help').onclick = () => dialog.showModal();

  const shareBtn = el('share');
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
      const title = document.title;
      const summary = url ? `${title} — ${url}` : title;
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share(url ? { title, text: title, url } : { title, text: title });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      copyText(summary, messages.en.shareCopied);
    };
  }

  window.addEventListener('languagechange', () => { if (!choice) translate(); });

  translate();
  updateReviewBanner();
  syncInputsFromState();
  render();
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
