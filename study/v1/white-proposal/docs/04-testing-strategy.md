# Automated testing strategy

Status on 22 December 2026. Nothing is approved: not the visual proposal, not production, not the Design Freeze, not White as the default. Nothing was changed in the repository, in preview P3 or in production.

## Run it

```
node tests/run.mjs        everything, about four minutes on four cores
node tests/run.mjs 1      one part
```

It needs Node 18 or later, Playwright with Chromium, and axe-core (set `AXE` to its `axe.min.js`). Those two are not in the package, because they are other projects with their own licenses. Raw values go to `results/`, one summary to `results/summary.json`, the output of each run to `results/logs/`.

Last full run: 42 of 42 runs pass.

## What each suite protects

| Suite | Protects | Proves that it can fail |
|---|---|---|
| `azure-lock.mjs` | 2,136 Azure values: 267 names, four modes, two languages. Compared with a frozen list made from untouched P3 | One changed color is caught |
| `design-lint.mjs` | 21 rules against loose colors, sizes, corners, icons, dialogs, tables and styles on pages | 21 planted violations, one per rule |
| `inherit.mjs` | 18 pages really receive the shared type, spacing, buttons, tables, filters, dialogs, loading, empty states and direction | A page with its own style is caught |
| `library.mjs` | Every named state is drawn or listed with its reason, in every theme, language and size | no |
| `findings-a, b, c.mjs` | The corrected findings | no |
| `acceptance.mjs` | The acceptance criteria of the audit. Says “not met” where that is the truth | read by the matrix check |
| `matrix-check.mjs` | No finding claims more than its checks show | The old F-071 mistake is caught |
| `responsive.mjs` | 20 pages at seven widths: no sideways scrolling, no errors | no |
| `a11y.mjs` | WCAG 2.0 to 2.2, levels A and AA, as far as a tool can see | no |
| `contrast.mjs` | Color pairs under the pointer and on selection | no |
| `baseline.mjs` | 796 pictures | A changed and a missing picture are caught |
| `perf.mjs` | 22 measures with limits | Three planted problems are caught |
| `roadmap.mjs`, `gates.mjs` | The plan and the four approvals | Planted mistakes are caught |

## Visual baseline

`baseline/` holds 796 pictures, taken before any production code exists: the three Azure themes from untouched P3 and White from the proposal, in Arabic and English, at 1440 × 900, 768 × 1024 and 390 × 844. Each set has 13 pages, 7 open layers such as search, notifications, dialog and menu, and two print views on the desktop. 300 more pictures show the states of the 150 built components in White, in both languages.

The full set was taken again and compared: 796 the same, 0 within 12 pixels, 0 changed. The browser does not always draw a rounded edge identically, so up to 12 pixels are allowed and listed.

**How to use it later.** Set `AZURE_DIR` or `WHITE_DIR` to the new build and take the pictures again. A difference stops the change. An intended difference is accepted by replacing the picture in the same change, so the reviewer sees it.

The pictures are of the previews, because there is no production screen yet. They depend on the browser version, so compare pictures from the same version, best in one fixed container.

## Speed

Before is untouched P3, after is the proposal. Both ran in turns on the same cloud machine (4 cores). Times are for comparison and do not describe your users’ devices.

| Measure | Before | After | Change | Limit |
|---|---|---|---|---|
| Page code, compressed | 72.5 KB | 86.2 KB | +19% | 87 KB |
| Component library code, compressed | 55.2 KB | 73.9 KB | +34% | 77.2 KB |
| Font files | 284.6 KB | 284.6 KB | +0% | 284.6 KB |
| First load, first paint, fast connection | 128 ms | 136 ms | +6% | 168 ms |
| First load, page ready, fast connection | 111.1 ms | 116.5 ms | +5% | 151.1 ms |
| First load, first paint, slow phone | 1392 ms | 1556 ms | +12% | 1600.8 ms |
| First load, page ready, slow phone | 1376.9 ms | 1537.1 ms | +12% | 1583.4 ms |
| First load, downloaded | 355.1 KB | 364.9 KB | +3% | 408.4 KB |
| Open another page | 17.5 ms | 21.3 ms | +22% | 27.5 ms |
| Open another page, slowest 5 percent | 22.4 ms | 28.8 ms | +29% | 42.4 ms |
| Search, each key | 3 ms | 2.7 ms | -10% | 8 ms |
| Search, each key, slowest 5 percent | 4.2 ms | 5.2 ms | +24% | 12.2 ms |
| Table of 10,000 rows, first draw | 53.2 ms | 54.8 ms | +3% | 68.2 ms |
| Table of 10,000 rows, sort | 59 ms | 65.2 ms | +11% | 74 ms |
| Table of 10,000 rows, page 60 | 56.3 ms | 58.5 ms | +4% | 71.3 ms |
| Table of 10,000 rows, filter | 55.3 ms | 57.7 ms | +4% | 70.3 ms |
| Table of 10,000 rows, select all | 64.9 ms | 64 ms | -1% | 81.1 ms |
| Memory after 110 pages | 1.81 MB | 2.05 MB | +13% | 2.26 MB |
| Memory growth from page 10 to page 110 | 0.28 MB | 0.35 MB | +25% | 0.78 MB |
| Page elements after 110 pages | 4039  | 5183  | +28% | 5654.6  |
| Switch between Azure themes | 14 ms | 10.7 ms | -24% | 30 ms |
| Switch to White | none | 18.4 ms |  | 50 ms |

- “Slow phone” means 1.6 Mbit/s, 150 ms delay and a processor slowed four times.
- **Search was slower at first,** about 13 ms per key against 3 ms. It now remembers prepared texts and is as fast as before.
- **Page code grew by 19%.** It holds White, shared filters, search in both languages and the page lists of the collapsed menu. The first load on a slow phone takes about 0.16 seconds longer.
- The limits were set after the first measurement, so they protect against later growth. They do not prove that today’s numbers are ideal.
- The library code is loaded with the preview. In production it is a separate site and must not load with the application.

## In production

`ci/lozema-checks.yml` is a template and is not installed. It runs all parts on every change and blocks a merge when one fails. The first job stops while the production approval is open.

New suites needed there: server permissions, database search, saving and conflicts, sign-in, and the real Serenity grid and forms.

## What no script can prove

Real phones, Safari, Firefox, Windows, NVDA, VoiceOver, TalkBack, and people using the product in Arabic. This is step Q-02.
