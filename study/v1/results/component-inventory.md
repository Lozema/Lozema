# Component inventory

Version 1 draft, 2026-12-22. **172 components**: 126 core, 40 advanced, 6 deferred. The planning estimate was 120 to 150. The count is higher because charts, admin page patterns and foundations each have their own entries. It is a draft for review, not a quota.

The estimate of 40 to 50 essentials for the preview is exceeded, because the owner asked for the complete catalog. States and variants are listed inside a component and are not counted.

- **Reuse** (5): free Serenity already provides it. **Adapt** (64): extend or restyle a free Serenity part. **Build** (103): original work.
- Decisions are proposals. serenity-integration-map.md gives the evidence for each one.
- Direction, responsive, accessibility, data and test rules are set per category here. The files in component-specs/ make them specific to each component.
- The JSON and CSV files hold every field.

## Reference lists compared

| System | Package | How it was read |
| --- | --- | --- |
| IBM Carbon | @carbon/react 1.123.0 | Component folders |
| SAP Fiori | @ui5/webcomponents and webcomponents-fiori 2.29.0 | Component files |
| Microsoft Fluent UI | @fluentui/react-components 9.75.3 | Re-exported packages |

Names only were compared. No code or styling was taken.

## Foundations (10)

Direction: Direction-neutral values; Arabic type metrics tested. Responsive: Values adapt by breakpoint and density. Accessibility: Contrast and visible focus meet WCAG 2.2 AA. Data: None. Test: Token values resolve in both directions and every theme.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-FND-01 | Color tokens | Name every color by role | Primitive, semantic, component | Light, dark, high contrast | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Build | Core |
| LZ-FND-02 | Typography | Text styles for Arabic and Latin | Family, size, line height, weight | Title, body, caption, code | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-FND-03 | Spacing and sizing | One scale for gaps and heights | Scale steps | Compact, regular, touch | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-FND-04 | Icons | Consistent original or licensed icon set | Glyph, size, label | Directional and neutral | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Build | Core |
| LZ-FND-05 | Elevation and borders | Depth and separation | Shadow, border, radius | Flat, raised, overlay | StartSharp demo or docs, Carbon, Fluent | Build | Core |
| LZ-FND-06 | Motion | Timing of changes | Duration, easing | Normal, reduced | StartSharp demo or docs, Carbon, Fluent | Build | Core |
| LZ-FND-07 | Layout grid | Page columns and breakpoints | Columns, gaps, container | Fluid, fixed | Carbon, Fiori, free Serenity | Adapt | Core |
| LZ-FND-08 | Theme provider | Apply theme, density and direction | Root attributes | Light, dark, system | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-FND-09 | Focus ring | Visible keyboard focus | Outline, offset | Default, on dark, inset | StartSharp demo or docs, Carbon, Fluent, free Serenity | Adapt | Core |
| LZ-FND-10 | Print styles | Readable printed pages | Print rules | Grid, record | StartSharp demo or docs, free Serenity | Adapt | Advanced |

## Shell and navigation (16)

Direction: Mirrors fully; directional icons flip. Responsive: Collapses to a drawer below 992 px. Accessibility: Landmarks, current page announced, arrow or Tab keys, Escape closes. Data: Navigation data with permissions. Test: Reachable by keyboard in both directions at 390, 768 and 1440.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-NAV-01 | App shell | Frame of every admin page | Header, sidebar, main | Expanded, collapsed, mobile | StartSharp demo or docs, Carbon, Fiori, free Serenity | Build | Core |
| LZ-NAV-02 | Header bar | Global tools and identity | Brand, search, actions | Default, compact | StartSharp demo or docs, Carbon, Fiori, free Serenity | Build | Core |
| LZ-NAV-03 | Sidebar navigation | Move between modules | Groups, links, icons, badge | Current, expanded, collapsed | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-NAV-04 | Icon rail | Switch top-level areas | Icons, tooltip | Current, hover | StartSharp demo or docs | Build | Advanced |
| LZ-NAV-05 | Mobile drawer | Navigation on small screens | Panel, scrim, close | Open, closed | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-NAV-06 | Skip link | Jump to content | Link | Hidden, focused | StartSharp demo or docs, Carbon | Build | Core |
| LZ-NAV-07 | Breadcrumb | Show location | Links, separator | Collapsed middle | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-NAV-08 | Tabs | Switch related views | List, tab, panel | Selected, disabled, count, scroll | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-NAV-09 | Vertical tabs | Section list for settings | List, panel | Selected | StartSharp demo or docs, Carbon | Build | Core |
| LZ-NAV-10 | Page header | Title and page actions | Title, summary, actions | With back, with status | StartSharp demo or docs, Carbon, Fiori, free Serenity | Build | Core |
| LZ-NAV-11 | User menu | Account actions | Avatar, name, links | Open, closed | StartSharp demo or docs, Fiori, free Serenity | Build | Core |
| LZ-NAV-12 | Language switch | Change language and direction | Button, list | Current | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-NAV-13 | Theme switch | Change color scheme | Button, list | Light, dark, system | StartSharp demo or docs, Carbon | Build | Core |
| LZ-NAV-14 | Footer | Legal and version text | Text, links | Default | Carbon | Build | Deferred |
| LZ-NAV-15 | In-page navigation | Jump within long pages | Link list | Current section | StartSharp demo or docs, Fiori | Build | Advanced |
| LZ-NAV-16 | Link | Go to a page | Text, optional icon | Visited, external, disabled | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |

## Buttons and actions (10)

Direction: Icon sits at the inline start; only directional icons flip. Responsive: Labels may move into a menu when narrow. Accessibility: Native button, Enter and Space, accessible name. Data: Action callback and permission. Test: Works by mouse, touch and keyboard; name announced.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-ACT-01 | Button | Start an action | Label, icon | Primary, secondary, quiet, danger; busy, disabled | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-ACT-02 | Icon button | Compact action | Icon, tooltip | Default, toggled, disabled | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-ACT-03 | Button group | Related actions | Buttons | Joined, spaced | StartSharp demo or docs, Carbon, Fiori, free Serenity | Adapt | Core |
| LZ-ACT-04 | Split button | Main action with options | Button, menu | Open, disabled | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-ACT-05 | Menu button | Several actions behind one button | Button, menu | Open | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-ACT-06 | Toggle button | Turn a view option on | Label, icon | On, off | StartSharp demo or docs, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-ACT-07 | Segmented control | Choose one of few views | Segments | Selected, disabled | StartSharp demo or docs, Carbon, Fiori, free Serenity | Adapt | Core |
| LZ-ACT-08 | Toolbar | Group page or grid actions | Buttons, separator, overflow | Overflowed | StartSharp demo or docs, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-ACT-09 | Copy button | Copy a value | Icon, confirmation | Copied, failed | StartSharp demo or docs, Carbon | Build | Core |
| LZ-ACT-10 | Row action menu | Actions for one record | Trigger, menu | Open, danger item | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |

## Inputs (19)

Direction: Text direction follows content; codes, email and URL stay LTR. Responsive: Full width on phones, 16 px text on touch. Accessibility: Label, hint and error linked to the field. Data: Value, change event, validation result. Test: Arabic, English and mixed text enter, validate and submit correctly.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-INP-01 | Text field | Single-line text | Label, input, hint, error | Read-only, disabled, invalid | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-INP-02 | Text area | Long text | Label, area, counter | Auto grow, invalid | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-INP-03 | Number field | Numeric entry | Input, steps, unit | Min, max, invalid | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-INP-04 | Currency field | Money entry | Input, currency | Locale formats | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-INP-05 | Password field | Secret entry | Input, reveal | Hidden, shown | StartSharp demo or docs, Carbon, free Serenity | Adapt | Core |
| LZ-INP-06 | Password strength | Guide a new password | Rules, meter | Weak to strong | StartSharp demo or docs, free Serenity | Reuse | Core |
| LZ-INP-07 | One-time code | Enter a short code | Digit boxes | Complete, invalid | StartSharp demo or docs | Build | Core |
| LZ-INP-08 | Email and URL field | Validated address | Input | Invalid | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-INP-09 | Phone field | Phone with country code | Code, number | Invalid | StartSharp demo or docs, Fiori, free Serenity | Build | Advanced |
| LZ-INP-10 | Masked field | Fixed pattern entry | Input, mask | Incomplete | StartSharp demo or docs, free Serenity | Build | Advanced |
| LZ-INP-11 | Field add-ons | Unit, icon or button in a field | Prefix, suffix | Interactive, static | StartSharp demo or docs, Fluent, free Serenity | Adapt | Core |
| LZ-INP-12 | File upload | Attach files | Drop area, list, progress | Uploading, failed, done | StartSharp demo or docs, Carbon, Fiori, free Serenity | Adapt | Core |
| LZ-INP-13 | Image upload | Attach and preview images | Drop area, thumbnail | Uploading, failed | StartSharp demo or docs, Fiori, free Serenity | Adapt | Core |
| LZ-INP-14 | Rich text editor | Formatted text | Toolbar, area | Read-only | StartSharp demo or docs, free Serenity | Adapt | Advanced |
| LZ-INP-15 | Color picker | Choose a color | Swatch, field | Selected | StartSharp demo or docs, Fiori, Fluent | Build | Advanced |
| LZ-INP-16 | Slider | Choose from a range | Track, handle | Single, range | Carbon, Fiori, Fluent | Build | Advanced |
| LZ-INP-17 | Rating | Give a score | Symbols | Read-only | Fiori, Fluent | Build | Deferred |
| LZ-INP-18 | Signature pad | Capture a signature | Canvas, clear | Empty, signed | Lozema requirement | Build | Deferred |
| LZ-INP-19 | Icon picker | Choose an icon | Field, searchable icon list | Selected, no results | StartSharp demo or docs | Build | Advanced |

## Selection (13)

Direction: Popup aligns to inline start; Arabic search ignores letter variants. Responsive: Popup becomes full-width sheet on phones. Accessibility: Combobox or group semantics, arrow keys, type-ahead. Data: Options, paging, search service. Test: Keyboard selection and Arabic search return the expected option.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-SEL-01 | Checkbox | Turn items on | Box, label | Mixed, disabled, invalid | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-SEL-02 | Checkbox group | Choose several | Legend, boxes | Select all | StartSharp demo or docs, Carbon, free Serenity | Adapt | Core |
| LZ-SEL-03 | Radio group | Choose one | Legend, options | Disabled, invalid | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-SEL-04 | Switch | Instant on or off | Track, label | On, off, busy | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-SEL-05 | Select | Choose from a short list | Trigger, list | Open, invalid | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-SEL-06 | Combobox | Search and choose | Input, list, clear | Loading, no results | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-SEL-07 | Multi-select | Search and choose several | Tags, list | Count summary | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-SEL-08 | Lookup with quick create | Choose or add a related record | Combobox, add button | Creating | StartSharp demo or docs, free Serenity | Reuse | Core |
| LZ-SEL-09 | Selectable cards | Choose from rich options | Cards | Single, multiple | StartSharp demo or docs, Carbon | Build | Core |
| LZ-SEL-10 | Record picker dialog | Choose many records from a grid | Dialog, grid, selection | Empty, selected | StartSharp demo or docs, free Serenity | Build | Core |
| LZ-SEL-11 | Tree select | Choose in a hierarchy | Field, tree | Expanded | free Serenity | Adapt | Advanced |
| LZ-SEL-12 | Transfer list | Move items between lists | Two lists, buttons | Filtered | Lozema requirement | Build | Advanced |
| LZ-SEL-13 | Tag input | Enter free tags | Tags, input | Duplicate | Fiori, Fluent | Build | Advanced |

## Date and time (9)

Direction: Calendar grid mirrors; stored value stays ISO Gregorian. Responsive: Picker becomes sheet on phones. Accessibility: Grid keys for dates, typed entry always possible. Data: Date value, limits, locale, calendar type. Test: Same stored date in Arabic, English, Gregorian and Hijri display.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-DAT-01 | Date picker | Choose a date | Field, calendar | Invalid, limited | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-DAT-02 | Date range picker | Choose a period | Two dates, presets | Incomplete | StartSharp demo or docs, Fiori | Build | Core |
| LZ-DAT-03 | Time picker | Choose a time | Field, list | 12 and 24 hour | StartSharp demo or docs, Carbon, Fiori, free Serenity | Adapt | Core |
| LZ-DAT-04 | Date and time picker | Choose a moment | Field, calendar, time | Time zone | StartSharp demo or docs, Fiori, free Serenity | Adapt | Core |
| LZ-DAT-05 | Multiple dates picker | Choose several dates | Field, calendar | Selected | StartSharp demo or docs, Fiori | Build | Advanced |
| LZ-DAT-06 | Month and year picker | Choose a period unit | Field, grid | Selected | Fiori, free Serenity | Adapt | Advanced |
| LZ-DAT-07 | Hijri date display | Show the Hijri equivalent | Text beside date | On, off | Lozema requirement | Build | Core |
| LZ-DAT-08 | Event calendar | See records by date | Month, week, day, agenda | Empty, busy | StartSharp demo or docs, Fiori | Build | Advanced |
| LZ-DAT-09 | Relative time | Say how long ago | Text, exact time | Live | StartSharp demo or docs | Build | Core |

## Forms (10)

Direction: Labels at inline start or above. Responsive: One column on phones. Accessibility: Fieldset and legend, error summary receives focus. Data: Field definitions and server errors. Test: Errors are listed, linked and announced in both languages.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-FRM-01 | Form field | Label, hint and error around a control | Label, control, hint, error | Required, invalid | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-FRM-02 | Form section | Group fields | Title, fields | Collapsed | StartSharp demo or docs, Carbon, Fiori, free Serenity | Adapt | Core |
| LZ-FRM-03 | Property form | Form built from C# definitions | Sections, fields | Conditional fields | StartSharp demo or docs, free Serenity | Reuse | Core |
| LZ-FRM-04 | Error summary | List all form errors | Title, links | Shown | StartSharp demo or docs, free Serenity | Build | Core |
| LZ-FRM-05 | Save bar | Keep save in view | Status, save, discard | Dirty, saving | StartSharp demo or docs | Build | Core |
| LZ-FRM-06 | Setting row | One setting with its control | Name, hint, control | Overridden, locked | StartSharp demo or docs | Build | Core |
| LZ-FRM-07 | Inline edit field | Edit a value in place | Text, field | Viewing, editing | StartSharp demo or docs, Carbon | Build | Advanced |
| LZ-FRM-08 | Translation fields | Enter each language of a value | Language tabs, fields | Missing | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-FRM-09 | Filter builder | Compose conditions | Rows, operators, groups | Invalid | StartSharp demo or docs, free Serenity | Adapt | Advanced |
| LZ-FRM-10 | Step wizard | Complete a task in steps | Steps, content, buttons | Done, current, error | StartSharp demo or docs, Carbon, Fiori | Build | Core |

## Data grid (22)

Direction: Columns, pinning, resize and arrow keys mirror; numbers stay LTR. Responsive: Scrolls inside itself or switches to cards. Accessibility: Grid semantics, arrow keys, sort announced. Data: Rows, total count, sort, filter and page requests. Test: 10 columns work by keyboard in both directions without page overflow.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-GRD-01 | Data grid | Work with many records | Header, rows, footer | Loading, empty, error | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-GRD-02 | Simple table | Show few rows | Header, rows | Striped, compact | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-GRD-03 | Pagination | Move between pages | Range, size, buttons | First, last | StartSharp demo or docs, Carbon, free Serenity | Adapt | Core |
| LZ-GRD-04 | Quick search | Search the grid | Field, clear | No results | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-GRD-05 | Quick filters | Filter by common fields | Filter chips | Active | StartSharp demo or docs, Fiori, free Serenity | Adapt | Core |
| LZ-GRD-06 | Column header filter | Filter from the header | Menu, value list | Active | StartSharp demo or docs | Build | Advanced |
| LZ-GRD-07 | Query bar | Type search and conditions | Field, suggestions, help | Invalid query | StartSharp demo or docs | Build | Advanced |
| LZ-GRD-08 | Row selection | Select records | Checkbox, bar | Some, all | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-GRD-09 | Bulk action bar | Act on selected records | Count, actions | Running | StartSharp demo or docs, Carbon, free Serenity | Build | Core |
| LZ-GRD-10 | Column picker | Show and order columns | Dialog, list | Pinned | StartSharp demo or docs, free Serenity | Reuse | Core |
| LZ-GRD-11 | Column resize and pin | Adjust columns | Handle, menu | Pinned start, end | StartSharp demo or docs, Carbon, free Serenity | Reuse | Core |
| LZ-GRD-12 | Saved views | Reuse grid settings | List, save | Shared, default | StartSharp demo or docs, Fiori | Build | Advanced |
| LZ-GRD-13 | Grouping panel | Group rows by column | Drop area, groups | Expanded | StartSharp demo or docs, Fiori, free Serenity | Build | Advanced |
| LZ-GRD-14 | Summary row | Totals of columns | Cells | Sum, average, count | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-GRD-15 | Expandable row | Details under a row | Toggle, content | Open | StartSharp demo or docs, Carbon | Build | Core |
| LZ-GRD-16 | Inline grid editing | Edit cells | Cell editor, undo | Dirty, invalid | StartSharp demo or docs, Fiori, free Serenity | Adapt | Advanced |
| LZ-GRD-17 | Virtual scrolling | Browse very long lists | Viewport | Loading rows | StartSharp demo or docs, Fiori, free Serenity | Adapt | Advanced |
| LZ-GRD-18 | Tree grid | Show hierarchy in a grid | Toggle, indent | Expanded | StartSharp demo or docs, Carbon, Fiori, free Serenity | Adapt | Advanced |
| LZ-GRD-19 | Pivot table | Summarize by two dimensions | Fields, matrix | Collapsed | StartSharp demo or docs | Build | Advanced |
| LZ-GRD-20 | Export dialog | Export records | Format, rows, columns | Preparing, failed | StartSharp demo or docs, free Serenity | Build | Core |
| LZ-GRD-21 | Import dialog | Import records from a file | Upload, mapping, result | Errors by row | StartSharp demo or docs, free Serenity | Build | Advanced |
| LZ-GRD-22 | Card view | Show records as cards | Cards, switch | Selected | StartSharp demo or docs, Carbon | Build | Core |

## Lists and records (13)

Direction: Content order mirrors; mixed text isolated. Responsive: Stacks on phones. Accessibility: List semantics; whole-row links keep inner buttons usable. Data: Record collection. Test: Mixed Arabic and Latin values read in the right order.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-LST-01 | Card | Group related content | Header, body, footer | Linked, toned | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Build | Core |
| LZ-LST-02 | Item list | Short list of records | Media, title, value, actions | Current | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-LST-03 | Key-value list | Show record facts | Label, value | Columns, grid | StartSharp demo or docs, Carbon | Build | Core |
| LZ-LST-04 | Avatar | Represent a person or record | Image or initials | Sizes, status | StartSharp demo or docs, Fiori, Fluent | Build | Core |
| LZ-LST-05 | Person | Name with avatar | Avatar, name, detail | Linked | StartSharp demo or docs, Fluent | Build | Core |
| LZ-LST-06 | Activity feed | History of a record | Icon, text, time | Grouped by day | StartSharp demo or docs, Fiori | Build | Core |
| LZ-LST-07 | Comment thread | Discuss a record | Comment, reply, editor | Read-only | StartSharp demo or docs | Build | Advanced |
| LZ-LST-08 | Value change | Show old and new value | Old, arrow, new | Added, removed | StartSharp demo or docs | Build | Core |
| LZ-LST-09 | Status tracker | Steps a record passes | Steps, dates | Done, late | StartSharp demo or docs, Carbon | Build | Core |
| LZ-LST-10 | Tree view | Browse a hierarchy | Node, toggle | Selected | Carbon, Fiori, Fluent, free Serenity | Build | Advanced |
| LZ-LST-11 | Accordion | Show and hide sections | Header, panel | Open | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-LST-12 | Carousel | Browse images | Slides, controls | Current | Fiori, Fluent | Build | Deferred |
| LZ-LST-13 | Kanban board | Move work between stages | Columns, cards | Dragging | Lozema requirement | Build | Deferred |

## Feedback and status (12)

Direction: Icon at inline start. Responsive: Full width on phones. Accessibility: Live region; color is never the only signal. Data: Message, severity, action. Test: Message is announced once and readable without color.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-FBK-01 | Badge | Show a status or count | Text, icon | Five tones | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Build | Core |
| LZ-FBK-02 | Status dot | Quiet status | Dot, text | Live | StartSharp demo or docs, Carbon, Fluent | Build | Core |
| LZ-FBK-03 | Tag | Label or filter chip | Text, remove | Selected | Carbon, Fiori, Fluent | Build | Core |
| LZ-FBK-04 | Callout | Message that stays on a page | Icon, text, actions | Info, success, warning, danger | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Build | Core |
| LZ-FBK-05 | Toast | Short result message | Text, action | Four tones | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-FBK-06 | Progress bar | Known progress | Track, value | Paused, failed | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-FBK-07 | Spinner | Unknown wait | Indicator, label | Sizes | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-FBK-08 | Loading skeleton | Hold space while loading | Shapes | List, record, card | StartSharp demo or docs, Carbon, Fluent | Build | Core |
| LZ-FBK-09 | Empty state | Explain missing content | Icon, title, action | No data, no results, no access | StartSharp demo or docs, Fiori | Build | Core |
| LZ-FBK-10 | Error page | Explain a failed page | Title, text, action | 403, 404, 500, offline | free Serenity | Build | Core |
| LZ-FBK-11 | Status history | Recent runs at a glance | Blocks, legend | Tones | StartSharp demo or docs | Build | Advanced |
| LZ-FBK-12 | Session timeout notice | Warn before sign-out | Text, countdown | Expired | StartSharp demo or docs | Build | Advanced |

## Overlays (11)

Direction: Opens from the correct inline side. Responsive: Large overlays fill the phone screen. Accessibility: Focus trapped where modal, Escape closes, focus returns. Data: Open state and result. Test: Focus enters, stays and returns in both directions.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-OVL-01 | Dialog | Focused task over the page | Title, body, footer | Sizes, unsaved | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-OVL-02 | Confirmation dialog | Confirm a risky step | Question, buttons | Danger | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-OVL-03 | Side panel | Details beside the page | Title, body, footer | Pinned | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-OVL-04 | Record panel | Open a record in the shell | Header, form, side summary | New, edit, read-only | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-OVL-05 | Menu | List of actions | Items, separator | Nested, checked | StartSharp demo or docs, Carbon, Fiori, Fluent, free Serenity | Adapt | Core |
| LZ-OVL-06 | Tooltip | Explain a control | Text | Hover, focus | StartSharp demo or docs, Carbon, Fluent | Build | Core |
| LZ-OVL-07 | Popover | Small extra content | Content, close | Open | StartSharp demo or docs, Carbon, Fiori, Fluent | Build | Core |
| LZ-OVL-08 | Hover card | Preview a record | Avatar, facts | Loading | StartSharp demo or docs | Build | Advanced |
| LZ-OVL-09 | Command palette | Find pages, records, commands | Field, groups, keys | No results | StartSharp demo or docs | Build | Core |
| LZ-OVL-10 | Notification center | Read notices | List, tabs, settings | Unread, empty | StartSharp demo or docs, Carbon, Fiori | Build | Core |
| LZ-OVL-11 | Image viewer | See images large | Image, controls | Zoomed | free Serenity | Adapt | Advanced |

## Charts and figures (12)

Direction: Category axis runs from the right; numbers stay LTR. Responsive: Simplifies labels when narrow. Accessibility: Text summary and data table alternative. Data: Series, labels, formats. Test: Values readable without color and by screen reader.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CHT-01 | KPI tile | One key figure | Label, value, change | Better, worse | StartSharp demo or docs | Build | Core |
| LZ-CHT-02 | Column and bar chart | Compare values | Axis, bars, legend | Stacked, grouped | StartSharp demo or docs | Build | Core |
| LZ-CHT-03 | Line and area chart | Show change over time | Axis, lines, legend | Gaps | StartSharp demo or docs | Build | Core |
| LZ-CHT-04 | Donut chart | Parts of a whole | Ring, legend | Few parts only | StartSharp demo or docs | Build | Advanced |
| LZ-CHT-05 | Sparkline | Trend in a small space | Line or bars | Plain | StartSharp demo or docs | Build | Core |
| LZ-CHT-06 | Meter | Value against a limit | Track, mark | Tones | StartSharp demo or docs | Build | Core |
| LZ-CHT-07 | Share bar | Parts in one bar | Segments, legend | Hover | StartSharp demo or docs | Build | Advanced |
| LZ-CHT-08 | Ranked bar list | Rank items | Label, bar, value | Linked | StartSharp demo or docs | Build | Core |
| LZ-CHT-09 | Chart legend | Name the series | Marks, names | Hidden series | StartSharp demo or docs | Build | Core |
| LZ-CHT-10 | Map | Show places or regions | Map, legend | Selected | StartSharp demo or docs | Build | Deferred |
| LZ-CHT-11 | Gauge chart | One value on a dial | Arc, value, limits | Tones | StartSharp demo or docs | Build | Advanced |
| LZ-CHT-12 | Funnel chart | Loss between steps | Steps, values, share | Hover | StartSharp demo or docs | Build | Advanced |

## Admin patterns (15)

Direction: Inherits its parts. Responsive: Side panels stack below 992 px. Accessibility: Inherits its parts; page has one main heading. Data: Server data with server-side permission checks. Test: The full workflow completes in Arabic and English at three widths.

| ID | Component | Purpose | Anatomy | States and variants | Seen in | Decision | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-ADM-01 | Dashboard page | Overview of the business | KPIs, charts, lists | Loading, empty | StartSharp demo or docs, Fiori, free Serenity | Build | Core |
| LZ-ADM-02 | List page | Find and manage records | Header, filters, grid | Empty, no access | StartSharp demo or docs, Fiori, free Serenity | Build | Core |
| LZ-ADM-03 | Record page | View and edit one record | Header, tabs, form, summary | New, dirty, locked | StartSharp demo or docs, Fiori, free Serenity | Adapt | Core |
| LZ-ADM-04 | Split view | List beside details | List, details | Phone: one at a time | StartSharp demo or docs, Fiori | Build | Advanced |
| LZ-ADM-05 | Settings page | Manage settings by section | Sections, rows, save bar | Dirty | StartSharp demo or docs, Fiori | Build | Core |
| LZ-ADM-06 | User management | Manage accounts | Grid, record, invite | Active, disabled | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-ADM-07 | Role and permission editor | Decide who can do what | Roles, permission tree | Mixed, inherited | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-ADM-08 | Language and translation manager | Manage languages and texts | List, progress, editor | Missing | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-ADM-09 | Audit log page | See who changed what | Filters, grid, change view | Empty | StartSharp demo or docs, free Serenity | Build | Core |
| LZ-ADM-10 | Sign-in page | Enter the application | Form, language, help | Error, locked | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-ADM-11 | Two-factor setup | Protect the account | Methods, code | On, off | StartSharp demo or docs, free Serenity | Adapt | Core |
| LZ-ADM-12 | Account page | Manage own profile and sessions | Profile, security, sessions | Changed | StartSharp demo or docs, Fiori, free Serenity | Adapt | Core |
| LZ-ADM-13 | Report page | Choose and run reports | List, parameters, result | Running | StartSharp demo or docs, free Serenity | Adapt | Advanced |
| LZ-ADM-14 | Dashboard editor | Arrange widgets | Canvas, widget list | Editing | StartSharp demo or docs | Build | Advanced |
| LZ-ADM-15 | Background jobs page | Watch scheduled work | Jobs, history | Running, failed | StartSharp demo or docs | Build | Advanced |
