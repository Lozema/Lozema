# Serenity integration map

Proposed, 2026-12-22. Checked against the free Serenity source, version 10.19.0 (MIT). 5 components are reused, 64 adapted and 103 built. 82 have no free counterpart that a source search could find.

- **Reuse**: keep the Serenity part and change only tokens.
- **Adapt**: keep the Serenity logic and add styling, roles or behaviour.
- **Build**: original Lozema work. A file may still be listed when it gives useful server or helper code.

## What was run

The free client packages were built from source and opened in Chromium, once right to left and once left to right. The C# parts were read, not run, because .NET is not installed in the research workspace. That test belongs to the first implementation task after approval.

| Check | Result |
| --- | --- |
| 19 controls created in both directions | 18 start without errors. The masked field asks for jQuery and an old plugin. |
| Grid columns in Arabic | First column on the right, order mirrored, no page overflow |
| Grid arrow keys in Arabic | Follow the visual direction |
| Grid roles for screen readers | **None.** No grid, row or cell roles and no `aria-sort` |
| Search for احمد | Finds أحمد. Alef forms and vowel marks are ignored |
| Search for مدرسه or علي | Does not find مدرسة or على. Tatweel is not ignored either |
| Date and time in Arabic | The two parts swap places on screen: 10:30 22/12/2026 |
| Calendar popup in Arabic | English month and day names until an Arabic language file is loaded |
| Dialog | Focus moves in and Escape closes. It has no accessible name |
| Toast | Announced: polite for success, assertive for errors |
| Serenity number field inside a React component | Works: value passes both ways and it is removed cleanly |

Read in the source: the main free page layout sets the language but **not** the right-to-left direction. Only the layout without navigation sets it. Lozema's layout must set both.

## React and Serenity without a second copy of everything

1. One set of tokens, CSS classes and behaviour rules serves both. This is the shared layer.
2. Serenity screens use Serenity widgets with that layer. This is the default for the admin.
3. A small bridge can place a Serenity widget inside React. Tests show that it works for a field, the grid and a dialog; see architecture-proposal.md.
4. A component gets a separate React version only when a React application needs it.
5. React is loaded only on pages that use it.

This is input for the architecture decision (ST-21). It is not decided yet.

## Map

### Foundations

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-FND-01 | Color tokens | Build | None found | - | Whole component |
| LZ-FND-02 | Typography | Build | None found | - | Whole component |
| LZ-FND-03 | Spacing and sizing | Build | None found | - | Whole component |
| LZ-FND-04 | Icons | Build | [iconClassName](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/base/icons.ts) | Icon class names; font icon sets in packages/assets | Original SVG set and a flip list |
| LZ-FND-05 | Elevation and borders | Build | None found | - | Whole component |
| LZ-FND-06 | Motion | Build | None found | - | Whole component |
| LZ-FND-07 | Layout grid | Adapt | [bootstrap-overrides.css](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/style/bootstrap-overrides.css) | Bootstrap grid, with a separate right-to-left build | Lozema column tokens |
| LZ-FND-08 | Theme provider | Adapt | [tokens.css](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/style/tokens.css) | CSS variables for the free theme | Light, dark, contrast and density values |
| LZ-FND-09 | Focus ring | Adapt | [accessibility.css](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/style/accessibility.css) | One shared focus outline variable | Bind it to border-focus |
| LZ-FND-10 | Print styles | Adapt | [print.css](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/style/print.css) | Print rules; the grid prints rows of the page | Arabic page headers |

### Shell and navigation

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-NAV-01 | App shell | Build | [s-main](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Views/Shared/_Layout.cshtml) | Sidebar, main landmark and skip link; sets `lang` but not `dir` | Set `dir`, header, landmarks |
| LZ-NAV-02 | Header bar | Build | [s-sidebar-header](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Views/Shared/_Sidebar.cshtml) | Header with logo, language and user links | New header with search and notices |
| LZ-NAV-03 | Sidebar navigation | Adapt | [NavigationModel](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Modules/Common/Navigation/NavigationModel.cs) | Menu data with permission checks on the server | New markup, keys and mobile behaviour |
| LZ-NAV-04 | Icon rail | Build | None found | - | Whole component |
| LZ-NAV-05 | Mobile drawer | Build | None found | - | Whole component |
| LZ-NAV-06 | Skip link | Build | [s-skip-link](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Views/Shared/_Layout.cshtml) | Works in the free layout | Lozema markup |
| LZ-NAV-07 | Breadcrumb | Build | None found | - | Whole component |
| LZ-NAV-08 | Tabs | Adapt | [TabsExtensions](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/helpers/tabsextensions.tsx) | Bootstrap tabs with roles | Count, overflow and visual arrow test |
| LZ-NAV-09 | Vertical tabs | Build | None found | - | Whole component |
| LZ-NAV-10 | Page header | Build | [pageHeaderPlacement](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/helpers/pageheaderplacement.ts) | Moves a grid's title and buttons into a page header | New markup |
| LZ-NAV-11 | User menu | Build | [s-user-profile-link](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Views/Shared/_Sidebar.cshtml) | User dropdown with sign-out | New menu, keys, sign-out by POST |
| LZ-NAV-12 | Language switch | Adapt | [s-language-selection-link](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Views/Shared/_Sidebar.cshtml) | Language dropdown; the choice is kept in a cookie | Native names, `lang` on each item |
| LZ-NAV-13 | Theme switch | Build | None found | - | Whole component |
| LZ-NAV-14 | Footer | Build | None found | - | Whole component |
| LZ-NAV-15 | In-page navigation | Build | None found | - | Whole component |
| LZ-NAV-16 | Link | Build | None found | - | Whole component |

### Buttons and actions

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-ACT-01 | Button | Adapt | [ToolbarButton](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/toolbar.tsx) | Button with icon, kind and states | Standalone button with tokens and a busy state |
| LZ-ACT-02 | Icon button | Build | None found | - | Whole component |
| LZ-ACT-03 | Button group | Adapt | [Toolbar](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/toolbar.tsx) | Bootstrap button group | Tokens and label |
| LZ-ACT-04 | Split button | Adapt | [ToolbarMenuItem](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/toolbar.tsx) | Button with `items` opens a menu | Menu keys and names |
| LZ-ACT-05 | Menu button | Adapt | [ToolbarMenuItem](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/toolbar.tsx) | Actions menu | Menu keys and names |
| LZ-ACT-06 | Toggle button | Adapt | [ToolbarButton](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/toolbar.tsx) | `pressed` and `onToggle` | Tokens |
| LZ-ACT-07 | Segmented control | Adapt | [Segmented](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/segmented.tsx) | Radio based control with counts and label | Tokens; close to ready |
| LZ-ACT-08 | Toolbar | Adapt | [Toolbar](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/toolbar.tsx) | Buttons, groups, separators, hotkeys | Toolbar role, one Tab stop, More menu |
| LZ-ACT-09 | Copy button | Build | None found | - | Whole component |
| LZ-ACT-10 | Row action menu | Build | None found | - | Whole component |

### Inputs

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-INP-01 | Text field | Adapt | [StringEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/stringeditor.tsx) | Value and validation | Tokens, `dir=auto` |
| LZ-INP-02 | Text area | Adapt | [TextAreaEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/textareaeditor.ts) | Value and rows | Auto grow, counter |
| LZ-INP-03 | Number field | Adapt | [DecimalEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/decimaleditor.tsx) | Locale formats through AutoNumeric | Arabic digit entry, steps |
| LZ-INP-04 | Currency field | Adapt | [DecimalEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/decimaleditor.tsx) | Decimal entry | Currency and its position |
| LZ-INP-05 | Password field | Adapt | [PasswordEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/passwordeditor.tsx) | Password input | Reveal button |
| LZ-INP-06 | Password strength | Reuse | [addPasswordStrengthIndicator](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/Membership/PasswordStrength/PasswordStrengthIndicator.tsx) | Rules list and estimate | Arabic text check, tokens |
| LZ-INP-07 | One-time code | Build | None found | - | Whole component |
| LZ-INP-08 | Email and URL field | Adapt | [EmailAddressEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/emailaddresseditor.tsx) | Address validation; URLEditor beside it | Fixed left-to-right value |
| LZ-INP-09 | Phone field | Build | [demo.northwind](https://github.com/serenity-is/Serenity/tree/10.19.0/common-features/src/demo.northwind) | Sample phone editor only, not a library part | New control |
| LZ-INP-10 | Masked field | Build | [MaskedEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/maskededitor.tsx) | Needs jQuery and an old jQuery plugin; shows an error without them | New control without jQuery |
| LZ-INP-11 | Field add-ons | Adapt | [EditorUtils](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/editorutils.tsx) | Add-on helpers | Start and end slots |
| LZ-INP-12 | File upload | Adapt | [MultipleFileUploadEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/uploadeditors.tsx) | Drop area, progress, server checks | Tokens, announcements |
| LZ-INP-13 | Image upload | Adapt | [MultipleImageUploadEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/uploadeditors.tsx) | Previews, size rules | Text description |
| LZ-INP-14 | Rich text editor | Adapt | [HtmlContentEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/htmlcontenteditor-tiptap.tsx) | Tiptap editor with a `textDirection` option | Icons, per-paragraph direction buttons |
| LZ-INP-15 | Color picker | Build | None found | - | Whole component |
| LZ-INP-16 | Slider | Build | None found | - | Whole component |
| LZ-INP-17 | Rating | Build | None found | - | Whole component |
| LZ-INP-18 | Signature pad | Build | None found | - | Whole component |
| LZ-INP-19 | Icon picker | Build | None found | - | Whole component |

### Selection

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-SEL-01 | Checkbox | Adapt | [BooleanEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/booleaneditor.tsx) | Value and read-only | Mixed state, tokens |
| LZ-SEL-02 | Checkbox group | Adapt | [CheckTreeEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/checktreeeditor.tsx) | Check list in a grid | Real fieldset for short lists |
| LZ-SEL-03 | Radio group | Adapt | [RadioButtonEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/radiobuttoneditor.tsx) | Radio group role and enum items | Tokens |
| LZ-SEL-04 | Switch | Adapt | [BooleanEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/booleaneditor.tsx) | Switch role option | Busy state, tokens |
| LZ-SEL-05 | Select | Adapt | [SelectEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/selecteditor.ts) | List with search | Combobox roles on the trigger |
| LZ-SEL-06 | Combobox | Adapt | [ComboboxEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/comboboxeditor.tsx) | Search, paging, services | Arabic letter matching, roles |
| LZ-SEL-07 | Multi-select | Adapt | [ComboboxEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/comboboxeditor.tsx) | `multiple` with tags | Named remove buttons, collapse |
| LZ-SEL-08 | Lookup with quick create | Reuse | [LookupEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/lookupeditor.ts) | `inplaceAdd` opens a dialog | Named button |
| LZ-SEL-09 | Selectable cards | Build | None found | - | Whole component |
| LZ-SEL-10 | Record picker dialog | Build | [SelectableEntityGrid](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/Widgets/SelectableEntityGrid.ts) | Selectable grid base | Dialog and flow |
| LZ-SEL-11 | Tree select | Adapt | [CheckTreeEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/checktreeeditor.tsx) | Tree with checks | Field and popup |
| LZ-SEL-12 | Transfer list | Build | None found | - | Whole component |
| LZ-SEL-13 | Tag input | Build | None found | - | Whole component |

### Date and time

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-DAT-01 | Date picker | Adapt | [DateEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/dateeditor.tsx) | Typed date and Flatpickr calendar, ISO value | Arabic calendar text, grid keys, Hijri text |
| LZ-DAT-02 | Date range picker | Build | None found | - | Whole component |
| LZ-DAT-03 | Time picker | Adapt | [TimeEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/timeeditor.ts) | Hour and minute | One field, 12 hour option |
| LZ-DAT-04 | Date and time picker | Adapt | [DateTimeEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/datetimeeditor.tsx) | Date and time with zone handling | Isolation: the parts swap in Arabic today |
| LZ-DAT-05 | Multiple dates picker | Build | None found | - | Whole component |
| LZ-DAT-06 | Month and year picker | Adapt | [DateYearEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/editors/dateyeareditor.ts) | Year list | Month part |
| LZ-DAT-07 | Hijri date display | Build | None found | - | Whole component |
| LZ-DAT-08 | Event calendar | Build | None found | - | Whole component |
| LZ-DAT-09 | Relative time | Build | None found | - | Whole component |

### Forms

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-FRM-01 | Form field | Adapt | [PropertyField](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/propertygrid.tsx) | Caption, hint, required mark | Visible error text |
| LZ-FRM-02 | Form section | Adapt | [PropertyCategory](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/propertygrid.tsx) | Categories that collapse | Open on error |
| LZ-FRM-03 | Property form | Reuse | [PropertyGrid](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/propertygrid.tsx) | Form from C# attributes, tabs, conditions | Tokens only |
| LZ-FRM-04 | Error summary | Build | [Validator](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/base/validator.tsx) | List of invalid fields, `aria-invalid`, `aria-describedby` | New summary |
| LZ-FRM-05 | Save bar | Build | None found | - | Whole component |
| LZ-FRM-06 | Setting row | Build | None found | - | Whole component |
| LZ-FRM-07 | Inline edit field | Build | None found | - | Whole component |
| LZ-FRM-08 | Translation fields | Adapt | [EntityLocalizer](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/dialogs/entitylocalizer.tsx) | Edits each language of a record | Per-field languages, direction |
| LZ-FRM-09 | Filter builder | Adapt | [FilterPanel](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/filtering/filterpanel.tsx) | Conditions, groups, criteria | Labels, phone layout |
| LZ-FRM-10 | Step wizard | Build | None found | - | Whole component |

### Data grid

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-GRD-01 | Data grid | Adapt | [DataGrid](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/datagrid/datagrid.tsx) | SleekGrid with paging, sort, filters, saved settings and right-to-left | All grid roles, `aria-sort`, row counts |
| LZ-GRD-02 | Simple table | Build | None found | - | Whole component |
| LZ-GRD-03 | Pagination | Adapt | [SlickPager](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/datagrid/slickpager.tsx) | Pages and sizes with labels | Tokens, announcements |
| LZ-GRD-04 | Quick search | Adapt | [QuickSearchInput](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/datagrid/quicksearchinput.tsx) | Delay, field choice | Arabic matching on the server |
| LZ-GRD-05 | Quick filters | Adapt | [QuickFilterBar](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/datagrid/quickfilterbar.tsx) | Filters from C# columns | Chip layout |
| LZ-GRD-06 | Column header filter | Build | None found | - | Whole component |
| LZ-GRD-07 | Query bar | Build | None found | - | Whole component |
| LZ-GRD-08 | Row selection | Adapt | [GridRowSelectionMixin](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/helpers/gridrowselectionmixin.tsx) | Checkbox column, select all | `aria-selected`, all pages |
| LZ-GRD-09 | Bulk action bar | Build | [BulkServiceAction](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/BulkActions/BulkServiceAction.ts) | Runs many requests with progress | New bar |
| LZ-GRD-10 | Column picker | Reuse | [ColumnPickerDialog](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/datagrid/columnpickerdialog.tsx) | Show, order, pin; right-to-left aware | Tokens; move buttons to verify |
| LZ-GRD-11 | Column resize and pin | Reuse | [options.rtl](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/sleekgrid/src/grid/column-resizing.tsx) | Resize and pinned columns in both directions | Keyboard way to resize |
| LZ-GRD-12 | Saved views | Build | None found | - | Whole component |
| LZ-GRD-13 | Grouping panel | Build | None found | - | Whole component |
| LZ-GRD-14 | Summary row | Adapt | [Aggregators](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/slick/aggregators.ts) | Sum, average, count and more | Page or total label |
| LZ-GRD-15 | Expandable row | Build | None found | - | Whole component |
| LZ-GRD-16 | Inline grid editing | Adapt | [GridEditorBase](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/GridEditor/GridEditorBase.tsx) | Editing of detail rows | Cell flow with undo |
| LZ-GRD-17 | Virtual scrolling | Adapt | [SleekGrid](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/sleekgrid/src/grid/sleekgrid.tsx) | Only visible rows are drawn | Row numbers for readers |
| LZ-GRD-18 | Tree grid | Adapt | [TreeGridMixin](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/datagrid/treegridmixin.ts) | Indent and toggle | treegrid role and keys |
| LZ-GRD-19 | Pivot table | Build | None found | - | Whole component |
| LZ-GRD-20 | Export dialog | Build | [ExcelExportHelper](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/ExportImport/ExcelExportHelper.ts) | Excel and PDF export buttons and server code | New dialog; Arabic PDF must be tested |
| LZ-GRD-21 | Import dialog | Build | [ExcelImportRequest](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/ExportImport/ExcelImportRequest.cs) | A request type only | New dialog and server work |
| LZ-GRD-22 | Card view | Build | None found | - | Whole component |

### Lists and records

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-LST-01 | Card | Build | None found | - | Whole component |
| LZ-LST-02 | Item list | Build | None found | - | Whole component |
| LZ-LST-03 | Key-value list | Build | None found | - | Whole component |
| LZ-LST-04 | Avatar | Build | None found | - | Whole component |
| LZ-LST-05 | Person | Build | None found | - | Whole component |
| LZ-LST-06 | Activity feed | Build | None found | - | Whole component |
| LZ-LST-07 | Comment thread | Build | None found | - | Whole component |
| LZ-LST-08 | Value change | Build | None found | - | Whole component |
| LZ-LST-09 | Status tracker | Build | None found | - | Whole component |
| LZ-LST-10 | Tree view | Build | None found | - | Whole component |
| LZ-LST-11 | Accordion | Build | None found | - | Whole component |
| LZ-LST-12 | Carousel | Build | None found | - | Whole component |
| LZ-LST-13 | Kanban board | Build | None found | - | Whole component |

### Feedback and status

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-FBK-01 | Badge | Build | [segmented.tsx](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/segmented.tsx) | Bootstrap badge style only | New component |
| LZ-FBK-02 | Status dot | Build | None found | - | Whole component |
| LZ-FBK-03 | Tag | Build | None found | - | Whole component |
| LZ-FBK-04 | Callout | Build | [bootstrap-overrides.css](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/style/bootstrap-overrides.css) | Bootstrap alert style | New component |
| LZ-FBK-05 | Toast | Adapt | [Toastr](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/base/toastr2.tsx) | Messages with `aria-live` | Keep errors open, tokens |
| LZ-FBK-06 | Progress bar | Adapt | [BasicProgressDialog](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/BulkActions/BasicProgressDialog.tsx) | Progress dialog for bulk work | Separate bar |
| LZ-FBK-07 | Spinner | Build | None found | - | Whole component |
| LZ-FBK-08 | Loading skeleton | Build | None found | - | Whole component |
| LZ-FBK-09 | Empty state | Build | None found | - | Whole component |
| LZ-FBK-10 | Error page | Build | [Error.cshtml](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Views/Shared/Error.cshtml) | Error and access denied views | New pages, 404 |
| LZ-FBK-11 | Status history | Build | None found | - | Whole component |
| LZ-FBK-12 | Session timeout notice | Build | None found | - | Whole component |

### Overlays

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-OVL-01 | Dialog | Adapt | [Dialog](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/base/dialogs.tsx) | Bootstrap or panel dialogs, focus, Escape, phone full screen | Accessible name |
| LZ-OVL-02 | Confirmation dialog | Adapt | [confirmDialog](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/base/dialogs.tsx) | Message dialogs with custom buttons | Action names, alertdialog role |
| LZ-OVL-03 | Side panel | Build | None found | - | Whole component |
| LZ-OVL-04 | Record panel | Adapt | [EntityDialog](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/dialogs/entitydialog.tsx) | Load, save, delete, panel mode, unsaved guard, next and previous | New layout |
| LZ-OVL-05 | Menu | Adapt | [ToolbarMenuItem](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/widgets/toolbar.tsx) | Bootstrap dropdown | Full menu keys, submenus |
| LZ-OVL-06 | Tooltip | Build | [Tooltip](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/base/tooltip.ts) | Bootstrap tooltip wrapper | New behaviour on focus |
| LZ-OVL-07 | Popover | Build | None found | - | Whole component |
| LZ-OVL-08 | Hover card | Build | None found | - | Whole component |
| LZ-OVL-09 | Command palette | Build | None found | - | Whole component |
| LZ-OVL-10 | Notification center | Build | None found | - | Whole component |
| LZ-OVL-11 | Image viewer | Adapt | [UploadHelper](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/helpers/uploadhelper.tsx) | Opens images in GLightbox if loaded | Names, direction |

### Charts and figures

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-CHT-01 | KPI tile | Build | None found | - | Whole component |
| LZ-CHT-02 | Column and bar chart | Build | None found | - | Whole component |
| LZ-CHT-03 | Line and area chart | Build | None found | - | Whole component |
| LZ-CHT-04 | Donut chart | Build | None found | - | Whole component |
| LZ-CHT-05 | Sparkline | Build | None found | - | Whole component |
| LZ-CHT-06 | Meter | Build | None found | - | Whole component |
| LZ-CHT-07 | Share bar | Build | None found | - | Whole component |
| LZ-CHT-08 | Ranked bar list | Build | None found | - | Whole component |
| LZ-CHT-09 | Chart legend | Build | None found | - | Whole component |
| LZ-CHT-10 | Map | Build | None found | - | Whole component |
| LZ-CHT-11 | Gauge chart | Build | None found | - | Whole component |
| LZ-CHT-12 | Funnel chart | Build | None found | - | Whole component |

### Admin patterns

| ID | Component | Decision | Free Serenity source | What it gives | What Lozema adds |
| --- | --- | --- | --- | --- | --- |
| LZ-ADM-01 | Dashboard page | Build | [DashboardIndex.cshtml](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Modules/Common/Dashboard/DashboardIndex.cshtml) | Sample page | New page |
| LZ-ADM-02 | List page | Build | [EntityGrid](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/datagrid/entitygrid.ts) | Grid for a record type with permissions | New page frame |
| LZ-ADM-03 | Record page | Adapt | [EntityDialog](https://github.com/serenity-is/Serenity/blob/10.19.0/packages/corelib/src/ui/dialogs/entitydialog.tsx) | Panel mode and address routing | New layout |
| LZ-ADM-04 | Split view | Build | None found | - | Whole component |
| LZ-ADM-05 | Settings page | Build | [UserPreferenceEndpoint](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/UserPreference/UserPreferenceEndpoint.cs) | Stores user preferences only | New page and settings store |
| LZ-ADM-06 | User management | Adapt | [UserGrid](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Modules/Administration/User/UserGrid.tsx) | Users, roles, passwords; invitation contracts in extensions | New layout, invitation store |
| LZ-ADM-07 | Role and permission editor | Adapt | [PermissionCheckEditor](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Modules/Administration/UserPermission/PermissionCheckEditor.tsx) | Permission tree, grant and deny, grant limits | Roles for readers, layout |
| LZ-ADM-08 | Language and translation manager | Adapt | [TranslationGrid](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Modules/Administration/Translation/TranslationGrid.tsx) | Languages and text editing | Missing filter, placeholder check |
| LZ-ADM-09 | Audit log page | Build | [IAuditLog](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/AuditLog/IAuditLog.cs) | Contract only, no store or page | New store and page |
| LZ-ADM-10 | Sign-in page | Adapt | [LoginPage.tsx](https://github.com/serenity-is/Serenity/blob/10.19.0/serene/src/Serene.Web/Modules/Membership/Account/Login/LoginPage.tsx) | Sign-in, sign-up, reset, rate limits | New layout |
| LZ-ADM-11 | Two-factor setup | Adapt | [IAccountSetupRequirement](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/AccountSetup/IAccountSetupRequirement.cs) | Hook for steps required after sign-in | Methods, codes and pages |
| LZ-ADM-12 | Account page | Adapt | [IAccountSessionManager](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/AccountSessions/IAccountSessionManager.cs) | Session and password services | New page |
| LZ-ADM-13 | Report page | Adapt | [ReportDialog](https://github.com/serenity-is/Serenity/blob/10.19.0/common-features/src/extensions/Modules/Reporting/ReportDialog.tsx) | Report list, parameters, Excel, PDF through a browser | New layout |
| LZ-ADM-14 | Dashboard editor | Build | None found | - | Whole component |
| LZ-ADM-15 | Background jobs page | Build | None found | - | Whole component |

## Gaps that matter most

1. **Grid accessibility.** Roles, sort state and row counts must be added to SleekGrid through an extension. This is the largest risk among the adapted parts.
2. **Arabic search.** The same letter rules are needed in the browser and in PostgreSQL.
3. **Direction of the main layout.** Lozema supplies its own layout.
4. **Audit log, two-factor and settings.** The free edition has contracts or hooks, but no finished pages or stores.
5. **Account sessions.** The free service needs a session store that the free edition does not include.
6. **Old dependencies.** Lozema should not use parts that need jQuery.
