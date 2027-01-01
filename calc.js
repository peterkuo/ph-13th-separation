'use strict';

// Philippines 13th Month Pay (PD 851 & RA 10963 PHP 90,000 tax-exempt cap)
// + Labor Code Statutory Separation Pay (Art. 298-299, 0.5 vs 1.0 mo/yr, >=6m rounded up).
// Powered by the compiled calculator-kit deterministic BigInt DAG engine (R236 self-contained).

const _Kit = typeof module !== 'undefined' && typeof require === 'function'
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _Descriptor = typeof module !== 'undefined' && typeof require === 'function'
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_Kit || !_Descriptor) {
  throw new Error('Missing CalculatorKit or CalculatorDescriptor runtime bundle.');
}

const ENGINE = _Kit.createCalculatorEngine(_Descriptor);
const PARAMS = _Descriptor.params.ph2026;

const LAW_META = Object.freeze({
  region: _Descriptor.LAW_META.region,
  taxYear: _Descriptor.LAW_META.taxYear,
  effectiveFrom: _Descriptor.LAW_META.effectiveFrom,
  reviewDue: _Descriptor.LAW_META.reviewDue,
  authority: _Descriptor.LAW_META.authority,
  officialUrl: _Descriptor.LAW_META.officialUrl
});

const MAX_MONTHLY_CENTS = Number(PARAMS.maxMonthlyCents); // PHP 10,000,000.00 / mo ceiling
const THIRTEENTH_EXEMPT_CAP_CENTS = Number(PARAMS.thirteenthExemptCapCents); // PHP 90,000.00 annual cap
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
  const res = _Kit.parseStrictIsoDate(iso);
  if (res.status !== 'ok') return null;
  return new Date(Date.UTC(res.value.year, res.value.month - 1, res.value.day));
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

function stripPesoPrefix(raw) {
  return String(raw ?? '').trim().replace(/^₱\s*/u, '').trim();
}

function parsePhpStrict(raw, maxPhp = MAX_MONTHLY_CENTS / 100) {
  const cleaned = stripPesoPrefix(raw);
  if (!cleaned) return { status: 'missing', cents: 0, reason: 'empty' };
  const maxCentsBig = BigInt(Math.round(maxPhp * 100));
  const parsed = _Kit.parseStrictInputNumber(cleaned, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: true,
    signed: false,
    min: 0n,
    max: maxCentsBig
  });
  if (parsed.status !== 'ok') {
    return { status: parsed.status, cents: null, reason: parsed.reason };
  }
  return { status: 'ok', cents: _Kit.toSafeIntegerOrThrow(parsed.value), reason: null };
}

function parsePhpToCents(raw, maxPhp = MAX_MONTHLY_CENTS / 100) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    return Math.min(Math.round(maxPhp * 100), Math.round(raw * 100));
  }
  const strict = parsePhpStrict(raw, maxPhp);
  if (strict.status === 'ok') return strict.cents;
  return 0;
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

function centsToDecimalString(cents) {
  return _Kit.formatMinorToDecimalString(BigInt(Math.max(0, Math.round(cents))), 2, '.');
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
      monthSlices: [],
      eligible13th: false
    };
  }

  const startMs = startDt.getTime();
  const endMs = endDt.getTime();
  const totalDays = Math.round((endMs - startMs) / MS_PER_DAY) + 1;

  // Inclusive end (+1 day) yields exact calendar Y/M/D (e.g., Jan 15 -> Jul 14 = 6m 0d,
  // and leap anniversary 2020-02-29 -> 2025-02-28 = 5y 0m 0d).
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

function toNum(v) {
  return typeof v === 'bigint' ? _Kit.toSafeIntegerOrThrow(v) : Number(v ?? 0);
}

function evaluateBenefits(rawInput = {}, options = {}) {
  const cfg = normalizeInput(rawInput);
  const causeSpec = SEPARATION_CAUSES[cfg.cause];

  let tenureValid = true;
  let years = cfg.manualYears;
  let months = cfg.manualMonths;
  let days = 0;
  let targetYear = null;
  let yearMonthsEquivalent = cfg.manual13thMonths;
  let calRawBasicBig = 0n;
  let calEligibleFlag = 'auto';

  if (cfg.tenureMode === 'dates') {
    const cal = computeCalendarTenure(cfg.startDate, cfg.endDate);
    tenureValid = cal.valid;
    years = cal.years;
    months = cal.months;
    days = cal.days;
    targetYear = cal.targetYear;
    yearMonthsEquivalent = cal.yearMonthsEquivalent;
    calEligibleFlag = cal.eligible13th ? 'true' : 'false';

    if (cal.valid) {
      const basicBig = BigInt(cfg.monthlyBasicCents);
      for (const s of cal.monthSlices) {
        if (s.isFull) {
          calRawBasicBig += basicBig;
        } else {
          calRawBasicBig += _Kit.divRoundBigInt(basicBig * BigInt(s.workedDays), BigInt(s.daysInMonth), 'HALF_UP');
        }
      }
    }
  }

  const manual13thHundredths = Math.round(cfg.manual13thMonths * 100);
  const engineInputs = {
    mode: cfg.mode,
    cause: cfg.cause,
    tenureMode: cfg.tenureMode,
    monthlyBasic: centsToDecimalString(cfg.monthlyBasicCents),
    sepAllowance: centsToDecimalString(cfg.sepAllowanceCents),
    otherBonuses: centsToDecimalString(cfg.otherBonusesCents),
    lwopDeduction: centsToDecimalString(cfg.lwopDeductionCents),
    startDate: cfg.startDate,
    endDate: cfg.endDate,
    serviceYears: String(years),
    extraServiceMonths: String(months),
    monthsWorked13th: _Kit.formatMinorToDecimalString(BigInt(manual13thHundredths), 2, '.'),
    seriousLosses: cfg.seriousLosses,
    calendarRawBasicOverride: cfg.tenureMode === 'dates' ? 'on' : 'off',
    calendarRawBasicCents: calRawBasicBig.toString(),
    calendarEligible13th: cfg.tenureMode === 'dates' ? calEligibleFlag : 'auto'
  };

  const engineRes = ENGINE.evaluate(engineInputs, options.evaluationDate ? { evaluationDate: options.evaluationDate } : {});
  const out = engineRes.snapshot ? engineRes.snapshot.outputs : null;

  const include13th = cfg.mode === 'both' || cfg.mode === '13th';
  const includeSep = cfg.mode === 'both' || cfg.mode === 'separation';

  const roundedUp = out ? Boolean(out.roundedUp) : false;
  const creditedYears = out ? toNum(out.creditedYears) : 0;
  const eligible13th = out ? Boolean(out.eligible13th) : false;

  const rawBasicEarnedCents = out ? toNum(out.rawBasicEarnedCents) : 0;
  const netBasicEarnedCents = out ? toNum(out.netBasicEarnedCents) : 0;
  const gross13thCents = out ? toNum(out.gross13thCents) : 0;
  const totalBonusPoolCents = out ? toNum(out.totalBonusPoolCents) : 0;
  const exempt13thPoolCents = out ? toNum(out.exempt13thPoolCents) : 0;
  const taxable13thExcessCents = out ? toNum(out.taxable13thExcessCents) : 0;
  const remainingCapCents = out ? toNum(out.remainingCapCents) : 0;

  const sepBaseCents = out ? toNum(out.sepBaseCents) : (cfg.monthlyBasicCents + cfg.sepAllowanceCents);
  const computedSepCents = out ? toNum(out.computedSepCents) : 0;
  const floorCents = out ? toNum(out.floorCents) : 0;
  const floorApplied = out ? Boolean(out.floorApplied) : false;
  const separationPayCents = out ? toNum(out.separationPayCents) : 0;

  const totalGrossPayoutCents = out ? toNum(out.totalGrossPayoutCents) : 0;
  const totalTaxExemptCents = out ? toNum(out.totalTaxExemptCents) : 0;
  const totalTaxableExcessCents = out ? toNum(out.totalTaxableExcessCents) : 0;

  return {
    actionsAllowed: engineRes.actionsAllowed,
    status: engineRes.status,
    errorField: engineRes.errorField,
    reason: engineRes.reason,
    ruleSetId: engineRes.ruleSetId,
    snapshot: engineRes.snapshot,
    config: cfg,
    causeSpec,
    tenure: {
      valid: tenureValid && engineRes.actionsAllowed,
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
  return _Kit.formatCsvCell({ kind: 'text', value: String(val ?? '') });
}

if (typeof module !== 'undefined') {
  module.exports = {
    ENGINE,
    DESCRIPTOR: _Descriptor,
    LAW_META,
    THIRTEENTH_EXEMPT_CAP_CENTS,
    SEPARATION_CAUSES,
    parseIsoDateUTC,
    isLawReviewDue,
    parsePhpStrict,
    parsePhpToCents,
    formatPhp,
    computeCalendarTenure,
    evaluateBenefits,
    sanitizeCsvCell
  };
}
