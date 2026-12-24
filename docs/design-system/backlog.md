# Backlog of the design system

<!-- Made by study/v2/make.mjs. Change the files that it reads, then run: pnpm design-system:docs -->

Ordered by the owner on 2026-12-24. 79 tasks in 23 phases, apart from the 54 build tasks and from the task management, and counted with neither. One file for each phase in `backlog/`.

✓ done, · not yet, – does not apply. No step stands for another: merged is not on staging, and on staging is not verified.

| Step | Done | Of |
| --- | --- | --- |
| Implemented | 76 | 79 |
| Tested | 71 | 74 |
| Merged | 65 | 79 |
| On staging | 10 | 64 |
| Verified on staging | 0 | 64 |

## DS-00 Repository inspection and coordination

Stream: Program. Waits for: nothing.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-00.1** Read the latest develop and name what changed after 2541141 | Every change is named with its pull request | ✓ | – | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-00.2** Divide the work so that no two streams build the same thing | Each stream has its own folders and phases | ✓ | – | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |

## DS-01 Original requirements reconciliation

Stream: Program. Waits for: DS-00.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-01.1** Read each of the 172 entries against its specification and the code | Each entry has a state, a place in the code and its gaps<br>The check fails when a named file does not exist | ✓ | ✓ | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-01.2** Explain the counts 85, 117, 172, 126, 40 and 6 | Each number has its method and commit | ✓ | – | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-01.3** Reopen IM-06.1 and IM-06.2 | The matrix and the status say what is missing | ✓ | – | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |

## DS-02 External library comparison

Stream: Program. Waits for: DS-00.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-02.1** Read what each reference system offers | Package, version and license of each are recorded<br>No name is written from memory | ✓ | ✓ | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-02.2** Name the counterpart of each entry with its address | Every name exists in the package read<br>No address is guessed | ✓ | ✓ | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-02.3** Classify what the references have beyond the 172 | Core, recommended, future, business or out of scope, each with a reason | ✓ | ✓ | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-02.4** Compare the data grid feature by feature | Every line of section 10 has a state and a place | ✓ | ✓ | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-02.5** Compare properties and events with the references | For each entry: what a reference offers and Lozema does not, and whether it matters | ✓ | ✓ | ✓ | – | – | [#197](https://github.com/Lozema/Lozema/pull/197) |

- DS-02.1: The Fluent documentation needs a browser that the build machine may not open; its names come from the published package.

## DS-03 Master coverage matrix

Stream: Program. Waits for: DS-01, DS-02.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-03.1** Machine-readable inventory of all entries | One file holds requirement, code, counterparts and gaps of each id | ✓ | ✓ | ✓ | – | – | [#196](https://github.com/Lozema/Lozema/pull/196), [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-03.2** Measure the 18 dimensions from the built site | Each has numerator, denominator, baseline and target<br>Nothing is typed by hand that a program can read | ✓ | ✓ | ✓ | · | · | [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-03.3** Dashboard page in the library | It shows the measurements and every entry, with filters, in both languages | ✓ | ✓ | ✓ | · | · | [#197](https://github.com/Lozema/Lozema/pull/197) |
| **DS-03.4** Numbers never fall unnoticed | CI fails when a dimension falls below the last merged value | ✓ | ✓ | ✓ | · | · | [#197](https://github.com/Lozema/Lozema/pull/197) |

## DS-04 Documentation architecture

Stream: Library site. Waits for: DS-01.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-04.1** Folder format for groups of pages | A group is found without a change in a shared file<br>A sample may be React, plain HTML or a widget of the framework | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-04.2** Machine-readable list of all pages | pages.json names properties, events, states, sections and tests of each page | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-04.3** Sections of the site beside the components | Every section of the order has a page, in both languages<br>Breadcrumbs, table of contents and a link to each section | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-04.4** The 30 parts of a component page | Each part is there or its absence is explained | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |

- DS-04.4: 2 of the 128 entries with a counterpart in the framework have no example of it yet, see DS-06.3.

## DS-05 Universal Playground

Stream: Library site. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-05.1** Playground on every component page | Language, theme, density, width, state, content and the public properties | ✓ | ✓ | ✓ | · | · | [#192](https://github.com/Lozema/Lozema/pull/192), [#208](https://github.com/Lozema/Lozema/pull/208) |
| **DS-05.2** All widths, direction apart from the language, full screen | 320 to 1440, full and own width | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-05.3** Undo, redo, event log, configuration as JSON | Shared addresses carry data only, never code | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-05.4** Controls for ranges, colors, dates and structured data | Only controls that matter to the component | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |

## DS-06 Automatic API documentation

Stream: Library site. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-06.1** Properties and events from the types | A property without words in both languages fails the check | ✓ | ✓ | ✓ | · | · | [#192](https://github.com/Lozema/Lozema/pull/192) |
| **DS-06.2** Methods, deprecated and version introduced | Nothing is invented where it is not known | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-06.3** Interfaces for the framework and for C# | Every published example compiles | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |

- DS-06.2: No property is marked as deprecated or with a version, because nothing has been released. The table shows both as soon as the comment in the source has them.
- DS-06.3: 44 of the 172 entries have no counterpart in the framework. They are listed on the coverage page, each with its reason, and a test compares the list with the integration map of the study. The measure asks for the other 128, at the start too: 126 have an example. Open: pagination and the Kanban board, see DS-07 and DS-13.

## DS-07 Data Grid completion

Stream: Data grid and Kanban. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-07.1** Simple table | Reusable, from data and columns, with its own page | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |
| **DS-07.2** Expandable rows | Lazy, loading, empty, error, keyboard, nested | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |
| **DS-07.3** Column chooser and pinning by the person | Works by keyboard and is remembered | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |
| **DS-07.4** List and card switch on wide screens | The choice is remembered | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |
| **DS-07.5** Export dialog | Rows, columns, format, summaries; rights are checked on the server | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |
| **DS-07.6** Chosen rows, bulk bar and totals as reusable parts | Used by at least one real page | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |
| **DS-07.7** Grid section and grid playground in the library | The real grid with small and large invented data | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |
| **DS-07.8** Measured limits | Speed and memory with large data, written down | ✓ | – | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203) |

- DS-07.6: Shift with the arrows in the main grid.
- DS-07.6: Totals reached with the arrow keys.
- DS-07.8: Phones, Firefox and WebKit, and more than 100,000 rows.

## DS-08 Missing reusable components

Stream: Library site. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-08.1** Lookup that creates a record | Dialog, rights, errors, choice at once, cancel, refresh | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-08.2** Horizontal bars | Long names stay readable in both directions | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |

## DS-09 Navigation and application shell

Stream: Shell and page patterns. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-09.1** Working examples of the ten entries of the frame | Header, side menu, rail, phone menu, skip link, vertical tabs, user menu, language, theme, links | ✓ | ✓ | ✓ | · | · | [#201](https://github.com/Lozema/Lozema/pull/201) |
| **DS-09.2** Notification center, C# form and field additions | Working examples, not sentences | ✓ | ✓ | ✓ | · | · | [#201](https://github.com/Lozema/Lozema/pull/201) |
| **DS-09.3** Frame, look and links as React components | AppShell, ThemeProvider and Link in one file of the package<br>The pages of the library draw the frame with it | ✓ | ✓ | · | · | · | [#218](https://github.com/Lozema/Lozema/pull/218) |

## DS-10 Foundations and design tokens

Stream: Tokens and theme editor. Waits for: DS-01.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-10.1** Classify fixed sizes in shared parts | Each is a token or an intended constant | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |
| **DS-10.2** Tokens for type, space, borders, elevation, sizes, density and motion | The approved look does not change by one pixel | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |
| **DS-10.3** Pages for the foundations | Six entries with working examples | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |
| **DS-10.4** Nothing is underlined | A check fails for an underline | ✓ | ✓ | ✓ | ✓ | · | [#195](https://github.com/Lozema/Lozema/pull/195) |

## DS-11 Component states and examples

Stream: Library site. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-11.1** All states of section 13 | Each state that a specification names can be seen | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204), [#208](https://github.com/Lozema/Lozema/pull/208) |
| **DS-11.2** Pictures for image parts | Own pictures, no empty frames | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-11.3** 403, 404, 500 and offline | Shown as pages | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |

- DS-11.1: LZ-SEL-05 open: the browser draws the list of a native select, a page cannot open it. LZ-NAV-16 visited: a visited link keeps its color on purpose, the page says why.
- DS-11.1: The 15 entries of the grid and the board, see DS-07 and DS-13.

## DS-12 Six deferred components

Stream: Library site. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-12.1** Kanban board | Drag, keyboard, columns, cards, order, lanes, limits, phone, both directions<br>The task board uses it | ✓ | ✓ | ✓ | · | · | [#203](https://github.com/Lozema/Lozema/pull/203), [#199](https://github.com/Lozema/Lozema/pull/199) |
| **DS-12.2** Rating | Half steps, read-only, keyboard | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-12.3** Signature pad | Says that it proves no identity | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-12.4** Image carousel | Stops by itself for reduced motion | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-12.5** Map | Works without a paid key; the provider can be changed | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-12.6** Footer | In the frame of the application | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204), [#208](https://github.com/Lozema/Lozema/pull/208) |

- DS-12.1: The task board that uses it comes with pull request 199.

## DS-13 Administrative page patterns

Stream: Shell and page patterns. Waits for: DS-04, DS-09.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-13.1** The 15 patterns LZ-ADM-01 to 15 | Live, with invented data, with anatomy, rights, states and code | ✓ | ✓ | ✓ | · | · | [#201](https://github.com/Lozema/Lozema/pull/201) |
| **DS-13.2** Classic and tabbed records, split view, page and dialog | Each can be tried | ✓ | ✓ | ✓ | · | · | [#201](https://github.com/Lozema/Lozema/pull/201) |

## DS-14 Search and discovery

Stream: Library site. Waits for: DS-04.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-14.1** Ranked search in both languages | Names, ids, synonyms, properties, events, descriptions<br>All 20 searches of the order are tested | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |
| **DS-14.2** Marks, last searches and help without results | By keyboard too | ✓ | ✓ | ✓ | · | · | [#204](https://github.com/Lozema/Lozema/pull/204) |

## DS-15 Complete Visual Theme Editor

Stream: Tokens and theme editor. Waits for: DS-10.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-15.1** Token groups A to G | Type, space, borders, sizes, density and motion beside colors | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |
| **DS-15.2** Preview that can be used | Click, type, open, sort | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |

- DS-15.2: The page with the main data grid of the admin framework joins the preview by itself once the library has one (DS-07).

## DS-16 Advanced Theme Editor functionality

Stream: Tokens and theme editor. Waits for: DS-15.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-16.1** Named drafts, undo, redo and reset at three levels | A draft survives closing the browser | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |
| **DS-16.2** Import and export with a versioned schema | A round trip loses nothing; wrong files are refused | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |
| **DS-16.3** Palettes, contrast and suggestions | Every documented pair is measured | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |
| **DS-16.4** Before and after, side by side | In both languages and three widths | ✓ | ✓ | ✓ | ✓ | · | [#202](https://github.com/Lozema/Lozema/pull/202) |

## DS-17 Accessibility and internationalization

Stream: Program. Waits for: DS-07, DS-09, DS-11, DS-12, DS-13.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-17.1** Automatic check of every page | Both languages, all themes, no serious fault | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |
| **DS-17.2** Keyboard and focus of every part | Tested in a browser, not read from the code | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |
| **DS-17.3** Mixed text, digits, dates, amounts and addresses | Both directions | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |
| **DS-17.4** Zoom and touch targets | 400 percent and 24 pixels | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |
| **DS-17.5** Checks by people | Counted apart from the automatic ones | · | · | · | · | · | – |

- DS-17.1: The page around an example is checked in the default theme, the example in all.
- DS-17.2: Goes through with Tab; arrow keys inside of a part are tested one by one in the file of its group.
- DS-17.3: The grid of the framework writes numbers for the culture of the server; the choice of digits does not reach it.
- DS-17.5: Needs people with a screen reader and real devices.

## DS-18 Independent package consumption

Stream: Packages and guides. Waits for: DS-00.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-18.1** Clean example outside the workspace | Installs the locally built packages and builds for production | ✓ | ✓ | ✓ | – | – | [#198](https://github.com/Lozema/Lozema/pull/198) |
| **DS-18.2** Sizes, tree shaking and dependencies | Measured and written down | ✓ | ✓ | ✓ | – | – | [#198](https://github.com/Lozema/Lozema/pull/198) |
| **DS-18.3** Package data and release settings | Nothing is published | ✓ | ✓ | ✓ | – | – | [#198](https://github.com/Lozema/Lozema/pull/198) |

- DS-18.3: The owner decides about a release.

## DS-19 Documentation and open-source readiness

Stream: Packages and guides. Waits for: DS-18.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-19.1** README, CONTRIBUTING, CHANGELOG, SECURITY | No command that was not run<br>No reporting address is invented | ✓ | ✓ | ✓ | – | – | [#198](https://github.com/Lozema/Lozema/pull/198) |
| **DS-19.2** Guides | Nine guides of section 23 | ✓ | ✓ | ✓ | · | · | [#198](https://github.com/Lozema/Lozema/pull/198) |

## DS-20 Automated regression testing

Stream: Program. Waits for: DS-04, DS-07, DS-11.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-20.1** Test matrix | Seven widths, six themes, three browsers; what runs when is written down | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |
| **DS-20.2** A new public component without page, example or words fails | Proven by a self test | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |
| **DS-20.3** Links, pictures, console errors, overflow, translations | Checked on every page | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |
| **DS-20.4** Speed of the site and of the grid | Budgets in CI | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |

- DS-20.3: Addresses outside the library are not opened.
- DS-20.4: Every page loads the script of all components, 346 KB packed; it should load only what the page shows.

## DS-21 Final external comparison

Stream: Program. Waits for: DS-07, DS-08, DS-12, DS-15, DS-16.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-21.1** Read the references again and close the matrix | Every gap is closed or named with its reason | ✓ | ✓ | · | · | · | [#218](https://github.com/Lozema/Lozema/pull/218) |
| **DS-21.2** Private comparison page | Filter by component; only public addresses, no private pictures | ✓ | ✓ | · | · | · | [#209](https://github.com/Lozema/Lozema/pull/209) |

- DS-21.1: The names were read in version 6.7.4 of antd; 6.7.5, published since, exports the same ones. The other five have no newer version.
- DS-21.2: Make and publish it again when the last gaps are closed.

## DS-22 Staging verification and delivery

Stream: Program. Waits for: DS-17, DS-18, DS-19, DS-20, DS-21.

| Task | Done when | Implemented | Tested | Merged | On staging | Verified on staging | Pull request |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **DS-22.1** Every page opened on staging | Behind the existing password | · | · | · | · | · | – |
| **DS-22.2** Final review package | The 20 parts of section 27 | · | · | · | · | · | – |

- DS-22.1: Pages behind the password need the owner or a signed-in browser.
