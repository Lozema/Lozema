# StartSharp feature map

Source: https://github.com/serenity-is/docs/tree/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features, all 50 pages. Free edition checked in Serenity 10.19.0 source, revision ba90ae4. Date 2026-12-22.

## How to read this

- **Free Serenity** is the result of searching the free source code. It proves names, not behaviour. Items marked *to verify* need a hands-on check in ST-18. *Not found* means that the search found no implementation.
- **Decision** is proposed, not approved. *Reuse*: use the free feature as it is. *Adapt*: style or extend the free feature. *Build*: write an original implementation from the described behaviour. *Exclude*: outside the design system for now.
- Page numbers refer to route-inventory.md.
- StartSharp is commercial. Its documentation says that its content may not be used in an open-source application. So Lozema uses the descriptions as requirements and copies no code, image, icon set or theme.

| Feature | Type | Demo evidence | Free Serenity | Decision | Priority |
| --- | --- | --- | --- | --- | --- |
| [Account Elevation](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/account-elevation.md) | Backend | R089, R090 | Present: RequiresElevation in Serenity.Extensions | Reuse | Core |
| [AI Assistant](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/ai-assistant.md) | App feature | Header button seen, not opened | Not found | Exclude | Deferred |
| [Scheduled Reports](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/background-pdf-reports.md) | Backend | R015 (My schedules) | Report rendering present; scheduling not found | Build | Deferred |
| [Background Jobs](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/background-task-system.md) | Backend and pages | R077 | Interface only (IBackgroundJobs) | Build | Advanced |
| [Email Queue](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/batch-mail-queue.md) | Backend and pages | R080 | Email sending present; queue pages not found | Build | Deferred |
| [Bootstrap Table / Form](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/bootstrap-table-form.md) | Sample | R063 | Plain Bootstrap; no feature needed | Exclude | Deferred |
| [Card View](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/card-view-react.md) | Component | R037, R007 | Server attributes only; the view was not found | Build | Core |
| [Customizable Summaries](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/customizable-summaries.md) | Component behaviour | R035 | Fixed totals in SleekGrid; user choice not found | Build | Advanced |
| [Dashboards](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/dashboards.md) | Page builder | R003, R005, R006, R008, R011, R064 to R067 | Not found | Build | Advanced: fixed dashboard is core, builder is later |
| [Audit Log](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/data-audit-log.md) | Backend and pages | R078 | Attributes and audit interfaces present; log page not found | Adapt | Core |
| [Data Explorer](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/data-explorer.md) | Admin tool | R079 | Not found | Exclude | Deferred |
| [Data Tables Integration](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/data-tables-integration.md) | Sample | R063 | Third-party grid sample | Exclude | Deferred |
| [Drag & Drop Grouping](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/drag-drop-grouping.md) | Component behaviour | R035 | Grouping by code present; drag and drop not found | Build | Advanced |
| [Editors with Inline Buttons](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/editors-with-inline-buttons.md) | Component | R023 | Editor add-ons present in corelib; to verify | Adapt | Core |
| [Email Client (React Based)](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/email-client.md) | App feature | R061 | Not found | Exclude | Deferred |
| [Notes on Records](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/entity-notes.md) | Pattern | R002 (Notes tab) | Not found | Build | Advanced |
| [Excel Style Filtering](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/excel-style-filtering.md) | Component behaviour | R041 | Not found; FilterPanel and quick filters are present | Build | Advanced |
| [Exception Log](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/exception-log.md) | Backend and pages | R081 | Logging present; issue page not found | Adapt | Advanced |
| [Favorite Views](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/favorite-views.md) | Component behaviour | R037 | Not found; saving of the last grid settings to verify | Build | Advanced |
| [Global Search](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/global-search.md) | Component and backend | Header search on all pages; not opened | Server attribute only; search box not found | Build | Core |
| [Grid Edit Controller (Inline Editing)](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/grid-edit-controller.md) | Component behaviour | R045 | Not found; SleekGrid cell editing and GridEditor are present | Build | Advanced |
| [Grid Export Dialog](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/grid-export-dialog.md) | Component | R004, R039 (Export) | Excel and PDF export helpers present; dialog not found | Adapt | Core |
| [Grid Query Bar](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/grid-query-bar.md) | Component | R004, R007 and others | Not found; quick search is present | Build | Advanced |
| [Hover Cards](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/hover-cards.md) | Component | Not triggered yet | Type declarations only | Build | Advanced |
| [Implicitly (Automatically) Granted Permissions](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/implicitly-granted-permissions.md) | Backend | Not visible on screen | Partly present; to verify | Adapt | Core |
| [Lists from Other Sources](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/in-memory-lists.md) | Backend | R048 | Not found | Build | Deferred |
| [Infinite and Virtual Scrolling](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/infinite-virtual-scrolling.md) | Component behaviour | R039 | SleekGrid draws only visible rows; paged loading on scroll not found | Build | Advanced |
| [Login (Impersonate) As User](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/login-as-user.md) | Backend | Not opened | Impersonation policy interfaces present; to verify | Adapt | Advanced |
| [Long Running Action with Progress](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/long-running-action-progress.md) | Component and backend | R044 | BulkAction and progress dialog present | Reuse | Core |
| [Meeting Module](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/meeting-module.md) | App module | R068 to R071 | Not found | Exclude | Deferred: calendar component kept |
| [Flutter Application - Enterprise](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/mobile-application.md) | Separate app | Not in the web demo | Not applicable | Exclude | Deferred |
| [Multi Dates Picker Widget](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/multi-dates-picker.md) | Component | R028 | Not found | Build | Advanced |
| [Notifications](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/notifications.md) | Component and backend | Header bell seen, not opened | Toast messages present; notification center not found | Build | Core |
| [OpenId Server Integration](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/openid-integration.md) | Backend | Documentation only | Separate library (OpenIddict) | Exclude | Deferred |
| [Organization and Contacts Module](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/organization-contacts-module.md) | App module | R069, R070 | Not found; TreeGrid mixin present | Exclude | Deferred: tree grid kept |
| [Page Components](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/page-components.md) | Component family (about 30) | R054 | Not found in the free packages | Build | Core |
| [Pivot Grid](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/pivot-grid.md) | Component | R040, R006 | Not found | Build | Advanced |
| [Premium Themes](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/premium-themes.md) | Theming | Theme button seen; Carbon light measured | Token CSS and a light/dark base present; theme set not found | Build | Core: own theme system, no copied theme |
| [Product Picker Dialog](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/product-picker-dialog.md) | Component | R029 | Not found | Build | Core |
| [Role Based Access Control](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/role-based-access-control.md) | Backend | R085 | Roles and permissions present in Serene; Role: keys to verify | Reuse | Core |
| [Roles Page](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/roles-page.md) | Pattern | R085 | Basic roles page present in Serene | Adapt | Core |
| [Row Actions](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/row-actions.md) | Component behaviour | R004, R007, R043 | Server attributes only; menu not found | Build | Core |
| [Expandable Row Details](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/row-details.md) | Component behaviour | R004, R039 | Not found | Build | Core |
| [Split Master Detail](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/split-master-detail.md) | Pattern | R047 | Not found | Build | Advanced |
| [Storage for Several Servers](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/sql-storage.md) | Backend | Documentation only | Not found | Exclude | Deferred |
| [Step by Step Wizard](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/step-by-step-wizard.md) | Component | R022 | Not found | Build | Core |
| [Translations and Languages](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/translations-languages.md) | Pages | R083, R084 | Basic language and translation pages present in Serene | Adapt | Core |
| [Two Factor Authentication](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/two-factor-auth.md) | Backend and pages | R090 (password prompt only) | Two-factor code present in the core; method pages to verify | Adapt | Core |
| [User Management Page](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/user-management-page.md) | Pattern | R086 | Basic users page present in Serene | Adapt | Core |
| [Work Log Module](https://github.com/serenity-is/docs/blob/bcd9e5590d52bd3942ff56c57040c9660cfc581b/startsharp/features/work-log-module.md) | App module | R072 to R076 | Not found | Exclude | Deferred: timesheet pattern noted |

## Totals

Reuse: 3, Exclude: 11, Build: 26, Adapt: 10. Total: 50.

A feature is not the same as a component. Component counts come from ST-13.
