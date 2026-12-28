# The move of the example application to metadata

Ordered by the owner on 27 December 2026, after pull request 396. The rule: designs, functions, rights and speed stay as they are, and no field is defined in both C# and React. How to move a page is in the [guide](../../guides/en/move-to-metadata.md).

State on 27 December 2026.

## Moved

| Page | What it takes from C# | Drawn by |
| --- | --- | --- |
| Categories: the form | All fields | `SmartForm` |
| Warehouses: the form | All fields | `SmartForm` |
| Invitations: the form | Name, email, language | `SmartForm`, roles beside it |
| Users: the form | Name, username, email | `SmartForm`, password, roles and rights beside it |
| Roles: the form | Name and key | `SmartForm`, rights beside it |
| One product | All fields, in both layouts, with their rights | `SmartForm`, one part in each tab |
| Order draft | Customer, payment, discount and shipping | `SmartForm`, products as a table beside it |
| Lists of products, orders, refunds, stock movements, users and the audit log | Names, kinds, choices and colors, and what each person may see and filter by | Data grid |
| List of invitations | Choices and colors | Data grid |
| Order analysis: the newest orders | All columns | `describedColumns` with `SimpleTable` |
| Order analysis and dashboard | Names and colors of the states | Charts and cards as before |
| Payments, refunds, returns, stock and audit holds: the dialogs | Choices and the most letters of each text | Own dialogs |

Every save of a category, a warehouse, a product, a role and a user is held to the same definition on the server, whatever page or program sends it. Drafts, invitations and accounts have services of their own that check the same limits.

## Not moved, and why

| Part | Reason |
| --- | --- |
| The data grid of the large lists, in place of `SmartTable` | These lists have groups, frozen columns, cells that are changed in place, a panel beside them and 200,000 rows within one second. `SmartTable` is for lists that do without. All lists look and answer keys alike, so the small ones stay in the grid too |
| Warehouses and categories as lists | All rows are in the page, so searching and sorting ask no server. A test keeps it that way |
| Phone rows of orders in place of `SmartList` or `SmartCards` | One line for each order with its amount and state. The smart parts bring filters and pages that the page around already has |
| The chart explorer of the reports in place of `SmartChart` | It counts across orders, their lines and categories, while `SmartChart` counts the records of one list. What can be counted already comes from C# |
| Filters of the orders in place of `SmartFilters` | They share their period with four charts and with the address of the list. The fields come from the description |
| Dialogs of payments, refunds, returns and stock | Steps of a process: what is asked and how much is allowed depends on the state of the order |
| Company, mail, appearance, profile and sessions | Drawn by the server. There is no second definition in React |
| Jobs, add-on modules, texts, usage report | They show the state of the system, not records with fields to fill in |
| Tasks | Work on task management is paused until the owner has reviewed the design |

`SmartTable`, `SmartList`, `SmartCards`, `SmartFilters` and `SmartChart` are for new pages. They are shown and tested in the component library.

## What the move found

- The dialogs for payments, refunds and stock stopped at 200 letters for a reason, while the server takes 300. Both now read one number.
- The key of a role and the username were checked by the server only. The forms now say it before the save.
- The filter for the order number of a refund came from a kind that only the page knew. It now follows from the relationship.

## How it was checked

Each page was compared by picture with the version before, in both languages, on a desktop and on a phone, empty, filled in and with errors. What differs on purpose:

- The error of an empty field says "This field is required" in every form.
- A name of a product with fewer than three letters is refused in the form already, and not only after the save.
- The key of a role that can no longer change is not marked as required.
