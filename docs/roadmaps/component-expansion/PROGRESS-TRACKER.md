# Progress

<!-- Made by docs/roadmaps/component-expansion/make.mjs from data/. Change those files, then run: pnpm roadmap:docs -->

A task is merged only with a pull request, and nothing is finished without evidence. Both are checked.

| State | Tasks |
| --- | --- |
| Planned | 7 |
| In progress | 5 |
| Built, not merged | 7 |
| Merged into develop | 31 |
| Verified | 0 |
| Blocked | 0 |

## 1.1 Enterprise component expansion

| Task | Component | State | Pull request | Evidence |
| --- | --- | --- | --- | --- |
| [CX-01](IMPLEMENTATION-TASKS.md#cx-01) | Icon | Merged into develop | [389](https://github.com/Lozema/Lozema/pull/389) | Tabler Icons was taken: one MIT license, where Lucide carries a second one for its older part, only paths, and more subjects of business; `src/Lozema.Core/icons/icon.test.ts`: groups, words, names, direction, own icons; `LozemaIconsTests.cs`: the same icons and own ones on the server; The page Icons of the library shows all 283 with a search; the 57 stand above them |
| [CX-02](IMPLEMENTATION-TASKS.md#cx-02) | FilterBuilder | Merged into develop | [386](https://github.com/Lozema/Lozema/pull/386) | `src/Lozema.React/conditions/conditions.test.ts` and `advanced-choices/choices.test.ts`: every operator in both languages, the same criteria as before; `SalesTests.cs`: the server refuses a field that it does not know; FilterBar and RecordPicker take the conditions over with CX-04 and CX-06, where the third acceptance is proven |
| [CX-03](IMPLEMENTATION-TASKS.md#cx-03) | DateRangePicker | Merged into develop | [386](https://github.com/Lozema/Lozema/pull/386) | `tests/dates/cases.json`, read by `rules.test.ts` and `DateRuleTests.cs`: the same dates on both sides; `tests/browser/dynamic-dates.test.ts`: keyboard, a day that ends while the page is open, errors, 320 pixels |
| [CX-04](IMPLEMENTATION-TASKS.md#cx-04) | FilterBar | Merged into develop | [386](https://github.com/Lozema/Lozema/pull/386), [389](https://github.com/Lozema/Lozema/pull/389) | `tests/browser/filter-set.test.ts`: choosing, ordering, leaving out, removing, focus, 320 pixels, both directions; `tests/app/views.test.ts`: the orders page with it, its old addresses, and the filters each person chose |
| [CX-05](IMPLEMENTATION-TASKS.md#cx-05) | SavedViews | Merged into develop | [389](https://github.com/Lozema/Lozema/pull/389) | `tests/browser/grid-tools.test.ts`: favorites, 24 views with a search, a mark that fails, 320 pixels; `content.test.ts`: what a person may not see is left out and said, broken and older content; `SavedViewTests.cs`: a favorite belongs to one person, rights; `tests/app/views.test.ts`: a moving period, columns and filters after a reload, a view from before |
| [CX-06](IMPLEMENTATION-TASKS.md#cx-06) | RecordPicker | Merged into develop | [388](https://github.com/Lozema/Lozema/pull/388) | `tests/browser/record-picker.test.ts`: 5,000 codes in parts with a failure in between, double, unknown and refused ones, conditions, filters, keyboard, 320 pixels; `codes.test.ts`: Arabic digits, zeros, spaces; Its first load grew from 2.5 to 3 KB; the rest loads with the new parts only |
| [CX-07](IMPLEMENTATION-TASKS.md#cx-07) | TreeView | Merged into develop | [391](https://github.com/Lozema/Lozema/pull/391) | `tests/browser/work-tree.test.ts`: moves by mouse, finger, keyboard and menu, a refused move, choosing with branches that are not loaded, 10,000 open nodes; `src/Lozema.React/work-tree/branches.test.ts` |
| [CX-08](IMPLEMENTATION-TASKS.md#cx-08) | TreeGrid | Merged into develop | [391](https://github.com/Lozema/Lozema/pull/391) | `tests/browser/load-tree.test.ts`: 100,000 records with one request, each branch with one more, a long branch in parts, a branch that fails, a search with the rows above, moving with the pointer, the menu and the keys, a refusal, choosing a branch; `TreeTests.cs`: one branch of 100,000 rows in PostgreSQL, places between two rows, circles, a missing parent, too many levels, two people, a person without the right; `tests/app/categories.test.ts` and `SalesTests.cs`: the page of categories as before, now on the shared check; A row that is dragged on a phone would fight with its menu, so there the menu moves it |
| [CX-09](IMPLEMENTATION-TASKS.md#cx-09) | MessageCenter | Merged into develop | [390](https://github.com/Lozema/Lozema/pull/390) | `tests/browser/messages.test.ts`: the number in words, the filter, a field in a closed tab, solved messages, a dialog, 320 pixels; `src/Lozema.React/messages/list.test.ts`: order, the same message once; `PageMessagesTests.cs`: the form that the page reads |
| [CX-10](IMPLEMENTATION-TASKS.md#cx-10) | RecordMarks | Merged into develop | [390](https://github.com/Lozema/Lozema/pull/390) | `tests/browser/record-marks.test.ts`: words and shapes, the person or none, the same mark in four places, a mark that fails and goes back, names in a list, the states of a module; `RecordMarkTests.cs`: marks of one person, the filter, records that may not be opened, the limit, a deleted product; `tests/app/list-panels.test.ts`: star and flag in the product list; One table holds both kinds of marks. The name of a person stands in a mark only when the page gives it, and the guide says that the server decides that |
| [CX-11](IMPLEMENTATION-TASKS.md#cx-11) | NotificationCenter | Merged into develop | [391](https://github.com/Lozema/Lozema/pull/391) | `tests/browser/notice-list.test.ts`: groups and their numbers, importance, one decision for two presses, a reason, a refusal, somebody who was faster, notices without the new fields, a phone; `tests/dotnet/Lozema.Admin.Tests/ApprovalTests.cs`: the bell decides with every check of the page |
| [CX-12](IMPLEMENTATION-TASKS.md#cx-12) | Dialog | Merged into develop | [390](https://github.com/Lozema/Lozema/pull/390) | `tests/browser/work-dialog.test.ts`: keys and pointer in both directions, the edges of the window, a window that shrinks, the whole screen and back, the question about unsaved work, a phone; `src/Lozema.React/work-dialog/place.test.ts`: limits of place and size |
| [CX-13](IMPLEMENTATION-TASKS.md#cx-13) | RichTextEditor | Merged into develop | [391](https://github.com/Lozema/Lozema/pull/391) | `tests/browser/rich-text-pictures.test.ts`: a picture by choosing, pasting and dropping, its description, a failed one, another record, keys, undo, chosen tools, alignment, a phone; `tests/dotnet/Lozema.AspNetCore.Tests/RichTextTests.cs`: what the editor writes passes the server unchanged |
| [CX-14](IMPLEMENTATION-TASKS.md#cx-14) | RichText on the server | Merged into develop | [391](https://github.com/Lozema/Lozema/pull/391) | `tests/dotnet/Lozema.AspNetCore.Tests/RichTextTests.cs`: attacks from public lists, pictures from elsewhere, and the lists of editor and server compared both ways; `tests/dotnet/Lozema.Admin.Tests/TaskFileTests.cs`: a description shows only pictures of its own task, and only to those who see it |
| [CX-15](IMPLEMENTATION-TASKS.md#cx-15) | ComboChart | Merged into develop | [390](https://github.com/Lozema/Lozema/pull/390) | `tests/browser/business-charts.test.ts`: sides of the axes, units, goals, zeros at one height, time from left to right, a phone; `src/Lozema.React/business-charts/axes.test.ts` and `refuse.test.ts`: scales, and pictures that would mislead |
| [CX-16](IMPLEMENTATION-TASKS.md#cx-16) | WaterfallChart and BulletChart | Merged into develop | [390](https://github.com/Lozema/Lozema/pull/390) | `src/Lozema.React/business-charts/sums.test.ts`: exact sums with decimals and below zero; `tests/browser/waterfall-bullet.test.ts`: where the bars start and end in both directions, words and patterns, the table, steps and rows that open, a phone |
| [CX-17](IMPLEMENTATION-TASKS.md#cx-17) | ScatterChart and BubbleChart | Merged into develop | [390](https://github.com/Lozema/Lozema/pull/390) | `tests/browser/scatter.test.ts`: order of reading, shapes, areas, points in one place, a press and Enter, a phone, 1,000 points in less than 200 ms; `src/Lozema.React/business-charts/shapes.test.ts`: the area carries the value |
| [CX-18](IMPLEMENTATION-TASKS.md#cx-18) | ChartFrame | Merged into develop | [391](https://github.com/Lozema/Lozema/pull/391) | `tests/browser/chart-frame.test.ts`: the table of ten kinds of chart, steps in and out with the focus, the whole screen with the same chart, Back of the browser, a finger |
| [CX-19](IMPLEMENTATION-TASKS.md#cx-19) | Microcharts | Merged into develop | [391](https://github.com/Lozema/Lozema/pull/391) | `tests/browser/microcharts.test.ts`: the words of each, the height of a compact row, the same picture from React and in the grid of the framework, 100 rows with and without |
| [CX-20](IMPLEMENTATION-TASKS.md#cx-20) | ActivityFeed and Timeline | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/browser/timeline.test.ts`: groups, one question for each search, a query kept in the address, steps from side to side in both directions, a phone, 10,000 entries |
| [CX-21](IMPLEMENTATION-TASKS.md#cx-21) | QuickView | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/browser/quick-view.test.ts`: every way in and out, related records and the way back, a refused and a lost action, a phone. It stands in a file of its own, so that pages with `HoverCard` do not grow |
| [CX-22](IMPLEMENTATION-TASKS.md#cx-22) | ColorPicker | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/browser/color-picker.test.ts`: the three notations typed and pasted, everything with the keyboard, contrast, a color of the theme that stays one, and that `ColorInput` without `picker` loads nothing |
| [CX-23](IMPLEMENTATION-TASKS.md#cx-23) | Combobox, MultiSelect and ItemList | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/browser/groups-in-lists.test.ts`: headings, keys through the groups, typing, and that the heading is read once |
| [CX-24](IMPLEMENTATION-TASKS.md#cx-24) | Calendar and TimePicker | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/browser/work-calendar.test.ts` and `src/Lozema.React/work-calendar/months.test.ts`: the months of 1440 to 1460 against a published table, weeks, marks, keys, date fields with Hijri months, seconds and now |
| [CX-25](IMPLEMENTATION-TASKS.md#cx-25) | MoneyText | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/browser/money.test.ts`: the points of EGP, KWD and JPY at the same place in both directions, in a table and in the data grid, copying, and one sum for each currency |
| [CX-26](IMPLEMENTATION-TASKS.md#cx-26) | Carousel, WaitDialog and FigureTag | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/browser/page-parts.test.ts`: one to four items by width, no movement by itself, both directions, progress and cancel, the badge as a button |
| [CX-27](IMPLEMENTATION-TASKS.md#cx-27) | Milestone check of 1.1 | Merged into develop | [392](https://github.com/Lozema/Lozema/pull/392) | `tests/app/modules.test.ts` and `tests/modules/kit.mjs`: the example module takes the new parts from the kit; `tests/app/product-page.test.ts`: the record page with the new parts, in both layouts; Entry 57 of `docs/PENDING-OWNER-VISUAL-REVIEW.md`: pictures and open questions |

## 1.2 Advanced analytics

| Task | Component | State | Pull request | Evidence |
| --- | --- | --- | --- | --- |
| [CX-30](IMPLEMENTATION-TASKS.md#cx-30) | Charts that filter | Merged into develop | [393](https://github.com/Lozema/Lozema/pull/393) | `tests/browser/chart-choice.test.ts`: press, touch and keyboard, the donut, letting go, one or several, and a value that the chart no longer has; `src/Lozema.React/chart-choice/chosenFilter.test.ts`: the choice as conditions for the server |
| [CX-31](IMPLEMENTATION-TASKS.md#cx-31) | VisualFilterBar | Merged into develop | [393](https://github.com/Lozema/Lozema/pull/393) | `tests/browser/visual-filters.test.ts`: switching keeps every filter, one question for each other chart and change, a phone shows fields and loads no chart, asking again after a failure; `src/Lozema.React/visual-filters/conditionChart.test.ts`: chart and field write one condition |
| [CX-32](IMPLEMENTATION-TASKS.md#cx-32) | Analytical dashboard | Merged into develop | [393](https://github.com/Lozema/Lozema/pull/393) | `tests/app/order-analysis.test.ts`: every figure opens the list with the same number, a slow or failed part holds nothing up, and the state is in the address, on the real application; `tests/browser/patterns.test.ts`, analytical page: the same as a pattern of the library; `tests/dotnet/Lozema.Admin.Tests/OrderAnalysisTests.cs`: only orders that the reader may see are counted |
| [CX-33](IMPLEMENTATION-TASKS.md#cx-33) | ChartExplorer | Merged into develop | [393](https://github.com/Lozema/Lozema/pull/393) | `src/Lozema.React/chart-explorer/kinds.test.ts` and `tests/browser/chart-explorer.test.ts`: only suitable kinds are offered, and the others say why; `tests/app/reports.test.ts`: the numbers are those of the database and a saved chart opens the same, on the real application; `tests/dotnet/Lozema.Admin.Tests/ReportExplorerTests.cs`: the page is offered only the measures of the reader, and the server refuses the others |

## 1.3 Planning and resources

| Task | Component | State | Pull request | Evidence |
| --- | --- | --- | --- | --- |
| [CX-40](IMPLEMENTATION-TASKS.md#cx-40) | GanttChart: links | Built, not merged | - | `tests/browser/planning.test.ts`: the ends of all four kinds, their words, a broken one, links by keyboard and by pulling, a refused circle, and free days of one row; `src/Lozema.React/planning/planning.test.ts`: the first day that each kind allows |
| [CX-41](IMPLEMENTATION-TASKS.md#cx-41) | Resource allocation | Built, not merged | - | `tests/browser/resource-load.test.ts`: too much in words, days off as no time, the same days below each other while either part scrolls; `src/Lozema.React/resource-load/load.test.ts`: the hours by day |
| [CX-42](IMPLEMENTATION-TASKS.md#cx-42) | PlanningCalendar | Built, not merged | - | `tests/browser/planning.test.ts`: copying with Ctrl and the mouse and with keys alone, closed hours of each row, days off by name; `tests/browser/scheduler-many.test.ts`: 1,000 events in a month scroll, and one is pulled among them |
| [CX-43](IMPLEMENTATION-TASKS.md#cx-43) | SinglePlanningCalendar | Built, not merged | - | `tests/browser/event-calendar-moves.test.ts`: pulling, stretching, making, whole days that take hours, keys, a finger, and a calendar that is only read; `src/Lozema.React/event-calendar/moves.test.ts`: the new times |
| [CX-44](IMPLEMENTATION-TASKS.md#cx-44) | DateStrip | Built, not merged | - | `tests/browser/calendar-parts.test.ts`: keys in both directions, marks, closed days, several days, a period, 320 pixels |
| [CX-45](IMPLEMENTATION-TASKS.md#cx-45) | Scheduling | Built, not merged | - | `tests/planning/cases.json`: twelve plans that `planDates.test.ts` and `PlanDatesTests.cs` both run, with circles that are refused and named; `tests/browser/planning.test.ts`: every change is shown before it is made |
| [CX-46](IMPLEMENTATION-TASKS.md#cx-46) | CalendarCard | Built, not merged | - | `tests/browser/calendar-parts.test.ts`: how many events a day has, one month at a time, narrow and wide cards |

## 1.4 Smart components

| Task | Component | State | Pull request | Evidence |
| --- | --- | --- | --- | --- |
| [CX-50](IMPLEMENTATION-TASKS.md#cx-50) | Description of data | In progress | - | - |
| [CX-51](IMPLEMENTATION-TASKS.md#cx-51) | SmartForm | In progress | - | `tests/description/cases.json`: 17 kinds of values, found the same in `checks.test.ts` and `FormChecksTests.cs`; `tests/browser/smart-form.test.ts`: sections and limits, errors with the way to the field, an own control, reading only, a newer server, 320 pixels |
| [CX-52](IMPLEMENTATION-TASKS.md#cx-52) | SmartTable | In progress | - | `DataDescriptionTests`: order, filters, digits and the values of enumerations come from C#; `tests/browser/smart-data.test.ts`: columns and first order, search and pages, filters, saved views, a view with too much, late answers, the address, 320 pixels |
| [CX-53](IMPLEMENTATION-TASKS.md#cx-53) | SmartList | In progress | - | `tests/browser/smart-data.test.ts`: the same description and data as the table, order from a menu, groups |
| [CX-54](IMPLEMENTATION-TASKS.md#cx-54) | SmartChart | In progress | - | `DataDescriptionTests`: currency and measures come from C#; `tests/description/questions.json`: page and server allow the same questions; `tests/browser/smart-chart.test.ts`: what is offered, the numbers of the table also after a filter, currency and digits, months, a failure at 320 pixels |
| [CX-55](IMPLEMENTATION-TASKS.md#cx-55) | ConfigurableCard | Planned | - | - |

## 1.5 Components for AI

| Task | Component | State | Pull request | Evidence |
| --- | --- | --- | --- | --- |
| [CX-60](IMPLEMENTATION-TASKS.md#cx-60) | AiNotice and states | Planned | - | - |
| [CX-61](IMPLEMENTATION-TASKS.md#cx-61) | AiButton | Planned | - | - |
| [CX-62](IMPLEMENTATION-TASKS.md#cx-62) | Prompts | Planned | - | - |
| [CX-63](IMPLEMENTATION-TASKS.md#cx-63) | AiWritingAssistant | Planned | - | - |
| [CX-64](IMPLEMENTATION-TASKS.md#cx-64) | Regenerate and versions | Planned | - | - |
| [CX-65](IMPLEMENTATION-TASKS.md#cx-65) | AiReview | Planned | - | - |
