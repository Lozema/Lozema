# Library catalog

Proposed, 2026-12-22. How the documentation site and the component playground are organized. The first version of it is the HTML preview (PV-03).

## Navigation

1. **Start**: what Lozema is, install, first page.
2. **Foundations**: tokens, type, icons, direction, density, themes.
3. **Components**: the categories below.
4. **Patterns**: admin pages and complete workflows.
5. **Arabic guide**: direction, digits, calendars, search, writing.
6. **Releases**: changes, upgrade steps, licenses.

## Component page

Every component page has the same order: live example, when to use it, variants and states, playground, code, properties and events, keyboard, accessibility, Arabic notes, tokens, related components, status and version.

## Search

- Finds components by Arabic name, English name, ID and common other names, such as dropdown for Select.
- Uses the same Arabic letter matching as the Combobox specification.
- Works by keyboard and shows no more than 10 results at first.

## Playground

| Control | Values |
| --- | --- |
| Language and direction | Arabic, English |
| Theme | The six Haly themes and high contrast |
| Density | Compact, regular, touch |
| Width | 320, 390, 768, 1280, full |
| State | The states listed for the component |
| Content | Short, long, mixed Arabic and Latin, empty |
| Properties | One control for each property |

The address keeps the chosen settings, so a view can be shared. A reset button restores the defaults.

## Code samples

- Serenity TSX and C# first, then React where a React version exists.
- Every sample is run by the tests, so it cannot go out of date.
- Samples have a copy button and stay left to right on Arabic pages.

## Theme editor

- Changes semantic tokens for each theme and shows all components at once.
- Shows contrast next to every pair and marks failures.
- Exports CSS and JSON. It does not save to the project by itself.
- It is a tool for later branding. It adds no brand now.

## Component status

Draft, preview, stable, deprecated. A component is stable only after its tests pass in both languages, all themes and the agreed browsers.

## Catalog

Arabic category names are a draft for the owner to review.

### Foundations (الأسس)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-FND-01 | [Color tokens](component-specs/foundations.md#lz-fnd-01-color-tokens) | Core | Interactive |
| LZ-FND-02 | [Typography](component-specs/foundations.md#lz-fnd-02-typography) | Core | Interactive |
| LZ-FND-03 | [Spacing and sizing](component-specs/foundations.md#lz-fnd-03-spacing-and-sizing) | Core | Interactive |
| LZ-FND-04 | [Icons](component-specs/foundations.md#lz-fnd-04-icons) | Core | Interactive |
| LZ-FND-05 | [Elevation and borders](component-specs/foundations.md#lz-fnd-05-elevation-and-borders) | Core | Interactive |
| LZ-FND-06 | [Motion](component-specs/foundations.md#lz-fnd-06-motion) | Core | Interactive |
| LZ-FND-07 | [Layout grid](component-specs/foundations.md#lz-fnd-07-layout-grid) | Core | Interactive |
| LZ-FND-08 | [Theme provider](component-specs/foundations.md#lz-fnd-08-theme-provider) | Core | Interactive |
| LZ-FND-09 | [Focus ring](component-specs/foundations.md#lz-fnd-09-focus-ring) | Core | Interactive |
| LZ-FND-10 | [Print styles](component-specs/foundations.md#lz-fnd-10-print-styles) | Advanced | Shown in catalog |

### Shell and navigation (الهيكل والتنقل)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-NAV-01 | [App shell](component-specs/shell-and-navigation.md#lz-nav-01-app-shell) | Core | Interactive |
| LZ-NAV-02 | [Header bar](component-specs/shell-and-navigation.md#lz-nav-02-header-bar) | Core | Interactive |
| LZ-NAV-03 | [Sidebar navigation](component-specs/shell-and-navigation.md#lz-nav-03-sidebar-navigation) | Core | Interactive |
| LZ-NAV-04 | [Icon rail](component-specs/shell-and-navigation.md#lz-nav-04-icon-rail) | Advanced | Shown in catalog |
| LZ-NAV-05 | [Mobile drawer](component-specs/shell-and-navigation.md#lz-nav-05-mobile-drawer) | Core | Interactive |
| LZ-NAV-06 | [Skip link](component-specs/shell-and-navigation.md#lz-nav-06-skip-link) | Core | Interactive |
| LZ-NAV-07 | [Breadcrumb](component-specs/shell-and-navigation.md#lz-nav-07-breadcrumb) | Core | Interactive |
| LZ-NAV-08 | [Tabs](component-specs/shell-and-navigation.md#lz-nav-08-tabs) | Core | Interactive |
| LZ-NAV-09 | [Vertical tabs](component-specs/shell-and-navigation.md#lz-nav-09-vertical-tabs) | Core | Interactive |
| LZ-NAV-10 | [Page header](component-specs/shell-and-navigation.md#lz-nav-10-page-header) | Core | Interactive |
| LZ-NAV-11 | [User menu](component-specs/shell-and-navigation.md#lz-nav-11-user-menu) | Core | Interactive |
| LZ-NAV-12 | [Language switch](component-specs/shell-and-navigation.md#lz-nav-12-language-switch) | Core | Interactive |
| LZ-NAV-13 | [Theme switch](component-specs/shell-and-navigation.md#lz-nav-13-theme-switch) | Core | Interactive |
| LZ-NAV-14 | [Footer](component-specs/shell-and-navigation.md#lz-nav-14-footer) | Deferred | Specification only |
| LZ-NAV-15 | [In-page navigation](component-specs/shell-and-navigation.md#lz-nav-15-in-page-navigation) | Advanced | Shown in catalog |
| LZ-NAV-16 | [Link](component-specs/shell-and-navigation.md#lz-nav-16-link) | Core | Interactive |

### Buttons and actions (الأزرار والإجراءات)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-ACT-01 | [Button](component-specs/buttons-and-actions.md#lz-act-01-button) | Core | Interactive |
| LZ-ACT-02 | [Icon button](component-specs/buttons-and-actions.md#lz-act-02-icon-button) | Core | Interactive |
| LZ-ACT-03 | [Button group](component-specs/buttons-and-actions.md#lz-act-03-button-group) | Core | Interactive |
| LZ-ACT-04 | [Split button](component-specs/buttons-and-actions.md#lz-act-04-split-button) | Core | Interactive |
| LZ-ACT-05 | [Menu button](component-specs/buttons-and-actions.md#lz-act-05-menu-button) | Core | Interactive |
| LZ-ACT-06 | [Toggle button](component-specs/buttons-and-actions.md#lz-act-06-toggle-button) | Core | Interactive |
| LZ-ACT-07 | [Segmented control](component-specs/buttons-and-actions.md#lz-act-07-segmented-control) | Core | Interactive |
| LZ-ACT-08 | [Toolbar](component-specs/buttons-and-actions.md#lz-act-08-toolbar) | Core | Interactive |
| LZ-ACT-09 | [Copy button](component-specs/buttons-and-actions.md#lz-act-09-copy-button) | Core | Interactive |
| LZ-ACT-10 | [Row action menu](component-specs/buttons-and-actions.md#lz-act-10-row-action-menu) | Core | Interactive |

### Inputs (حقول الإدخال)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-INP-01 | [Text field](component-specs/inputs.md#lz-inp-01-text-field) | Core | Interactive |
| LZ-INP-02 | [Text area](component-specs/inputs.md#lz-inp-02-text-area) | Core | Interactive |
| LZ-INP-03 | [Number field](component-specs/inputs.md#lz-inp-03-number-field) | Core | Interactive |
| LZ-INP-04 | [Currency field](component-specs/inputs.md#lz-inp-04-currency-field) | Core | Interactive |
| LZ-INP-05 | [Password field](component-specs/inputs.md#lz-inp-05-password-field) | Core | Interactive |
| LZ-INP-06 | [Password strength](component-specs/inputs.md#lz-inp-06-password-strength) | Core | Interactive |
| LZ-INP-07 | [One-time code](component-specs/inputs.md#lz-inp-07-one-time-code) | Core | Interactive |
| LZ-INP-08 | [Email and URL field](component-specs/inputs.md#lz-inp-08-email-and-url-field) | Core | Interactive |
| LZ-INP-09 | [Phone field](component-specs/inputs.md#lz-inp-09-phone-field) | Advanced | Shown in catalog |
| LZ-INP-10 | [Masked field](component-specs/inputs.md#lz-inp-10-masked-field) | Advanced | Shown in catalog |
| LZ-INP-11 | [Field add-ons](component-specs/inputs.md#lz-inp-11-field-add-ons) | Core | Interactive |
| LZ-INP-12 | [File upload](component-specs/inputs.md#lz-inp-12-file-upload) | Core | Interactive |
| LZ-INP-13 | [Image upload](component-specs/inputs.md#lz-inp-13-image-upload) | Core | Interactive |
| LZ-INP-14 | [Rich text editor](component-specs/inputs.md#lz-inp-14-rich-text-editor) | Advanced | Shown in catalog |
| LZ-INP-15 | [Color picker](component-specs/inputs.md#lz-inp-15-color-picker) | Advanced | Shown in catalog |
| LZ-INP-16 | [Slider](component-specs/inputs.md#lz-inp-16-slider) | Advanced | Shown in catalog |
| LZ-INP-17 | [Rating](component-specs/inputs.md#lz-inp-17-rating) | Deferred | Specification only |
| LZ-INP-18 | [Signature pad](component-specs/inputs.md#lz-inp-18-signature-pad) | Deferred | Specification only |
| LZ-INP-19 | [Icon picker](component-specs/inputs.md#lz-inp-19-icon-picker) | Advanced | Shown in catalog |

### Selection (الاختيار)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-SEL-01 | [Checkbox](component-specs/selection.md#lz-sel-01-checkbox) | Core | Interactive |
| LZ-SEL-02 | [Checkbox group](component-specs/selection.md#lz-sel-02-checkbox-group) | Core | Interactive |
| LZ-SEL-03 | [Radio group](component-specs/selection.md#lz-sel-03-radio-group) | Core | Interactive |
| LZ-SEL-04 | [Switch](component-specs/selection.md#lz-sel-04-switch) | Core | Interactive |
| LZ-SEL-05 | [Select](component-specs/selection.md#lz-sel-05-select) | Core | Interactive |
| LZ-SEL-06 | [Combobox](component-specs/selection.md#lz-sel-06-combobox) | Core | Interactive |
| LZ-SEL-07 | [Multi-select](component-specs/selection.md#lz-sel-07-multi-select) | Core | Interactive |
| LZ-SEL-08 | [Lookup with quick create](component-specs/selection.md#lz-sel-08-lookup-with-quick-create) | Core | Interactive |
| LZ-SEL-09 | [Selectable cards](component-specs/selection.md#lz-sel-09-selectable-cards) | Core | Interactive |
| LZ-SEL-10 | [Record picker dialog](component-specs/selection.md#lz-sel-10-record-picker-dialog) | Core | Interactive |
| LZ-SEL-11 | [Tree select](component-specs/selection.md#lz-sel-11-tree-select) | Advanced | Shown in catalog |
| LZ-SEL-12 | [Transfer list](component-specs/selection.md#lz-sel-12-transfer-list) | Advanced | Shown in catalog |
| LZ-SEL-13 | [Tag input](component-specs/selection.md#lz-sel-13-tag-input) | Advanced | Shown in catalog |

### Date and time (التاريخ والوقت)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-DAT-01 | [Date picker](component-specs/date-and-time.md#lz-dat-01-date-picker) | Core | Interactive |
| LZ-DAT-02 | [Date range picker](component-specs/date-and-time.md#lz-dat-02-date-range-picker) | Core | Interactive |
| LZ-DAT-03 | [Time picker](component-specs/date-and-time.md#lz-dat-03-time-picker) | Core | Interactive |
| LZ-DAT-04 | [Date and time picker](component-specs/date-and-time.md#lz-dat-04-date-and-time-picker) | Core | Interactive |
| LZ-DAT-05 | [Multiple dates picker](component-specs/date-and-time.md#lz-dat-05-multiple-dates-picker) | Advanced | Shown in catalog |
| LZ-DAT-06 | [Month and year picker](component-specs/date-and-time.md#lz-dat-06-month-and-year-picker) | Advanced | Shown in catalog |
| LZ-DAT-07 | [Hijri date display](component-specs/date-and-time.md#lz-dat-07-hijri-date-display) | Core | Interactive |
| LZ-DAT-08 | [Event calendar](component-specs/date-and-time.md#lz-dat-08-event-calendar) | Advanced | Shown in catalog |
| LZ-DAT-09 | [Relative time](component-specs/date-and-time.md#lz-dat-09-relative-time) | Core | Interactive |

### Forms (النماذج)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-FRM-01 | [Form field](component-specs/forms.md#lz-frm-01-form-field) | Core | Interactive |
| LZ-FRM-02 | [Form section](component-specs/forms.md#lz-frm-02-form-section) | Core | Interactive |
| LZ-FRM-03 | [Property form](component-specs/forms.md#lz-frm-03-property-form) | Core | Interactive |
| LZ-FRM-04 | [Error summary](component-specs/forms.md#lz-frm-04-error-summary) | Core | Interactive |
| LZ-FRM-05 | [Save bar](component-specs/forms.md#lz-frm-05-save-bar) | Core | Interactive |
| LZ-FRM-06 | [Setting row](component-specs/forms.md#lz-frm-06-setting-row) | Core | Interactive |
| LZ-FRM-07 | [Inline edit field](component-specs/forms.md#lz-frm-07-inline-edit-field) | Advanced | Shown in catalog |
| LZ-FRM-08 | [Translation fields](component-specs/forms.md#lz-frm-08-translation-fields) | Core | Interactive |
| LZ-FRM-09 | [Filter builder](component-specs/forms.md#lz-frm-09-filter-builder) | Advanced | Shown in catalog |
| LZ-FRM-10 | [Step wizard](component-specs/forms.md#lz-frm-10-step-wizard) | Core | Interactive |

### Data grid (جداول البيانات)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-GRD-01 | [Data grid](component-specs/data-grid.md#lz-grd-01-data-grid) | Core | Interactive |
| LZ-GRD-02 | [Simple table](component-specs/data-grid.md#lz-grd-02-simple-table) | Core | Interactive |
| LZ-GRD-03 | [Pagination](component-specs/data-grid.md#lz-grd-03-pagination) | Core | Interactive |
| LZ-GRD-04 | [Quick search](component-specs/data-grid.md#lz-grd-04-quick-search) | Core | Interactive |
| LZ-GRD-05 | [Quick filters](component-specs/data-grid.md#lz-grd-05-quick-filters) | Core | Interactive |
| LZ-GRD-06 | [Column header filter](component-specs/data-grid.md#lz-grd-06-column-header-filter) | Advanced | Shown in catalog |
| LZ-GRD-07 | [Query bar](component-specs/data-grid.md#lz-grd-07-query-bar) | Advanced | Shown in catalog |
| LZ-GRD-08 | [Row selection](component-specs/data-grid.md#lz-grd-08-row-selection) | Core | Interactive |
| LZ-GRD-09 | [Bulk action bar](component-specs/data-grid.md#lz-grd-09-bulk-action-bar) | Core | Interactive |
| LZ-GRD-10 | [Column picker](component-specs/data-grid.md#lz-grd-10-column-picker) | Core | Interactive |
| LZ-GRD-11 | [Column resize and pin](component-specs/data-grid.md#lz-grd-11-column-resize-and-pin) | Core | Interactive |
| LZ-GRD-12 | [Saved views](component-specs/data-grid.md#lz-grd-12-saved-views) | Advanced | Shown in catalog |
| LZ-GRD-13 | [Grouping panel](component-specs/data-grid.md#lz-grd-13-grouping-panel) | Advanced | Shown in catalog |
| LZ-GRD-14 | [Summary row](component-specs/data-grid.md#lz-grd-14-summary-row) | Core | Interactive |
| LZ-GRD-15 | [Expandable row](component-specs/data-grid.md#lz-grd-15-expandable-row) | Core | Interactive |
| LZ-GRD-16 | [Inline grid editing](component-specs/data-grid.md#lz-grd-16-inline-grid-editing) | Advanced | Shown in catalog |
| LZ-GRD-17 | [Virtual scrolling](component-specs/data-grid.md#lz-grd-17-virtual-scrolling) | Advanced | Shown in catalog |
| LZ-GRD-18 | [Tree grid](component-specs/data-grid.md#lz-grd-18-tree-grid) | Advanced | Shown in catalog |
| LZ-GRD-19 | [Pivot table](component-specs/data-grid.md#lz-grd-19-pivot-table) | Advanced | Shown in catalog |
| LZ-GRD-20 | [Export dialog](component-specs/data-grid.md#lz-grd-20-export-dialog) | Core | Interactive |
| LZ-GRD-21 | [Import dialog](component-specs/data-grid.md#lz-grd-21-import-dialog) | Advanced | Shown in catalog |
| LZ-GRD-22 | [Card view](component-specs/data-grid.md#lz-grd-22-card-view) | Core | Interactive |

### Lists and records (القوائم والسجلات)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-LST-01 | [Card](component-specs/lists-and-records.md#lz-lst-01-card) | Core | Interactive |
| LZ-LST-02 | [Item list](component-specs/lists-and-records.md#lz-lst-02-item-list) | Core | Interactive |
| LZ-LST-03 | [Key-value list](component-specs/lists-and-records.md#lz-lst-03-key-value-list) | Core | Interactive |
| LZ-LST-04 | [Avatar](component-specs/lists-and-records.md#lz-lst-04-avatar) | Core | Interactive |
| LZ-LST-05 | [Person](component-specs/lists-and-records.md#lz-lst-05-person) | Core | Interactive |
| LZ-LST-06 | [Activity feed](component-specs/lists-and-records.md#lz-lst-06-activity-feed) | Core | Interactive |
| LZ-LST-07 | [Comment thread](component-specs/lists-and-records.md#lz-lst-07-comment-thread) | Advanced | Shown in catalog |
| LZ-LST-08 | [Value change](component-specs/lists-and-records.md#lz-lst-08-value-change) | Core | Interactive |
| LZ-LST-09 | [Status tracker](component-specs/lists-and-records.md#lz-lst-09-status-tracker) | Core | Interactive |
| LZ-LST-10 | [Tree view](component-specs/lists-and-records.md#lz-lst-10-tree-view) | Advanced | Shown in catalog |
| LZ-LST-11 | [Accordion](component-specs/lists-and-records.md#lz-lst-11-accordion) | Core | Interactive |
| LZ-LST-12 | [Carousel](component-specs/lists-and-records.md#lz-lst-12-carousel) | Deferred | Specification only |
| LZ-LST-13 | [Kanban board](component-specs/lists-and-records.md#lz-lst-13-kanban-board) | Deferred | Specification only |

### Feedback and status (الحالة والتنبيهات)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-FBK-01 | [Badge](component-specs/feedback-and-status.md#lz-fbk-01-badge) | Core | Interactive |
| LZ-FBK-02 | [Status dot](component-specs/feedback-and-status.md#lz-fbk-02-status-dot) | Core | Interactive |
| LZ-FBK-03 | [Tag](component-specs/feedback-and-status.md#lz-fbk-03-tag) | Core | Interactive |
| LZ-FBK-04 | [Callout](component-specs/feedback-and-status.md#lz-fbk-04-callout) | Core | Interactive |
| LZ-FBK-05 | [Toast](component-specs/feedback-and-status.md#lz-fbk-05-toast) | Core | Interactive |
| LZ-FBK-06 | [Progress bar](component-specs/feedback-and-status.md#lz-fbk-06-progress-bar) | Core | Interactive |
| LZ-FBK-07 | [Spinner](component-specs/feedback-and-status.md#lz-fbk-07-spinner) | Core | Interactive |
| LZ-FBK-08 | [Loading skeleton](component-specs/feedback-and-status.md#lz-fbk-08-loading-skeleton) | Core | Interactive |
| LZ-FBK-09 | [Empty state](component-specs/feedback-and-status.md#lz-fbk-09-empty-state) | Core | Interactive |
| LZ-FBK-10 | [Error page](component-specs/feedback-and-status.md#lz-fbk-10-error-page) | Core | Interactive |
| LZ-FBK-11 | [Status history](component-specs/feedback-and-status.md#lz-fbk-11-status-history) | Advanced | Shown in catalog |
| LZ-FBK-12 | [Session timeout notice](component-specs/feedback-and-status.md#lz-fbk-12-session-timeout-notice) | Advanced | Shown in catalog |

### Overlays (النوافذ والقوائم المنبثقة)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-OVL-01 | [Dialog](component-specs/overlays.md#lz-ovl-01-dialog) | Core | Interactive |
| LZ-OVL-02 | [Confirmation dialog](component-specs/overlays.md#lz-ovl-02-confirmation-dialog) | Core | Interactive |
| LZ-OVL-03 | [Side panel](component-specs/overlays.md#lz-ovl-03-side-panel) | Core | Interactive |
| LZ-OVL-04 | [Record panel](component-specs/overlays.md#lz-ovl-04-record-panel) | Core | Interactive |
| LZ-OVL-05 | [Menu](component-specs/overlays.md#lz-ovl-05-menu) | Core | Interactive |
| LZ-OVL-06 | [Tooltip](component-specs/overlays.md#lz-ovl-06-tooltip) | Core | Interactive |
| LZ-OVL-07 | [Popover](component-specs/overlays.md#lz-ovl-07-popover) | Core | Interactive |
| LZ-OVL-08 | [Hover card](component-specs/overlays.md#lz-ovl-08-hover-card) | Advanced | Shown in catalog |
| LZ-OVL-09 | [Command palette](component-specs/overlays.md#lz-ovl-09-command-palette) | Core | Interactive |
| LZ-OVL-10 | [Notification center](component-specs/overlays.md#lz-ovl-10-notification-center) | Core | Interactive |
| LZ-OVL-11 | [Image viewer](component-specs/overlays.md#lz-ovl-11-image-viewer) | Advanced | Shown in catalog |

### Charts and figures (الرسوم والمؤشرات)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-CHT-01 | [KPI tile](component-specs/charts-and-figures.md#lz-cht-01-kpi-tile) | Core | Interactive |
| LZ-CHT-02 | [Column and bar chart](component-specs/charts-and-figures.md#lz-cht-02-column-and-bar-chart) | Core | Interactive |
| LZ-CHT-03 | [Line and area chart](component-specs/charts-and-figures.md#lz-cht-03-line-and-area-chart) | Core | Interactive |
| LZ-CHT-04 | [Donut chart](component-specs/charts-and-figures.md#lz-cht-04-donut-chart) | Advanced | Shown in catalog |
| LZ-CHT-05 | [Sparkline](component-specs/charts-and-figures.md#lz-cht-05-sparkline) | Core | Interactive |
| LZ-CHT-06 | [Meter](component-specs/charts-and-figures.md#lz-cht-06-meter) | Core | Interactive |
| LZ-CHT-07 | [Share bar](component-specs/charts-and-figures.md#lz-cht-07-share-bar) | Advanced | Shown in catalog |
| LZ-CHT-08 | [Ranked bar list](component-specs/charts-and-figures.md#lz-cht-08-ranked-bar-list) | Core | Interactive |
| LZ-CHT-09 | [Chart legend](component-specs/charts-and-figures.md#lz-cht-09-chart-legend) | Core | Interactive |
| LZ-CHT-10 | [Map](component-specs/charts-and-figures.md#lz-cht-10-map) | Deferred | Specification only |
| LZ-CHT-11 | [Gauge chart](component-specs/charts-and-figures.md#lz-cht-11-gauge-chart) | Advanced | Shown in catalog |
| LZ-CHT-12 | [Funnel chart](component-specs/charts-and-figures.md#lz-cht-12-funnel-chart) | Advanced | Shown in catalog |

### Admin patterns (أنماط الإدارة)

| ID | Component | Priority | Preview |
| --- | --- | --- | --- |
| LZ-ADM-01 | [Dashboard page](component-specs/admin-patterns.md#lz-adm-01-dashboard-page) | Core | Interactive |
| LZ-ADM-02 | [List page](component-specs/admin-patterns.md#lz-adm-02-list-page) | Core | Interactive |
| LZ-ADM-03 | [Record page](component-specs/admin-patterns.md#lz-adm-03-record-page) | Core | Interactive |
| LZ-ADM-04 | [Split view](component-specs/admin-patterns.md#lz-adm-04-split-view) | Advanced | Shown in catalog |
| LZ-ADM-05 | [Settings page](component-specs/admin-patterns.md#lz-adm-05-settings-page) | Core | Interactive |
| LZ-ADM-06 | [User management](component-specs/admin-patterns.md#lz-adm-06-user-management) | Core | Interactive |
| LZ-ADM-07 | [Role and permission editor](component-specs/admin-patterns.md#lz-adm-07-role-and-permission-editor) | Core | Interactive |
| LZ-ADM-08 | [Language and translation manager](component-specs/admin-patterns.md#lz-adm-08-language-and-translation-manager) | Core | Interactive |
| LZ-ADM-09 | [Audit log page](component-specs/admin-patterns.md#lz-adm-09-audit-log-page) | Core | Interactive |
| LZ-ADM-10 | [Sign-in page](component-specs/admin-patterns.md#lz-adm-10-sign-in-page) | Core | Interactive |
| LZ-ADM-11 | [Two-factor setup](component-specs/admin-patterns.md#lz-adm-11-two-factor-setup) | Core | Interactive |
| LZ-ADM-12 | [Account page](component-specs/admin-patterns.md#lz-adm-12-account-page) | Core | Interactive |
| LZ-ADM-13 | [Report page](component-specs/admin-patterns.md#lz-adm-13-report-page) | Advanced | Shown in catalog |
| LZ-ADM-14 | [Dashboard editor](component-specs/admin-patterns.md#lz-adm-14-dashboard-editor) | Advanced | Shown in catalog |
| LZ-ADM-15 | [Background jobs page](component-specs/admin-patterns.md#lz-adm-15-background-jobs-page) | Advanced | Shown in catalog |
