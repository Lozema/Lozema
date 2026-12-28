# Accessibility of the task management

State of 2026-12-28 for the pages of the tasks. Pages of other parts are checked by the tests of every page, [see below](#pages-of-other-parts), and get lines here when they are finished. The rules are those of the application: [ACCESSIBILITY-AND-SPEED.md](../ACCESSIBILITY-AND-SPEED.md).

## Checked by tests

`tests/app/tasks-reach.test.ts` opens the list, the list in groups, the board and the board with lanes, with 80 tasks in a project, in Chromium.

| What | How much | Result |
| --- | --- | --- |
| Automatic rules for WCAG 2.2 A and AA (axe) | Every page and size below, Arabic and English | No finding |
| Contrast of text | Every page in the six themes, at 1280 and 390 pixels | No finding |
| Keyboard only | Every stop of the Tab key, up to 200 on each page: in sight, not covered, with a visible ring, and the focus goes on | No finding |
| Window sizes | 1920 by 1080, 1440 by 900, 1280 by 760, 1024 by 768, 768 by 1024, 430 by 932, 390 by 844, 360 by 800 in Arabic; four of them in English | One fault, repaired |
| 320 pixels and 200 percent zoom | Every page | No sideways scrolling of the page. The board scrolls inside its own frame |

`tests/app/tasks-reach-pages.test.ts` does the same with data for ten more pages: the overview, my tasks, the timeline, the calendar, the workload, the hours, the reports, a project, a task and the settings. The full round of 2026-12-28 in Arabic and English had no finding (20 of 20 passed). On GitHub these pages get a short round in Arabic, because the time there is limited: the keyboard, every size, and the six themes at 1280 pixels. The full round runs with `REACH=all`.

## How a card is moved without dragging

- The menu of a card has "Move to" with every column, "Move to lane" when there are lanes, and "Up" and "Down".
- A card with the focus moves with the arrow keys together with Alt, in the reading direction: in Arabic the left arrow leads to the next column.
- A message for screen readers says the new column and the place in it. A move that failed puts the card back and says why, in a message that stays until it is closed.
- The focus stays on the card, also in the new column.

## What was wrong

| Fault | Repair |
| --- | --- |
| On a tablet the search field of the header lay over the button "New task" | The field leaves the room that the buttons need |
| While a card was being saved, the page took no pointer for a moment, and a drag that began then was lost | The board, the lists and the panel of a task no longer lock the page while they save |
| When the tooltip of a column's menu appeared, the button moved away under the pointer, so a press could miss it | The tooltip no longer takes the free space in the head of the column |
| With less motion asked for, a drag on a board of 400 cards stopped for about a twentieth of a second at its start and end | The cards have no transitions then |
| In the calendar's list of days on a phone a long name was cut off without a sign | It goes on in the next line |
| The calendar moved on the page while it opened on a phone | Its fields and its days appear together |
| In the timeline the shading of days off showed as a line of one pixel below each name when the time was scrolled | The name covers its whole row |
| A name inside a card could not be selected with a mouse, because the board forbade it for dragging | Only fingers have no selection on cards |

## Pages of other parts

`tests/app/every-page.test.ts` opens every page of the application with the keyboard and the automatic rules, in both languages, also those of the tasks. `tests/app-pictures/pages.ts` names the pages; a new page without a line there fails a test.

## Only people can check

None of this was done:

- a screen reader, such as VoiceOver, NVDA or TalkBack, in Arabic and English;
- dragging cards with a finger on a real phone and tablet;
- Safari on a Mac and an iPhone. The tests know its engine, WebKit, not the product;
- high contrast of Windows, and a magnifier;
- speech control.
