# Implementation status

Updated 2026-12-23. This file is the starting point for anyone who continues the work, on any computer. Update it in the same pull request as the work it describes.

## Now

- **Stage 8 of 10**, production components. Implementation was authorized by the owner on 2026-12-23; the words are in [approval-checklist.md](../study/v1/results/approval-checklist.md).
- Plan: [task-backlog.md](../study/v1/results/task-backlog.md), 54 build tasks. Its data is `study/v1/results/build-tasks.json`.
- Approved design: `study/v1/haly-theme/`, revision P4.
- Online preview of the approved design, private to the owner: https://claude.ai/artifact/5dzRfWreT92QWjMTqxvhsX
- Integrated work is on `develop`. `main` is still the plan at `5ba23ab`.
- How to build and check: [development/README.md](development/README.md).

## Build tasks

Done means merged into `develop` with green checks. It does not mean approved for release.

| Task | State | Evidence or what is missing |
| --- | --- | --- |
| PV-18 Final preview | Done | [#3](https://github.com/ornev-tech/Lozema/pull/3); baseline in `study/v1/haly-theme/baseline/` |
| IM-01.1 Workspace, build, MIT notices | Done | [#4](https://github.com/ornev-tech/Lozema/pull/4); `node build/build.mjs`, `THIRD-PARTY-NOTICES.md`, license check |
| IM-01.5 Checks in the repository | Done, except one part | [#4](https://github.com/ornev-tech/Lozema/pull/4); `tests/`, `.github/workflows/ci.yml`; interaction speed limits follow with the first components |
| IM-01.2 Tokens, blue themes, high contrast, densities, icons | Done | [#4](https://github.com/ornev-tech/Lozema/pull/4) tokens, [#10](https://github.com/ornev-tech/Lozema/pull/10) icons and densities |
| IM-01.7 Haly White, IM-01.8 Haly Teal, IM-01.9 Haly Red | Done | [#4](https://github.com/ornev-tech/Lozema/pull/4); 6,076 values equal the approved preview; contrast pairs checked |
| IM-01.3 Direction, focus, type and motion base | Done | [#6](https://github.com/ornev-tech/Lozema/pull/6); `src/Lozema.Core/base/`, `tokens/layout.css`, `tests/browser/base.test.ts` |
| IM-01.4 Arabic text functions | Done | [#9](https://github.com/ornev-tech/Lozema/pull/9); `src/Lozema.Core/text/`; its `cases.json` is also the test list for the database function |
| IM-01.6 Logo | Done | [#8](https://github.com/ornev-tech/Lozema/pull/8); `src/Lozema.Core/logo/`, `tests/browser/logo.test.ts` |
| IM-02.1 Buttons and menus | Done | `src/Lozema.Core/components/actions/`, `src/Lozema.React/actions/`, `tests/browser/actions.test.ts`; live examples in `docs/library/examples/` |
| IM-02.2 Text and number fields | Done | `src/Lozema.Core/components/fields/text/`, `src/Lozema.React/fields/`, `tests/browser/fields.test.ts`: typed ٠-٩ and 0-9 store the same number, errors are linked to their field |
| IM-02.3 Choice controls | Done | `src/Lozema.Core/components/fields/choice/`, `src/Lozema.React/choices/`, `tests/browser/choices.test.ts`: احمد finds أحمد, a switch goes back when saving fails |
| IM-02.4 Date and time | Done | `src/Lozema.Core/components/fields/date/`, `src/Lozema.React/dates/`, `tests/browser/dates.test.ts`: typed and chosen dates agree, 12 known Hijri dates, days when the clocks change |
| IM-02.5 Status and messages | Done | `src/Lozema.Core/components/feedback/`, `src/Lozema.React/feedback/`, `tests/browser/feedback.test.ts`: every message is read out once, the count sits inside the bell button (F-053) |
| IM-02.6 Old and new value | Done, F-002 stays open | `src/Lozema.React/change/`, `tests/browser/change.test.ts`: 132 pairs, 24 empty ones and every entry of `tests/browser/data/audit-entries.json`, saved by the server, in both directions. The finding closes on the audit page itself, by the owner (AD-05.2) |
| IM-03.1 Dialogs and panels | Done | `src/Lozema.Core/components/overlays/`, `src/Lozema.React/overlays/`, `tests/browser/dialogs.test.ts`: the page behind stays locked and does not move (F-007); the focus enters, stays and returns; Escape closes the inner thing first and asks before typed text is lost |
| IM-03.2 Shell: header, side menu, back arrow | Done | `src/Lozema.Core/components/shell/` with its markup in `shell.md`; `src/Lozema.React/pages/` for tabs, path and page header; `tests/browser/shell.test.ts`, `tests/browser/tabs.test.ts`. Every signed-in page of `examples/Lozema.Admin` stands in it ([#51](https://github.com/ornev-tech/Lozema/pull/51), `ShellTests.cs`). The quick search finds the pages and commands of the application in both languages. It also finds products, orders and people, each only for whoever may open them: `GET /search`, `Host/Services/RecordSearchController.cs`, `SalesTests.cs`. |
| IM-03.3 Quick search and notices | Done, needs the server | `src/Lozema.Core/components/search/`, `src/Lozema.Core/components/shell/`, `tests/browser/search.test.ts`; `shell.md` has the contract. Pages, commands and records are found. **Missing in the application:** stored notices (streams D and E). The key of a Mac is tested with a browser that says it is one, not on a real Mac (F-013) |
| IM-03.4 Content display | Done | `src/Lozema.React/content/`, a file of its own (`@lozema/react/content`); `src/Lozema.Core/components/content/`, `tests/browser/content.test.ts`: long and mixed texts stay inside their card from 320 to 1200 pixels |
| IM-03.5 Forms, filter bar and steps | Done | `src/Lozema.React/forms/`, `src/Lozema.React/filters/`, `src/Lozema.Core/components/forms/`, `src/Lozema.Core/components/filters/`, `tests/browser/forms.test.ts`. Going back inside one page with a router of its own does not ask about unsaved work |
| IM-04.2 Charts | Done | `src/Lozema.React/charts/`, a file of its own (`@lozema/react/charts`); `src/Lozema.Core/components/charts/`, `tests/browser/charts.test.ts`. Every chart has a table, keys that read each value, and a pattern for each series beside its color. The direction and both ends of the time are shown and read out (F-055); nine digit amounts fit from 320 pixels on (F-001). The dashboard page that uses them is AD-04.1 |
| IM-04.3 Advanced components, first group | In progress | `src/Lozema.React/advanced-forms/`, a file of its own (`@lozema/react/advanced-forms`) with its own styles; `tests/browser/advanced-forms.test.ts`. Ready: phone, masked value, color, slider and range, icon, tags, several dates, month, inline edit. **Missing:** rich text, tree select, transfer list, event calendar, filter builder, icon rail, in-page navigation, print |
| IM-05.1 Theme for the free styles of the framework | Done | [#20](https://github.com/ornev-tech/Lozema/pull/20); `src/Lozema.Bridge/theme/`, `tests/browser/bridge.test.ts`; its C# project came with [#47](https://github.com/ornev-tech/Lozema/pull/47) |
| IM-05.2 Grid adapter | Done | [#23](https://github.com/ornev-tech/Lozema/pull/23) and [#42](https://github.com/ornev-tech/Lozema/pull/42); `src/Lozema.Bridge/grid/`, `tests/browser/grid.test.ts`. F-038: Compact is the default for tables and shows 21 order rows at 1920 x 1080, Comfortable shows 18, in Arabic and English. A person chooses it on the page Appearance, and it is saved with the account |
| IM-05.3 Property form and adapted editors | Done, look approved by the owner on 2026-12-23 | [#30](https://github.com/ornev-tech/Lozema/pull/30); text, number, date, list and check editors, tabs, sections, conditions, hints and errors: `src/Lozema.Bridge/forms/`, `tests/browser/form.test.ts`. A form from a running server is in the text manager ([#38](https://github.com/ornev-tech/Lozema/pull/38)) |
| IM-05.4 React bridge | Done | `src/Lozema.Bridge/react/`, `tests/browser/react-bridge.test.ts` repeats the four tests of the study: field, grid, dialog, clean removal |
| IM-06.1 Component library site | Done, not published | `docs/library/site/`: a page for each of the 85 components in Arabic and in English, with a live example, its code, a copy in every theme and its tests. `tests/browser/library.test.ts` fails when an exported component has no page, when the code of an example does not compile, or when a page has an accessibility fault. **Not shown:** the grid and the property form of the framework, which need the application. The copies in every theme show dialogs and lists closed; their open states in every theme are in the picture check. Publishing waits for the owner |
| IM-06.2 Theme editor | Done, not published | `docs/theme-editor/`, a page of the library site. It always works on a copy, so no theme of Lozema changes. Every pair of `tests/tokens/color-pairs.ts` is measured while a color changes, and hard ones are named at the field and in a table. Exports CSS and JSON. `tests/browser/theme-editor.test.ts` loads the exported file and compares every token of the seven modes before and after. The draft stays in the browser of the person. **Only colors:** sizes, corners and shadows are copied as they are |
| AD-01.1 Host on .NET 10 and PostgreSQL | Done | [#7](https://github.com/ornev-tech/Lozema/pull/7); `examples/Lozema.Admin/README.md` has the first-run steps; `tests/dotnet/Lozema.Admin.Tests` runs them on PostgreSQL 18 |
| AD-03.1 Arabic right to left from the server | Done | [#13](https://github.com/ornev-tech/Lozema/pull/13); `src/Lozema.AspNetCore/culture/`; `tests/dotnet/Lozema.Admin.Tests/LanguageTests.cs` |
| AD-03.2 Language and text manager | Done | [#38](https://github.com/ornev-tech/Lozema/pull/38); `examples/Lozema.Admin/Modules/Texts/`, page `/texts`, `TextTests.cs` runs on PostgreSQL: a missing text shows Arabic and is recorded, saved texts show at once and can be taken back, placeholders are checked. **Limits:** other servers show a changed text after a restart; texts used only by scripts are listed as missing and not recorded |
| AD-01.2 Migrations and fictional data | Done | [#14](https://github.com/ornev-tech/Lozema/pull/14); `examples/Lozema.Admin/Migrations/`, command `demo-data`; `tests/dotnet/Lozema.Admin.Tests/DatabaseTests.cs` goes back and forward over each migration |
| AD-01.3 Arabic search in the database | Done | [#17](https://github.com/ornev-tech/Lozema/pull/17); `src/Lozema.AspNetCore/search/`; `tests/dotnet/Lozema.Admin.Tests/SearchTests.cs` runs the shared `cases.json` |
| AD-02.1 Sign-in, sessions and account | In progress | [#21](https://github.com/ornev-tech/Lozema/pull/21): server sessions, sign-out everywhere, limits on tries, password change: `Modules/Administration/Account/`, `AccountTests.cs`. The pages have their final design. The own name and email, the email with the password: `ProfileController.cs`, `ProfileTests.cs` |
| AD-02.2 Second factor | In progress | [#22](https://github.com/ornev-tech/Lozema/pull/22): codes of an app and recovery codes: `Modules/Administration/SecondFactor/`, `SecondFactorTests.cs`. The pages have their final design. **Missing:** a picture code (QR) to scan, and passkeys, which the plan leaves for later |
| AD-02.3 Users, roles and permissions | In progress | [#27](https://github.com/ornev-tech/Lozema/pull/27): services for people, roles and rights with the rules of SEC-06 and SEC-07: `Modules/Administration/Access/`, `AccessRulesTests.cs`. The password again before a change of access (SEC-15), and a new password after an administrator set one: `PasswordAgainTests.cs` ([#29](https://github.com/ornev-tech/Lozema/pull/29)). Pages `/people` and `/roles`: `Modules/Administration/Users/`, `Roles/`. On a phone every list shows its records as cards. **Missing:** invitations by email |
| AD-04.1 Dashboard | In progress | [#39](https://github.com/ornev-tech/Lozema/pull/39), the figures, one service for each part: `examples/Lozema.Admin/Modules/Dashboard/`. `DashboardTests.cs` compares every figure and every point of the chart with the stored rows, for four periods in three time zones, and checks the right of each part. The page `/dashboard`: figures with the period before, latest orders, best-selling categories and products to restock; each part loads and fails alone. The sales chart shows the period beside the one before, loads after the figures, and opens the orders of a day, week or month. The page opens with the period chosen last in that browser, and a period without sales offers the last 12 months (WF-1) |
| AD-04.2 Products list and orders | In progress | [#36](https://github.com/ornev-tech/Lozema/pull/36): services for products, categories and orders with the 12 fields that the approved product page has today: `examples/Lozema.Admin/Modules/Sales/`, `SalesTests.cs` covers search and filters, several products at once with failures and undo, rights, and two people editing one record. The pages `/orders` (status tabs with counts, search, days, all kept in the address) and `/orders/{number}` (steps, undo, cancelling, items and totals): `examples/Lozema.Admin/Modules/Sales/Orders/`. The page `/products` (search, category, status and stock filters, details, changing the status of several with undo, deleting several): `examples/Lozema.Admin/Modules/Sales/Products/`. The page of one product, `/products/new` and `/products/{id}`, in the layouts Tabbed and Classic with the choice kept for each person, and with the changes of two people merged: `ProductPage.tsx`, `productForm.test.ts`. Export to Excel and CSV with the rules of SEC-13: `Host/Services/ListExport.cs`, `ExportTests.cs`. An order unfolds in the list to its products, and below the list stands the sum of all results on every page, cancelled ones included when they are listed. **Missing:** the owner's decision on what an order does to the stock; until then it changes nothing |
| AD-05.1 Settings | In progress | [#45](https://github.com/ornev-tech/Lozema/pull/45): each person's theme, table density (compact or comfortable, F-038), page layout, dark with the device and high contrast, saved with the account and each on its own: `examples/Lozema.Admin/Modules/Settings/`, page `/account/appearance`, `PreferenceTests.cs`. The page has its final design: it shows each choice in a small drawing and saves it at once, or with a button where scripts are off. The first page lists the real state of every module (`Host/ModuleStates.cs`), and a test opens each one. **Missing:** the settings of the system |
| AD-05.2 Audit log | In progress, F-002 stays open | [#34](https://github.com/ornev-tech/Lozema/pull/34): who changed what, with old and new values, for people, roles, rights, products and orders: `examples/Lozema.Admin/Modules/Audit/`, `AuditTests.cs`. Stored entries for the component: `tests/browser/data/audit-entries.json`. The page `/audit` reads the stored entries: filters by person, action, record type and days of the reader, kept in the address, and a panel with every old and new value. Export to Excel and CSV with the rules of SEC-13: `Host/Services/ListExport.cs`, `ExportTests.cs`. A chart of the entries by day, with the same filters: `AuditDays.cs`. The search also finds an entry by a value before or after the change, by the stored value: a status by its key, not by its name. **Missing:** F-002 confirmed by the owner on this page, and the owner's decision on how long entries are kept; until then they are never deleted |
| All others | Waiting for their dependencies | See `build-tasks.json` |

## Workstreams and the folders they own

A stream edits only its own folders. Shared files (`package.json`, `Directory.Packages.props`, `tests/`, `.github/`) change in small separate commits.

| Stream | Folders | First tasks | Waits for |
| --- | --- | --- | --- |
| A Foundation and CI | `build/`, `.github/`, `tests/`, `docs/development/` | IM-01.1, IM-01.5, staging | - |
| B Tokens, themes, branding | `src/Lozema.Core/` except `components/` | IM-01.2 icons, IM-01.3, IM-01.4, IM-01.6 | - |
| C React components | `src/Lozema.Core/components/`, `src/Lozema.React/`, `docs/library/`, `docs/theme-editor/` | IM-04.3 | IM-01.3 |
| D ASP.NET Core, PostgreSQL, permissions | `src/Lozema.AspNetCore/`, `examples/Lozema.Admin/Host/`, `Migrations/`, `Modules/Administration/`, `Modules/Audit/`, `Modules/Sales/`, `Modules/Dashboard/`, `Modules/Settings/` | AD-05.1, then the pages of AD-05.2, AD-02.3, AD-04.2, AD-04.1 | IM-05.3 for the screens |
| E Bridge and admin pages | `src/Lozema.Bridge/`, other `examples/Lozema.Admin/Modules/` | IM-05.1, IM-05.2 | IM-01.3, AD-01.1 |

## Not real yet

- The preview in `study/v1/haly-theme` is a prototype: its data, permissions, uploads and saving are simulated.
- The server saves people, roles, rights, products and orders through services, without screens. The sign-in, session, password and appearance pages are plain forms until the property form exists. The first page of the application says this for each module.
- F-002 blocks the Design Freeze until it is proven on audit records saved by the real application.
- Not tested: Safari, Firefox, real phones, screen readers (QA-02.1).

## Known weak colors

The weak colors of Haly White and Haly Blue Classic were corrected on 2026-12-23 with the owner's approval; see [development/contrast-proposal.md](development/contrast-proposal.md). No weak pair is left in any theme. The list `tests/tokens/known-weak-pairs.json` is empty, and a new weak pair stops a change.

## Waiting for the owner

- **Online staging of the application** needs a decision: a server or hosting service with HTTPS, a private address with sign-in, and a place for its secrets. GitHub Pages is not suitable, because it would be public and runs no server. The package itself is built, started and tested on every change; see [development/staging.md](development/staging.md).
- Whether the grid work is offered to the Serenity project. <!-- dependency-note -->
- Which proposed product fields are real (`study/v1/pilot-product-page/docs/REPORT.md`).
- Merging `develop` into `main`, the Design Freeze and every release.
