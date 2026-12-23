# Lozema execution plan and task backlog

Version 1, 2026-12-22. Owner: Husam Safari. Prepared by Claude from the 13 instruction files in `study/v1` and the owner decisions of 2026-12-22. The owner-authored prompts are unchanged.

## Rules that apply to every task

- Stages 1 to 7 are research, planning and a standalone HTML preview. Stages 8 to 10 stay **Blocked** until Husam approves both the preview and the implementation plan (gate G1).
- Arabic and RTL are the starting point of every deliverable. English and LTR are fully supported.
- Work stays in the local repository. Nothing is pushed to GitHub unless Husam asks.
- Only original or compatibly licensed material enters this repository. Reference screenshots stay private.
- Status values come from STRUCTURE.md: Proposed, Ready, In Progress, Review, Approved, Blocked. **Review** means Claude has finished and the owner has not yet approved. Only the owner sets Approved.
- React and Serenity follow option A, the shared design system with a bridge. The free edition's own grids, forms and editors stay, and none is rebuilt without a written reason. This choice does not approve production work.
- Colors come from measured reference values. No brand color enters before the owner approves the reference-based preview.

## Branding and naming policy

Set by the owner on 2026-12-22. It is carried out after research, approved implementation and testing, as task QA-05, and before any release.

**Lozema must have a completely independent public identity.** Serenity, Serene and StartSharp branding is removed from:

- user interfaces and sign-in pages, dashboard and administration screens;
- logos, icons and favicons;
- page titles and browser metadata;
- navigation menus and settings;
- public component names and documentation;
- package names owned by Lozema;
- error messages and notifications;
- demo pages and application templates.

All components, modules and public APIs of this project use the Lozema name.

**What stays:** legally required copyright notices, license files, third-party attribution, dependency names and technical references needed for compatibility. External dependencies are not renamed or changed in a way that breaks updates, functions, security or licenses.

**How it is checked:** an automated check reads source, built files, packages, page titles, metadata, both language files and images' names, and opens the main pages. It compares each mention with an allowed list that gives a reason. A new mention stops the release. A person also looks at logos and pictures.

## Summary

| Stage | Tasks | Status |
| --- | --- | --- |
| 1. Technical research and reference analysis | 7 | 7 Review |
| 2. Screenshots and visual measurements | 5 | 5 Review |
| 3. Component inventory and classification | 2 | 2 Review |
| 4. Component specifications and design system architecture | 4 | 4 Review |
| 5. Arabic-first admin panel architecture | 4 | 4 Review |
| 6. Interactive HTML preview and component catalog | 9 | 9 Review |
| 7. Research review and implementation planning | 3 | 2 Review, 1 In Progress |
| 8. React and TypeScript library implementation | 6 | 6 Blocked |
| 9. ASP.NET Core admin panel implementation | 5 | 5 Blocked |
| 10. Testing, documentation, performance and release | 5 | 5 Blocked |

Total: 50 tasks, 34 before G1 and 16 after it. Stages 8 to 10 are detailed at the end of this file.

## Order of work

```
Stage 1 sources, routes, features, versions
   -> Stage 2 captures and measurements
   -> Stage 3 inventory -> Stage 4 tokens and specifications
   -> Stage 5 Arabic standard, workflows, architecture
   -> Stage 6 HTML preview -> Stage 7 review
   -> G1: Husam approves preview and plan
   -> Stage 8 library -> Stage 9 admin -> Stage 10 release
```

## Stage 1. Technical research and reference analysis

### ST-01 Repository baseline

| Field | Detail |
| --- | --- |
| Objective | Confirm the repository root, revision and controlling instructions. |
| Dependencies | None |
| Source instructions | START.md; README task 1; prompt 01 |
| Required deliverables | progress-log.md (first entry) |
| Acceptance criteria | Root, revision and all 13 instruction files recorded and read. |
| Status | Review |
| Evidence | Local HEAD b33541d; 13 instruction files read; local files match origin/main byte for byte. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-02 Source register and licenses

| Field | Detail |
| --- | --- |
| Objective | Record every reference, its revision, license and permitted use. |
| Dependencies | ST-01 |
| Source instructions | README task 1 and StartSharp section; prompt 01 |
| Required deliverables | source-register.md |
| Acceptance criteria | Every source has a revision or date, a license finding and a use rule. |
| Status | Review |
| Evidence | source-register.md |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-03 Demo page inventory

| Field | Detail |
| --- | --- |
| Objective | List every page an administrator can reach, then every tab, dialog and nested screen. |
| Dependencies | ST-02 |
| Source instructions | README task 2; prompt 01 |
| Required deliverables | route-inventory.md |
| Acceptance criteria | Every discovered route has a record or an explicit blocker. |
| Status | Review |
| Evidence | 90 menu pages, 60 nested sample pages, 20 record screens and 6 gallery tabs recorded. Exceptions are listed in capture-coverage.md. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-04 StartSharp feature map

| Field | Detail |
| --- | --- |
| Objective | Map each documented feature to the demo, free Serenity and a Lozema decision. |
| Dependencies | ST-02 |
| Source instructions | README StartSharp section; prompt 01 |
| Required deliverables | feature-map.md |
| Acceptance criteria | Every page in startsharp/features is mapped with evidence and a reuse decision. |
| Status | Review |
| Evidence | 50 of 50 feature pages mapped. Client parts of the free edition were tried in ST-18; server parts were read only. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-05 Technical baseline

| Field | Detail |
| --- | --- |
| Objective | Establish supported, compatible versions and the runtime constraints. |
| Dependencies | ST-02 |
| Source instructions | README tasks 1 and 8; prompt 01 |
| Required deliverables | technical-baseline.md |
| Acceptance criteria | Versions come from official sources; each constraint is marked verified or open. |
| Status | Review |
| Evidence | technical-baseline.md |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-06 Arabic and RTL behaviour of the references

| Field | Detail |
| --- | --- |
| Objective | Record how the demo and free Serenity behave in Arabic, from server to screen. |
| Dependencies | ST-02, ST-03 |
| Source instructions | README Arabic policy; prompts 01 and 05 |
| Required deliverables | Arabic section of technical-baseline.md; later input to arabic-rtl-standard.md |
| Acceptance criteria | Findings are traced to a page or source file. |
| Status | Review |
| Evidence | 12 demo pages captured in Arabic; text files compared; free client controls run right to left; main free layout found to miss the direction setting. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-07 Secondary taxonomies

| Field | Detail |
| --- | --- |
| Objective | Extract component taxonomies from IBM Carbon, SAP Fiori and Microsoft Fluent UI for completeness only. |
| Dependencies | ST-02 |
| Source instructions | README tasks 1 and 4; project instructions 5 |
| Required deliverables | taxonomy section of component-inventory.md |
| Acceptance criteria | Each system's component list is recorded with source and date. |
| Status | Review |
| Evidence | Component names read from the current npm packages of all three systems and compared in component-inventory.md. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

## Stage 2. Screenshots and visual measurements

### ST-08 Viewport captures

| Field | Detail |
| --- | --- |
| Objective | Capture each page at 1440x900, 768x1024 and 390x844. |
| Dependencies | ST-03 |
| Source instructions | README task 3; prompt 02 |
| Required deliverables | screenshot-index.md; capture-coverage.md; private image set |
| Acceptance criteria | Every route is captured at three sizes or justified. |
| Status | Review |
| Evidence | 270 viewport captures for 90 routes; full-page captures for 10 representative pages. Nested pages were captured at 1440 and checked for overflow at 390 and 768. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-09 Interaction states

| Field | Detail |
| --- | --- |
| Objective | Capture dialogs, validation, sort, filter, paging, selection, menus, hover, focus, empty, loading and error states. |
| Dependencies | ST-03, ST-08 |
| Source instructions | README task 3; prompt 02 |
| Required deliverables | screenshot-index.md |
| Acceptance criteria | Each observable state is captured, or listed as not observable. |
| Status | Review |
| Evidence | 43 state captures, 6 message dialogs and 20 record screens; see screenshot-index.md. Loading and error were simulated in the test browser. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-10 Edge widths

| Field | Detail |
| --- | --- |
| Objective | Test 1280 and 320 widths on representative pages. |
| Dependencies | ST-08 |
| Source instructions | README task 3; prompt 02 |
| Required deliverables | capture-coverage.md |
| Acceptance criteria | Overflow and reflow results recorded per page type. |
| Status | Review |
| Evidence | 10 representative pages at 1280 and 320. One page overflows at 320. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-11 Arabic captures

| Field | Detail |
| --- | --- |
| Objective | Capture the demo in its real Arabic mode, next to English. |
| Dependencies | ST-08 |
| Source instructions | Prompt 02; prompt 05 |
| Required deliverables | screenshot-index.md |
| Acceptance criteria | Core pages are captured in both directions; no Arabic view is fabricated. |
| Status | Review |
| Evidence | 12 core pages at desktop and mobile, plus the order form, row hover and form validation in Arabic. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-12 Visual measurements

| Field | Detail |
| --- | --- |
| Objective | Measure type, color, spacing, sizes, borders, radius, shadow, density and breakpoints. |
| Dependencies | ST-08 |
| Source instructions | README task 3; prompt 02 |
| Required deliverables | measurements.md |
| Acceptance criteria | Each value is marked measured or inferred, with page and viewport. |
| Status | Review |
| Evidence | Shell, grid, form, dialog, menus, focus, dark scheme, touch sizes, chart sizes and breakpoints measured. Chart series colors and row hover color are not measured. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

## Stage 3. Component inventory and classification

### ST-13 Component inventory

| Field | Detail |
| --- | --- |
| Objective | Reconcile all sources into one deduplicated list with stable IDs. |
| Dependencies | ST-03, ST-04, ST-07, ST-09 |
| Source instructions | README task 4; prompt 03 |
| Required deliverables | component-inventory.md; component-inventory.json; component-inventory.csv |
| Acceptance criteria | Actual counts reported; states are not counted as components; every field in prompt 03 filled. |
| Status | Review |
| Evidence | 172 components with stable IDs. Rules are set per category; ST-16 and ST-17 make them specific. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-14 Gap map

| Field | Detail |
| --- | --- |
| Objective | Show which routes and features have no component, and why. |
| Dependencies | ST-13 |
| Source instructions | Prompt 03 |
| Required deliverables | gap-map.md |
| Acceptance criteria | Every route and feature is mapped or excluded with a reason. |
| Status | Review |
| Evidence | 50 of 50 features and 90 of 90 menu pages mapped or excluded. Nested pages follow their parent page. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

## Stage 4. Component specifications and design system architecture

### ST-15 Design tokens

| Field | Detail |
| --- | --- |
| Objective | Define primitive, semantic and component tokens, with reference values kept apart from Lozema decisions. |
| Dependencies | ST-12, ST-13 |
| Source instructions | README task 5; prompt 04 |
| Required deliverables | design-tokens.md; design-tokens.json |
| Acceptance criteria | Light, dark and high contrast proposed; every deviation from the reference logged; no new branding. |
| Status | Review |
| Evidence | design-tokens.md and design-tokens.json written. 96 calculated contrast checks pass in three themes. Arabic digits and calendar defaults await the owner. |
| Approval | Owner reviews at G1. New colors, fonts or styles need a separate owner decision. |

### ST-16 Core component specifications

| Field | Detail |
| --- | --- |
| Objective | Specify every component that the preview needs, to a buildable level. |
| Dependencies | ST-13, ST-15 |
| Source instructions | Prompt 04 |
| Required deliverables | component-specs/ (core) |
| Acceptance criteria | Anatomy, variants, states, data contract, tokens, keyboard, RTL and tests are written for each. |
| Status | Review |
| Evidence | 126 core components specified in 13 category files and specs.json. Numbered anatomy is used; labelled drawings come with the live preview. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-17 Remaining component specifications

| Field | Detail |
| --- | --- |
| Objective | Document the scope of every other inventory ID. |
| Dependencies | ST-13, ST-16 |
| Source instructions | Prompt 04 |
| Required deliverables | component-specs/ (remaining); library-catalog.md |
| Acceptance criteria | No inventory ID is left without documented scope. |
| Status | Review |
| Evidence | 46 advanced and deferred components have a documented scope. library-catalog.md covers navigation, search, playground, code samples and theme editor. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-18 Serenity integration map

| Field | Detail |
| --- | --- |
| Objective | Decide reuse, adapter or original build for each component. |
| Dependencies | ST-13, ST-05 |
| Source instructions | README task 8; prompt 04 |
| Required deliverables | serenity-integration-map.md |
| Acceptance criteria | Each decision cites a free Serenity API or states that none exists. |
| Status | Review |
| Evidence | 172 components mapped with source links. Client parts were run in a browser in both directions; C# parts were read only. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

## Stage 5. Arabic-first admin panel architecture

### ST-19 Arabic and RTL standard

| Field | Detail |
| --- | --- |
| Objective | Set binding rules for direction, bidi, digits, calendars, search, sorting, plurals and fonts. |
| Dependencies | ST-06, ST-11 |
| Source instructions | README Arabic policy; prompt 05 |
| Required deliverables | arabic-rtl-standard.md |
| Acceptance criteria | Every rule is testable; Arabic is the baseline. |
| Status | Review |
| Evidence | 40 numbered rules with tests. Text function and sort order tried on PostgreSQL 16. |
| Approval | Owner decides default digits and calendar. |

### ST-20 UX workflows

| Field | Detail |
| --- | --- |
| Objective | Specify administrator workflows for dashboard, catalog, product form, settings and language. |
| Dependencies | ST-13, ST-19 |
| Source instructions | README task 6; prompt 05 |
| Required deliverables | ux-spec.md; workflow matrix |
| Acceptance criteria | Each workflow covers errors, empty, loading, keyboard and three viewports. |
| Status | Review |
| Evidence | 6 workflows with states, keyboard and three widths. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### ST-21 Architecture proposal

| Field | Detail |
| --- | --- |
| Objective | Resolve the React and Serenity boundary and the package structure. |
| Dependencies | ST-05, ST-18 |
| Source instructions | README task 8; prompt 05 |
| Required deliverables | architecture-proposal.md with decision records |
| Acceptance criteria | Alternatives and trade-offs stated; proposed and verified are kept apart. |
| Status | Review |
| Evidence | Three options compared. The owner selected option A on 2026-12-22. Bridge tested with a field, the grid and a dialog. C# not run. |
| Approval | Option A selected by the owner. The other decisions wait for G1. |

### ST-22 Security plan

| Field | Detail |
| --- | --- |
| Objective | Plan sign-in, roles, audit, CSRF, validation, exports and secrets. |
| Dependencies | ST-21 |
| Source instructions | README task 8; prompt 05 |
| Required deliverables | security-plan.md |
| Acceptance criteria | Every control is enforced on the server; nothing simulated is described as real. |
| Status | Review |
| Evidence | 20 controls, each with what free Serenity gives and what Lozema adds. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

## Stage 6. Interactive HTML preview and component catalog

### PV-01 Preview foundation

| Field | Detail |
| --- | --- |
| Objective | Build the token files, Arabic-first page frame, sidebar, header and language switch. |
| Dependencies | ST-15, ST-16, ST-19, ST-20 |
| Source instructions | README task 7; prompt 06; project instructions 7 |
| Required deliverables | preview/index.html and assets |
| Acceptance criteria | Arabic RTL at first paint; no framework or paid asset; preferences persist. |
| Status | Review |
| Evidence | preview/index.html opens without a server. Arabic before any script runs. |
| Approval | HTML prototype work is authorized. It is not production code. |

### PV-02 Preview admin screens

| Field | Detail |
| --- | --- |
| Objective | Build dashboard, catalog table, product form, settings, dialogs and notifications. |
| Dependencies | PV-01 |
| Source instructions | README task 7; prompt 06 |
| Required deliverables | preview/ admin views |
| Acceptance criteria | Search, filter, sort, paging, selection and validation work; simulated parts are labelled. |
| Status | Review |
| Evidence | Dashboard, products, orders, users, settings, audit log, texts, account and sign-in. |
| Approval | As PV-01 |

### PV-03 Preview component catalog and playground

| Field | Detail |
| --- | --- |
| Objective | Show the complete component catalog with states, tokens and live controls. |
| Dependencies | PV-01, ST-17 |
| Source instructions | Prompt 06; project instructions 7 |
| Required deliverables | preview/ catalog views |
| Acceptance criteria | Every inventory ID appears, either interactive or marked as specification only. |
| Status | Review |
| Evidence | 172 of 172 IDs listed: 150 interactive, 9 shown in a page, 13 specification only. All 126 core components are interactive or shown. |
| Approval | As PV-01 |

### PV-04 Preview testing

| Field | Detail |
| --- | --- |
| Objective | Test widths, both directions, keyboard, contrast, overflow and speed. |
| Dependencies | PV-02, PV-03 |
| Source instructions | Prompt 06 |
| Required deliverables | preview-test-report.md; original screenshots |
| Acceptance criteria | Only tests that were run are reported, with failures listed. |
| Status | Review |
| Evidence | preview-test-report.md. 1,544 views without overflow; 41 interaction checks pass. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### PV-05 Preview URL

| Field | Detail |
| --- | --- |
| Objective | Give the owner an address to inspect the preview. |
| Dependencies | PV-04 |
| Source instructions | Project instructions 7; README task 7 |
| Required deliverables | Private preview link and local viewing command |
| Acceptance criteria | The owner can open every view. |
| Status | Review |
| Evidence | Local command and private link in preview-test-report.md. |
| Approval | A private link needs no approval. Any public domain needs the owner's approval of the destination. |

### PV-06 Second color audit and revised preview

| Field | Detail |
| --- | --- |
| Objective | Measure every color of the owner's chosen theme and rebuild the preview's colors from it. |
| Dependencies | PV-05 |
| Source instructions | Owner review of 2026-12-22, parts 2, 3 and 4 |
| Required deliverables | color-inventory.md, .csv and .json; design-tokens.md; preview revision P2 |
| Acceptance criteria | Every listed area has a measured value, a source and a token; no estimated color; all 172 components keep their functions. |
| Status | Review |
| Evidence | 298 entries. 316 automatic comparisons between P2 and the reference match. All preview tests ran again; see preview-test-report.md. |
| Approval | Owner approves the revised design at G1. |

### PV-07 Before and after comparison

| Field | Detail |
| --- | --- |
| Objective | Show the reference values, P1 and P2 side by side. |
| Dependencies | PV-06 |
| Source instructions | Owner review of 2026-12-22, part 5 |
| Required deliverables | visual-comparison.md; visual-comparison/index.html |
| Acceptance criteria | Pictures, swatches and remaining differences are shown; reference pictures stay outside the repository. |
| Status | Review |
| Evidence | 8 page pairs and all changed colors. The version with reference pictures is in the owner's private files. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### PV-08 Licensed fonts

| Field | Detail |
| --- | --- |
| Objective | Replace the system fonts in the preview. |
| Dependencies | PV-06 |
| Source instructions | Owner message of 2026-12-22, 12:22 UTC |
| Required deliverables | preview/assets/fonts; source-register.md |
| Acceptance criteria | Latin and Arabic fonts have an open license and load from the preview itself; no text overflows. |
| Status | Review |
| Evidence | Poppins and IBM Plex Sans Arabic, both SIL OFL 1.1. Tests in preview-test-report.md. |
| Approval | Owner approves the choice of fonts at G1. |

### PV-09 Three themes

| Field | Detail |
| --- | --- |
| Objective | Offer Lozema Azure Classic, Accessible and Dark on one token file. |
| Dependencies | PV-06, PV-08 |
| Source instructions | Owner message of 2026-12-22, 12:26 UTC |
| Required deliverables | themes.md; theme-adjustments.json; design-tokens.json; preview revision P3 with a selector, a saved choice and a comparison page |
| Acceptance criteria | Classic equals the measured values; Accessible and Dark have no contrast finding; no component style names a theme; each theme is tested alone in Arabic and English. |
| Status | Review |
| Evidence | themes.md and preview-test-report.md. |
| Approval | Owner approves the revised design at G1. |

## Stage 7. Research review and implementation planning

### RV-01 Coverage and risk review

| Field | Detail |
| --- | --- |
| Objective | Reconcile results with every instruction. |
| Dependencies | ST-01 to ST-22, PV-04 |
| Source instructions | README tasks 9 and 10; prompt 07 |
| Required deliverables | coverage-matrix.md (final); risk-register.md; quality-plan.md |
| Acceptance criteria | No instruction is without evidence or a blocker; budgets are justified. |
| Status | Review |
| Evidence | coverage-matrix.md, risk-register.md and quality-plan.md. |
| Approval | None. Research is authorized by the owner decisions of 2026-12-22. |

### RV-02 Implementation plan

| Field | Detail |
| --- | --- |
| Objective | Turn the approved scope into detailed build tasks. |
| Dependencies | RV-01, ST-21 |
| Source instructions | Prompt 07 |
| Required deliverables | task-backlog.md (implementation part, detailed) |
| Acceptance criteria | Each task has size, dependencies, tests and gate. |
| Status | Review |
| Evidence | Detailed build tasks at the end of this file; every core and advanced component is assigned. |
| Approval | Owner approval required at G1. |

### RV-03 G1 owner review

| Field | Detail |
| --- | --- |
| Objective | Present the preview and implementation plan and stop. |
| Dependencies | PV-07, PV-09, RV-02 |
| Source instructions | STRUCTURE G1; prompt 07; project instructions 8; owner review of 2026-12-22, part 6 |
| Required deliverables | approval-checklist.md; handoff.md |
| Acceptance criteria | Written approval names the preview revision and the implementation scope. |
| Status | In Progress |
| Evidence | P1: the owner did not accept the colors, 2026-12-22. P2 and the plan were approved at 12:22 UTC and put on hold at 12:26 UTC. P3 is submitted. Waiting for the owner. |
| Approval | GATE G1. Only Husam can approve, in writing, both the preview and the plan. |

## Stage 8. React and TypeScript library implementation

### IM-01 Lozema Core

| Field | Detail |
| --- | --- |
| Objective | Build framework-neutral tokens and CSS. |
| Dependencies | RV-03 |
| Source instructions | Prompt 08 |
| Required deliverables | src/Lozema.Core |
| Acceptance criteria | Both directions and all three themes pass visual checks; no component style names a theme. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### IM-02 React primitives and form controls

| Field | Detail |
| --- | --- |
| Objective | Build typed base components. |
| Dependencies | IM-01 |
| Source instructions | Prompt 08 |
| Required deliverables | src/Lozema.React (base) |
| Acceptance criteria | Each has typed API, keyboard, RTL, unit and accessibility tests. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### IM-03 React navigation, overlays and feedback

| Field | Detail |
| --- | --- |
| Objective | Build shell, dialogs, menus and messages. |
| Dependencies | IM-02 |
| Source instructions | Prompt 08 |
| Required deliverables | src/Lozema.React (shell) |
| Acceptance criteria | Focus and Escape behaviour tested in both directions. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### IM-04 React data grid and advanced patterns

| Field | Detail |
| --- | --- |
| Objective | Build grid, filters, grouping, export and the approved advanced features. |
| Dependencies | IM-03 |
| Source instructions | Prompt 08 |
| Required deliverables | src/Lozema.React (data) |
| Acceptance criteria | Meets the approved row-count and speed budget. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### IM-05 Native Serenity adapters

| Field | Detail |
| --- | --- |
| Objective | Connect Lozema styles and components to Serenity widgets. |
| Dependencies | IM-01, ST-21 decision |
| Source instructions | Prompt 08 |
| Required deliverables | src/Lozema.Bridge, the name chosen by the owner on 2026-12-22; STRUCTURE.md still lists it as src/Lozema.Serenity |
| Acceptance criteria | Works with free packages only; no duplicate runtime without a decision record. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### IM-06 Documentation site and playground

| Field | Detail |
| --- | --- |
| Objective | Publishable docs with live examples and theme editor. |
| Dependencies | IM-02 |
| Source instructions | Prompt 08 |
| Required deliverables | docs/ |
| Acceptance criteria | Every released component has docs in Arabic and English. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

## Stage 9. ASP.NET Core admin panel implementation

### AD-01 Admin host on PostgreSQL

| Field | Detail |
| --- | --- |
| Objective | Create the ASP.NET Core and Serene application with migrations and seed data. |
| Dependencies | RV-03, IM-05 |
| Source instructions | Prompt 09 |
| Required deliverables | examples/Lozema.Admin; src/Lozema.AspNetCore |
| Acceptance criteria | Runs from documented local steps against PostgreSQL. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### AD-02 Sign-in, users, roles and permissions

| Field | Detail |
| --- | --- |
| Objective | Implement server-enforced access. |
| Dependencies | AD-01, ST-22 |
| Source instructions | Prompt 09 |
| Required deliverables | Admin security modules |
| Acceptance criteria | Denied access is tested on the server. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### AD-03 Server localization

| Field | Detail |
| --- | --- |
| Objective | Render Arabic RTL on first response, with an English switch. |
| Dependencies | AD-01, ST-19 |
| Source instructions | Prompt 09 |
| Required deliverables | Localization module |
| Acceptance criteria | First HTML response has lang=ar and dir=rtl. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### AD-04 Dashboard and catalog workflows

| Field | Detail |
| --- | --- |
| Objective | Implement dashboard, search, tables and product editing. |
| Dependencies | AD-02, AD-03, IM-04 |
| Source instructions | Prompt 09 |
| Required deliverables | Admin modules |
| Acceptance criteria | Real persistence and validation tested. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### AD-05 Settings, profile and audit

| Field | Detail |
| --- | --- |
| Objective | Implement settings, account and audit log. |
| Dependencies | AD-02 |
| Source instructions | Prompt 09 |
| Required deliverables | Admin modules |
| Acceptance criteria | Changes are audited with user and time; the chosen theme is stored with the user account. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

## Stage 10. Testing, documentation, performance and release

### QA-01 Automated verification

| Field | Detail |
| --- | --- |
| Objective | Run build, lint, types, unit, integration and end-to-end tests. |
| Dependencies | IM-06, AD-05, AD-04 |
| Source instructions | Prompt 10 |
| Required deliverables | Test reports |
| Acceptance criteria | Commands, revisions and failures recorded. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### QA-02 Accessibility and visual regression

| Field | Detail |
| --- | --- |
| Objective | Check WCAG 2.2 AA and visuals in both directions at three sizes. |
| Dependencies | QA-01 |
| Source instructions | Prompt 10 |
| Required deliverables | Audit reports |
| Acceptance criteria | Failures fixed or waived by the owner. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### QA-03 Performance, security and licenses

| Field | Detail |
| --- | --- |
| Objective | Measure budgets; scan dependencies, secrets and provenance. |
| Dependencies | QA-01 |
| Source instructions | Prompt 10 |
| Required deliverables | Reports; notices |
| Acceptance criteria | No secret, commercial asset or unlicensed file. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### QA-05 Branding and naming audit

| Field | Detail |
| --- | --- |
| Objective | Make sure that the product presents itself only as Lozema. |
| Dependencies | QA-01 |
| Source instructions | Owner's Independent Branding and Naming Policy, 2026-12-22 |
| Required deliverables | Automated branding check; branding-audit.md |
| Acceptance criteria | No Serenity, Serene or StartSharp branding in the areas listed under Branding and naming policy; every remaining mention is on the allowed list; legal notices are complete. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. |

### QA-04 Release candidate

| Field | Detail |
| --- | --- |
| Objective | Prepare packages, documentation and rollback plan. |
| Dependencies | QA-02, QA-03, QA-05 |
| Source instructions | Prompt 10 |
| Required deliverables | Release candidate |
| Acceptance criteria | Reproducible from a clean checkout. |
| Status | Blocked |
| Evidence | None. |
| Approval | BLOCKED by G1. Needs Husam's written approval of the preview and the plan. Publishing, deployment and merge each need separate approval. |

## Detailed build tasks

Added by RV-02. Every task here is **Blocked by G1**. Claude builds and tests; Husam approves at the gates. Each task also needs its own tests, Arabic and English text and documentation before it can be called done.

Size compares the tasks with each other. S is small, M is medium and L is large. It is not a promise of time.

The 166 core and advanced components are each assigned to one task. The 6 deferred components are in no task: footer, rating, signature pad, carousel, stage board and map.

| ID | Task | Components | Depends on | Size | Finished when |
| --- | --- | --- | --- | --- | --- |
| IM-01.1 | Workspace, build, checks and MIT notices | - | G1 | S | A clean checkout builds with one command; the license check runs |
| IM-01.2 | Tokens, themes, densities and icons | FND 01, 02, 03, 04, 05, 06, 07 | IM-01.1 | M | All contrast pairs pass in Azure Accessible, Azure Dark and high contrast; Azure Classic equals the measured values; generated CSS equals the token file |
| IM-01.3 | Direction, focus and theme rules in CSS | FND 08, 09 | IM-01.2 | M | No left or right properties in the CSS; pictures match in both directions |
| IM-01.4 | Arabic text functions in TypeScript | - | IM-01.1 | S | Shared test list for search, digits and plurals passes |
| IM-02.1 | Buttons and menus | ACT 01, 02, 03, 04, 05, 06, 07, 08, 09, 10; OVL 05, 06 | IM-01.3 | M | Keyboard and axe tests in both directions |
| IM-02.2 | Fields | INP 01, 02, 03, 04, 05, 06, 07, 08, 11, 12, 13; FRM 01 | IM-02.1, IM-01.4 | L | Arabic digits accepted; error text is linked to the field |
| IM-02.3 | Choice controls | SEL 01, 02, 03, 04, 05, 06, 07, 08, 09 | IM-02.1 | L | Search matches Arabic letter forms; list keys work |
| IM-02.4 | Date and time | DAT 01, 02, 03, 04, 07, 09 | IM-02.2 | L | Typed and chosen dates agree; arrows mirror; Hijri display is right for a list of known dates |
| IM-02.5 | Status and messages | FBK 01, 02, 03, 04, 05, 06, 07, 08, 09, 10; OVL 07 | IM-02.1 | M | Messages are announced once |
| IM-03.1 | Dialogs and panels | OVL 01, 02, 03, 04 | IM-02.1 | M | Focus enters, stays and returns; Escape works |
| IM-03.2 | Shell and navigation | NAV 01, 02, 03, 05, 06, 07, 08, 09, 10, 11, 12, 13, 16 | IM-03.1 | L | Works at 320 px; skip link and page landmarks present |
| IM-03.3 | Command palette and notifications | OVL 09, 10 | IM-03.1 | M | Keyboard only use; Arabic search |
| IM-03.4 | Content display | LST 01, 02, 03, 04, 05, 06, 08, 09, 11 | IM-02.1 | M | Long and mixed text does not overflow |
| IM-03.5 | Forms and wizard | FRM 02, 04, 05, 06, 08, 10 | IM-02.2, IM-03.1 | L | Error summary, unsaved changes and translation fields tested |
| IM-04.1 | React grid wrapper | GRD 01, 02, 03, 04, 05, 08, 09, 10, 11, 14, 15, 20, 22; SEL 10 | IM-05.2 | L | Keyboard, sort state and row counts are exposed; 10,000 rows within the budget |
| IM-04.2 | Charts | CHT 01, 02, 03, 05, 06, 08, 09 | IM-01.3 | M | Each chart has a data table and keyboard reading |
| IM-04.3 | Advanced components, first group | NAV 04, 15; INP 09, 10, 14, 15, 16, 19; SEL 11, 12, 13; DAT 05, 06, 08; FRM 07, 09; FND 10 | IM-03.5 | L | As their core relatives |
| IM-04.4 | Advanced components, second group | GRD 06, 07, 12, 13, 16, 17, 18, 19, 21; LST 07, 10; FBK 11, 12; OVL 08, 11; CHT 04, 07, 11, 12 | IM-04.1, IM-04.2 | L | As their core relatives |
| IM-05.1 | Serenity theme | - | IM-01.3 | M | Free Serenity editors, dialogs and menus follow the tokens in both directions |
| IM-05.2 | Grid adapter with accessibility | - | IM-05.1 | L | Grid roles and sort state appear in the page; offered to the Serenity project if the owner agrees |
| IM-05.3 | Property form and adapted editors | FRM 03 | IM-05.1, IM-02.4 | L | Forms from C# definitions work in Arabic and English |
| IM-05.4 | React bridge | - | IM-05.1, IM-02.2 | M | Repeats the study tests: field, grid, dialog, clean removal |
| IM-06.1 | Documentation site and playground in Arabic and English | - | IM-02.5 | L | Every released component has a page, an example and its test evidence |
| IM-06.2 | Theme editor | - | IM-06.1 | M | Warns when a color pair is hard to read; exports tokens |
| AD-01.1 | Serene host on .NET 10 and PostgreSQL | - | G1 | M | First run on an empty database by the written steps |
| AD-01.2 | Migrations and fictional data | - | AD-01.1 | M | Up and down migrations run; no real data |
| AD-01.3 | Arabic search in the database | - | AD-01.2, IM-01.4 | S | Same shared test list as TypeScript |
| AD-02.1 | Sign-in, sessions and account | ADM 10, 12 | AD-01.1, IM-05.3 | L | SEC-01, 02, 04, 08 and 19 |
| AD-02.2 | Second factor | ADM 11 | AD-02.1 | M | SEC-03 |
| AD-02.3 | Users, roles and permissions | ADM 06, 07 | AD-02.1, IM-05.2 | L | SEC-05, 06 and 07; each endpoint is called without rights |
| AD-03.1 | Arabic first response and language switch | - | AD-01.1 | S | First HTML has lang=ar and dir=rtl |
| AD-03.2 | Language and text manager | ADM 08 | AD-03.1, IM-05.2 | M | A missing text shows Arabic and is recorded |
| AD-04.1 | Dashboard | ADM 01 | IM-04.2, AD-02.3, IM-05.4 | M | Figures equal the database; each part fails alone |
| AD-04.2 | Products and orders | ADM 02, 03 | IM-05.3, AD-02.3, AD-01.3 | L | Workflows WF-2, 3 and 4 end to end; two people editing one record |
| AD-05.1 | Settings | ADM 05 | AD-02.3 | M | WF-5; secrets are never returned |
| AD-05.2 | Audit log | ADM 09 | AD-02.3 | M | SEC-14 |
| AD-05.3 | Advanced admin patterns | ADM 04, 13, 14, 15 | AD-04.2 | L | Each has a workflow test |
| QA-01.1 | Full automated run from a clean checkout | - | All above | M | Commands, revision and failures are written down |
| QA-02.1 | Accessibility with people and screen readers | - | QA-01.1 | L | NVDA, VoiceOver and TalkBack in Arabic and English; failures fixed or accepted by the owner |
| QA-02.2 | Picture comparison | - | QA-01.1 | M | Both directions, three widths, three themes |
| QA-03.1 | Speed, security and license checks | - | QA-01.1 | M | Budgets in quality-plan.md and all SEC controls |
| QA-05.1 | Branding and naming audit, automated | - | QA-01.1 | M | The check runs in CI; no mention outside the allowed list; pictures reviewed by a person; notices complete |
| QA-04.1 | Release candidate and way back | - | QA-02.1, QA-02.2, QA-03.1, QA-05.1 | M | Builds again from a clean checkout; the owner decides on release |

### Order

Tasks on one line can run at the same time.

| Step | Tasks |
| --- | --- |
| 1 | IM-01.1, AD-01.1 |
| 2 | IM-01.2, IM-01.4, AD-01.2, AD-03.1 |
| 3 | IM-01.3, AD-01.3 |
| 4 | IM-02.1, IM-04.2, IM-05.1 |
| 5 | IM-02.2, IM-02.3, IM-02.5, IM-03.1, IM-03.4, IM-05.2 |
| 6 | IM-02.4, IM-03.2, IM-03.3, IM-03.5, IM-04.1, IM-05.4, IM-06.1, AD-03.2 |
| 7 | IM-04.3, IM-04.4, IM-05.3, IM-06.2 |
| 8 | AD-02.1 |
| 9 | AD-02.2, AD-02.3 |
| 10 | AD-04.1, AD-04.2, AD-05.1, AD-05.2 |
| 11 | AD-05.3 |
| 12 | QA-01.1 |
| 13 | QA-02.1, QA-02.2, QA-03.1, QA-05.1 |
| 14 | QA-04.1 |

### Smaller first scope

If you want to see a working admin sooner, approve only the core components. IM-04.3, IM-04.4, IM-06.2 and AD-05.3 then wait for a later decision. Nothing else depends on them. Prompt 08 asks for the theme editor, so leaving it for later is your choice.
