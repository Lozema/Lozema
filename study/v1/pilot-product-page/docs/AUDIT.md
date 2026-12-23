# State before the pilot

Recorded on 22 December 2026, before any pilot code was written.

| Item | Finding |
|---|---|
| Branch and commit | `main`, `03b98e6e2c9faea448a110689933bc78ee8377b8`, equal to GitHub |
| Working tree on the owner's computer | 54 uncommitted changes (preview revision P3). Not touched |
| Base of the pilot | The White proposal, which is P3 plus the White theme |
| Technology | HTML, CSS and JavaScript preview. No ASP.NET Core or React product code exists yet |
| Existing tests | Azure values 5/5, design rules 21/21, approval gates 3/3, findings 74/74, acceptance 19/19, inheritance 11/11, White screen sizes 14/14, White accessibility at 1440 24/24 |
| Failures that existed before | None in the tests above |

## The product page of today

`PAGES.product` in `app.js` opens an existing product, edits it and creates a new one with the same form. The Products list stays separate and was not changed.

| Field | Rule |
|---|---|
| Name in Arabic | Required, 3 characters or more |
| Name in English | None |
| Product code | Required, two letters, hyphen, 3 to 6 digits, no duplicate |
| Category | Required. A new one can be added in place |
| Sale price before tax | Required, a number above zero |
| Cost | A number, zero or more |
| Tax | 15% or exempt |
| Quantity in stock | Required, whole number, zero or more |
| Low-stock limit | A number, zero or more |
| Available since | A valid date |
| Short description | Up to 300 characters |
| Sale status | On sale, draft or stopped |

It also has a price summary, a local image picker that saves nothing, tabs for Details, History and Orders, a save bar, a draft kept for the browser tab, and simulated save errors.

It does **not** have: permission checks, a server interface, a user preference store beyond the browser, or fields for barcode, brand, wholesale price, discount, warehouses, videos, long description, attributes, variations or shipping. The change history lines are samples.

## Reused parts

Fields, inputs, selects, searchable lists, date picker, switches, tabs, cards, badges, callouts, dialogs, menus, toasts, save bar, empty states and every color, text and spacing token.
