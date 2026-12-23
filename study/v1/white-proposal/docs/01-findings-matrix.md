# Findings matrix

Status on 22 December 2026. This replaces the earlier correction matrix, where “Resolved” was used too widely. Nothing here is in production, so the production column is “Not started” for every finding that needs work.

| Status | Meaning | Findings |
|---|---|---|
| Verified | Corrected in the proposal, and a named automatic check in this package passes. | 44 |
| Partially resolved | Part of it is corrected and checked. The text says what is missing. | 5 |
| Deferred | Not built. It is planned or waits for a decision. | 1 |
| Accepted difference | Reviewed and kept on purpose. Nothing to correct. | 19 |
| Pending production verification | Works in the proposal, but only the real product, its server or a real device can prove it. | 5 |

| Severity | Verified | Partially resolved | Pending production verification | Deferred | Accepted difference | Total |
|---|---|---|---|---|---|---|
| High | 8 | 0 | 2 | 0 | 0 | 10 |
| Medium | 22 | 3 | 2 | 0 | 0 | 27 |
| Low | 14 | 2 | 1 | 1 | 19 | 37 |
| All | 44 | 5 | 5 | 1 | 19 | 74 |

The 74 findings of the audit are counted once. F-071 is split into three parts below it, and the parts are not counted again.

## What changed against the earlier matrix

- **F-071 is no longer called resolved.** Search and filters work. Invitations and activity per person are not built.
- **I measured the acceptance criteria that the audit itself had set.** Three findings called resolved do not fully meet them: F-020, F-036 and F-038. They are now partially resolved, with the measured numbers.
- **F-072 is partially resolved,** because only some settings show a default value.
- **F-002, F-004, F-013, F-018 and F-021 wait for production,** because the proposal cannot prove them alone.
- **F-003, F-013 and F-026 had small gaps** against the same criteria: filters were not in the address and had no one-step clearing on wide screens, a keyboard hint showed on touch, and the glow was printed. These are corrected and checked.

## High

| ID | Where | Status | What the proposal does | What is left, or a note | Checks | Step |
|---|---|---|---|---|---|---|
| F-001 | Dashboard, KPI card | Verified | The figure uses the whole card width and gets smaller with its number of characters, up to nine digits with currency. The small trend line has its own place. |  | `findings-a:F-001`<br>`acceptance:F-001 nine digit amount at 1440`<br>`acceptance:F-001 nine digit amount at 992`<br>`acceptance:F-001 nine digit amount at 390` | P-09 |
| F-002 | Audit log, Old and new value pair | **Pending production verification** | One shared old and new value component. The pair follows the interface direction, every value is isolated, and the arrow points to the new value. Product history uses the same component. | Blocks the Design Freeze until it is proven with real audit records in the production code. Empty values are to be added to the test there. | `findings-a:F-002` | P-06 |
| F-003 | Audit log, Filters | Verified | Search, person, action, record type, from, to, and a switch for refusals and security events. Search matches both languages. New in this round: every list keeps its filters in the address, and one button clears them. |  | `findings-a:F-003 ar`<br>`findings-a:F-003 en`<br>`acceptance:F-003 filters work together`<br>`acceptance:F-003 filters are kept in the address`<br>`acceptance:F-003 a saved address opens the same list`<br>`acceptance:F-003 one step reset`<br>`acceptance:F-003 orders keep period and status in the address`<br>`acceptance:F-003 products keep filters in the address` | P-24 |
| F-004 | Orders, audit log, users, Table header | **Pending production verification** | Desktop: rows scroll inside the table, with column names, totals and pages always in view. Tablet and phone: the page scrolls and the column names follow under the header. | The production lists use the grid of Serenity. Its fixed header, with and without a pinned column, must be measured there. | `findings-a:F-004` | P-15 |
| F-005 | All pages, Global search | Verified | Every page, command, component, user, customer, product and order carries both languages in the index. |  | `findings-a:F-005/006` | P-03 |
| F-006 | All pages, Global search | Verified | Same index. Arabic article and letter forms are handled, so “منتجات” finds “المنتجات”. |  | `findings-a:F-005/006` | P-03 |
| F-007 | Any page, Dialog | Verified | The page is locked behind any modal, and the room of the scrollbar is kept. |  | `findings-a:F-007` | P-12 |
| F-008 | All pages, Navigation | Verified | The rail shows one icon with a name for each page, and each area opens its page list on hover, click, Enter or Space. Escape closes it and returns focus. |  | `findings-a:F-008/D7` | P-16 |
| F-009 | All pages, Active navigation item | Verified | White uses #D6E6FF, text #171717 at weight 600 and icon #1550B7. The Azure themes keep their own look (D4). | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-a:F-009` | W-01 |
| F-040 | Forms, Input border | Verified | #8A8A8A on fields, selects, checkboxes, radios and switches. Contrast 3.45 on white, 3.31 on the canvas. |  | `findings-a:F-040/D1` | P-11 |

## Medium

| ID | Where | Status | What the proposal does | What is left, or a note | Checks | Step |
|---|---|---|---|---|---|---|
| F-010 | All pages, Search box | Verified | Search is centered on the content area. |  | `findings-b:F-010/011/034 ar`<br>`findings-b:F-010/011/034 en` | P-16 |
| F-013 | All pages, Search shortcut hint | **Pending production verification** | ⌘ K on Apple devices, Ctrl K elsewhere. New in this round: no hint on touch devices. | The Apple form was checked with an imitated Mac only. It needs a look on a real Mac. | `findings-c:F-013`<br>`acceptance:F-013 no shortcut hint on touch` | P-17 |
| F-014 | All pages, Search dialog | Verified | The top edge stays at 56px, only the bottom moves. |  | `findings-a:F-014/015 ar`<br>`findings-a:F-014/015 en` | P-17 |
| F-015 | All pages, Search dialog | Verified | A click outside closes search, notifications and the filter panel. |  | `findings-a:F-014/015 ar`<br>`findings-a:F-014/015 en`<br>`acceptance:F-015 focus returns to the search button` | P-17 |
| F-016 | All pages, Search results | Verified | Matched letters are marked with a tint and an underline. The area is shown under the name, and the name in the other language when that is what matched. |  | `findings-c:F-016 ar`<br>`findings-c:F-016 en` | P-03 |
| F-018 | All pages, Search records | **Pending production verification** | Users and customers are search sources. In production the server must apply permissions. | The server must hide people from anyone without permission. This proposal has no server. | `findings-c:F-018 ar`<br>`findings-c:F-018 en` | P-21 |
| F-019 | Audit log, Page name | Verified | Each page has synonyms in both languages. |  | `findings-c:F-019 ar`<br>`findings-c:F-019 en` | P-03 |
| F-020 | Audit log, Activity summary | **Partially resolved** | Collapsible chart of 14 days, closed at first, totals visible while closed. The preview already remembers the choice. | The chart is done. The audit also asked for 12 visible rows at 1280 × 760, and 6 are visible, because seven filters need two rows and each day has a heading. | `findings-c:F-020 ar`<br>`findings-c:F-020 en`<br>`findings-b:D9`<br>`acceptance:F-020 full rows visible at 1280 x 760, needs 12` | P-24 |
| F-022 | Dashboard, KPI card | Verified | The audit said the cards had no link. They were links, but nothing showed it. A visible “View orders” line now does, and it opens the same period. |  | `findings-c:F-022 ar`<br>`findings-c:F-022 en` | P-09 |
| F-023 | All pages, Primary text | Verified | Main text #171717. Azure unchanged. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-023` | W-01 |
| F-024 | All pages, Page canvas | Verified | Canvas #FAFAFA. Azure unchanged. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-024` | W-01 |
| F-025 | All pages, Header and rail | Verified | Header and rail #FAFAFA with a #EBEBEB line. Blue header stays in Azure. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-025`<br>`findings-c:D4` | W-01 |
| F-027 | All pages, Header icons | Verified | Header icons 20px in the same 32px buttons, 44px on touch. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-027` | P-02 |
| F-030 | All pages, Navigation section title | Verified | Section titles 13px, weight 600, secondary text, in both languages. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-030` | W-01 |
| F-034 | All pages, Content width | Verified | Content starts at the same 24px gap at every width. |  | `findings-b:F-010/011/034 ar`<br>`findings-b:F-010/011/034 en` | P-05 |
| F-035 | All pages, Navigation breakpoint | Verified | Rail only from 992 to 1199px. |  | `findings-c:F-035` | P-16 |
| F-036 | Orders, Filters | **Partially resolved** | On phones search and one “Filters” button with a count share a row. The rest opens in a panel. | The first order starts at 372px in English and 381px in Arabic. Before it was 487px. The audit asked for 330px or less. The status tabs and the page title take the rest. | `findings-b:F-036`<br>`acceptance:F-036 first row at 330 or higher on a phone` | P-18 |
| F-043 | Dialogs, Shadow | Verified | The elevation scale of the audit, one token per level. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-043/044` | P-12 |
| F-045 | Menus, Hover and selected | Verified | Neutral hover #E5E5E5, chosen item with a check mark and light blue. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-045` | W-01 |
| F-049 | Forms, Disabled checkbox and radio | Verified | One disabled look for fields, selects, checkboxes, radios, switches and buttons: #EBEBEB, border #C9C9C9, text #6E6E6E. |  | `findings-b:F-049/050 ar`<br>`findings-b:F-049/050 en` | P-11 |
| F-050 | Forms, Disabled opacity | Verified | Same recipe, no opacity. |  | `findings-b:F-049/050 ar`<br>`findings-b:F-049/050 en` | P-11 |
| F-053 | Notifications, Count badge | Verified | The count sits inside the bell button. |  | `findings-b:F-053 ar`<br>`findings-b:F-053 en` | P-08 |
| F-055 | Dashboard, Time axis | Verified | Arabic charts run right to left. Oldest and latest dates and an arrow are shown under the chart, and the direction is read out. |  | `findings-c:F-055 ar`<br>`findings-c:F-055 en` | P-09 |
| F-056 | Dashboard, Chart colors | Verified | New chart colors in a fixed order. Azure keeps its own (D4), so the pair stays weak there. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-056`<br>`acceptance:F-056 neighboring chart colors stay apart for color-blind people` | P-09 |
| F-057 | Tables, Numbers | Verified | Rule: numbers, dates and codes in tables use IBM Plex, running text uses Poppins. Bold figures now use weight 600, because the installed Plex has no 700 file and bold digits fell back to Poppins. |  | `findings-b:F-057/D3` | P-05 |
| F-062 | Tables, Row hover | Verified | No striping. Hover #F3F3F3 on white rows. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-b:F-062 ar`<br>`findings-b:F-062 en` | W-01 |
| F-071 | Users, Tools | **Partially resolved** | Search, role, status and two-factor filters. | See F-071a, F-071b and F-071c. | `findings-c:F-071a ar`<br>`findings-c:F-071a en` | P-21 |
| F-071a | Users, Search and filters | Verified | Search in both languages, role, status and two-factor filters. Also tried with 500 people. |  | `findings-c:F-071a ar`<br>`findings-c:F-071a en`<br>`acceptance:F-071 search among 500 people` | P-21 |
| F-071b | Users, Invitations | **Deferred** | Only a sample window. It stores and sends nothing. | Not implemented: sending, expiry, resending, withdrawing and the list of open invitations. Needs mail and the sign-in system. | none | P-21 |
| F-071c | Users, Activity per person | **Deferred** | Nothing. The audit log can be filtered by person, which is not the same. | Not implemented: a page per person with sign-ins, sessions and changes. Needs the real audit log. | none | P-21 |

## Low, corrected or planned

| ID | Where | Status | What the proposal does | What is left, or a note | Checks | Step |
|---|---|---|---|---|---|---|
| F-011 | All pages, Search box | Verified | 364px, your decision D7. |  | `findings-b:F-010/011/034 ar`<br>`findings-b:F-010/011/034 en` | P-17 |
| F-017 | All pages, Search results | Verified | Words match from their start. Inner matches appear only when nothing starts with the term. |  | `findings-c:F-017 ar`<br>`findings-c:F-017 en` | P-03 |
| F-021 | Audit log, Rows | **Pending production verification** | Day headings and a refresh button. | Days must follow the time zone and calendar of the reader. The sample data has neither. | `findings-c:F-021 ar`<br>`findings-c:F-021 en` | P-24 |
| F-026 | All pages, Page glow | Verified | Your decision D8: #0065FF at 5%, 620 × 260px, end at 72%, mirrored in Arabic. New in this round: not printed. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-a:D8`<br>`acceptance:F-026 no glow in print`<br>`acceptance:F-026 no glow in forced colors` | W-01 |
| F-028 | All pages, Navigation icons | Verified | 18px icons in the menu. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-028` | P-02 |
| F-038 | All lists, Visible rows | **Partially resolved** | Filters share one row from 1280px on three of the four lists. | Three of four lists keep their filters in one row at 1280px. At 1920 × 1080, 19 full order rows are visible, and the audit asked for 21. | `findings-c:F-038 rows of filters`<br>`acceptance:F-038 full rows visible at 1920 x 1080, needs 21` | P-15 |
| F-041 | All pages, Radius | Verified | 6px, as you set in the first request. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-041` | W-01 |
| F-042 | Dialogs, Radius | Verified | 10px for dialogs, search and panels. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-042` | P-12 |
| F-044 | Dropdowns, Shadow | Verified | Same elevation scale as the dialogs. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-043/044` | P-12 |
| F-048 | Dropdowns, Highlighted option | Verified | Neutral highlight #E5E5E5 with a check mark on the chosen value, to match the menus. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-048` | W-01 |
| F-052 | Forms, Checkbox | Verified | 20px box, larger on touch. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-052` | P-11 |
| F-054 | Notifications, Panel | Verified | 400px panel. | Only White changes. The Azure themes keep their values, as you decided in D4. | `findings-c:F-054` | P-12 |
| F-065 | Tables, Page size | Verified | The number of rows is remembered per list. |  | `findings-c:F-065 ar`<br>`findings-c:F-065 en` | P-15 |
| F-067 | Component page, Heading | Verified | One main heading per page. |  | `findings-c:F-067 ar`<br>`findings-c:F-067 en` | P-05 |
| F-069 | All pages, Motion | Verified | 120ms on color, 200ms on popups, none when the person asks for less motion. |  | `findings-b:F-069`<br>`acceptance:F-069 no motion when less motion is asked for` | P-05 |
| F-072 | Settings, Scope | **Partially resolved** | Default value and a reset button on the settings that have one. | 9 of 15 settings show a default value and a reset. The other 6 are 3 general, 1 regional and 2 security settings. The notification table has none either. | `findings-c:F-072 ar personal settings`<br>`findings-c:F-072 en personal settings` | P-25 |
| F-073 | Forms, Shortcut hint | Verified | Shortcut shown in the save bar. |  | `findings-c:F-073 ar`<br>`findings-c:F-073 en` | P-18 |
| F-074 | All pages, Login, 2FA, external login | **Deferred** | None yet. | Needs the real sign-in system. Planned with the second sign-in step. | none | P-21 |

## Low, accepted differences

| ID | Where | Group | Reason |
|---|---|---|---|
| F-012 | All pages, Search box | Accepted difference | The phone uses an icon button of 44 × 44, which leaves room for the header. |
| F-029 | All pages, Navigation label | Intentional Lozema branding | Poppins at 14px is as wide as the reference font at 15.4px. White uses #4F4F4F. |
| F-031 | All pages, Logo text | Intentional Lozema branding | The Lozema wordmark keeps 16px, weight 700. |
| F-032 | All pages, Page title | Accepted difference | Half a pixel, not visible. |
| F-033 | All pages, Page padding, bottom | Accepted difference | List pages now end at 16px, because the table fills the screen. Other pages keep 32px. |
| F-037 | Orders, audit log, Table | Accepted difference | The pinned first column is more useful on a phone. |
| F-039 | Users, Row height | Accepted difference | Denser rows, still easy to read. |
| F-046 | Menus, Keyboard | Accepted difference | Keyboard use works in Lozema, not in the reference. |
| F-047 | Dialogs, Focus after closing | Accepted difference | Focus returns to the opener in Lozema. |
| F-051 | Forms, Switch | Accepted difference | One pixel. |
| F-058 | All pages, Text width | Intentional Lozema branding | Poppins is your choice (D3). It needs about 4.5% more width, and the layouts allow for it. |
| F-059 | All pages, Arabic typeface | Intentional Lozema branding | IBM Plex Sans Arabic is part of the Arabic-first identity. |
| F-060 | All pages, Arabic translation | Accepted difference | Lozema is fully translated. |
| F-061 | All pages, Arabic numbers and dates | Accepted difference | One rule for numbers and dates in both languages. |
| F-063 | Tables, Selected row | Accepted difference | Same idea, White uses the measured #E0EDFF and #C2DAFF. |
| F-064 | Tables, Pager buttons | Accepted difference | 32px buttons are easier to hit. |
| F-066 | Products, Phone | Accepted difference | Both use cards. |
| F-068 | Compare themes, Contrast | Intentional Lozema branding | Azure Classic keeps the measured colors, weak ones included. The sample stays as an illustration. |
| F-070 | All pages, Mobile navigation | Accepted difference | The full height menu has its own title and close button. |

Each check is named as file and check. The raw values are in `results/<file>.json`.
