# Gap map

Every documented feature and every demo page is mapped to components or excluded with a reason. The mapping covers the page's main content. Nested pages follow their parent page.

## Documented features

| Feature | Components or reason for exclusion |
| --- | --- |
| account-elevation | LZ-INP-05 Password field |
| ai-assistant | Excluded. Application feature, not a UI component. Revisit after release. |
| background-pdf-reports | LZ-ADM-13 Report page |
| background-task-system | LZ-ADM-15 Background jobs page, LZ-FBK-11 Status history |
| batch-mail-queue | LZ-ADM-02 List page |
| bootstrap-table-form | Excluded. Sample of plain HTML forms. |
| card-view-react | LZ-GRD-22 Card view |
| customizable-summaries | LZ-GRD-14 Summary row |
| dashboards | LZ-ADM-01 Dashboard page, LZ-ADM-14 Dashboard editor |
| data-audit-log | LZ-ADM-09 Audit log page, LZ-LST-08 Value change |
| data-explorer | Excluded. Developer tool. |
| data-tables-integration | Excluded. Third-party grid; would duplicate the data grid. |
| drag-drop-grouping | LZ-GRD-13 Grouping panel |
| editors-with-inline-buttons | LZ-INP-11 Field add-ons |
| email-client | Excluded. Separate application. |
| entity-notes | LZ-LST-07 Comment thread |
| excel-style-filtering | LZ-GRD-06 Column header filter |
| exception-log | LZ-ADM-02 List page |
| favorite-views | LZ-GRD-12 Saved views |
| global-search | LZ-OVL-09 Command palette |
| grid-edit-controller | LZ-GRD-16 Inline grid editing |
| grid-export-dialog | LZ-GRD-20 Export dialog |
| grid-query-bar | LZ-GRD-07 Query bar |
| hover-cards | LZ-OVL-08 Hover card |
| implicitly-granted-permissions | Excluded. Backend only. Covered by the security plan. |
| in-memory-lists | Excluded. Backend only. |
| infinite-virtual-scrolling | LZ-GRD-17 Virtual scrolling |
| login-as-user | Excluded. Backend. Needs a banner, covered by Callout. |
| long-running-action-progress | LZ-FBK-06 Progress bar, LZ-GRD-09 Bulk action bar |
| meeting-module | LZ-DAT-08 Event calendar |
| mobile-application | Excluded. Separate application. |
| multi-dates-picker | LZ-DAT-05 Multiple dates picker |
| notifications | LZ-OVL-10 Notification center, LZ-FBK-05 Toast |
| openid-integration | Excluded. Backend only. |
| organization-contacts-module | LZ-GRD-18 Tree grid |
| page-components | LZ-LST-01 Card, LZ-CHT-01 KPI tile, LZ-LST-03 Key-value list, LZ-LST-02 Item list, LZ-FBK-09 Empty state |
| pivot-grid | LZ-GRD-19 Pivot table |
| premium-themes | LZ-FND-08 Theme provider, LZ-NAV-13 Theme switch, LZ-FND-01 Color tokens |
| product-picker-dialog | LZ-SEL-10 Record picker dialog |
| role-based-access-control | LZ-ADM-07 Role and permission editor |
| roles-page | LZ-ADM-07 Role and permission editor |
| row-actions | LZ-ACT-10 Row action menu, LZ-GRD-09 Bulk action bar |
| row-details | LZ-GRD-15 Expandable row |
| split-master-detail | LZ-ADM-04 Split view |
| sql-storage | Excluded. Backend only. |
| step-by-step-wizard | LZ-FRM-10 Step wizard |
| translations-languages | LZ-ADM-08 Language and translation manager |
| two-factor-auth | LZ-ADM-11 Two-factor setup, LZ-INP-07 One-time code |
| user-management-page | LZ-ADM-06 User management |
| work-log-module | Excluded. Business module. Its timesheet is not in scope. |

## Demo pages

| Page | Components or reason for exclusion |
| --- | --- |
| R001 Dashboard | LZ-ADM-01 Dashboard page |
| R002 Customers | LZ-ADM-04 Split view, LZ-ADM-03 Record page |
| R003 Sales Performance | LZ-ADM-01 Dashboard page, LZ-ADM-14 Dashboard editor |
| R004 Orders | LZ-ADM-02 List page |
| R005 Sales Dashboard | LZ-ADM-01 Dashboard page, LZ-ADM-14 Dashboard editor |
| R006 Sales Analysis | LZ-ADM-01 Dashboard page, LZ-ADM-14 Dashboard editor |
| R007 Products | LZ-ADM-02 List page |
| R008 Inventory | LZ-ADM-01 Dashboard page, LZ-ADM-14 Dashboard editor |
| R009 Suppliers | LZ-ADM-04 Split view, LZ-ADM-03 Record page |
| R010 Shippers | LZ-CHT-06 Meter, LZ-CHT-08 Ranked bar list |
| R011 Operations | LZ-ADM-01 Dashboard page, LZ-ADM-14 Dashboard editor |
| R012 Categories | LZ-CHT-05 Sparkline, LZ-CHT-07 Share bar |
| R013 Regions | LZ-CHT-10 Map, LZ-LST-01 Card |
| R014 Territories | LZ-CHT-10 Map, LZ-ADM-02 List page |
| R015 Reports | LZ-ADM-13 Report page |
| R016 All Samples | LZ-LST-01 Card |
| R017 Filling in a Form | LZ-ADM-03 Record page |
| R018 Dialog Buttons | LZ-OVL-04 Record panel, LZ-ACT-04 Split button |
| R019 Two Forms in One Dialog | LZ-ADM-03 Record page |
| R020 Messages & Custom Dialogs | LZ-OVL-01 Dialog, LZ-OVL-02 Confirmation dialog |
| R021 Dialog in the Page | LZ-SEL-10 Record picker dialog |
| R022 Order Wizard | LZ-FRM-10 Step wizard |
| R023 Addons & Buttons | LZ-INP-11 Field add-ons |
| R024 Checks, Switches & Flags | LZ-SEL-01 Checkbox, LZ-SEL-04 Switch, LZ-SEL-03 Radio group, LZ-ACT-07 Segmented control |
| R025 Select Items | LZ-SEL-05 Select |
| R026 Lookups | LZ-SEL-08 Lookup with quick create |
| R027 Combobox Styles | LZ-SEL-06 Combobox, LZ-SEL-07 Multi-select |
| R028 Multi Dates Picker | LZ-DAT-05 Multiple dates picker |
| R029 Product Picker | LZ-SEL-10 Record picker dialog |
| R030 HTML Editors | LZ-INP-14 Rich text editor |
| R031 Maps | LZ-CHT-10 Map |
| R032 Static Text Block | LZ-FBK-04 Callout |
| R033 Cells | LZ-GRD-01 Data grid, LZ-OVL-11 Image viewer |
| R034 Columns | LZ-GRD-01 Data grid |
| R035 Grouping & Summaries | LZ-GRD-13 Grouping panel, LZ-GRD-14 Summary row |
| R036 Conditional Formatting | LZ-GRD-01 Data grid |
| R037 Card View | LZ-GRD-22 Card view, LZ-GRD-12 Saved views |
| R038 Tree Grid | LZ-GRD-18 Tree grid |
| R039 Infinite & Virtual Scroll | LZ-GRD-17 Virtual scrolling |
| R040 Pivot Grid | LZ-GRD-19 Pivot table |
| R041 Filters | LZ-GRD-06 Column header filter, LZ-GRD-05 Quick filters |
| R042 Selection | LZ-GRD-08 Row selection |
| R043 Row Actions | LZ-ACT-10 Row action menu |
| R044 Bulk & Long Actions | LZ-GRD-09 Bulk action bar, LZ-FBK-06 Progress bar |
| R045 Inline Editing | LZ-GRD-16 Inline grid editing |
| R046 Product Excel Import | LZ-GRD-21 Import dialog |
| R047 Split Master Detail Grids | LZ-ADM-04 Split view |
| R048 Other Data Sources | LZ-GRD-01 Data grid |
| R049 Removing the Add Button | LZ-ADM-02 List page |
| R050 Basics | LZ-GRD-01 Data grid |
| R051 Editing | LZ-GRD-16 Inline grid editing |
| R052 Frozen & Grouped Columns | LZ-GRD-11 Column resize and pin |
| R053 Live Updates | LZ-GRD-01 Data grid |
| R054 Components | LZ-LST-01 Card, LZ-CHT-01 KPI tile, LZ-FBK-01 Badge, LZ-LST-06 Activity feed |
| R055 Icons | LZ-FND-04 Icons |
| R056 Tabs & Accordion | LZ-NAV-08 Tabs, LZ-LST-11 Accordion |
| R057 Toolbar Buttons | LZ-ACT-08 Toolbar, LZ-ACT-04 Split button, LZ-ACT-06 Toggle button |
| R058 File Explorer | Excluded. File manager: outside the first scope; Tree view and File upload cover its parts. |
| R059 Calendar | LZ-DAT-08 Event calendar |
| R060 Blog | Excluded. Blog: public content page, not admin UI. |
| R061 Email Client (IMAP) | Excluded. Email client: separate application. |
| R062 Idle (Session) Timeout | LZ-FBK-12 Session timeout notice |
| R063 Other Libraries | Excluded. Third-party libraries. |
| R064 All Dashboards | LZ-LST-01 Card |
| R065 Connections | LZ-ADM-02 List page |
| R066 Datasets | LZ-ADM-02 List page |
| R067 Widget Catalog | LZ-ADM-02 List page |
| R068 Meetings | LZ-ADM-02 List page, LZ-DAT-08 Event calendar |
| R069 Business Units | LZ-ADM-02 List page |
| R070 Contacts | LZ-ADM-02 List page |
| R071 Setup | LZ-ADM-02 List page |
| R072 Work Logs | LZ-ADM-02 List page, LZ-ACT-07 Segmented control |
| R073 Invoicing | LZ-ADM-02 List page, LZ-LST-02 Item list |
| R074 Invoices | LZ-ADM-02 List page |
| R075 Reports | LZ-ADM-13 Report page |
| R076 Setup | LZ-ADM-02 List page |
| R077 Background Jobs | LZ-ADM-15 Background jobs page |
| R078 Audit Log | LZ-ADM-09 Audit log page |
| R079 Data Explorer | Excluded. Data Explorer: developer tool. |
| R080 Email Queue | LZ-ADM-02 List page, LZ-NAV-09 Vertical tabs |
| R081 Exception Log | LZ-ADM-02 List page |
| R082 Settings | LZ-ADM-05 Settings page |
| R083 Languages | LZ-ADM-08 Language and translation manager |
| R084 Translations | LZ-ADM-08 Language and translation manager |
| R085 Roles | LZ-ADM-07 Role and permission editor |
| R086 User Management | LZ-ADM-06 User management |
| R087 My account | LZ-ADM-12 Account page |
| R088 Change Password | LZ-INP-05 Password field, LZ-INP-06 Password strength |
| R089 2FA Settings | LZ-ADM-11 Two-factor setup |
| R090 External Logins | LZ-ADM-12 Account page |

## In the reference systems but not in Lozema

| Component | Reason |
| --- | --- |
| Barcode scanner (Fiori) | Needs camera access; a later add-on. |
| Coachmark and teaching popover (Carbon, Fluent) | Product tours come after the first release. |
| Hero banner, media gallery (Fiori) | Marketing content, not administration. |
| Product switch (Fiori) | Lozema serves one application at a time. |
| AI label (Carbon) | No AI feature in scope. |

## Added by Lozema

These come from Arabic or enterprise needs and are not taken from a reference: LZ-INP-18 Signature pad, LZ-SEL-12 Transfer list, LZ-DAT-07 Hijri date display, LZ-LST-13 Kanban board.
