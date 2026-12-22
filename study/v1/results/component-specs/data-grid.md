# Data grid

22 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Columns, pinning, resize and arrow keys mirror; numbers stay LTR.
- **Responsive:** Scrolls inside itself or switches to cards.
- **Accessibility:** Grid semantics, arrow keys, sort announced.
- **Data:** Rows, total count, sort, filter and page requests.

## LZ-GRD-01 Data grid

Work with many records. Core. Decision: Adapt.

Anatomy: (1) Header (2) rows (3) footer.

| Topic | Specification |
| --- | --- |
| Variants and states | Loading, empty, error |
| Properties and data | columns(field, title, width, align, format, sortable, pinned), service, pageSize, keyColumn |
| Events | sort, page, select, open, columnchange |
| Keyboard | arrows by cell in visual order; Home, End; PageUp, PageDown; Enter opens; Space selects |
| Accessibility | grid, row, columnheader, gridcell roles; `aria-rowcount`, `aria-sort`; name |
| Direction and language | columns start at the right in Arabic; numbers left to right, aligned to the inline end |
| Tokens | grid-header, grid-row, bg-selected |
| Used with | Pagination (LZ-GRD-03), Row selection (LZ-GRD-08), Empty state (LZ-FBK-09), Loading skeleton (LZ-FBK-08) |
| Example | الطلبات / Orders |
| Acceptance test | 10 columns and 500 rows work by keyboard; only the grid scrolls sideways |

## LZ-GRD-02 Simple table

Show few rows. Core. Decision: Build.

Anatomy: (1) Header (2) rows.

| Topic | Specification |
| --- | --- |
| Variants and states | Striped, compact |
| Properties and data | columns, rows, caption, striped |
| Events | none |
| Keyboard | none, unless cells hold controls |
| Accessibility | table with caption and header scope |
| Direction and language | as Data grid |
| Tokens | bg-subtle, border-subtle |
| Used with | Card (LZ-LST-01) |
| Example | بنود الطلب / Order lines |
| Acceptance test | scrolls inside its own box at 390 |

## LZ-GRD-03 Pagination

Move between pages. Core. Decision: Adapt.

Anatomy: (1) Range (2) size (3) buttons.

| Topic | Specification |
| --- | --- |
| Variants and states | First, last |
| Properties and data | page, pageSize, total, sizes |
| Events | change |
| Keyboard | Tab, Enter |
| Accessibility | nav label; new range announced |
| Direction and language | first and next icons flip; 1-50 of 830 isolated |
| Tokens | text-secondary, control-height |
| Used with | Icon button (LZ-ACT-02), Select (LZ-SEL-05) |
| Example | 1-50 من 830 / 1-50 of 830 |
| Acceptance test | deleting the last row of the last page goes back one page |

## LZ-GRD-04 Quick search

Search the grid. Core. Decision: Adapt.

Anatomy: (1) Field (2) clear.

| Topic | Specification |
| --- | --- |
| Variants and states | No results |
| Properties and data | value, field, delay |
| Events | search, clear |
| Keyboard | Enter searches now; Escape clears |
| Accessibility | search role; result count announced |
| Direction and language | text direction auto; same matching rules as Combobox |
| Tokens | input tokens |
| Used with | Data grid (LZ-GRD-01), Icon button (LZ-ACT-02) |
| Example | بحث / Search |
| Acceptance test | a slow old answer never replaces a newer one |

## LZ-GRD-05 Quick filters

Filter by common fields. Core. Decision: Adapt.

Anatomy: (1) Filter chips.

| Topic | Specification |
| --- | --- |
| Variants and states | Active |
| Properties and data | filters(field, type, value), layout |
| Events | change, clear |
| Keyboard | as each control |
| Accessibility | group label; active count in the name |
| Direction and language | chips flow from the inline start |
| Tokens | bg-selected, border-default |
| Used with | Combobox (LZ-SEL-06), Date range picker (LZ-DAT-02), Tag (LZ-FBK-03) |
| Example | الحالة: مشحون / Status: Shipped |
| Acceptance test | filters are kept in the address and restored by Back |

## LZ-GRD-06 Column header filter

Filter from the header. Advanced. Decision: Build.

Anatomy: (1) Menu (2) value list.

- **In scope:** Value list, search and conditions from the column menu.
- **Not in scope:** Filters across tables.
- **States:** Active.
- **Built from:** Menu (LZ-OVL-05), Checkbox group (LZ-SEL-02).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-07 Query bar

Type search and conditions. Advanced. Decision: Build.

Anatomy: (1) Field (2) suggestions (3) help.

- **In scope:** Typed conditions with suggestions, plain search as fallback.
- **Not in scope:** Natural language.
- **States:** Invalid query.
- **Built from:** Combobox (LZ-SEL-06), Popover (LZ-OVL-07).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-08 Row selection

Select records. Core. Decision: Adapt.

Anatomy: (1) Checkbox (2) bar.

| Topic | Specification |
| --- | --- |
| Variants and states | Some, all |
| Properties and data | mode: one or many, keys, allPages |
| Events | change |
| Keyboard | Space toggles; Shift with arrows extends |
| Accessibility | `aria-selected`; count announced |
| Direction and language | checkbox column at the inline start |
| Tokens | bg-selected, accent |
| Used with | Data grid (LZ-GRD-01), Bulk action bar (LZ-GRD-09) |
| Example | تحديد الكل / Select all |
| Acceptance test | says clearly if only this page or all results are chosen |

## LZ-GRD-09 Bulk action bar

Act on selected records. Core. Decision: Build.

Anatomy: (1) Count (2) actions.

| Topic | Specification |
| --- | --- |
| Variants and states | Running |
| Properties and data | count, actions, progress |
| Events | action, clear |
| Keyboard | Tab after the grid header; Escape clears |
| Accessibility | status with the count; does not steal focus |
| Direction and language | as Toolbar |
| Tokens | bg-raised, border-default |
| Used with | Toolbar (LZ-ACT-08), Progress bar (LZ-FBK-06), Confirmation dialog (LZ-OVL-02) |
| Example | تم تحديد 3 / 3 selected |
| Acceptance test | partial failure lists which records failed and why |

## LZ-GRD-10 Column picker

Show and order columns. Core. Decision: Reuse.

Anatomy: (1) Dialog (2) list.

| Topic | Specification |
| --- | --- |
| Variants and states | Pinned |
| Properties and data | columns, visible, pinned, order |
| Events | apply, reset |
| Keyboard | Up and Down move; Space shows or hides |
| Accessibility | each column has named move buttons, so dragging is optional |
| Direction and language | pinned start and end follow direction |
| Tokens | as Dialog |
| Used with | Dialog (LZ-OVL-01), Checkbox (LZ-SEL-01) |
| Example | الأعمدة / Columns |
| Acceptance test | settings are kept per user |

## LZ-GRD-11 Column resize and pin

Adjust columns. Core. Decision: Reuse.

Anatomy: (1) Handle (2) menu.

| Topic | Specification |
| --- | --- |
| Variants and states | Pinned start, end |
| Properties and data | minWidth, width, pinned |
| Events | resize, pin |
| Keyboard | column menu offers width and pin without a mouse |
| Accessibility | menu items are named by column |
| Direction and language | handle at the inline end; pin start is on the right in Arabic |
| Tokens | border-default, border-focus |
| Used with | Data grid (LZ-GRD-01), Menu (LZ-OVL-05) |
| Example | تثبيت في البداية / Pin to start |
| Acceptance test | dragging outward widens in both directions |

## LZ-GRD-12 Saved views

Reuse grid settings. Advanced. Decision: Build.

Anatomy: (1) List (2) save.

- **In scope:** Personal and shared sets of columns, sort and filters.
- **Not in scope:** Sharing outside the application.
- **States:** Shared, default.
- **Built from:** Menu (LZ-OVL-05), Dialog (LZ-OVL-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-13 Grouping panel

Group rows by column. Advanced. Decision: Build.

Anatomy: (1) Drop area (2) groups.

- **In scope:** Group by up to three columns, by menu or dragging.
- **Not in scope:** Server cubes.
- **States:** Expanded.
- **Built from:** Data grid (LZ-GRD-01), Tag (LZ-FBK-03).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-14 Summary row

Totals of columns. Core. Decision: Adapt.

Anatomy: (1) Cells.

| Topic | Specification |
| --- | --- |
| Variants and states | Sum, average, count |
| Properties and data | field, function, format |
| Events | none |
| Keyboard | reached by arrow keys after the last row |
| Accessibility | row header says Total |
| Direction and language | as Data grid |
| Tokens | bg-subtle, body-strong |
| Used with | Data grid (LZ-GRD-01) |
| Example | الإجمالي / Total |
| Acceptance test | says whether the total covers the page or all results |

## LZ-GRD-15 Expandable row

Details under a row. Core. Decision: Build.

Anatomy: (1) Toggle (2) content.

| Topic | Specification |
| --- | --- |
| Variants and states | Open |
| Properties and data | expanded, content |
| Events | toggle |
| Keyboard | Enter or Space on the toggle |
| Accessibility | `aria-expanded`; content follows the row |
| Direction and language | toggle at the inline start; chevron flips |
| Tokens | bg-subtle |
| Used with | Data grid (LZ-GRD-01), Key-value list (LZ-LST-03) |
| Example | تفاصيل الطلب / Order details |
| Acceptance test | row stays open after a refresh |

## LZ-GRD-16 Inline grid editing

Edit cells. Advanced. Decision: Adapt.

Anatomy: (1) Cell editor (2) undo.

- **In scope:** Edit cells with undo, validation and one save.
- **Not in scope:** Formulas.
- **States:** Dirty, invalid.
- **Built from:** Data grid (LZ-GRD-01), Form field (LZ-FRM-01), Save bar (LZ-FRM-05).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-17 Virtual scrolling

Browse very long lists. Advanced. Decision: Adapt.

Anatomy: (1) Viewport.

- **In scope:** Very long lists with correct row counts for readers.
- **Not in scope:** Unlimited row height changes.
- **States:** Loading rows.
- **Built from:** Data grid (LZ-GRD-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-18 Tree grid

Show hierarchy in a grid. Advanced. Decision: Adapt.

Anatomy: (1) Toggle (2) indent.

- **In scope:** Indented rows, arrow toward the text opens a branch.
- **Not in scope:** Dragging between levels.
- **States:** Expanded.
- **Built from:** Data grid (LZ-GRD-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-19 Pivot table

Summarize by two dimensions. Advanced. Decision: Build.

Anatomy: (1) Fields (2) matrix.

- **In scope:** Row and column fields, sums and counts, export.
- **Not in scope:** Custom formulas.
- **States:** Collapsed.
- **Built from:** Data grid (LZ-GRD-01), Combobox (LZ-SEL-06).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-20 Export dialog

Export records. Core. Decision: Build.

Anatomy: (1) Format (2) rows (3) columns.

| Topic | Specification |
| --- | --- |
| Variants and states | Preparing, failed |
| Properties and data | formats, scope: page, selection, all; columns |
| Events | export, cancel |
| Keyboard | as Dialog |
| Accessibility | progress and failure announced |
| Direction and language | Excel sheet is right to left in Arabic; PDF shapes Arabic |
| Tokens | as Dialog |
| Used with | Dialog (LZ-OVL-01), Selectable cards (LZ-SEL-09), Progress bar (LZ-FBK-06) |
| Example | تصدير إلى Excel / Export to Excel |
| Acceptance test | exports only what the user may see; formulas in text are neutralized |

## LZ-GRD-21 Import dialog

Import records from a file. Advanced. Decision: Build.

Anatomy: (1) Upload (2) mapping (3) result.

- **In scope:** Excel and CSV, column mapping, test run, errors by row.
- **Not in scope:** Background sync.
- **States:** Errors by row.
- **Built from:** File upload (LZ-INP-12), Step wizard (LZ-FRM-10), Simple table (LZ-GRD-02).
- **Preview:** shown in the catalog, not interactive.

## LZ-GRD-22 Card view

Show records as cards. Core. Decision: Build.

Anatomy: (1) Cards (2) switch.

| Topic | Specification |
| --- | --- |
| Variants and states | Selected |
| Properties and data | items, template, selected |
| Events | open, select |
| Keyboard | Tab to each card; Enter opens |
| Accessibility | list semantics; same data as the grid |
| Direction and language | flows from the inline start |
| Tokens | card tokens, bg-selected |
| Used with | Card (LZ-LST-01), Pagination (LZ-GRD-03), Row selection (LZ-GRD-08) |
| Example | بطاقات المنتجات / Product cards |
| Acceptance test | sort, filter and selection carry over from the grid |
