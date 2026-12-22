# Demo page inventory

Source: https://demo.serenity.is/, signed in with the demo account that its login page publishes. Captured 2026-12-22, English, theme Carbon (light), Serenity 10.19.0 according to the demo's own release notes page.

## Coverage

- 90 distinct pages linked from the menus; all returned HTTP 200.
- Each was captured at 1440x900, 768x1024 and 390x844 (270 images). The images are private evidence and are not in this repository, because they show a commercial product.
- 12 core pages were also captured in the demo's Arabic mode.
- Method: read-only. No record was created, changed or deleted.

## Limits

- Nested sample pages and record screens are listed below. Two-factor and external sign-in settings were not opened, because they ask for the account password again.
- Some samples load scripts or maps from other hosts that this workspace blocks, so parts of pages such as Maps may be incomplete.
- The sign-out link was not followed.

## Pages

Overflow is horizontal overflow of the page in pixels, measured on pages loaded fresh at 768 and 390 wide. Grids, charts and inputs are counts found on load.

| ID | Page | Path | Area | Grids | Charts | Inputs | Overflow 768 / 390 | Visible tabs or views | Arabic capture |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R001 | Dashboard | `/` | Shell | 0 | 9 | 13 | 0 / 0 | By Quarter, By Type | Yes |
| R002 | Customers | `/Northwind/Customer` | Northwind | 3 | 0 | 14 | 0 / 0 | Overview, Orders6, Analytics, Notes0 | Yes |
| R003 | Sales Performance | `/Pro/Dashboards/View/northwind-sales-performance` | Dashboards | 1 | 3 | 3 | 0 / 0 | - | - |
| R004 | Orders | `/Northwind/Order` | Northwind | 1 | 0 | 26 | 0 / 0 | - | Yes |
| R005 | Sales Dashboard | `/Pro/Dashboards/View/northwind-sales` | Dashboards | 2 | 6 | 11 | 0 / 0 | - | - |
| R006 | Sales Analysis | `/Pro/Dashboards/View/northwind-sales-analysis` | Dashboards | 3 | 0 | 11 | 0 / 0 | - | - |
| R007 | Products | `/Northwind/Product` | Northwind | 1 | 0 | 89 | 0 / 0 | - | Yes |
| R008 | Inventory | `/Pro/Dashboards/View/northwind-inventory` | Dashboards | 2 | 1 | 3 | 0 / 0 | - | - |
| R009 | Suppliers | `/Northwind/Supplier` | Northwind | 4 | 0 | 12 | 0 / 0 | Overview, Products2, Performance | - |
| R010 | Shippers | `/Northwind/Shipper` | Northwind | 0 | 0 | 5 | 0 / 0 | - | - |
| R011 | Operations | `/Pro/Dashboards/View/northwind-operations` | Dashboards | 1 | 2 | 2 | 0 / 0 | - | - |
| R012 | Categories | `/Northwind/Category` | Northwind | 1 | 0 | 6 | 0 / 0 | - | - |
| R013 | Regions | `/Northwind/Region` | Northwind | 0 | 0 | 5 | 0 / 0 | - | - |
| R014 | Territories | `/Northwind/Territory` | Northwind | 1 | 0 | 9 | 0 / 0 | - | - |
| R015 | Reports | `/Northwind/Reports` | Northwind | 0 | 0 | 8 | 0 / 0 | - | - |
| R016 | All Samples | `/Samples` | Samples | 0 | 0 | 1 | 0 / 0 | - | - |
| R017 | Filling in a Form | `/Samples/Filling` | Samples | 2 | 0 | 23 | 0 / 0 | Default Values in a New Dialog, Populate Linked Data, Automatic Sequential Numbering, Get Inserted Record ID, General, Shipping | - |
| R018 | Dialog Buttons | `/Samples/DialogButtons` | Samples | 1 | 0 | 51 | 0 / 0 | Entity Dialog with Duplicate Action, Read-Only Dialog | - |
| R019 | Two Forms in One Dialog | `/Samples/TwoForms` | Samples | 2 | 0 | 67 | 0 / 0 | Two Forms, One Save Button, Another Form in a Tab, Order, Customer, Notes, History2 | - |
| R020 | Messages & Custom Dialogs | `/Samples/CustomDialogs` | Samples | 0 | 0 | 0 | 0 / 0 | Chart in a Dialog, Dialog Boxes | - |
| R021 | Dialog in the Page | `/Samples/DialogInPage` | Samples | 1 | 0 | 17 | 0 / 0 | Entity Grid Dialog, Entity Dialog as Panel | - |
| R022 | Order Wizard | `/AdvancedSamples/OrderWizard` | Samples | 1 | 0 | 34 | 0 / 0 | 1Customer Selection, 2Customer Details, 3Order Info, 4Order Details, 5Shipping | Yes |
| R023 | Addons & Buttons | `/Samples/Addons` | Samples | 0 | 0 | 26 | 0 / 0 | - | - |
| R024 | Checks, Switches & Flags | `/Samples/Choices` | Samples | 0 | 0 | 23 | 0 / 0 | - | - |
| R025 | Select Items | `/Samples/SelectItems` | Samples | 0 | 0 | 33 | 0 / 0 | Items in Attributes, Select with Hardcoded Values | - |
| R026 | Lookups | `/Samples/Lookups` | Samples | 2 | 0 | 33 | 0 / 0 | Filtered Lookup in Order Details, Customizing Lookup Display Text, Filtering a Lookup by Multiple Values | - |
| R027 | Combobox Styles | `/UIElements/ComboboxStyles` | Samples | 0 | 0 | 137 | 0 / 7 | - | - |
| R028 | Multi Dates Picker | `/AdvancedSamples/MultiDatesPicker` | Samples | 0 | 0 | 2 | 0 / 0 | - | - |
| R029 | Product Picker | `/AdvancedSamples/ProductPicker` | Samples | 2 | 0 | 45 | 0 / 0 | - | - |
| R030 | HTML Editors | `/UIElements/HtmlEditors` | Samples | 0 | 0 | 4 | 0 / 0 | - | - |
| R031 | Maps | `/Samples/Maps` | Samples | 0 | 0 | 4 | 0 / 0 | - | - |
| R032 | Static Text Block | `/BasicSamples/StaticTextBlock` | Samples | 0 | 0 | 1 | 0 / 0 | - | - |
| R033 | Cells | `/Samples/Cells` | Samples | 1 | 0 | 3 | 0 / 0 | Inline Images, Custom Links | - |
| R034 | Columns | `/Samples/Columns` | Samples | 1 | 0 | 3 | 0 / 0 | Column Groups New, Auto Column Width, Multiline Column Headers | - |
| R035 | Grouping & Summaries | `/Samples/Grouping` | Samples | 1 | 0 | 3 | 0 / 0 | Drag & Drop Grouping, Customizable Summaries, Grouping in Code | - |
| R036 | Conditional Formatting | `/AdvancedSamples/ConditionalFormatting` | Samples | 1 | 0 | 3 | 0 / 0 | - | - |
| R037 | Card View | `/AdvancedSamples/CardView` | Samples | 1 | 0 | 15 | 0 / 0 | - | - |
| R038 | Tree Grid | `/Samples/TreeGrid` | Samples | 1 | 0 | 1 | 0 / 0 | Drag & Drop, Parents & Children | - |
| R039 | Infinite & Virtual Scroll | `/AdvancedSamples/InfiniteVirtualScroll` | Samples | 1 | 0 | 27 | 0 / 0 | - | - |
| R040 | Pivot Grid | `/AdvancedSamples/PivotGrid` | Samples | 1 | 0 | 0 | 0 / 0 | - | Yes |
| R041 | Filters | `/Samples/Filters` | Samples | 1 | 0 | 3 | 0 / 0 | Excel Style Filtering, Quick Filter Customization, Initial Values, Filter by Criteria | - |
| R042 | Selection | `/Samples/Selection` | Samples | 1 | 0 | 11 | 0 / 0 | Selection States, Row Selection | - |
| R043 | Row Actions | `/Samples/RowActions` | Samples | 1 | 0 | 3 | 0 / 0 | Actions Dropdown, Inline Action Buttons | - |
| R044 | Bulk & Long Actions | `/Samples/BulkActions` | Samples | 1 | 0 | 3 | 0 / 0 | Cancellable Bulk Action, Long Running Action | - |
| R045 | Inline Editing | `/Samples/InlineEditing` | Samples | 1 | 0 | 4 | 0 / 0 | Editing a List, Inline Grid Editor | - |
| R046 | Product Excel Import | `/AdvancedSamples/ProductExcelImport` | Samples | 1 | 0 | 11 | 0 / 0 | - | - |
| R047 | Split Master Detail Grids | `/AdvancedSamples/SplitMasterDetail` | Samples | 2 | 0 | 32 | 0 / 0 | - | - |
| R048 | Other Data Sources | `/Samples/DataSources` | Samples | 1 | 0 | 2 | 0 / 0 | Stored Procedure, Database View Without an ID | - |
| R049 | Removing the Add Button | `/BasicSamples/RemovingAddButton` | Samples | 1 | 0 | 6 | 0 / 0 | - | - |
| R050 | Basics | `/Samples/SleekBasics` | Samples | 1 | 0 | 0 | 0 / 0 | Formatters, Events, Basic Grid | - |
| R051 | Editing | `/Samples/SleekEditing` | Samples | 1 | 0 | 0 | 0 / 0 | Editing with Undo, Editing | - |
| R052 | Frozen & Grouped Columns | `/Samples/SleekColumns` | Samples | 1 | 0 | 3 | 0 / 0 | Column Groups New, Frozen Rows and Columns | - |
| R053 | Live Updates | `/Samples/SleekUpdates` | Samples | 1 | 0 | 0 | 0 / 0 | High Frequency Updates, Trading Demo | - |
| R054 | Components | `/Samples/Components` | Samples | 0 | 0 | 0 | 0 / 0 | Foundations New, Page Layout New, Figures & Charts New, People & Status New, Conversations New, Grids & Calendar New | Yes |
| R055 | Icons | `/UIElements/Icons` | Samples | 0 | 0 | 0 | 0 / 0 | SVG Icons, Font-based Icons, Line Awesome, Brand Icons (Line Awesome) | - |
| R056 | Tabs & Accordion | `/UIElements/Tabs` | Samples | 0 | 0 | 0 | 0 / 0 | Home, Profile, Contact, Disabled, Tabs, Accordion | - |
| R057 | Toolbar Buttons | `/UIElements/ToolbarButtons` | Samples | 0 | 0 | 18 | 0 / 0 | Kinds and Icon Colors, Menu and Split Buttons, Toggle Buttons and Switches, Actions Menu, Into the Menu Below a Width | - |
| R058 | File Explorer | `/AppSamples/FileExplorer` | Samples | 0 | 0 | 0 | 0 / 0 | - | - |
| R059 | Calendar | `/AppSamples/Calendar` | Samples | 0 | 0 | 0 | 0 / 0 | Month, Week, Day, List | Yes |
| R060 | Blog | `/Serenity.Demo.AdvancedSamples/Blog` | Samples | 0 | 0 | 0 | 0 / 0 | - | - |
| R061 | Email Client (IMAP) | `/EmailClient/Mailbox` | Samples | 0 | 0 | 12 | 0 / 0 | - | - |
| R062 | Idle (Session) Timeout | `/AdvancedSamples/IdleTimeout` | Samples | 0 | 0 | 0 | 0 / 0 | - | - |
| R063 | Other Libraries | `/Samples/Libraries` | Samples | 0 | 0 | 2 | 0 / 208 | DataTables Server Source, DataTables Basic Init, Classic Bootstrap Form | - |
| R064 | All Dashboards | `/Pro/Dashboards` | Dashboards | 0 | 0 | 2 | 0 / 0 | - | - |
| R065 | Connections | `/Pro/DataSources/Connections` | Dashboards | 1 | 0 | 3 | 0 / 0 | - | - |
| R066 | Datasets | `/Pro/DataSources/Datasets` | Dashboards | 1 | 0 | 3 | 0 / 0 | - | - |
| R067 | Widget Catalog | `/Pro/Dashboards/WidgetCatalog` | Dashboards | 1 | 0 | 3 | 0 / 0 | - | - |
| R068 | Meetings | `/Meeting/Meeting` | Meeting | 1 | 0 | 11 | 0 / 0 | - | - |
| R069 | Business Units | `/Meeting/BusinessUnit` | Meeting | 1 | 0 | 1 | 0 / 0 | - | - |
| R070 | Contacts | `/Meeting/Contact` | Meeting | 1 | 0 | 3 | 0 / 0 | - | - |
| R071 | Setup | `/Meeting/Setup` | Meeting | 1 | 0 | 3 | 0 / 0 | Meeting Types, Locations, Agenda Types | - |
| R072 | Work Logs | `/WorkLog/WorkLog` | Work Log | 1 | 0 | 13 | 0 / 73 | - | - |
| R073 | Invoicing | `/WorkLog/Invoicing` | Work Log | 1 | 0 | 17 | 0 / 0 | - | - |
| R074 | Invoices | `/WorkLog/Invoice` | Work Log | 1 | 0 | 6 | 0 / 0 | - | - |
| R075 | Reports | `/WorkLog/Reports` | Work Log | 0 | 0 | 5 | 0 / 0 | - | - |
| R076 | Setup | `/WorkLog/Setup` | Work Log | 1 | 0 | 3 | 0 / 0 | Employees, Customers, Projects, Pricing, Currencies | - |
| R077 | Background Jobs | `/Administration/BackgroundJob` | Administration | 2 | 0 | 13 | 0 / 0 | - | - |
| R078 | Audit Log | `/Administration/AuditLog` | Administration | 1 | 0 | 9 | 0 / 0 | - | - |
| R079 | Data Explorer | `/DataExplorer` | Administration | 0 | 0 | 1 | 0 / 0 | - | - |
| R080 | Email Queue | `/Administration/EmailQueue` | Administration | 1 | 0 | 4 | 0 / 0 | All258, Queued3, Sending0, Sent245, Failed8, Cancelled2 | - |
| R081 | Exception Log | `/Administration/ExceptionLog` | Administration | 0 | 0 | 30 | 0 / 0 | - | - |
| R082 | Settings | `/Administration/DbSettings` | Administration | 0 | 0 | 14 | 0 / 0 | - | Yes |
| R083 | Languages | `/Administration/Language` | Administration | 0 | 0 | 31 | 0 / 0 | - | Yes |
| R084 | Translations | `/Administration/Translation` | Administration | 0 | 0 | 60 | 0 / 0 | - | - |
| R085 | Roles | `/Administration/Role` | Administration | 0 | 0 | 54 | 0 / 0 | Permissions 3, Members 0, History | Yes |
| R086 | User Management | `/Administration/User` | Administration | 1 | 0 | 10 | 0 / 0 | Users, Invitations, Activity | Yes |
| R087 | My account | `/Account/MyAccount` | Account | 2 | 0 | 13 | 0 / 0 | - | - |
| R088 | Change Password | `/Account/ChangePassword` | Account | 0 | 0 | 3 | 0 / 0 | - | - |
| R089 | 2FA Settings | `/2FA/UserSettings` | Account | 0 | 0 | 1 | 0 / 0 | - | - |
| R090 | External Logins | `/Account/ExternalLogins` | Account | 0 | 0 | 1 | Not measured | - | - |

## First findings

- 3 of 90 menu pages overflow horizontally on a phone or tablet: Combobox Styles (0 px at 768, 7 px at 390); Other Libraries (0 px at 768, 208 px at 390); Work Logs (0 px at 768, 73 px at 390). Lozema should not repeat this.
- Nested sample pages R020.2, R063.1 and R063.2 also overflow on a phone.
- External Logins (R090) sends the visitor to the sign-in page for the password, so its width was not measured.
- The demo has a real Arabic RTL mode, so Arabic reference views can be captured rather than imagined.

## Nested sample pages

All returned HTTP 200.

| ID | Page | Path | Overflow 768 / 390 |
| --- | --- | --- | --- |
| R017.1 | Default Values in a New Dialog | `/Samples/Filling/Defaults` | 0 / 0 |
| R017.2 | Populate Linked Data | `/Samples/Filling/LinkedData` | 0 / 0 |
| R017.3 | Automatic Sequential Numbering | `/Samples/Filling/Numbering` | 0 / 0 |
| R017.4 | Get Inserted Record ID | `/Samples/Filling/NewID` | 0 / 0 |
| R018.1 | Entity Dialog with Duplicate Action | `/Samples/DialogButtons/Duplicate` | 0 / 0 |
| R018.2 | Read-Only Dialog | `/Samples/DialogButtons/ReadOnly` | 0 / 0 |
| R019.1 | Two Forms, One Save Button | `/Samples/TwoForms/OneSave` | 0 / 0 |
| R019.2 | Another Form in a Tab | `/Samples/TwoForms/SeparateSave` | 0 / 0 |
| R020.1 | Chart in a Dialog | `/Samples/CustomDialogs/Chart` | 0 / 0 |
| R020.2 | Dialog Boxes | `/Samples/CustomDialogs/Messages` | 0 / 193 |
| R021.1 | Entity Grid Dialog | `/Samples/DialogInPage/Grid` | 0 / 0 |
| R021.2 | Entity Dialog as Panel | `/Samples/DialogInPage/Panel/` | 0 / 0 |
| R025.1 | Items in Attributes | `/Samples/SelectItems/Attributes` | 0 / 0 |
| R025.2 | Select with Hardcoded Values | `/Samples/SelectItems/Code` | 0 / 0 |
| R026.1 | Filtered Lookup in Order Details | `/Samples/Lookups/InDetails` | 0 / 0 |
| R026.2 | Customizing Lookup Display Text | `/Samples/Lookups/ItemText` | 0 / 0 |
| R026.3 | Filtering a Lookup by Multiple Values | `/Samples/Lookups/MultipleValues` | 0 / 0 |
| R033.1 | Inline Images | `/Samples/Cells/Images` | 0 / 0 |
| R033.2 | Custom Links | `/Samples/Cells/Links` | 0 / 0 |
| R034.1 | Column Groups | `/Samples/Columns/Groups` | 0 / 0 |
| R034.2 | Auto Column Width | `/Samples/Columns/AutoWidth` | 0 / 0 |
| R034.3 | Multiline Column Headers | `/Samples/Columns/Headers` | 0 / 0 |
| R035.1 | Drag & Drop Grouping | `/Samples/Grouping/DragDrop` | 0 / 0 |
| R035.2 | Customizable Summaries | `/Samples/Grouping/Summaries` | 0 / 0 |
| R035.3 | Grouping in Code | `/Samples/Grouping/Code` | 0 / 0 |
| R038.1 | Drag & Drop | `/Samples/TreeGrid/DragDrop` | 0 / 0 |
| R038.2 | Parents & Children | `/Samples/TreeGrid/Tree` | 0 / 0 |
| R041.1 | Excel Style Filtering | `/Samples/Filters/ExcelStyle` | 0 / 0 |
| R041.2 | Quick Filter Customization | `/Samples/Filters/Customization` | 0 / 0 |
| R041.3 | Initial Values | `/Samples/Filters/InitialValues` | 0 / 0 |
| R041.4 | Filter by Criteria | `/Samples/Filters/Criteria` | 0 / 0 |
| R042.1 | Selection States | `/Samples/Selection/States` | 0 / 0 |
| R042.2 | Row Selection | `/Samples/Selection/Rows` | 0 / 0 |
| R043.1 | Actions Dropdown | `/Samples/RowActions/Menu` | 0 / 0 |
| R043.2 | Inline Action Buttons | `/Samples/RowActions/Buttons` | 0 / 0 |
| R044.1 | Cancellable Bulk Action | `/Samples/BulkActions/Batches` | 0 / 0 |
| R044.2 | Long Running Action | `/Samples/BulkActions/LongRunning` | 0 / 0 |
| R045.1 | Editing a List | `/Samples/InlineEditing/List` | 0 / 0 |
| R045.2 | Inline Grid Editor | `/Samples/InlineEditing/Details` | 0 / 0 |
| R048.1 | Stored Procedure | `/Samples/DataSources/StoredProcedure` | 0 / 0 |
| R048.2 | Database View Without an ID | `/Samples/DataSources/View` | 0 / 0 |
| R050.1 | Formatters | `/Samples/SleekBasics/Formatters` | 0 / 0 |
| R050.2 | Events | `/Samples/SleekBasics/Events` | 0 / 0 |
| R050.3 | Basic Grid | `/Samples/SleekBasics/Basic` | 0 / 0 |
| R051.1 | Editing with Undo | `/Samples/SleekEditing/Undo` | 0 / 0 |
| R051.2 | Editing | `/Samples/SleekEditing/Cells` | 0 / 0 |
| R052.1 | Column Groups | `/Samples/SleekColumns/Groups` | 0 / 0 |
| R052.2 | Frozen Rows and Columns | `/Samples/SleekColumns/Frozen` | 0 / 0 |
| R053.1 | High Frequency Updates | `/Samples/SleekUpdates/HighFrequency` | 0 / 0 |
| R053.2 | Trading Demo | `/Samples/SleekUpdates/Trading` | 0 / 0 |
| R054.1 | Foundations | `/Samples/Components/Foundations` | 0 / 0 |
| R054.2 | Page Layout | `/Samples/Components/Layout` | 0 / 0 |
| R054.3 | Figures & Charts | `/Samples/Components/Figures` | 0 / 0 |
| R054.4 | People & Status | `/Samples/Components/People` | 0 / 0 |
| R054.5 | Conversations | `/Samples/Components/Conversations` | 0 / 0 |
| R054.6 | Grids & Calendar | `/Samples/Components/Grids` | 0 / 0 |
| R054.7 | Bootstrap | `/Samples/Components/Bootstrap` | 0 / 0 |
| R063.1 | DataTables Server Source | `/Samples/Libraries/DataTablesServer` | 0 / 208 |
| R063.2 | DataTables Basic Init | `/Samples/Libraries/DataTables` | 0 / 208 |
| R063.3 | Classic Bootstrap Form | `/Samples/Libraries/BootstrapForm` | 0 / 0 |

## Record screens

Opened without saving. The last column counts the fields found.

| From page | Screen | Opens as | Tabs | Fields found |
| --- | --- | --- | --- | --- |
| R002 | Edit Customer (Alfreds Futterkiste) | Page panel | General, Orders, Analytics, Notes | 16 |
| R009 | Edit Supplier (Aux joyeux ecclésiastique | Page panel | - | 11 |
| R010 | New Shipper | Dialog | - | 2 |
| R012 | New Category | Dialog | - | 2 |
| R013 | New Region | Dialog | - | 2 |
| R014 | New Territory | Dialog | - | 3 |
| R064 | New Dashboard | Dialog | - | 6 |
| R065 | New Connection | Dialog | - | 3 |
| R066 | New Dataset | Page panel | - | 8 |
| R067 | Choose the Type of the Widget | Dialog | - | Not read |
| R068 | New Meeting | Page panel | Meeting | 13 |
| R069 | New Business Unit | Dialog | - | 2 |
| R070 | New Contact | Dialog | - | 6 |
| R071 | New Meeting Type | Page panel | - | 7 |
| R074 | New Invoice | Page panel | - | 7 |
| R076 | New Employee | Dialog | - | 4 |
| R083 | Add language | Dialog | - | Not read |
| R085 | Add role | Dialog | - | Not read |
| R086 | Add user | Dialog | - | 8 |
| R086 | Invite a user | Dialog | - | Not read |
