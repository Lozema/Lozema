# Lozema.Bridge

Lozema's look and behavior for the free widgets of the admin framework (`Serenity.Assets`, `Serenity.Corelib`, `Serenity.SleekGrid`, all MIT). <!-- dependency-note -->
It replaces no widget and holds no code of the paid edition.

## Use

Load the style sheets in this order. The first one is chosen by the direction of the page and brings the framework's own sheets with it, so do not link those again.

```html
<link rel="stylesheet" href="/_content/Lozema.Bridge/framework-rtl.css"> <!-- framework-ltr.css when dir is ltr -->
<link rel="stylesheet" href="/_content/Lozema/lozema-core.css">
<link rel="stylesheet" href="/_content/Lozema.Bridge/lozema-bridge.css">
```

The theme, density and direction come from the root element, as for every other part of Lozema.

## How it works

- The framework's sheets are loaded in a cascade layer named `framework`. Rules outside a layer win over it whatever their selectors are, so the theme needs no long selectors and no `!important`.
- `!important` works the other way round between layers. The few answers to important or inline rules of the framework are in `theme/utilities.css`, in the layer `lozema-fix`, which is declared first.
- `theme/variables.css` gives the framework's variables the values of tokens. The other files, one for each kind of part, answer rules that have a fixed color or a fixed side.
- A part never names a theme. Every value is a token of `@lozema/core`.

## Known limits

- The framework's scripts leave some controls without a name for screen readers: the buttons beside a date, the remove mark of a chosen value, and the search field of a list. The adapted editors (IM-05.3) repair them. `tests/browser/pages.test.ts` holds the list.
- A table has no roles or sort state for screen readers yet (IM-05.2).
- When the reader asks for less motion, the framework stops every animation on the page, the ones of Lozema included.
