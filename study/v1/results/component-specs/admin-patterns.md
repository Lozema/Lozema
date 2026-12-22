# Admin patterns

15 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Inherits its parts.
- **Responsive:** Side panels stack below 992 px.
- **Accessibility:** Inherits its parts; page has one main heading.
- **Data:** Server data with server-side permission checks.

## LZ-ADM-01 Dashboard page

Overview of the business. Core. Decision: Build.

Anatomy: (1) KPIs (2) charts (3) lists.

| Topic | Specification |
| --- | --- |
| Variants and states | Loading, empty |
| Properties and data | widgets, range, refresh |
| Events | range change, refresh |
| Keyboard | Tab in reading order |
| Accessibility | h1; each widget has a heading |
| Direction and language | as Layout grid |
| Tokens | bg-page, space-4 |
| Used with | KPI tile (LZ-CHT-01), charts, Item list (LZ-LST-02), Date range picker (LZ-DAT-02) |
| Example | لوحة التحكم / Dashboard |
| Acceptance test | one failed widget shows its own error and the rest work |

## LZ-ADM-02 List page

Find and manage records. Core. Decision: Build.

Anatomy: (1) Header (2) filters (3) grid.

| Topic | Specification |
| --- | --- |
| Variants and states | Empty, no access |
| Properties and data | title, grid, filters, views, actions |
| Events | as Data grid |
| Keyboard | as Data grid |
| Accessibility | h1; result count announced |
| Direction and language | as Data grid |
| Tokens | bg-page |
| Used with | Page header (LZ-NAV-10), Quick search (LZ-GRD-04), Quick filters (LZ-GRD-05), Data grid (LZ-GRD-01), Card view (LZ-GRD-22) |
| Example | العملاء / Customers |
| Acceptance test | search, sort, filter and page survive opening a record and Back |

## LZ-ADM-03 Record page

View and edit one record. Core. Decision: Adapt.

Anatomy: (1) Header (2) tabs (3) form (4) summary.

| Topic | Specification |
| --- | --- |
| Variants and states | New, dirty, locked |
| Properties and data | entity, id, tabs, side |
| Events | save, delete, navigate |
| Keyboard | Ctrl or Command S |
| Accessibility | h1 is the record name |
| Direction and language | summary at the inline end |
| Tokens | bg-page |
| Used with | Page header (LZ-NAV-10), Tabs (LZ-NAV-08), Property form (LZ-FRM-03), Save bar (LZ-FRM-05), Activity feed (LZ-LST-06) |
| Example | شركة النور / Al Noor Company |
| Acceptance test | two people editing: the second save is warned, not lost |

## LZ-ADM-04 Split view

List beside details. Advanced. Decision: Build.

Anatomy: (1) List (2) details.

- **In scope:** List beside details, one at a time on phones.
- **Not in scope:** Three columns.
- **States:** Phone: one at a time.
- **Built from:** Item list (LZ-LST-02), Record panel (LZ-OVL-04).
- **Preview:** shown in the catalog, not interactive.

## LZ-ADM-05 Settings page

Manage settings by section. Core. Decision: Build.

Anatomy: (1) Sections (2) rows (3) save bar.

| Topic | Specification |
| --- | --- |
| Variants and states | Dirty |
| Properties and data | sections, values, scope |
| Events | save, discard |
| Keyboard | as Vertical tabs and form |
| Accessibility | section title is a heading |
| Direction and language | sections at the inline start |
| Tokens | bg-page |
| Used with | Vertical tabs (LZ-NAV-09), Setting row (LZ-FRM-06), Save bar (LZ-FRM-05) |
| Example | الإعدادات / Settings |
| Acceptance test | secret values are never sent back to the browser |

## LZ-ADM-06 User management

Manage accounts. Core. Decision: Adapt.

Anatomy: (1) Grid (2) record (3) invite.

| Topic | Specification |
| --- | --- |
| Variants and states | Active, disabled |
| Properties and data | users, roles, status, invitations |
| Events | create, invite, disable |
| Keyboard | as List page |
| Accessibility | as List page |
| Direction and language | username and email isolated |
| Tokens | as List page |
| Used with | List page (LZ-ADM-02), Record panel (LZ-OVL-04), Badge (LZ-FBK-01) |
| Example | المستخدمون / Users |
| Acceptance test | a user cannot remove their own last admin right |

## LZ-ADM-07 Role and permission editor

Decide who can do what. Core. Decision: Adapt.

Anatomy: (1) Roles (2) permission tree.

| Topic | Specification |
| --- | --- |
| Variants and states | Mixed, inherited |
| Properties and data | roles, permissions tree, grants |
| Events | change, save |
| Keyboard | tree keys; Space changes the grant |
| Accessibility | treegrid; inherited, granted and denied are text |
| Direction and language | indent mirrors; permission keys left to right |
| Tokens | as Tree view |
| Used with | Tree view (LZ-LST-10), Quick search (LZ-GRD-04), Save bar (LZ-FRM-05) |
| Example | صلاحيات الدور / Role permissions |
| Acceptance test | a user cannot grant a right they do not hold |

## LZ-ADM-08 Language and translation manager

Manage languages and texts. Core. Decision: Adapt.

Anatomy: (1) List (2) progress (3) editor.

| Topic | Specification |
| --- | --- |
| Variants and states | Missing |
| Properties and data | languages, texts, missing filter |
| Events | edit, save, add language |
| Keyboard | as Data grid with fields |
| Accessibility | each value has its `lang` |
| Direction and language | source and target each keep their direction |
| Tokens | as Data grid |
| Used with | Data grid (LZ-GRD-01), Text area (LZ-INP-02), Progress bar (LZ-FBK-06) |
| Example | النصوص الناقصة / Missing texts |
| Acceptance test | placeholders such as {0} are checked before saving |

## LZ-ADM-09 Audit log page

See who changed what. Core. Decision: Build.

Anatomy: (1) Filters (2) grid (3) change view.

| Topic | Specification |
| --- | --- |
| Variants and states | Empty |
| Properties and data | filters(user, record, action, date), entries |
| Events | filter, open, export |
| Keyboard | as List page |
| Accessibility | as List page |
| Direction and language | values isolated; times in the user's zone |
| Tokens | as List page |
| Used with | List page (LZ-ADM-02), Value change (LZ-LST-08), Side panel (LZ-OVL-03) |
| Example | سجل التدقيق / Audit log |
| Acceptance test | entries cannot be edited; secret fields are masked |

## LZ-ADM-10 Sign-in page

Enter the application. Core. Decision: Adapt.

Anatomy: (1) Form (2) language (3) help.

| Topic | Specification |
| --- | --- |
| Variants and states | Error, locked |
| Properties and data | username, password, remember, providers, language |
| Events | submit |
| Keyboard | Enter submits |
| Accessibility | h1; one error that does not say which part is wrong |
| Direction and language | Arabic first; username and password left to right |
| Tokens | bg-page, bg-surface |
| Used with | Text field (LZ-INP-01), Password field (LZ-INP-05), Language switch (LZ-NAV-12), Callout (LZ-FBK-04) |
| Example | تسجيل الدخول / Sign in |
| Acceptance test | works at 320 and with a password manager; return address is checked |

## LZ-ADM-11 Two-factor setup

Protect the account. Core. Decision: Adapt.

Anatomy: (1) Methods (2) code.

| Topic | Specification |
| --- | --- |
| Variants and states | On, off |
| Properties and data | methods, state, recovery codes |
| Events | enable, verify, disable |
| Keyboard | as Step wizard |
| Accessibility | steps and result announced |
| Direction and language | codes left to right |
| Tokens | as Step wizard |
| Used with | Step wizard (LZ-FRM-10), One-time code (LZ-INP-07), Copy button (LZ-ACT-09) |
| Example | التحقق بخطوتين / Two-step verification |
| Acceptance test | recovery codes show once and can be copied or printed |

## LZ-ADM-12 Account page

Manage own profile and sessions. Core. Decision: Adapt.

Anatomy: (1) Profile (2) security (3) sessions.

| Topic | Specification |
| --- | --- |
| Variants and states | Changed |
| Properties and data | profile, password, sessions, language, theme |
| Events | save, end session |
| Keyboard | as Settings page |
| Accessibility | as Settings page |
| Direction and language | device names and addresses isolated |
| Tokens | as Settings page |
| Used with | Settings page (LZ-ADM-05), Item list (LZ-LST-02), Password field (LZ-INP-05) |
| Example | حسابي / My account |
| Acceptance test | ending other sessions signs them out on their next request |

## LZ-ADM-13 Report page

Choose and run reports. Advanced. Decision: Adapt.

Anatomy: (1) List (2) parameters (3) result.

- **In scope:** Report list, parameters, run, download.
- **Not in scope:** Report designer.
- **States:** Running.
- **Built from:** Property form (LZ-FRM-03), Progress bar (LZ-FBK-06).
- **Preview:** shown in the catalog, not interactive.

## LZ-ADM-14 Dashboard editor

Arrange widgets. Advanced. Decision: Build.

Anatomy: (1) Canvas (2) widget list.

- **In scope:** Add, move, resize and remove widgets, by keyboard too.
- **Not in scope:** SQL editing by normal users.
- **States:** Editing.
- **Built from:** Dashboard page (LZ-ADM-01), Dialog (LZ-OVL-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-ADM-15 Background jobs page

Watch scheduled work. Advanced. Decision: Build.

Anatomy: (1) Jobs (2) history.

- **In scope:** Jobs, next run, history, run now with permission.
- **Not in scope:** A new job engine.
- **States:** Running, failed.
- **Built from:** List page (LZ-ADM-02), Status history (LZ-FBK-11).
- **Preview:** shown in the catalog, not interactive.
