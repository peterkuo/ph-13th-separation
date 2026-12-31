# LAW-SPEC: Philippines 13th-Month Pay (PD 851) & Separation Pay (`ph-13th-separation`)

## 1. Metadata & Effective Window
- **App Slug**: `ph-13th-separation`
- **Jurisdiction**: Philippines (PH — DOLE & BIR)
- **Statute / Scheme**: Presidential Decree No. 851 (13th-Month Pay), TRAIN Law NIRC Sec. 32(B)(7)(e) (PHP 90,000 Tax-Exempt Cap), & Labor Code Art. 298–299 (Authorized-Cause Separation Pay)
- **Active Law Window**: `2018-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: PHP (₱); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Department of Labor and Employment (DOLE) | Handbook on Workers' Statutory Monetary Benefits — PD 851 13th-Month Pay & Labor Code Art. 298–299 Separation Pay | https://bwc.dole.gov.ph/ |
| S2 | Bureau of Internal Revenue (BIR) | NIRC Sec. 32(B)(7)(e) (PHP 90,000 13th-Month & Bonus Exemption under RA 10963 TRAIN Law) & Sec. 32(B)(6)(b) (Tax-Exempt Involuntary Separation Pay) | https://www.bir.gov.ph/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyBasicSalaryPhp` | number | `> 0` | `30000` | Monthly basic salary (excluding non-integrated allowances). |
| `monthsWorkedInYear` | number | `0..12` | `12` | Months worked during the calendar year (minimum 1 month for PD 851 entitlement). |
| `otherBonusesPhp` | number | `>= 0` | `0` | Other taxable bonuses sharing the PHP 90,000 annual exemption cap. |
| `separationCause` | enum | `redundancy_lsd` \| `retrenchment_closure_disease` \| `none` | `redundancy_lsd` | Authorized cause under Art. 298/299 (`1.0x` vs `0.5x` per credited year). |
| `serviceYears` | integer | `>= 0` | `4` | Completed full years of service. |
| `extraServiceMonths` | integer | `0..11` | `7` | Remaining months (`>= 6` months rounds up to +1 full credited year). |

### 3.2 Core Statutory Constants (2026)
1. **13th-Month Pay (PD 851, S1)**: `thirteenthMonth = round2((monthlyBasicSalaryPhp * monthsWorkedInYear) / 12)`. Must be paid on or before December 24.
2. **TRAIN Law Tax Exemption Cap (S2)**: Combined 13th-month pay + other benefits are tax-exempt up to **`PHP 90,000`**; `taxableExcess = max(0, thirteenthMonth + otherBonusesPhp - 90000)`.
3. **Authorized-Cause Separation Pay (Labor Code Art. 298–299, S1)**:
   - `creditedYears = serviceYears + (extraServiceMonths >= 6 ? 1 : 0)`.
   - Redundancy / labor-saving devices: `max(monthlyBasicSalaryPhp, monthlyBasicSalaryPhp * 1.0 * creditedYears)`.
   - Retrenchment / closure (not due to serious losses) / disease: `max(monthlyBasicSalaryPhp, monthlyBasicSalaryPhp * 0.5 * creditedYears)`.
   - Involuntary authorized-cause separation pay is **100% tax-exempt** (Sec. 32(B)(6)(b), S2).

### 3.3 Exact Calculation Algorithm
```text
thirteenthMonth = round2((monthlyBasicSalaryPhp * monthsWorkedInYear) / 12)
taxableExcess = round2(max(0, thirteenthMonth + otherBonusesPhp - 90000))
creditedYears = serviceYears + (extraServiceMonths >= 6 ? 1 : 0)
rate = (separationCause == 'redundancy_lsd') ? 1.0 : 0.5
separationPay = (separationCause == 'none') ? 0 : round2(max(monthlyBasicSalaryPhp, monthlyBasicSalaryPhp * rate * creditedYears))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (12 mos @ PHP 30,000 -> 13th-month PHP 30,000, taxable PHP 0)**: `monthlyBasicSalaryPhp=30000, monthsWorkedInYear=12, otherBonusesPhp=0, thirteenthMonth=30000, taxableExcess=0` (S1).
2. **Case 2 (6 mos @ PHP 30,000 -> prorated 13th-month PHP 15,000, taxable PHP 0)**: `monthlyBasicSalaryPhp=30000, monthsWorkedInYear=6, otherBonusesPhp=0, thirteenthMonth=15000, taxableExcess=0` (S1).
3. **Case 3 (12 mos @ PHP 120,000 -> 13th-month PHP 120,000, exempt PHP 90,000, taxable excess PHP 30,000)**: `monthlyBasicSalaryPhp=120000, monthsWorkedInYear=12, otherBonusesPhp=0, thirteenthMonth=120000, taxableExcess=30000` (S2).
4. **Case 4 (Redundancy, PHP 40,000/mo, 4y 7m -> 5 credited yrs -> PHP 200,000 tax-exempt)**: `monthlyBasicSalaryPhp=40000, separationCause=redundancy_lsd, serviceYears=4, extraServiceMonths=7, creditedYears=5, separationPay=200000` (S1).
5. **Case 5 (Retrenchment, PHP 40,000/mo, 4y 6m -> 5 credited yrs -> 0.5x = PHP 100,000 tax-exempt)**: `monthlyBasicSalaryPhp=40000, separationCause=retrenchment_closure_disease, serviceYears=4, extraServiceMonths=6, creditedYears=5, separationPay=100000` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Philippines PD 851 13th-month pay, PHP 90,000 TRAIN exemption cap, and Labor Code Art. 298-299 separation pay rules across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B9 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` and `app.js` matched PD 851, PHP 90,000 cap, Art. 298-299 separation rules, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
