# Preview test report

**This file covers preview P3 only and is kept as its record.** P3 is neither approved nor rejected. The later previews have their own results:

| Preview | Report | Result |
| --- | --- | --- |
| Haly White | `white-proposal/docs/06-readiness-report.md` | 42 of 42 runs pass; 11 of 74 findings are not closed |
| Product page pilot | `pilot-product-page/docs/REPORT.md` | All executed scenarios pass in both layouts and languages |
| Haly themes, logo and shell | `haly-theme/results/` | All checks pass. `geometry-en-selftest.json` holds a planted fault that must fail |

All of them ran in Chromium on Linux only.

Preview revision **P3**, 2026-12-22, fingerprint `00d2fd04b7c4` (first 12 characters of the SHA-256 of index.html and the asset files, fonts included, in path order). Status: ready for the owner's review, **not approved**.

## Open it

- **On the Mac:** `open study/v1/preview/index.html` from the repository folder. No server or installation is needed.
- **Private link:** [Lozema Preview](https://claude.ai/artifact/42SCkdDJMXWWVFg1sJjfXh), visible only to the owner

Start with **دليل المراجعة / Review guide** in the library area. It has a tour and the open decisions.

## What changed since P2

- Three themes: Lozema Azure Classic, Lozema Azure Accessible (default) and Lozema Azure Dark. See themes.md.
- The theme is chosen in Settings, Appearance, or from the header, and is kept after a refresh. The switch "More readable colors" is gone, because Accessible replaces it.
- New page in the library: **Compare themes**. It shows one screen, and any interactive component in any state, in the three themes side by side, with every changed color and its reason.
- Fonts: Poppins and IBM Plex Sans Arabic.
- Two small repairs found by the new tests: the focus ring of the search button in the blue header, and the check mark of a finished last step in high contrast.

## What it is

Original HTML, CSS and JavaScript with no framework, library or network request. Two open fonts are included. All people, companies, products and orders are invented. Saving, invitations, export, uploads and sign-in are simulated and labelled. Only display preferences and an unsaved product draft are kept in the browser.

## Results

All tests in this table ran on the final P3 files, each theme alone. They ran in Chromium, headless, on Linux.

| Test | Classic | Accessible | Dark |
| --- | --- | --- | --- |
| Colors against the reference, 79 checks in Arabic and 79 in English | 158 of 158 equal | Changed on purpose, see themes.md | 142 of 158 equal; the other 16 are 8 changed colors, each in two languages |
| 130 calculated color pairs | 38 too weak, kept on purpose | All pass | All pass |
| 207 states of the 150 interactive components, Arabic and English: text, edges, icons, focus ring, names, roles | Only weak contrast, on colors listed in themes.md | No findings | No findings |
| 22 pages, Arabic and English, 1280 px and 390 px, same checks | Only weak contrast, on colors listed in themes.md | No findings | No findings |
| Sideways overflow: 194 pages and components, Arabic and English, 1440, 768, 390 and 320 px | None in 1,552 views | None in 1,552 views | None in 1,552 views |

The high contrast switch had no findings in the same states and pages at 1280 px.

| Other tests | Scope | Result |
| --- | --- | --- |
| Long text | 388 views in Accessible at 390 px and at 320 px | No overflow |
| Interaction | 45 checks: the 41 from P2, plus saved theme, device and high contrast switches, choices saved by older revisions, and the comparison page | 45 pass |
| Script errors | All pages and components in both languages | None |
| First paint | Scripts blocked | Arabic and right to left |
| Outside requests | Dashboard and library | None |
| Mixed text (P1 only) | Codes, phone numbers, Latin names and Arabic digits inside Arabic | Correct in the views examined |

The component test shows each state of each component. It does not open every menu or dialog in every theme; those use the same colors, which are in the calculated pairs. The 9 page patterns are tested as pages. The 13 components that have only a specification have no example, so their themes can be tested only when they are built.

### Speed

With the processor slowed four times and files on the local disk, so network time is not included:

| Measure | Result |
| --- | --- |
| First content | 484 to 600 ms, and 1,068 ms on the first run. The fonts add about 200 ms. |
| Change page | 77 ms |
| Change language | 137 ms |
| Draw 100 product rows | 302 ms |
| Movement of content while loading | 0.003; good is under 0.1 |
| Size of all files | 740 KB, of which fonts 295 KB. A page loads only the fonts it needs. |

## Problems found and fixed

| Problem | Fix |
| --- | --- |
| Row menu closed at once when the grid scrolled to show it | Menus now follow their button while the page scrolls |
| Search fields, code boxes and long badges were wider than a 320 px frame | They shrink or wrap |
| Search button name differed from its visible text | Same text in both |
| Text was hard to read for a moment while the theme changed | Colors change at once |
| Checkboxes in grids were small on touch screens | 24 px on touch, with space around them |
| Product cards on phones skipped a heading level | Corrected |

## Not tested

- Safari, Firefox and real phones. Husam's own review on the Mac covers Safari or Chrome.
- A screen reader. The automatic rules cannot replace that.
- Very large lists. The preview holds 68 products and 520 orders.
- Printing, beyond the print styles being present.

## Compared with the reference

| Topic | StartSharp demo | Preview |
| --- | --- | --- |
| Frame | 48 px header, 322 px sidebar with a 46 px rail | Same sizes; own icons and code |
| Controls | 32 px high, 6 px corners, 14 px text | Same sizes; line height raised for Arabic |
| Arabic | Partly translated; some parts keep left-to-right details | Every screen written in Arabic first |
| Form errors | Message appears only in a tooltip | Message under the field and a summary with links |
| Dialog name for screen readers | Missing in the free library | Present |
| Phone | Grids scroll sideways | Products become cards; other grids scroll inside their frame |
| Search | Alef forms match; ة and ه, ى and ي do not | All of them match, and Arabic digits too |
| Colors | Azure theme | The same values in Classic; adjusted for reading in Accessible and Dark |
| Branding | Its own | None added; neutral mark only |

Reference measurements are in measurements.md. The private reference screenshots are not in the repository.

## Differences from the plan

- Records open as pages instead of panels, so that each has its own address. The panel is shown in the library.
- Settings sections on a phone are a scrolling row instead of a separate list page.
- Playground choices are not kept in the address.
- The preview has its own small grid. The product would use Serenity's grid, so speed and details will differ.
- 13 components have only a specification: rich text editor, rating, signature, query bar, very long scrolling lists, import, carousel, stage board, map, split view, reports, dashboard editor and background jobs. None is a core component.

## Screenshots

In `study/v1/preview/screenshots/`. They show only this original preview.

- 01-dashboard-ar-1440.png
- 02-dashboard-en-1440.png
- 03-dashboard-ar-dark-1440.png
- 04-products-ar-1440.png
- 05-products-contrast-selected-1440.png
- 06-product-form-errors-ar-1440.png
- 07-order-ar-1440.png
- 08-settings-ar-1440.png
- 09-component-library-ar-1440.png
- 10-playground-ar-1440.png
- 11-orders-ar-768.png
- 12-dashboard-ar-390.png
- 13-products-ar-390.png
- 14-navigation-ar-390.png
- 15-product-form-en-390.png
- 16-dashboard-ar-320.png
- 17-compare-themes-en-1440.png
- 18-compare-themes-ar-1440.png
- 19-appearance-ar-1440.png
- 20-orders-en-dark-1440.png
- 21-orders-en-classic-1440.png
- 22-orders-en-accessible-1440.png
