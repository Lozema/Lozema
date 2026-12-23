# UX workflows

Proposed, 2026-12-22, not approved. The user is an administrator with full access in a demo. All data is fictional: a small trading company with products, categories and orders. Component IDs are in component-inventory.md.

## Goals and targets

Targets are to be measured later. They are not results.

| Target | Value | Reason |
| --- | --- | --- |
| Find a known product | At most 3 actions from any page | Search is in the header and on the list |
| Add a product with required fields | At most 60 seconds for a trained user | 5 required fields |
| Keyboard only | Every workflow can be finished | WCAG 2.1.1 |
| Error recovery | No typed value is lost after an error | Trust |
| Accessibility | WCAG 2.2 AA | Project rule |
| Response to a click | Visible within 100 ms | Feels immediate |

## Workflow matrix

| ID | Workflow | Start | Main components | Data risk |
| --- | --- | --- | --- | --- |
| WF-1 | Read the dashboard | Dashboard | KPI tile, charts, Item list, Date range picker | None |
| WF-2 | Find products | Products | Quick search, Quick filters, Data grid, Pagination | None |
| WF-3 | Add or edit a product | Products | Record panel, Property form, Save bar, Error summary | Lost changes |
| WF-4 | Act on several products | Products | Row selection, Bulk action bar, Confirmation dialog | Wrong deletion |
| WF-5 | Change settings | Settings | Vertical tabs, Setting row, Save bar | Wrong setting for everyone |
| WF-6 | Change language | Any page | Language switch, Theme provider | Lost changes |

## WF-1 Read the dashboard

1. The page opens with the last chosen period. The default is the last 30 days.
2. The first row shows four figures with their change against the previous period.
3. Charts follow, then the latest orders and products low in stock.
4. Choosing a figure opens the list behind it, already filtered.

| Case | Behaviour |
| --- | --- |
| Loading | Each widget has its own skeleton. The page frame is ready at once. |
| Empty | The widget says that there is no data for this period and offers a longer one. |
| Error | Only the failed widget shows an error with Retry. |
| No permission | The widget is left out by the server. |
| Keyboard | Tab follows reading order. Each chart has a data table. |
| 1440 | Four figures in a row; chart beside list |
| 768 | Two figures in a row; charts full width |
| 390 | One column; figures first |

## WF-2 Find products

1. The list opens with the user's last view.
2. Typing in search waits 300 ms, then filters. Arabic letter forms match, as in the Arabic standard.
3. Filters for category, status and stock add up. Active filters show as removable tags.
4. Sorting is by column header. Paging shows the range and total.
5. Opening a record and going back restores the same list and position.

| Case | Behaviour |
| --- | --- |
| Loading | Old rows stay, with a thin progress line. The first load uses a skeleton. |
| No data | "Add the first product" with a button |
| No results | Repeats the search text and offers to clear search and filters |
| Error | Message inside the list with Retry; filters are kept |
| Keyboard | `/` moves to search; arrows move in the grid; Enter opens; Space selects |
| 1440 | Full grid |
| 768 | Less important columns are hidden and can be shown |
| 390 | Cards with name, price, stock and status; filters open in a panel |

## WF-3 Add or edit a product

1. "New product" opens the form. Focus is on the first field.
2. Sections: basic data, price and stock, description. Names can be entered in Arabic and English.
3. A field is checked when the user leaves it, and again on save.
4. Save sends once. A message confirms, and the list shows the product.
5. "Save and add another" keeps the category.

| Case | Behaviour |
| --- | --- |
| Validation | Message under the field and a summary at the top. Focus goes to the summary. |
| Server error | The form stays filled. The message says what to do. |
| Product code already used | Shown on the code field |
| Changed by someone else | Shows who changed it and when, with a choice to reload or compare |
| Leaving with changes | Asks once: keep editing, discard, save |
| No permission to edit | Read-only form, with the reason |
| Keyboard | Control or Command with S saves; Escape closes with the same question |
| 1440 | Two columns with a side summary |
| 768 | Two columns, summary below |
| 390 | One column; Save stays at the bottom |

## WF-4 Act on several products

1. Selecting rows shows a bar with the count and actions.
2. Selecting all asks: this page, or all results.
3. Deleting names the number of products and uses a Delete button, never Yes and No.
4. Long work shows progress. Failures are listed by product with the reason.

Undo is offered for changing status. Deleting is confirmed instead, because it cannot be undone.

| Case | Behaviour |
| --- | --- |
| Partly failed | "8 of 10 were changed", with the two that failed |
| Filter changed | Selection is cleared, with a short notice |
| Keyboard | Space selects; Shift with arrows extends; Escape clears |
| 390 | Selection starts from the card menu; the bar stays at the bottom |

## WF-5 Change settings

Sections: general, language and region, appearance, notifications, security, users.

1. A section opens beside the list of sections.
2. Changes wait for Save. Only settings that apply to the person alone, such as theme, change at once.
3. Each setting says who it affects.

| Case | Behaviour |
| --- | --- |
| Locked by the server | Disabled control with the reason |
| Secret value | Shows only that a value exists, and can be replaced |
| Error | The setting returns to its old value and says so |
| 768 and 390 | Sections become a list; choosing one opens its page |

## WF-6 Change language

1. The menu lists each language in its own name.
2. The page returns in the new language and direction at the same place.
3. The choice is kept for the next visit.

| Case | Behaviour |
| --- | --- |
| Changes not saved | Typed values are kept and still marked as unsaved |
| Missing translation | Shows the Arabic text and records the missing key |
| Keyboard | Focus returns to the language button |

## Screen reader order

Skip link, header, navigation, page title, page actions, filters, content, messages. The order in the page source is the same as on screen in both directions.

## Accessibility checks for every workflow

- One main heading. Headings do not skip levels.
- Focus is always visible and never hidden behind the header or save bar.
- Text zoom of 200% and a width of 320 px work without sideways page scrolling.
- Dragging always has another way.
- Time limits warn first and can be extended.
- Sign-in accepts paste and password managers.

## Privacy

Demo data is invented. No customer or production data is used.

## Changes after preview P3

Shown in the newer previews. They wait for the owner's decisions O-1 and O-4.

- **Shell.** The header is always visible. A back arrow before the logo returns to the previous page of the visit, or to the dashboard, and asks before changes are lost. Two arrows at the foot of the rail close and open the side menu, and the choice is kept.
- **Closed menu.** Each area opens its page list by pointer, click, Enter or Space. Escape closes it.
- **Search.** Arabic and English words work in both interfaces.
- **Lists.** Filters stay in the address and one step clears them. On phones they open in a panel. On desktop, rows scroll inside the table; on small screens the page scrolls.
- **Audit log.** Search, person, action, record type and dates; the chart is closed at first and the choice is kept.
- **WF-3, product.** One form in Classic View or Tabbed View. Changing the view keeps input, errors and running uploads. After a failed save the first wrong field opens. Images can be ordered by pointer, buttons or keyboard. Classic stays the default until the owner decides.
