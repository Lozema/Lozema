# Reference measurements

Measured 2026-12-22 in the live demo: Chromium, theme Carbon, English, 1440x900. Values are computed styles read from the page unless marked inferred. Sizes are rounded to a pixel. They describe the reference and are not Lozema tokens.

**Colors in this file are from the theme Carbon and were used for preview P1 only.** The owner chose the theme Azure on 2026-12-22. Its colors, shadows and corners are in color-inventory.md. Sizes are the same in both themes.

## Shell

| Element | Value |
| --- | --- |
| Header | 48 px high |
| Sidebar, expanded | 322 px, including an icon band of about 46 px |
| Sidebar, collapsed | 46 px |
| Sidebar link | 31.5 px high, 6 px radius |
| Main content padding | 17.5 px top, 24 px sides, 16 px bottom |

## Type

| Role | Value |
| --- | --- |
| Font | Inter, then system fonts. The theme Azure uses Poppins. |
| Base | 14 px, line height 21 px |
| Page title and form title | 24.5 px, weight 600 |
| Dialog title | 17.5 px, weight 500 |
| Form section title | 14 px, weight 600 |
| Grid header | 14 px, weight 500 |

## Controls and containers

| Element | Value |
| --- | --- |
| Text input | 32 px high, 6 px radius, 1 px border, padding 4.5 by 10.5 px |
| Toolbar button | 32 px high, 6 px radius, weight 500 |
| Form label column | 150 px wide |
| Dialog | 800 px wide (export), 10 px radius; header 81 px; footer 63 px |
| Dropdown menu | 6 px radius, 7 px vertical padding; item 28 px high |
| Notification panel | 406 px wide, 10 px radius |
| Keyboard focus | 2 px solid #0065ff outline |

## Validation

Invalid field: border #dc3545 with a 1.5 px outer ring, an icon beside the field, a tooltip with the message, and a red bar across the top of the page. The message text itself is visually hidden and appears only in the tooltip. Lozema should show it under the field.

## Grid

| Element | Value |
| --- | --- |
| Column header | 32 px |
| Row | 36 px |
| Pager | 37 px |
| Filter bar | 40 px |

## Color

| Role | Light | Dark |
| --- | --- | --- |
| Page | #fafafa | #000000 |
| Card | #ffffff | #0a0a0a |
| Text | #171717 | #ededed |
| Card border | #ebebeb | #1f1f1f |
| Accent | #0065ff | #3d8bff |
| Link | #0057db | #6aa5ff |
| Success / warning / danger / info | #107d32 / #ffc107 / #ca2a30 / #0dcaf0 | #62c073 / #ffc107 / #ff6166 / #0dcaf0 |
| Input border | #b2b2b2 | #3d3d3d |
| Navigation text | #4f4f4f | #a5a5a5 |
| Grid header text | #6e6e6e | #838383 |
| Secondary button | #ffffff, border #c9c9c9 | #0a0a0a, border #373737 |
| Primary button | #171717 with #fafafa text; hover #313131 | #ededed with #000000 text |

## Tablet and phone

At 768 and 390 wide, buttons stay 32 px high, rows stay 36 px, and inputs grow to 35 px with 16 px text.

## Charts

On the Dashboard at 1440 wide, the main chart is 585 by 280 px, the bar chart 404 by 202 px, the map 404 by 253 px, and each small trend chart 70 by 40 px. Series colors were not measured.

## Motion

Durations 120, 200 and 320 ms, read from the page's style variables.

## Breakpoints

The style sheets mainly use 576, 768, 992, 1200 and 1400 px, the Bootstrap set.

## Observations for Lozema

- The order form combines tabs, a line-item table and a side summary with progress steps.
- When a search finds nothing, the grid shows empty space with "No records" only in the footer. Lozema should show a clear empty state with a way to clear the search.
- Rows of 36 px and menu items of 28 px suit a mouse. WCAG 2.2 AA asks for targets of at least 24 px, so they pass, but touch layouts should be larger.
- Small records (region, category, shipper, contact, role, user) open in a dialog. Larger ones (customer, supplier, order, meeting, invoice) open as a page panel. Lozema can keep this rule.
- A form with unsaved changes shows a notice in its own footer: Keep editing, Discard changes, Save. This is a good pattern.
- The delete confirmation colors No red and Yes black, so the emphasis points at the safe choice. Lozema should name the action ("Delete") and make that button the red one.
- Slow loading shows almost nothing in the list. Lozema needs a visible loading state.
- After a server error, the message is a bar across the top while the old rows stay. Lozema should also say in the list that the data may be out of date and offer a retry.
- An unknown address gives a blank page. Lozema needs its own error pages.
- The warning dialog has one yellow OK button, and each message type changes the button color. Lozema should keep one main button style and show the tone with an icon and heading.

## Outstanding

Chart series colors, and the row hover color. The row test showed no change on the row element itself.
