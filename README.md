# PH 13th Month & Separation

Offline calculator for Philippine mandatory **13th Month Pay** (PD 851 & RA 10963 TRAIN Law ₱90,000 tax-exempt ceiling) and **Labor Code Statutory Separation Pay** (Articles 298–299: 1.0 vs 0.5 month per year of service, ≥ 6 months rounded up to 1 whole year, 1-month minimum floor, and NIRC Sec. 32(B)(6)(b) 100% tax exemption for involuntary causes).

- **Region Scope**: Philippines (`PH`, `data-region="PH"`) · **2025–2026 Statutory Schedule**
- **Directory**: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)

## Core Rules Covered

- **13th Month Pay (PD 851)**: Total basic salary earned in the calendar year ÷ 12 (requires ≥ 1 month of service), excluding overtime/non-integrated allowances, with optional LWOP deduction.
- **₱90,000 Tax-Exempt Ceiling (RA 10963)**: Combined 13th Month Pay and other annual bonuses up to ₱90,000.00/yr are exempt from income tax; any excess is flagged as taxable compensation.
- **Separation Pay (Labor Code Arts. 298–299)**:
  - **1.0 month / year of service** (or 1 month pay, whichever is higher): Redundancy or installation of labor-saving devices.
  - **0.5 month / year of service** (or 1 month pay, whichever is higher): Retrenchment to prevent losses, non-loss closure, or incurable disease.
  - **Rounding Rule**: A fraction of **at least 6 months** is counted as **1 whole year**.
  - **Serious Business Losses (Art. 298)**: Optional toggle for closure due to proven serious business losses (₱0 statutory obligation).
  - **Tax Exemption (NIRC Sec. 32(B)(6)(b))**: Separation benefits due to any cause beyond the employee's control are 100% income tax-exempt.
- **Offline, Private & Printable**: Zero external runtime CDN dependencies, zero uploads, integer centavo arithmetic, `Date.UTC()` calendar math, UTF-8 BOM CSV export with formula-injection protection, and clean A4 print layout.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ph-13th-separation/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes work offline and can export a standalone `offline.html` snapshot via Ctrl+S, ⌘S, or **? → Download offline HTML**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
