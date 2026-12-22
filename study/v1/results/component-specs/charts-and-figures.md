# Charts and figures

12 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Category axis runs from the right; numbers stay LTR.
- **Responsive:** Simplifies labels when narrow.
- **Accessibility:** Text summary and data table alternative.
- **Data:** Series, labels, formats.

## LZ-CHT-01 KPI tile

One key figure. Core. Decision: Build.

Anatomy: (1) Label (2) value (3) change.

| Topic | Specification |
| --- | --- |
| Variants and states | Better, worse |
| Properties and data | label, value, unit, change, better: up or down, href |
| Events | open |
| Keyboard | Enter when linked |
| Accessibility | change is read as text: up 12 percent, better |
| Direction and language | number left to right; label by language |
| Tokens | figure style, success-text, danger-text |
| Used with | Card (LZ-LST-01), Sparkline (LZ-CHT-05) |
| Example | المبيعات 125,000 ر.س ▲ 12% |
| Acceptance test | a falling cost shows as better, not red |

## LZ-CHT-02 Column and bar chart

Compare values. Core. Decision: Build.

Anatomy: (1) Axis (2) bars (3) legend.

| Topic | Specification |
| --- | --- |
| Variants and states | Stacked, grouped |
| Properties and data | series, categories, stacked, format |
| Events | select, hover |
| Keyboard | arrows move by category; Enter opens |
| Accessibility | image with a summary; data table on demand |
| Direction and language | categories start at the right in Arabic; value axis at the right |
| Tokens | accent and chart palette from tokens, border-subtle |
| Used with | Chart legend (LZ-CHT-09), Simple table (LZ-GRD-02) |
| Example | المبيعات حسب الشهر / Sales by month |
| Acceptance test | values can be read with color turned off |

## LZ-CHT-03 Line and area chart

Show change over time. Core. Decision: Build.

Anatomy: (1) Axis (2) lines (3) legend.

| Topic | Specification |
| --- | --- |
| Variants and states | Gaps |
| Properties and data | series, dates, gaps, format |
| Events | hover, select |
| Keyboard | arrows move by point |
| Accessibility | as Column and bar chart |
| Direction and language | time runs right to left in Arabic, as an owner-visible setting |
| Tokens | as Column and bar chart |
| Used with | Chart legend (LZ-CHT-09) |
| Example | العملاء الجدد / New customers |
| Acceptance test | a missing value is a gap, not zero |

## LZ-CHT-04 Donut chart

Parts of a whole. Advanced. Decision: Build.

Anatomy: (1) Ring (2) legend.

- **In scope:** Up to 6 parts with values as text.
- **Not in scope:** 3D, nested rings.
- **States:** Few parts only.
- **Built from:** Chart legend (LZ-CHT-09).
- **Preview:** shown in the catalog, not interactive.

## LZ-CHT-05 Sparkline

Trend in a small space. Core. Decision: Build.

Anatomy: (1) Line or bars.

| Topic | Specification |
| --- | --- |
| Variants and states | Plain |
| Properties and data | values, type |
| Events | none |
| Keyboard | none |
| Accessibility | hidden; the number beside it holds the meaning |
| Direction and language | same time direction as large charts |
| Tokens | accent, text-muted |
| Used with | KPI tile (LZ-CHT-01), Data grid (LZ-GRD-01) |
| Example | trend of 12 weeks |
| Acceptance test | readable at 70 by 40 px |

## LZ-CHT-06 Meter

Value against a limit. Core. Decision: Build.

Anatomy: (1) Track (2) mark.

| Topic | Specification |
| --- | --- |
| Variants and states | Tones |
| Properties and data | value, min, max, limits, label |
| Events | none |
| Keyboard | none |
| Accessibility | meter role with value text |
| Direction and language | fills from the inline start |
| Tokens | tone text colors, bg-subtle |
| Used with | Card (LZ-LST-01) |
| Example | المساحة 80 من 100 / 80 of 100 GB |
| Acceptance test | warning is stated in text |

## LZ-CHT-07 Share bar

Parts in one bar. Advanced. Decision: Build.

Anatomy: (1) Segments (2) legend.

- **In scope:** Parts of one whole in a single bar.
- **Not in scope:** Negative values.
- **States:** Hover.
- **Built from:** Chart legend (LZ-CHT-09).
- **Preview:** shown in the catalog, not interactive.

## LZ-CHT-08 Ranked bar list

Rank items. Core. Decision: Build.

Anatomy: (1) Label (2) bar (3) value.

| Topic | Specification |
| --- | --- |
| Variants and states | Linked |
| Properties and data | items(label, value, href), max |
| Events | open |
| Keyboard | Tab to links |
| Accessibility | ordered list with values as text |
| Direction and language | bars grow from the inline start |
| Tokens | accent, bg-subtle |
| Used with | Card (LZ-LST-01) |
| Example | أفضل المنتجات / Top products |
| Acceptance test | zero and very small values stay visible as text |

## LZ-CHT-09 Chart legend

Name the series. Core. Decision: Build.

Anatomy: (1) Marks (2) names.

| Topic | Specification |
| --- | --- |
| Variants and states | Hidden series |
| Properties and data | items(name, color, mark, hidden) |
| Events | toggle |
| Keyboard | Tab; Space hides a series |
| Accessibility | buttons with a pressed state |
| Direction and language | flows from the inline start |
| Tokens | text-secondary |
| Used with | charts |
| Example | 2025، 2026 |
| Acceptance test | each series has a mark as well as a color; the last visible one cannot be hidden |

## LZ-CHT-10 Map

Show places or regions. Deferred. Decision: Build.

Anatomy: (1) Map (2) legend.

- **In scope:** Regions with values and a table alternative.
- **Not in scope:** Live tracking, routing.
- **States:** Selected.
- **Built from:** Simple table (LZ-GRD-02).
- **Preview:** specification only.

## LZ-CHT-11 Gauge chart

One value on a dial. Advanced. Decision: Build.

Anatomy: (1) Arc (2) value (3) limits.

- **In scope:** One value on an arc with limits stated in text.
- **Not in scope:** Several needles.
- **States:** Tones.
- **Built from:** Meter (LZ-CHT-06).
- **Preview:** shown in the catalog, not interactive.

## LZ-CHT-12 Funnel chart

Loss between steps. Advanced. Decision: Build.

Anatomy: (1) Steps (2) values (3) share.

- **In scope:** Steps with counts and share lost, as list for readers.
- **Not in scope:** Branching paths.
- **States:** Hover.
- **Built from:** Ranked bar list (LZ-CHT-08).
- **Preview:** shown in the catalog, not interactive.
