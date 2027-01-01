'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ph-13th-separation",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PH",
    "jurisdiction": "PH-National",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "DOLE (PD 851, Labor Code Art. 298-299) & BIR (RA 10963 TRAIN Sec. 32(B)(7)(e))",
    "officialUrl": "https://bwc.dole.gov.ph/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Manila",
    "sources": [
      "Presidential Decree No. 851 (13th-Month Pay) — DOLE Handbook on Workers' Statutory Monetary Benefits (https://bwc.dole.gov.ph/)",
      "RA 10963 TRAIN Law, NIRC Sec. 32(B)(7)(e) (PHP 90,000 bonus exemption cap) & Sec. 32(B)(6)(b) (tax-exempt involuntary separation pay) (https://www.bir.gov.ph/)",
      "Labor Code of the Philippines Arts. 298-299 (Authorized-Cause Separation Pay: 1.0 vs 0.5 mo/yr, >=6m rounded up, 1-month floor, serious losses exemption)"
    ],
    "exclusions": [
      "Non-integrated allowances are excluded from PD 851 13th-month basic salary",
      "Just-cause terminations and voluntary resignations without CBA stipulation are excluded",
      "Amounts shown before income tax withholding on bonus excess above PHP 90,000"
    ],
    "assumptions": [
      "All PHP amounts use exact integer centavos (1 PHP = 100 centavos) with HALF_UP rounding",
      "Exact date mode sums UTC calendar-month day fractions within the exit calendar year",
      "Authorized-cause separation pay rounds >= 6 extra months up +1 year with a 1-month statutory minimum floor unless closed due to serious business losses"
    ]
  },
  "ruleSets": [
    {
      "id": "ph-pd851-train-2018-2026",
      "from": "2018-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ph2026"
    }
  ],
  "format": {
    "currency": "PHP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "both",
        "13th",
        "separation"
      ],
      "default": "both",
      "privacy": "public",
      "required": true
    },
    {
      "id": "cause",
      "type": "enum",
      "options": [
        "redundancy",
        "retrenchment",
        "none"
      ],
      "default": "redundancy",
      "privacy": "public",
      "required": true
    },
    {
      "id": "tenureMode",
      "type": "enum",
      "options": [
        "dates",
        "manual"
      ],
      "default": "dates",
      "privacy": "public",
      "required": true
    },
    {
      "id": "monthlyBasic",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "45000.00",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sepAllowance",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": false
    },
    {
      "id": "otherBonuses",
      "type": "money",
      "min": "0",
      "max": "12000000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": false
    },
    {
      "id": "lwopDeduction",
      "type": "money",
      "min": "0",
      "max": "12000000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": false
    },
    {
      "id": "startDate",
      "type": "date",
      "default": "2021-01-15",
      "privacy": "private",
      "required": true
    },
    {
      "id": "endDate",
      "type": "date",
      "default": "2026-08-31",
      "privacy": "private",
      "required": true
    },
    {
      "id": "serviceYears",
      "type": "integer",
      "min": "0",
      "max": "60",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraServiceMonths",
      "type": "integer",
      "min": "0",
      "max": "11",
      "default": "7",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthsWorked13th",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "1200",
      "default": "8",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "seriousLosses",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "calendarRawBasicOverride",
      "type": "enum",
      "options": [
        "off",
        "on"
      ],
      "default": "off",
      "privacy": "public",
      "required": false
    },
    {
      "id": "calendarRawBasicCents",
      "type": "integer",
      "min": "0",
      "max": "12000000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "calendarEligible13th",
      "type": "enum",
      "options": [
        "auto",
        "true",
        "false"
      ],
      "default": "auto",
      "privacy": "public",
      "required": false
    }
  ],
  "params": {
    "ph2026": {
      "maxMonthlyCents": "1000000000",
      "maxAnnualCents": "12000000000",
      "thirteenthExemptCapCents": "9000000",
      "maxServiceYears": "60",
      "maxExtraMonths": "11",
      "maxMonths13thHundredths": "1200",
      "pd851MinMonthsHundredths": "100",
      "sepRoundUpMonths": "6",
      "causeRatesHalf": {
        "redundancy": {
          "halfMultiplier": "2"
        },
        "retrenchment": {
          "halfMultiplier": "1"
        },
        "none": {
          "halfMultiplier": "0"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "isDatesMode",
      "op": "logic.eq",
      "args": [
        "$in.tenureMode",
        {
          "literal": "dates"
        }
      ]
    },
    {
      "id": "isModeBoth",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "both"
        }
      ]
    },
    {
      "id": "isMode13th",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "13th"
        }
      ]
    },
    {
      "id": "isModeSep",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "separation"
        }
      ]
    },
    {
      "id": "include13th",
      "op": "logic.or",
      "args": [
        "$n.isModeBoth",
        "$n.isMode13th"
      ]
    },
    {
      "id": "includeSep",
      "op": "logic.or",
      "args": [
        "$n.isModeBoth",
        "$n.isModeSep"
      ]
    },
    {
      "id": "rawDateSpan",
      "op": "date.days",
      "args": [
        "$in.startDate",
        "$in.endDate"
      ],
      "includeStart": true,
      "includeEnd": true,
      "errorField": "endDate"
    },
    {
      "id": "activeDateSpanGuard",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.rawDateSpan.activeDays",
        {
          "int": "1"
        }
      ],
      "errorField": "endDate"
    },
    {
      "id": "checkedMonthlyBasic",
      "op": "round.clamp",
      "args": [
        "$in.monthlyBasic"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyCents",
      "errorField": "monthlyBasic"
    },
    {
      "id": "checkedSepAllowance",
      "op": "round.clamp",
      "args": [
        "$in.sepAllowance"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyCents",
      "errorField": "sepAllowance"
    },
    {
      "id": "checkedOtherBonuses",
      "op": "round.clamp",
      "args": [
        "$in.otherBonuses"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualCents",
      "errorField": "otherBonuses"
    },
    {
      "id": "checkedLwop",
      "op": "round.clamp",
      "args": [
        "$in.lwopDeduction"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualCents",
      "errorField": "lwopDeduction"
    },
    {
      "id": "checkedServiceYears",
      "op": "round.clamp",
      "args": [
        "$in.serviceYears"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxServiceYears",
      "errorField": "serviceYears"
    },
    {
      "id": "checkedExtraMonths",
      "op": "round.clamp",
      "args": [
        "$in.extraServiceMonths"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraMonths",
      "errorField": "extraServiceMonths"
    },
    {
      "id": "checkedMonths13th",
      "op": "round.clamp",
      "args": [
        "$in.monthsWorked13th"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonths13thHundredths",
      "errorField": "monthsWorked13th"
    },
    {
      "id": "checkedCalRawBasic",
      "op": "round.clamp",
      "args": [
        "$in.calendarRawBasicCents"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualCents",
      "errorField": "calendarRawBasicCents"
    },
    {
      "id": "useCalRawBasic",
      "op": "logic.eq",
      "args": [
        "$in.calendarRawBasicOverride",
        {
          "literal": "on"
        }
      ]
    },
    {
      "id": "calEligIsAuto",
      "op": "logic.eq",
      "args": [
        "$in.calendarEligible13th",
        {
          "literal": "auto"
        }
      ]
    },
    {
      "id": "calEligIsTrue",
      "op": "logic.eq",
      "args": [
        "$in.calendarEligible13th",
        {
          "literal": "true"
        }
      ]
    },
    {
      "id": "formulaEligible13th",
      "op": "logic.gte",
      "args": [
        "$n.checkedMonths13th",
        "$p.pd851MinMonthsHundredths"
      ]
    },
    {
      "id": "eligible13th",
      "op": "logic.if",
      "args": [
        "$n.calEligIsAuto",
        "$n.formulaEligible13th",
        "$n.calEligIsTrue"
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "formulaBasicEarnedCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedMonthlyBasic",
        "$n.checkedMonths13th",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawBasicEarnedCents",
      "op": "logic.if",
      "args": [
        "$n.useCalRawBasic",
        "$n.checkedCalRawBasic",
        "$n.formulaBasicEarnedCents"
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "netBasicMinusLwop",
      "op": "math.sub",
      "args": [
        "$n.rawBasicEarnedCents",
        "$n.checkedLwop"
      ]
    },
    {
      "id": "netBasicEarnedCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.netBasicMinusLwop"
      ]
    },
    {
      "id": "rawGross13thCents",
      "op": "math.divRound",
      "args": [
        "$n.netBasicEarnedCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasMonthlyBasic",
      "op": "logic.gt",
      "args": [
        "$n.checkedMonthlyBasic",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gross13thEligGate",
      "op": "logic.if",
      "args": [
        "$n.eligible13th",
        "$n.rawGross13thCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gross13thCents",
      "op": "logic.if",
      "args": [
        "$n.hasMonthlyBasic",
        "$n.gross13thEligGate",
        {
          "int": "0"
        }
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "totalBonusPoolCents",
      "op": "math.add",
      "args": [
        "$n.gross13thCents",
        "$n.checkedOtherBonuses"
      ]
    },
    {
      "id": "exempt13thPoolCents",
      "op": "math.min",
      "args": [
        "$p.thirteenthExemptCapCents",
        "$n.totalBonusPoolCents"
      ]
    },
    {
      "id": "rawTaxableExcess",
      "op": "math.sub",
      "args": [
        "$n.totalBonusPoolCents",
        "$p.thirteenthExemptCapCents"
      ]
    },
    {
      "id": "taxable13thExcessCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawTaxableExcess"
      ]
    },
    {
      "id": "rawRemainingCap",
      "op": "math.sub",
      "args": [
        "$p.thirteenthExemptCapCents",
        "$n.totalBonusPoolCents"
      ]
    },
    {
      "id": "remainingCapCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawRemainingCap"
      ]
    },
    {
      "id": "roundedUp",
      "op": "logic.gte",
      "args": [
        "$n.checkedExtraMonths",
        "$p.sepRoundUpMonths"
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "creditedYearsPlus1",
      "op": "math.add",
      "args": [
        "$n.checkedServiceYears",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "creditedYears",
      "op": "logic.if",
      "args": [
        "$n.roundedUp",
        "$n.creditedYearsPlus1",
        "$n.checkedServiceYears"
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "sepBaseCents",
      "op": "math.add",
      "args": [
        "$n.checkedMonthlyBasic",
        "$n.checkedSepAllowance"
      ]
    },
    {
      "id": "causeHalfMult",
      "op": "lookup.exact",
      "args": [
        "$p.causeRatesHalf",
        "$in.cause"
      ],
      "field": "halfMultiplier"
    },
    {
      "id": "isCauseActive",
      "op": "logic.gt",
      "args": [
        "$n.causeHalfMult",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasSepBase",
      "op": "logic.gt",
      "args": [
        "$n.sepBaseCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "notSeriousLosses",
      "op": "logic.not",
      "args": [
        "$in.seriousLosses"
      ]
    },
    {
      "id": "sepEligible",
      "op": "logic.and",
      "args": [
        "$n.isCauseActive",
        "$n.hasSepBase",
        "$n.notSeriousLosses"
      ]
    },
    {
      "id": "sepScaledNum",
      "op": "math.mul",
      "args": [
        "$n.sepBaseCents",
        "$n.creditedYears"
      ]
    },
    {
      "id": "computedSepRawCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.sepScaledNum",
        "$n.causeHalfMult",
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "computedSepCents",
      "op": "logic.if",
      "args": [
        "$n.sepEligible",
        "$n.computedSepRawCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "floorCents",
      "op": "logic.if",
      "args": [
        "$n.sepEligible",
        "$n.sepBaseCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawSepWithFloor",
      "op": "math.max",
      "args": [
        "$n.sepBaseCents",
        "$n.computedSepCents"
      ]
    },
    {
      "id": "floorAppliedRaw",
      "op": "logic.lt",
      "args": [
        "$n.computedSepCents",
        "$n.sepBaseCents"
      ]
    },
    {
      "id": "separationPayCents",
      "op": "logic.if",
      "args": [
        "$n.sepEligible",
        "$n.rawSepWithFloor",
        {
          "int": "0"
        }
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "floorApplied",
      "op": "logic.if",
      "args": [
        "$n.sepEligible",
        "$n.floorAppliedRaw",
        false
      ]
    },
    {
      "id": "active13thTotalCents",
      "op": "logic.if",
      "args": [
        "$n.include13th",
        "$n.totalBonusPoolCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "active13thExemptCents",
      "op": "logic.if",
      "args": [
        "$n.include13th",
        "$n.exempt13thPoolCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "active13thTaxableCents",
      "op": "logic.if",
      "args": [
        "$n.include13th",
        "$n.taxable13thExcessCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "activeSepCents",
      "op": "logic.if",
      "args": [
        "$n.includeSep",
        "$n.separationPayCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "totalGrossPayoutCents",
      "op": "math.add",
      "args": [
        "$n.active13thTotalCents",
        "$n.activeSepCents"
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "totalTaxExemptCents",
      "op": "math.add",
      "args": [
        "$n.active13thExemptCents",
        "$n.activeSepCents"
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    },
    {
      "id": "totalTaxableExcessCents",
      "op": "logic.if",
      "args": [
        "$n.include13th",
        "$n.taxable13thExcessCents",
        {
          "int": "0"
        }
      ],
      "requires": [
        "$n.activeDateSpanGuard"
      ]
    }
  ],
  "outputs": [
    {
      "id": "eligible13th",
      "ref": "$n.eligible13th",
      "type": "boolean"
    },
    {
      "id": "rawBasicEarnedCents",
      "ref": "$n.rawBasicEarnedCents",
      "type": "money"
    },
    {
      "id": "netBasicEarnedCents",
      "ref": "$n.netBasicEarnedCents",
      "type": "money"
    },
    {
      "id": "gross13thCents",
      "ref": "$n.gross13thCents",
      "type": "money"
    },
    {
      "id": "totalBonusPoolCents",
      "ref": "$n.totalBonusPoolCents",
      "type": "money"
    },
    {
      "id": "exempt13thPoolCents",
      "ref": "$n.exempt13thPoolCents",
      "type": "money"
    },
    {
      "id": "taxable13thExcessCents",
      "ref": "$n.taxable13thExcessCents",
      "type": "money"
    },
    {
      "id": "remainingCapCents",
      "ref": "$n.remainingCapCents",
      "type": "money"
    },
    {
      "id": "roundedUp",
      "ref": "$n.roundedUp",
      "type": "boolean"
    },
    {
      "id": "creditedYears",
      "ref": "$n.creditedYears",
      "type": "integer",
      "unit": "years"
    },
    {
      "id": "sepBaseCents",
      "ref": "$n.sepBaseCents",
      "type": "money"
    },
    {
      "id": "computedSepCents",
      "ref": "$n.computedSepCents",
      "type": "money"
    },
    {
      "id": "floorCents",
      "ref": "$n.floorCents",
      "type": "money"
    },
    {
      "id": "floorApplied",
      "ref": "$n.floorApplied",
      "type": "boolean"
    },
    {
      "id": "separationPayCents",
      "ref": "$n.separationPayCents",
      "type": "money"
    },
    {
      "id": "totalGrossPayoutCents",
      "ref": "$n.totalGrossPayoutCents",
      "type": "money"
    },
    {
      "id": "totalTaxExemptCents",
      "ref": "$n.totalTaxExemptCents",
      "type": "money"
    },
    {
      "id": "totalTaxableExcessCents",
      "ref": "$n.totalTaxableExcessCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "totalGrossPayoutCents",
          "totalBonusPoolCents",
          "separationPayCents",
          "taxable13thExcessCents"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "PH-LAW-SPEC-01-12M-30K",
      "PH-LAW-SPEC-02-6M-30K",
      "PH-LAW-SPEC-03-12M-120K-CAP",
      "PH-LAW-SPEC-04-REDUNDANCY-40K-4Y7M",
      "PH-LAW-SPEC-05-RETRENCHMENT-40K-4Y6M",
      "PH-REG-06-DEFAULT-45K-5Y7M-8M",
      "PH-REG-07-HIGH-EXEC-120K-PLUS-20K-BONUS",
      "PH-EDGE-08-RETRENCH-1M-FLOOR",
      "PH-EDGE-09-SERIOUS-LOSS-CLOSURE",
      "PH-EDGE-10-LWOP-AND-SEP-ALLOWANCE",
      "PH-EDGE-11-HALF-UP-CENTAVO"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
