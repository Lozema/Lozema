# Accessibility and speed of the application

Measured on 23 December 2026 on the branch `feature/verify-pages`, which contains `feature/together-3` and `feature/together-4`. Everything here was measured in Chromium on one cloud machine, with invented data. The limits are those of the [quality plan](../study/v1/results/quality-plan.md).

**Result.** No open fault on the 32 pages checked, in Arabic and English. Four faults were found and repaired. All 30 pages measured for speed are inside every limit. Tests repeat this on every change. What only people with real devices can check is [at the end](#only-people-can-check).

## What was checked

| What | How much | Result |
| --- | --- | --- |
| Automatic rules for WCAG 2.2 A and AA (axe) | 32 pages, two languages, at 1280, 640 and 320 pixels | No finding |
| Contrast of text | 31 of these pages in the six themes and in high contrast; the usage report, which came later, in the check of the pictures | No finding |
| Keyboard only | 2,563 stops of the Tab key: each is in sight, not covered, has a visible ring, and the focus goes on | Three faults, repaired |
| Dialogs, panels, menus, filters | 46 openers on 11 pages, in each language: Enter opens, the focus goes in, Escape closes, the focus returns to the button | One more button, "Arrange" on the dashboard, lost the focus; repaired |
| 200 percent zoom | A window of 1280 pixels at 200 percent, which is 640 by 400 | No sideways scrolling, nothing cut off |
| 320 pixels | 320 by 640 | One fault, repaired |
| Reduced motion | Nothing moves after the page has opened and the Tab key went through it | No finding |

The pages are all in `tests/app-pictures/pages.ts` except those of the orders, and three that only a link leads to: choices of notices, repeating the password, and an invitation.

## What was wrong

| Fault | Where | Repair |
| --- | --- | --- |
| The ring around a focused name was cut off above and below, only two strokes at its sides were left | Lists with a name to open in each row, the button "Actions" of a person, and the arrow of a group in the audit log | The ring stands inside the cell |
| The ring around a focused list was cut off by the frame of the list | The same lists, when the Tab key reaches the rows | The ring stands inside the frame |
| "Arrange" vanishes when it is pressed, and the focus was lost with it | Dashboard | The focus goes to the first tool of the editor, and back to "Arrange" at the end |
| The page was 31 pixels too wide for 320 pixels | Dashboard in English | The choice of the period scrolls inside its own frame |

The new tests were also run against the old version, where they failed for each of the four.

One note is not a fault of WCAG: on the texts page the framework's filter "All texts" is an input field that calls itself a button. Screen readers get its name and its state. axe lists it only under good practice.

## First visit on a phone

390 by 844 pixels, 10 Mbit/s down with 40 ms delay, empty cache, Arabic. Limits: largest content 2,500 ms, movement 0.1, styles of Lozema 30 KB, scripts 320 KB and 100 KB more for a page with a React part. The processor was not slowed down, so a weak phone needs longer.

| Page | Largest content | Movement | Scripts | Limit | Styles |
| --- | --- | --- | --- | --- | --- |
| `/dashboard` | 1,412 ms | 0.001 | 391 KB | 420 KB | 30 KB |
| `/products` | 1,356 ms | 0 | 402 KB | 420 KB | 29 KB |
| `/products/{product}` | 896 ms | 0 | 398 KB | 420 KB | 29 KB |
| `/orders` | 1,208 ms | 0 | 403 KB | 420 KB | 29 KB |
| `/orders/{order}` | 880 ms | 0 | 386 KB | 420 KB | 27 KB |
| `/people` | 528 ms | 0 | 401 KB | 420 KB | 29 KB |
| `/roles` | 536 ms | 0 | 387 KB | 420 KB | 29 KB |
| `/audit` | 536 ms | 0 | 402 KB | 420 KB | 30 KB |
| `/texts` | 520 ms | 0 | 316 KB | 320 KB | 27 KB |
| `/settings` | 192 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/account/sessions` | 172 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/` | 172 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/products/new` | 844 ms | 0 | 388 KB | 420 KB | 29 KB |
| `/stock-movements` | 544 ms | 0 | 400 KB | 420 KB | 29 KB |
| `/warehouses` | 524 ms | 0 | 384 KB | 420 KB | 27 KB |
| `/reports` | 824 ms | 0 | 390 KB | 420 KB | 29 KB |
| `/invitations` | 544 ms | 0 | 382 KB | 420 KB | 27 KB |
| `/settings/company` | 180 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/settings/mail` | 180 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/settings/usage-report` | 192 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/jobs` | 848 ms | 0 | 383 KB | 420 KB | 29 KB |
| `/modules` | 764 ms | 0 | 387 KB | 420 KB | 29 KB |
| `/audit/retention` | 536 ms | 0 | 384 KB | 420 KB | 27 KB |
| `/account/profile` | 172 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/account/appearance` | 196 ms | 0 | 13 KB | 320 KB | 16 KB |
| `/account/notices` | 172 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/account/notices/choices` | 180 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/account/second-factor` | 176 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/account/password` | 196 ms | 0 | 11 KB | 320 KB | 16 KB |
| `/people/{person}/activity` | 876 ms | 0 | 385 KB | 420 KB | 29 KB |

`/texts` has 4 KB of scripts left. The styles of `/dashboard` and `/audit` are at the limit when rounded. The next style that every list needs will have to replace another one or load later.

## Sorting a list

From the press on the name of a column to the new rows (limit 1,000 ms), and the slowest answer of the page to a press (limit 200 ms).

| List | Sorted | Slowest answer |
| --- | --- | --- |
| `/products` | 157 ms | 24 ms |
| `/people` | 136 ms | 24 ms |
| `/stock-movements` | 122 ms | 16 ms |
| `/warehouses` | 100 ms | 16 ms |
| `/roles` | 83 ms | 16 ms |
| `/invitations` | 83 ms | 16 ms |
| `/texts` | 100 ms | 16 ms |

The list of orders has the same limit of 1,000 ms in its own test. Lists with 200,000 rows are in `ManyRowsTests.cs` and `tests/app/long-list.test.ts`.

## Not checked here

- **The order pages** (list, one order, new order) are being changed. Their speed is in the table above; keyboard, focus and narrow windows follow when that work is merged. The check of the pictures already covers their contrast.
- **The second step of the sign-in** and pages of installed modules.
- **Larger text without zoom**, as a setting of the browser or of the phone. Only the zoom of the page was measured.
- **After 60 stops** of the Tab key on products, people and texts, the walk ends: the rest are the same buttons in more rows.
- **Firefox and Safari.** The other tests of the application run there (`LZ_BROWSER`), this one only in Chromium: Safari's Tab key passes over links and buttons unless a setting says otherwise.

## Only people can check

No program can answer these. They stay open until somebody has done them, and the quality plan asks for them before a release candidate.

| What | With what | Try |
| --- | --- | --- |
| Is what the screen reader says understandable, in Arabic and in English? | NVDA on Windows, VoiceOver on a Mac and an iPhone, TalkBack on Android | Sign in, find a product, change it, read the message after saving; read a list with its column names; read the dashboard and its charts |
| Does the voice change between Arabic and English names in one row? | The same | A list of people with names in both languages |
| Does touch reach everything? | A real phone and tablet | Menus, filters, calendar, sorting, the dashboard editor |
| How fast does it feel? | An older Android phone with a mobile connection | The dashboard and the list of products |
| Are colors and rings clear? | Screens of different quality, in sunlight, and people with weak or color-blind sight | Each theme, and high contrast |
| Does the high contrast of the system work too? | Windows with a contrast theme | Forms, lists, dialogs |
| Does speech control find the buttons? | Voice Control, Voice Access | Buttons that show only a symbol |

## Repeat it

`docs/development/README.md` says how to run the tests of the application. The numbers of a run are in `artifacts/every-page.jsonl` and `artifacts/speed.jsonl`.

- `tests/app/every-page.test.ts`: everything above except speed. It finds new pages by itself from the list of pictures.
- `tests/app/speed.test.ts`: the two tables of speed.
- `tests/app-pictures/`: contrast of every page in every theme, at 1440, 768 and 390 pixels.
