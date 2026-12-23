# Implementation roadmap, revision 2

Status on 22 December 2026. Nothing is approved: not the visual proposal, not production, not the Design Freeze, not White as the default. Nothing was changed in the repository, in preview P3 or in production.

The plan has 32 steps in 13 waves. Up to 5 steps can run at the same time. The earlier plan had 13 large steps and did not say who owns which file. Steps are ordered by dependency and have no dates, because the project has no deadline. It fits inside the ten stages of `study/v1` and contains all 43 tasks of the approved-then-paused build plan, each exactly once.

## Four separate approvals

Four independent decisions. Each one is open until Husam decides it in writing. One answer never decides another gate. A test result, silence or a merged change is never a decision.

| Approval | The question | What a yes allows | What it does not do | Evidence to look at | Now |
|---|---|---|---|---|---|
| Visual proposal | Is the look of Lozema White approved? | Lozema White may be added to the product code as an optional theme, once production is also approved. | It does not start production, freeze the design or change the default theme. | Interactive proposal, Side by side page, Findings matrix, Component library | Open |
| Production implementation | May work in the repository start? | The steps of the roadmap that need this gate, in dependency order. | It does not approve the look of White, freeze the design or change the default theme. Without the visual gate, everything except White itself can go on. | Roadmap, Test strategy, Baselines, Readiness report | Open |
| Design Freeze | Is the design final for this release? | From then on, a visible change needs a new decision. | It does not change the default theme and does not release anything. | F-002 proven in the production audit log, Full automated run, Checks by people on real devices and with screen readers | Open |
| White becomes the default theme | Should new people see Lozema White first? | One setting changes from azure-accessible to lozema-white. People who chose a theme keep it. | It does not remove or change any Azure theme. | White checked in the product, Way back tested | Open |

You can answer them in any order and at any time. Production without the visual approval builds everything except White. The Design Freeze and the default theme do not wait for each other in the plan.

## What can run together

| Wave | Steps |
|---|---|
| 1 | **B-01** Visual and speed baseline of the previews |
| 2 | **P-01** Workspace, checks and baselines in the repository |
| 3 | **P-02** Token layers, Azure themes, icons<br>**P-03** Arabic text functions and the search rule<br>**P-04** Admin host, database, Arabic first response |
| 4 | **P-05** Direction, focus, type and motion base<br>**P-06** Old and new value component<br>**P-07** Arabic search in the database<br>**W-01** Lozema White values |
| 5 | **P-08** Buttons, menus, messages<br>**P-09** Charts and figures<br>**P-10** Theme for the Serenity controls |
| 6 | **P-11** Fields, choices, dates<br>**P-12** Dialogs, panels, notifications<br>**P-13** Cards, loading and empty states<br>**P-14** Component library site<br>**P-15** Grid adapter |
| 7 | **P-16** Header and navigation<br>**P-17** Search and commands<br>**P-18** Forms and filter bar<br>**P-19** Serenity forms and React bridge |
| 8 | **P-20** React library<br>**P-21** Sign-in, users and roles |
| 9 | **P-22** Dashboard<br>**P-23** Products and orders<br>**P-24** Audit log<br>**P-25** Settings, languages and texts |
| 10 | **Q-01** Full automated run |
| 11 | **Q-02** Checks by people and on real devices |
| 12 | **D-01** Design Freeze<br>**D-02** White as the default theme |
| 13 | **D-03** Release candidate |

A step may start as soon as the steps it waits for are merged. It does not have to wait for its whole wave.

## Steps

| Step | Work | Lane | After | Owns | Build tasks | Findings | Done when | Needs approval |
|---|---|---|---|---|---|---|---|---|
| B-01 | Visual and speed baseline of the previews | Checks | none | none | new |  | Pictures of three Azure themes and White, two languages, three sizes. Taken twice, identical. Speed measured before and after. | none |
| P-01 | Workspace, checks and baselines in the repository | Foundation | B-01 | `tests/`<br>`.github/workflows/`<br>`build/` | IM-01.1 |  | A clean checkout builds with one command. The checks of this package run on every change and block it when they fail. Later steps add tests only in a folder of their own under tests/. | Production implementation |
| P-02 | Token layers, Azure themes, icons | Foundation | P-01 | `src/Lozema.Core/tokens/`<br>`src/Lozema.Core/icons/` | IM-01.2 | F-027, F-028 | 2,136 Azure values equal the frozen list | Production implementation |
| P-03 | Arabic text functions and the search rule | Foundation | P-01 | `src/Lozema.Core/text/` | IM-01.4 | F-005, F-006, F-016, F-017, F-019 | 34 bilingual queries and the shared word list pass | Production implementation |
| P-04 | Admin host, database, Arabic first response | Server | P-01 | `src/Lozema.AspNetCore/hosting/`<br>`examples/Lozema.Admin/Host/`<br>`examples/Lozema.Admin/Migrations/` | AD-01.1, AD-01.2, AD-03.1 |  | First run on an empty database by the written steps. The first page is Arabic, right to left | Production implementation |
| P-05 | Direction, focus, type and motion base | Foundation | P-02 | `src/Lozema.Core/base/` | IM-01.3 | F-034, F-057, F-067, F-069 | No physical left or right. Pictures match in both directions | Production implementation |
| P-06 | Old and new value component | Components | P-02 | `src/Lozema.Core/components/change/` | new | F-002 | 132 pairs pass, plus empty values, in both directions | Production implementation |
| P-07 | Arabic search in the database | Server | P-04, P-03 | `src/Lozema.AspNetCore/search/` | AD-01.3 |  | The same word list as in the browser passes | Production implementation |
| W-01 | Lozema White values | White | P-02 | `src/Lozema.Core/themes/white/` | new | F-009, F-023, F-024, F-025, F-026, F-030, F-041, F-045, F-048, F-062 | White equals the approved specification. The Azure list is still unchanged | Production implementation, Visual proposal |
| P-08 | Buttons, menus, messages | Components | P-05 | `src/Lozema.Core/components/actions/`<br>`src/Lozema.Core/components/feedback/` | IM-02.1, IM-02.5 | F-053 | Keyboard and accessibility checks in both directions | Production implementation |
| P-09 | Charts and figures | Components | P-05 | `src/Lozema.Core/components/charts/` | IM-04.2 | F-001, F-022, F-055, F-056 | Nine digit amounts fit. Direction and dates are shown and read out | Production implementation |
| P-10 | Theme for the Serenity controls | Bridge | P-05 | `src/Lozema.Bridge/theme/` | IM-05.1 |  | Free Serenity editors, dialogs and menus follow the tokens | Production implementation |
| P-11 | Fields, choices, dates | Components | P-08, P-03 | `src/Lozema.Core/components/fields/` | IM-02.2, IM-02.3, IM-02.4 | F-040, F-049, F-050, F-052 | Arabic digits accepted, one disabled look, field borders reach 3 to 1 | Production implementation |
| P-12 | Dialogs, panels, notifications | Components | P-08 | `src/Lozema.Core/components/overlays/` | IM-03.1 | F-007, F-042, F-043, F-044, F-054 | The page stays locked, focus enters, stays and returns | Production implementation |
| P-13 | Cards, loading and empty states | Components | P-08 | `src/Lozema.Core/components/content/` | IM-03.4 |  | Long and mixed text does not overflow | Production implementation |
| P-14 | Component library site | Library | P-08 | `docs/` | IM-06.1, IM-06.2 |  | Every released component has a page with its states, themes, languages and sizes. It grows with each component step | Production implementation |
| P-15 | Grid adapter | Bridge | P-10 | `src/Lozema.Bridge/grid/` | IM-05.2 | F-004, F-038, F-065 | Column names, totals and pages stay in view in the real Serenity grid, pinned column included. 10,000 rows within the budget | Production implementation |
| P-16 | Header and navigation | Components | P-12 | `src/Lozema.Core/components/shell/` | IM-03.2 | F-008, F-010, F-035 | Every page is reachable with the menu closed, by mouse, touch and keyboard | Production implementation |
| P-17 | Search and commands | Components | P-12, P-03 | `src/Lozema.Core/components/search/` | IM-03.3 | F-011, F-013, F-014, F-015 | Keyboard only use. Correct shortcut on a real Mac, no hint on touch | Production implementation |
| P-18 | Forms and filter bar | Components | P-11, P-12 | `src/Lozema.Core/components/forms/`<br>`src/Lozema.Core/components/filters/` | IM-03.5 | F-036, F-073 | Filters stay in the address, one step clears them, a panel on phones | Production implementation |
| P-19 | Serenity forms and React bridge | Bridge | P-10, P-11 | `src/Lozema.Bridge/forms/`<br>`src/Lozema.Bridge/react/` | IM-05.3, IM-05.4 |  | Forms from C# definitions work in Arabic and English | Production implementation |
| P-20 | React library | React | P-18, P-15, P-09 | `src/Lozema.React/` | IM-04.1, IM-04.3, IM-04.4 |  | Each component behaves as its core relative | Production implementation |
| P-21 | Sign-in, users and roles | Admin | P-04, P-15, P-19, P-18 | `examples/Lozema.Admin/Modules/Administration/` | AD-02.1, AD-02.2, AD-02.3 | F-018, F-071, F-074 | Every endpoint is called without rights. A person without permission does not find people by name. Invitations and activity per person are planned here, after your decision | Production implementation |
| P-22 | Dashboard | Admin | P-09, P-19, P-21, P-13 | `examples/Lozema.Admin/Modules/Dashboard/` | AD-04.1 |  | Figures equal the database, each part fails alone | Production implementation |
| P-23 | Products and orders | Admin | P-07, P-18, P-21 | `examples/Lozema.Admin/Modules/Sales/` | AD-04.2, AD-05.3 |  | Workflows end to end, two people editing one record | Production implementation |
| P-24 | Audit log | Admin | P-06, P-09, P-18, P-21 | `examples/Lozema.Admin/Modules/Audit/` | AD-05.2 | F-003, F-020, F-021 | F-002 proven on real records in both languages. Days follow the time zone of the reader | Production implementation |
| P-25 | Settings, languages and texts | Admin | P-21, P-16, P-17 | `examples/Lozema.Admin/Modules/Settings/` | AD-05.1, AD-03.2 | F-072 | Every setting that can be reset shows its default. Secrets are never returned | Production implementation |
| Q-01 | Full automated run | Checks | P-14, P-20, P-22, P-23, P-24, P-25 | `results/` | QA-01.1, QA-02.2, QA-03.1, QA-05.1 |  | From a clean checkout, with pictures, speed, security, licenses and names | Production implementation |
| Q-02 | Checks by people and on real devices | Checks | Q-01 | `docs-evidence/` | QA-02.1 |  | Phones, Safari, Firefox, Windows, NVDA, VoiceOver, TalkBack, in Arabic and English | Production implementation |
| D-01 | Design Freeze | Decisions | Q-02 | none | new |  | Your written decision | Design Freeze |
| D-02 | White as the default theme | Decisions | W-01, Q-02 | `src/Lozema.Core/default-theme.json` | new |  | One setting changes. The way back is tested | Production implementation, White becomes the default theme |
| D-03 | Release candidate | Decisions | D-01 | `release/` | QA-04.1 |  | Builds again from a clean checkout. You decide on the release | Production implementation |

The folders are the planned ones from `study/v1/STRUCTURE.md`. None of them exists yet.

## Rules for shared files

- A path has one owner. Another step that needs a change there asks for it as a small change in the owner's step.
- tokens/ belongs to P-02. White lives in its own folder, so it never edits an Azure file.
- Every component keeps its styles, script, texts and tests in its own folder. The build collects them, so there is no shared list that everybody edits.
- Interface texts live next to each component in ar and en, and the build joins them.
- A step merges only when every check is green on the latest main.

`tests/roadmap.mjs` checks that there is no circle, that steps which can run together never own the same path, that each build task has one place, and that the order between build tasks is kept.

## Risks

- **The Serenity grid** must keep column names, totals and pages in view with our styles. This is proven only when step P-15 is done.
- **Search for people** must respect permissions on the server (P-21).
- **The audit log** needs indexes on date, person and record type once it is large (P-24).
- **Shared corrections** also reach the Azure themes. Their colors stay, their behavior improves. The visual baseline will show these changes, and each one needs a reviewed new picture.
- **Many steps at once** only help if each is reviewed. If you review alone, two or three at a time is more realistic than 5.
