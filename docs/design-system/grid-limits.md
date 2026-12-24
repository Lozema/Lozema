# How many rows the lists carry

Measured on 2026-12-24 with the lists of the component library (`DataGrid`, `GridCards`, `LongGrid`): Chromium without a window, 1280 x 900, a cloud machine with four cores that did other work at the same time. Each number is the middle one of three runs. Run it again after a change to the lists:

```sh
node build/build.mjs && node tests/budgets/grid-limits.mjs
```

| Data | Rows | Sort, ms | Search, ms | Scroll, ms per frame | Longest frame, ms | Elements | Memory, MB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| server | 200 | 281.8 | 532.3 | 17.7 | 28.1 | 481 | 7.2 |
| server | 10000 | 295.8 | 567.4 | 17.1 | 28.5 | 481 | 9.9 |
| server | 100000 | 366.9 | 976.2 | 17 | 25.3 | 481 | 27.8 |
| local | 200 | 9.5 | 287.4 | 19.3 | 25.6 | 485 | 7.1 |
| local | 10000 | 23.2 | 327.9 | 23.4 | 27.3 | 835 | 9.8 |
| local | 100000 | 198.2 | 842.9 | 22.7 | 32 | 835 | 27.5 |
| cards | 200 | - | - | 16.9 | 17.2 | 3225 | 6.4 |
| endless | 100000 | 411.2 | 1048.4 | 20 | 37.5 | 706 | 27.5 |

How to read it:

- **server**: 100 rows of a page come from a server that is played in the page. It waits 250 ms before each answer, and that wait is in the numbers. The orders of the played server lie in the memory of the page too, so its memory grows with them. With a real server it does not.
- **local**: every row is in the page at once, without pages.
- **cards**: 100 cards of one page.
- **endless**: 100,000 results, of which 200 at a time are loaded while scrolling.
- **Search** starts with the last letter. The bar waits a moment for the next letter before it asks.
- **Scroll** is the time between two pictures that 95 of 100 stay below, at 240 pixels for each picture. 16.7 ms is the least on this screen.
- **Memory** is what the whole page of the example uses after cleaning up.

## What follows

| Rows | Advice |
| --- | --- |
| up to 100 | `SimpleTable`, or `DataGrid` when columns are arranged or many rows are chosen |
| up to about 10,000 | `DataGrid` with local data is quick in every measured action |
| more | Pages from the server. Local data with 100,000 rows still works, but a search takes most of a second, and loading the rows in the first place is not in these numbers |
| cards | At most a page of 100: every card is drawn |

## Not measured

- More than 100,000 rows. Browsers limit the height of a page, and the framework answers that in steps, which was not looked at here.
- Phones and slow computers, Firefox and WebKit.
- The time that a real server and database take: see `tests/app` and the list service tests for 200,000 rows.
