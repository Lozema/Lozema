# Lozema.Bridge

Lozema's look and behavior for the free widgets of the admin framework (`Serenity.Assets`, `Serenity.Corelib`, `Serenity.SleekGrid`, all MIT). <!-- dependency-note -->
It replaces no widget and holds no code of the paid edition.

## Use

A Razor page of an application that references `Lozema.Bridge.csproj` writes `<partial name="_LozemaBridge" />` in its head, after the link to `lozema-core.css`. It loads everything below in the right order, with the texts, dates and numbers of the page's language.

The script of a screen of `examples/Lozema.Admin` is `Modules/<name>/<Name>Page.ts`. `node build/build.mjs` makes `wwwroot/pages/<name>/<Name>Page.js` of it, which the page loads as a module.

Without the partial:

Load the style sheets in this order. The first one is chosen by the direction of the page and brings the framework's own sheets with it, so do not link those again.

```html
<link rel="stylesheet" href="/_content/Lozema.Bridge/framework-rtl.css"> <!-- framework-ltr.css when dir is ltr -->
<link rel="stylesheet" href="/_content/Lozema/lozema-core.css">
<link rel="stylesheet" href="/_content/Lozema.Bridge/lozema-bridge.css">
```

Load the script after the script of the grid. Every grid created from then on is adapted; no page has to change.

```html
<script src="/Serenity.SleekGrid/index.global.min.js"></script>
<script src="/_content/Lozema.Bridge/lozema-bridge.global.js"></script>
```

In a bundle, call `adaptAllGrids(SleekGrid)` from `@lozema/bridge` once instead.

The theme, density and direction come from the root element, as for every other part of Lozema.

Tables have a density of their own, `data-grid-density` on the root element: `compact` (30-pixel rows, also without the attribute) or `comfortable` (36-pixel rows). On a touch screen they are 36 and 48 pixels. Tables on the page follow a change at once, and buttons and fields keep their size. The application saves the choice of each person.

## How it works

- The framework's sheets are loaded in a cascade layer named `framework`. Rules outside a layer win over it whatever their selectors are, so the theme needs no long selectors and no `!important`.
- `!important` works the other way round between layers. The few answers to important or inline rules of the framework are in `theme/utilities.css`, in the layer `lozema-fix`, which is declared first.
- `theme/variables.css` gives the framework's variables the values of tokens. The other files, one for each kind of part, answer rules that have a fixed color or a fixed side.
- A part never names a theme. Every value is a token of `@lozema/core`.

## What the grid adapter does

- Names the parts of the table for screen readers: the size of the whole list, the names and the sorted column, and the place of each cell, also across pages and pinned columns. A list is a `table`; one with `enableCellNavigation` is a `grid`.
- Sorts with Enter or Space on a column name, and with Shift for a further column.
- With `enableCellNavigation`, puts the focus on the cell itself instead of a hidden element.
- Gives the rows the height of the chosen table density (`--lz-table-row`). A page that sets `rowHeight` keeps its own.
- Draws the rows during a fast scroll and not 50 ms after it.

## Known limits

- The framework's scripts leave some controls without a name for screen readers: the buttons beside a date, the remove mark of a chosen value, and the search field of a list. The adapted editors (IM-05.3) repair them. `tests/browser/pages.test.ts` holds the list.
- When a table is sorted by several columns, only the first one is announced as sorted: ARIA allows one.
- Columns are resized and moved with the mouse only.
- When the reader asks for less motion, the framework stops every animation on the page, the ones of Lozema included.
