# Architecture proposal

2026-12-22. **The owner selected option A.** Everything else here is proposed, and the owner decides at gate G1. "Verified" means tested or read in source during this study. "To test" means that it is still an assumption.

## What is fixed by the owner

ASP.NET Core and C#, free Serenity, PostgreSQL, React and TypeScript with native Serenity integration, Arabic first, MIT license, no paid Serenity parts.

## The main decision: Serenity screens and React

Free Serenity screens are written in TSX, but they do not run on React. They use Serenity's own library, DomWise. The question is how Lozema offers both without building everything twice.

| | A. Shared design layer | B. React everywhere | C. Web components |
| --- | --- | --- | --- |
| Idea | One set of tokens, CSS and behaviour rules. Serenity screens use Serenity widgets. React components use the same layer where React is wanted. | The admin's screens are rebuilt in React. Serenity gives only the server and services. | Each component is built once as a browser element and used in both. |
| Keeps free Serenity's grid, forms and dialogs | Yes | No, they are rebuilt | Partly |
| Work | Medium | High | High |
| Double work | Some components exist twice, only when needed | None on the client, but Serenity's client is replaced | Little |
| Serenity updates | Easy to follow | Client updates no longer help | Medium |
| Page weight, compressed | Serenity 226 KB; React adds 67 KB only where used | React 67 KB plus new grid and forms | Serenity plus a small library |
| Main risk | The two versions drift apart | Rebuilding tested features; goes against the rule not to replace Serenity's runtime without evaluation | Forms, server rendering and types need extra work |

### Owner decision

Option A, the shared design system with a bridge, was selected by the owner on 2026-12-22, with these rules:

- The free edition's native grids, forms and editors stay. None of them is rebuilt without a documented technical reason.
- Both sides use the same design tokens.
- ASP.NET Core and C# remain mandatory for the backend.
- This architecture selection does not constitute approval to begin production implementation.

**Why A was recommended:** It follows the project's rules, keeps the free grid and forms, and still gives a real React library. A shared test list keeps the two versions the same.

### What was tested for option A

| Test | Result |
| --- | --- |
| Serenity number field inside React | Works; values pass both ways |
| Serenity grid inside React, right to left | Works; row click reaches React and new data reaches the grid |
| The same grid when React starts it twice in development mode | Works; the first copy is removed cleanly |
| React form inside a Serenity dialog, with Arabic typing | Works; removed when the dialog closes |
| Both kinds of TSX in one build | Works only when each file states which library it uses. With one global setting, the page broke. |

Sizes are minified and gzip-compressed, from source 10.19.0, without the rich text editor. They are measurements of the packages, not of a finished page.

## Packages

| Package | Contains | Depends on |
| --- | --- | --- |
| Lozema.Core | Tokens, CSS, icons, direction rules, Arabic text functions in TypeScript | Nothing |
| Lozema.React | React components | Core, React |
| Lozema.AspNetCore | Culture setup, layout, tag helpers, error pages, Arabic search function for PostgreSQL | ASP.NET Core |
| Lozema.Bridge | Serenity theme, grid accessibility, adapted editors, the React bridge | Core, AspNetCore, free Serenity |
| Lozema.Admin (example) | The complete admin application | All |

Core and React can be used in projects without Serenity. Dependencies point one way only. This matches the folder list in STRUCTURE.md, except that `src/Lozema.Serenity` becomes `src/Lozema.Bridge` by the owner's decision of 2026-12-22. STRUCTURE.md is written by the owner and was not edited.

## Decision records

### ADR-01 Platform version
- **Proposed:** .NET 10 LTS.
- **Why:** Serenity 10.19.0 targets it. .NET 11 has the same end of support, so it gives no longer life.
- **Other choice:** .NET 11, after Serenity supports it.
- **Status:** versions verified; build not run.

### ADR-02 Database
- **Proposed:** PostgreSQL 18, with 15 as the oldest version tested.
- **Why:** supported until November 2030, and one version behind the newest.
- **To test:** Serenity migrations and generated queries on PostgreSQL. The free template is set up for SQL Server.

### ADR-03 Client rendering
- **Decided:** option A above, by the owner on 2026-12-22.
- **Status:** technical parts verified in a browser. Production work still waits for G1.

### ADR-04 Styling
- **Proposed:** plain CSS with `--lozema-*` variables and logical properties. One style sheet for both directions.
- **Why:** both Serenity and React can use it, and no build tool is forced on users.
- **Other choice:** a CSS framework. Rejected, because it adds a second set of rules. Serenity's own screens still need Bootstrap's grid and dialogs, so Bootstrap stays inside Lozema.Bridge only.

### ADR-05 Grid
- **Proposed:** keep SleekGrid and add roles, sort state and row counts through an extension. Offer this work to the Serenity project.
- **Why:** the grid already handles Arabic direction, pinned columns and many rows.
- **Risk:** the drawn rows may not give enough access points. If a two-week trial fails, small lists use a real HTML table and large ones keep SleekGrid.

### ADR-06 Localization
- **Proposed:** Serenity's text system with one JSON file for each language. Arabic is the source language and the fallback.
- **Needs:** adding `ar` to the culture list and `dir` to the layout, because the free template has neither.

### ADR-07 Arabic search
- **Proposed:** one normalizing function in PostgreSQL with a trigram index, and the same steps in TypeScript. Both use one shared test list.
- **Status:** function and index verified on PostgreSQL 16. The hook into Serenity's list search is to test.

### ADR-08 API
- **Proposed:** keep Serenity's service endpoints for the admin. Add a versioned JSON API only when an outside application needs one.
- **Contract:** ISO dates, plain numbers, error code with a translated message, field errors by name, and a reference number.

### ADR-09 Charts
- **Proposed:** small original SVG charts for the catalog's simple types. Chart.js (MIT) is the alternative if more types are needed.
- **Why:** full control of direction and accessibility.

### ADR-10 Build and tests
- **Proposed:** esbuild as Serenity does, pnpm workspace, xUnit, Vitest, Playwright and axe.
- **To test:** TypeScript 7.1 across all packages. Serenity pins 7.1.1-rc.

### ADR-11 Releases
- **Proposed:** all packages share one version number, on NuGet and npm, with a change log and license notices. No release without the owner's approval.

## Data

- Every table has an ID, created and changed times in UTC, and the user who did it.
- Names in several languages use a translation table, so a language can be added without changing tables.
- Changes are made by numbered migrations. Each is tested on an empty database and on a copy of the previous version.
- A version field on each record stops two people from overwriting each other.

## Request path

Browser, then ASP.NET Core, then culture, sign-in, rate limit and permission checks, then the Serenity handler, validation, PostgreSQL and audit entry. Permission and validation checks always happen on the server.

## Moving existing applications

No existing application is changed by this project. A Serenity application could later adopt Lozema in steps: tokens and theme, then layout, then components.

## License and dependency risks

| Risk | Answer |
| --- | --- |
| Commercial StartSharp material copied by mistake | Only behaviour is described. Code, icons and images are original. Reviews check the source of each asset. |
| Free Serenity changes its license or direction | MIT applies to the versions already released. Core and React do not depend on Serenity. |
| Old jQuery parts | Not used by Lozema |
| Fonts and icons | Only with a license file that allows redistribution |
| Two client libraries | React loads only on pages that need it. Page weight has a limit in the quality plan. |

## Decisions for the owner at G1

1. Serenity and React: **decided, option A.**
2. Default digits and calendar in Arabic.
3. Package names: **decided.** Lozema.Bridge replaces Lozema.Serenity. Free names on NuGet and npm are still to be checked.
4. Arabic font: IBM Plex Sans Arabic, beside Poppins, is in preview P3 for approval.
5. Themes: three named themes on one token file, requested by the owner. See themes.md.
