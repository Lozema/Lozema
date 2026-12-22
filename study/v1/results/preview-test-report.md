# Preview test report

Preview revision **P1**, 2026-12-22, fingerprint `c370f7e358fa` (first 12 characters of the SHA-256 of index.html and the asset files, in name order). Status: ready for the owner's review, **not approved**.

## Open it

- **On the Mac:** `open study/v1/preview/index.html` from the repository folder. No server or installation is needed.
- **Private link:** [Lozema Preview](https://claude.ai/artifact/42SCkdDJMXWWVFg1sJjfXh), visible only to the owner

Start with **دليل المراجعة / Review guide** in the library area. It has a tour and the open decisions.

## What it is

Original HTML, CSS and JavaScript with no framework, library, outside font or network request. All people, companies, products and orders are invented. Saving, invitations, export, uploads and sign-in are simulated and labelled. Only display preferences and an unsaved product draft are kept in the browser.

## Results

Tests ran in Chromium, headless, on Linux. "View" means one page or component in one language at one width.

| Test | Scope | Result |
| --- | --- | --- |
| Sideways overflow | 1,544 views: 193 pages and components, Arabic and English, 1440, 768, 390 and 320 px | None |
| Long text | 386 component and page views in each case, at 390 and 320 px | None after the fixes below |
| Accessibility rules (axe-core, WCAG 2.2 A and AA plus good practice) | 21 pages and 150 components, both languages, light, dark and high contrast | No findings in the final run |
| Same rules on a phone width | 21 pages, both languages, light | No findings |
| Interaction | 41 checks: keyboard, search, filters, grid, form errors, unsaved changes, dates, dialogs, language, settings, phone navigation, playground | 41 pass |
| Script errors | All pages and components in both languages | None |
| First paint | Scripts blocked | Arabic and right to left |
| Mixed text | Codes, phone numbers, Latin names and Arabic digits inside Arabic | Correct in the views examined |
| Outside requests | Dashboard and library | None |

### Speed

With the processor slowed four times and files on the local disk, so network time is not included:

| Measure | Result |
| --- | --- |
| First content | 340 to 544 ms, and 956 ms on the first run |
| Change page | 118 ms |
| Change language | 209 ms |
| Draw 100 product rows | 453 ms |
| Movement of content while loading | 0 |
| Size of all files | 396 KB, 117 KB compressed |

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
