# Quality plan

Proposed, 2026-12-22, not approved. It covers the build stages 8 to 10. **Targets** are goals. **Measured** values come from this study and describe the preview or the packages, never a finished product.

## Speed and size

| Item | Target | Why this number | Measured in the study |
| --- | --- | --- | --- |
| Largest content visible | At most 2.5 s for 75% of visits | The [Core Web Vitals](https://web.dev/articles/vitals) "good" limit | Not measured |
| Response to an action | At most 200 ms for 75% of visits | Same source | Preview, slowed four times: 118 ms for a page change |
| Movement while loading | At most 0.1 | Same source | Preview: 0 |
| JavaScript for a Serenity list page, compressed | At most 320 KB | Serenity is 226 KB. This leaves 94 KB for Lozema and the page | Serenity 226 KB |
| JavaScript added by a React part, compressed | At most 100 KB | React is 67 KB. This leaves 33 KB for components | React 67 KB |
| Lozema CSS, compressed | At most 30 KB | About three times the preview's styles, for the full set | Preview: 9 KB |
| Grid with 10,000 rows | Scrolls without empty flashes; sort at most 1 s from click to rows | List pages are the main work of an admin | Database search over 200,000 rows: 2.2 ms |
| Database query on a list page | At most 100 ms at 200,000 rows for 95% of requests | Leaves time for the server and network in a 1 s sort | Same |

A build that exceeds a size target fails. Raising a target needs a written reason and the owner's agreement.

## Accessibility

- WCAG 2.2 level AA for every component and page, in Arabic and English.
- axe runs on each component state. No finding is accepted without a written reason.
- Keyboard test for each interactive component, in both directions.
- People test the main workflows with NVDA, VoiceOver and TalkBack, in Arabic and English, before a release candidate.
- 200% text size and a width of 320 px work without sideways page scrolling.

## Test levels

| Level | Tool | Covers | When |
| --- | --- | --- | --- |
| Types and style | TypeScript, ESLint, .NET analyzers | All code | Each change |
| Unit | Vitest, xUnit | Functions, components, permission rules | Each change |
| Shared Arabic list | Both | Search, digits, plurals, sorting | Each change |
| Integration | xUnit with a real PostgreSQL | Migrations, handlers, access denied | Each change |
| Workflow | Playwright | WF-1 to WF-6 in both languages | Each change |
| Pictures | Playwright | Components in 2 directions, 3 themes, 3 widths | Each change to styles |
| Accessibility | axe with Playwright | Components and pages | Each change |
| Security | The SEC list, secret scan, dependency check | Whole product | Each change; full list before release |
| Browsers | Chrome, Edge, Firefox, Safari | Main workflows | Before release |

There is no single coverage percentage. Permission rules, money, dates and Arabic text functions need a test for every branch. A failing test is fixed, never switched off.

## When a component is done

1. It follows its specification in component-specs/.
2. It works in Arabic and English, in three themes and at three widths.
3. Its unit, keyboard, axe and picture tests pass, and the results are linked.
4. It has a documentation page in both languages with an example.
5. It contains no copied commercial code or image, and its licenses are listed.

## Themes

Each theme is tested alone, in Arabic and in English: contrast of text, edges, icons and focus in every component state, and layout at 1440, 768, 390 and 320 px. Accessible and Dark must have no finding. Classic may fail only on the colors listed in themes.md; any other finding stops the release. A check makes sure that no component style names a theme.

## Branding check

Before a release, an automated check looks for Serenity, Serene and StartSharp branding in interfaces, titles, metadata, texts, documentation, templates, file names and package names. Allowed mentions are listed with a reason: licenses, notices, attribution, dependency names and compatibility references. Any other mention stops the release. See QA-05 in task-backlog.md.

## Release

- One version number for all packages. While below 1.0, breaking changes are listed in the change log.
- NuGet and npm packages carry the MIT license and a notice file for outside parts.
- Package names are checked for availability before the first release.
- Publishing, merging, deployment and DNS changes each need the owner's written approval.
- Way back: the previous package version stays available, and each migration has a tested down step or a written restore step.
