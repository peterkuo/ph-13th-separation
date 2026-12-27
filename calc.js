'use strict';

// Philippines 13th Month Pay (PD 851 & RA 10963 PHP 90,000 tax-exempt cap)
// + Labor Code Statutory Separation Pay (Art. 298-299, 0.5 vs 1.0 mo/yr, >=6m rounded up).
// All monetary amounts use integer centavos (1 PHP = 100 centavos) for zero rounding drift,
// and all calendar date arithmetic uses Date.UTC() to eliminate DST +/-1 day errors.

const LAW_META = Object.freeze({
  region: 'PH',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'DOLE (PD 851, Labor Code Art. 298-299) & BIR (RA 10963 TRAIN Sec. 32(B)(7)(e))',
  officialUrl: 'https://www.dole.gov.ph/'
});

const MAX_MONTHLY_CENTS = 1_000_000_000; // PHP 10,000,000.00 / mo ceiling
const THIRTEENTH_EXEMPT_CAP_CENTS = 9_000_000; // PHP 90,000.00 annual tax-exempt ceiling
const MS_PER_DAY = 86_400_000;

const SEPARATION_CAUSES = Object.freeze({
  redundancy: Object.freeze({
    id: 'redundancy',
    monthsPerYear: 1,
    rateLabel: '1.0 mo / yr',
    legalBasis: 'Labor Code Art. 298 — Redundancy / Installation of Labor-Saving Devices'
  }),
  retrenchment: Object.freeze({
    id: 'retrenchment',
    monthsPerYear: 0.5,
    rateLabel: '0.5 mo / yr',
    legalBasis: 'Labor Code Art. 298-299 — Retrenchment / Non-Loss Closure / Disease'
  })
});

function parseIsoDateUTC(iso) {
  if (typeof iso !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function isLawReviewDue(nowDate = new Date()) {
  const dueDt = parseIsoDateUTC(LAW_META.reviewDue);
  if (!dueDt) return false;
  const todayUtcMs = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate());
  return todayUtcMs > dueDt.getTime();
}

function clampCents(val, max = MAX_MONTHLY_CENTS) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(max, Math.round(n));
}

function parsePhpToCents(raw, maxPhp = MAX_MONTHLY_CENTS / 100) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    return Math.min(Math.round(maxPhp * 100), Math.round(raw * 100));
  }
  const cleaned = String(raw ?? '').replace(/[₱,\s]/g, '').trim();
  if (!cleaned) return 0;
  const val = Number.parseFloat(cleaned);
  if (!Number.isFinite(val) || val <= 0) return 0;
  return Math.min(Math.round(maxPhp * 100), Math.round(val * 100));
}

function formatPhp(cents) {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const pesos = Math.floor(abs / 100);
  const centavos = String(abs % 100).padStart(2, '0');
  const grouped = String(pesos).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}\u20b1${grouped}.${centavos}`;
}

function computeCalendarTenure(startIso, endIso) {
  const startDt = parseIsoDateUTC(startIso);
  const endDt = parseIsoDateUTC(endIso);
  if (!startDt || !endDt || endDt.getTime() < startDt.getTime()) {
    return {
      valid: false,
      totalDays: 0,
      years: 0,
      months: 0,
      days: 0,
      creditedYears: 0,
      roundedUp: false,
      targetYear: null,
      yearDays: 0,
      yearMonthsEquivalent: 0,
      yearFullMonths: 0,
      eligible13th: false
    };
  }

  const startMs = startDt.getTime();
  const endMs = endDt.getTime();
  const totalDays = Math.round((endMs - startMs) / MS_PER_DAY) + 1;

  // Inclusive end (+1 day) yields exact calendar Y/M/D (e.g., Jan 15 -> Jul 14 = 6m 0d)
  const endPlusOne = new Date(endMs + MS_PER_DAY);
  let years = endPlusOne.getUTCFullYear() - startDt.getUTCFullYear();
  let months = endPlusOne.getUTCMonth() - startDt.getUTCMonth();
  let days = endPlusOne.getUTCDate() - startDt.getUTCDate();
  if (days < 0) {
    const prevMonthLastDay = new Date(Date.UTC(endPlusOne.getUTCFullYear(), endPlusOne.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const roundedUp = months >= 6;
  const creditedYears = roundedUp ? years + 1 : years;

  // Pro-rata 13th-month calendar year coverage within endDt's calendar year
  const targetYear = endDt.getUTCFullYear();
  const jan1Ms = Date.UTC(targetYear, 0, 1);
  const effStartMs = Math.max(startMs, jan1Ms);
  const yearDays = Math.round((endMs - effStartMs) / MS_PER_DAY) + 1;

  let yearMonthsEquivalent = 0;
  let yearFullMonths = 0;
  const monthSlices = [];
  for (let m = 0; m < 12; m++) {
    const mStartMs = Date.UTC(targetYear, m, 1);
    const daysInMonth = new Date(Date.UTC(targetYear, m + 1, 0)).getUTCDate();
    const mEndMs = Date.UTC(targetYear, m, daysInMonth);
    if (effStartMs <= mEndMs && endMs >= mStartMs) {
      const oStart = Math.max(effStartMs, mStartMs);
      const oEnd = Math.min(endMs, mEndMs);
      const workedDays = Math.round((oEnd - oStart) / MS_PER_DAY) + 1;
      const isFull = workedDays === daysInMonth;
      if (isFull) yearFullMonths += 1;
      yearMonthsEquivalent += workedDays / daysInMonth;
      monthSlices.push({ workedDays, daysInMonth, isFull });
    }
  }

  // PD 851 requires at least 1 month of service during the calendar year
  const eligible13th = yearMonthsEquivalent >= 1 || yearDays >= 30;

  return {
    valid: true,
    totalDays,
    years,
    months,
    days,
    creditedYears,
    roundedUp,
    targetYear,
    yearDays,
    yearMonthsEquivalent,
    yearFullMonths,
    monthSlices,
    eligible13th
  };
}

function normalizeInput(input = {}) {
  const mode = ['both', '13th', 'separation'].includes(input.mode) ? input.mode : 'both';
  const cause = input.cause === 'retrenchment' ? 'retrenchment' : 'redundancy';
  const tenureMode = input.tenureMode === 'manual' ? 'manual' : 'dates';

  const monthlyBasicCents = clampCents(input.monthlyBasicCents);
  const sepAllowanceCents = clampCents(input.sepAllowanceCents);
  const otherBonusesCents = clampCents(input.otherBonusesCents, MAX_MONTHLY_CENTS * 12);
  const lwopDeductionCents = clampCents(input.lwopDeductionCents, MAX_MONTHLY_CENTS * 12);

  const startDate = parseIsoDateUTC(input.startDate) ? input.startDate : '2021-01-15';
  const endDate = parseIsoDateUTC(input.endDate) ? input.endDate : '2026-08-31';

  const manualYearsRaw = Number(input.manualYears);
  const manualYears = Number.isFinite(manualYearsRaw) ? Math.min(60, Math.max(0, Math.floor(manualYearsRaw))) : 5;
  const manualMonthsRaw = Number(input.manualMonths);
  const manualMonths = Number.isFinite(manualMonthsRaw) ? Math.min(11, Math.max(0, Math.floor(manualMonthsRaw))) : 7;
  const manual13thMonthsRaw = Number(input.manual13thMonths);
  const manual13thMonths = Number.isFinite(manual13thMonthsRaw)
    ? Math.min(12, Math.max(0, Math.round(manual13thMonthsRaw * 100) / 100))
    : 8;

  const seriousLosses = Boolean(input.seriousLosses);

  return {
    mode,
    cause,
    tenureMode,
    monthlyBasicCents,
    sepAllowanceCents,
    otherBonusesCents,
    lwopDeductionCents,
    startDate,
    endDate,
    manualYears,
    manualMonths,
    manual13thMonths,
    seriousLosses
  };
}

function evaluateBenefits(rawInput = {}) {
  const cfg = normalizeInput(rawInput);
  const causeSpec = SEPARATION_CAUSES[cfg.cause];

  let tenureValid = true;
  let years = cfg.manualYears;
  let months = cfg.manualMonths;
  let days = 0;
  let creditedYears = cfg.manualMonths >= 6 ? cfg.manualYears + 1 : cfg.manualYears;
  let roundedUp = cfg.manualMonths >= 6;
  let targetYear = null;
  let yearMonthsEquivalent = cfg.manual13thMonths;
  let eligible13th = cfg.manual13thMonths >= 1;
  let rawBasicEarnedCents = Math.round(cfg.monthlyBasicCents * cfg.manual13thMonths);

  if (cfg.tenureMode === 'dates') {
    const cal = computeCalendarTenure(cfg.startDate, cfg.endDate);
    tenureValid = cal.valid;
    years = cal.years;
    months = cal.months;
    days = cal.days;
    creditedYears = cal.creditedYears;
    roundedUp = cal.roundedUp;
    targetYear = cal.targetYear;
    yearMonthsEquivalent = cal.yearMonthsEquivalent;
    eligible13th = cal.eligible13th;

    if (cal.valid) {
      rawBasicEarnedCents = 0;
      for (const s of cal.monthSlices) {
        if (s.isFull) {
          rawBasicEarnedCents += cfg.monthlyBasicCents;
        } else {
          rawBasicEarnedCents += Math.round((cfg.monthlyBasicCents * s.workedDays) / s.daysInMonth);
        }
      }
    } else {
      rawBasicEarnedCents = 0;
    }
  }

  // 13th Month Pay (PD 851) & PHP 90,000 TRAIN Ceiling (RA 10963)
  const netBasicEarnedCents = Math.max(0, rawBasicEarnedCents - cfg.lwopDeductionCents);
  const gross13thCents = (tenureValid && eligible13th && cfg.monthlyBasicCents > 0)
    ? Math.round(netBasicEarnedCents / 12)
    : 0;
  const totalBonusPoolCents = gross13thCents + cfg.otherBonusesCents;
  const exempt13thPoolCents = Math.min(THIRTEENTH_EXEMPT_CAP_CENTS, totalBonusPoolCents);
  const taxable13thExcessCents = Math.max(0, totalBonusPoolCents - THIRTEENTH_EXEMPT_CAP_CENTS);
  const remainingCapCents = Math.max(0, THIRTEENTH_EXEMPT_CAP_CENTS - totalBonusPoolCents);

  // Separation Pay (Labor Code Art. 298-299) & NIRC Sec. 32(B)(6)(b) 100% exemption
  const sepBaseCents = cfg.monthlyBasicCents + cfg.sepAllowanceCents;
  let computedSepCents = 0;
  let floorCents = 0;
  let floorApplied = false;
  let separationPayCents = 0;

  if (tenureValid && sepBaseCents > 0 && !cfg.seriousLosses) {
    computedSepCents = cfg.cause === 'redundancy'
      ? sepBaseCents * creditedYears
      : Math.round((sepBaseCents * creditedYears) / 2);
    floorCents = sepBaseCents; // Statutory minimum: at least 1 month pay
    separationPayCents = Math.max(floorCents, computedSepCents);
    floorApplied = computedSepCents < floorCents;
  }

  const include13th = cfg.mode === 'both' || cfg.mode === '13th';
  const includeSep = cfg.mode === 'both' || cfg.mode === 'separation';

  const active13thTotalCents = include13th ? totalBonusPoolCents : 0;
  const active13thExemptCents = include13th ? exempt13thPoolCents : 0;
  const active13thTaxableCents = include13th ? taxable13thExcessCents : 0;
  const activeSepCents = includeSep ? separationPayCents : 0;

  const totalGrossPayoutCents = active13thTotalCents + activeSepCents;
  const totalTaxExemptCents = active13thExemptCents + activeSepCents;
  const totalTaxableExcessCents = active13thTaxableCents;

  return {
    config: cfg,
    causeSpec,
    tenure: {
      valid: tenureValid,
      years,
      months,
      days,
      creditedYears,
      roundedUp,
      targetYear,
      yearMonthsEquivalent,
      eligible13th
    },
    thirteenth: {
      rawBasicEarnedCents,
      lwopDeductionCents: cfg.lwopDeductionCents,
      netBasicEarnedCents,
      gross13thCents,
      otherBonusesCents: cfg.otherBonusesCents,
      totalPoolCents: totalBonusPoolCents,
      exemptCents: exempt13thPoolCents,
      taxableExcessCents: taxable13thExcessCents,
      remainingCapCents
    },
    separation: {
      sepBaseCents,
      creditedYears,
      monthsPerYear: causeSpec.monthsPerYear,
      computedCents: computedSepCents,
      floorCents,
      floorApplied,
      seriousLosses: cfg.seriousLosses,
      payoutCents: separationPayCents,
      taxExemptCents: separationPayCents
    },
    totals: {
      include13th,
      includeSep,
      grossPayoutCents: totalGrossPayoutCents,
      taxExemptCents: totalTaxExemptCents,
      taxableExcessCents: totalTaxableExcessCents
    }
  };
}

function sanitizeCsvCell(val) {
  const str = String(val ?? '');
  const escaped = /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
  if (/[",\n\r]/.test(escaped)) {
    return '"' + escaped.replaceAll('"', '""') + '"';
  }
  return escaped;
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    THIRTEENTH_EXEMPT_CAP_CENTS,
    SEPARATION_CAUSES,
    parseIsoDateUTC,
    isLawReviewDue,
    parsePhpToCents,
    formatPhp,
    computeCalendarTenure,
    evaluateBenefits,
    sanitizeCsvCell
  };
}
