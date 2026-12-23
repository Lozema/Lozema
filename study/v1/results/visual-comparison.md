# Before and after comparison

**This file compares P1 and P2 and is kept as history.** In P3, Azure Classic holds the P2 colors unchanged; the font changed to Poppins with IBM Plex Sans Arabic. For the three themes see themes.md.

Preview revision P1 against P2, 2026-12-22. Status: ready for review, not approved. P2 fingerprint `db51abb32cdf`.

- **Pictures and swatches side by side:** open `visual-comparison/index.html`. It shows only Lozema's own preview.
- **Reference pictures:** in the owner's private files, `lozema/private-evidence/v2/`. The three-way picture (reference, P1, P2) is there too, as `reference-p1-p2.jpg`. They are not in this repository.
- **All measurements:** color-inventory.md.

## What changed

P1 followed the reference's default theme, which is mostly black, white and grey. P2 follows Azure:

- Blue top bar and icon rail with light blue icons.
- White sidebar; the current link is blue text instead of a tinted box; group titles are teal.
- The main button is blue instead of black.
- Page background is a very light blue; form section titles are teal.
- Tables have a second row color, a blue hover on headings and two levels of selection.
- Figure cards on the dashboard are tinted.
- Messages, status labels, toasts, menus, list boxes and dialogs use the measured colors, edges, shadows and corners.
- Dark mode is navy instead of black.

Only colors, shadows and corners changed. All components and functions are the same.

## Main values

A reference value with an opacity can look different in the P2 column, because P2 stores the color that is seen after mixing.

| Role | Reference, light | P1, light | P2, light | Reference, dark | P1, dark | P2, dark |
| --- | --- | --- | --- | --- | --- | --- |
| Top bar and icon rail | #005fb1 | #ffffff | #005fb1 | #071b36 | #0a0a0a | #071b36 |
| Icons in the top bar and rail | #bde8fd | #171717 | #bde8fd | #616a9f | #ebebeb | #616a9f |
| Sidebar | #ffffff | #ffffff | #ffffff | #0a182c | #0a0a0a | #0a182c |
| Current or hovered sidebar link | #007eff | #4f4f4f | #007eff | #ffffff | #a5a5a5 | #ffffff |
| Section titles in forms and navigation | #39a7b9 | #696969 | #39a7b9 | #6f82c5 | #a5a5a5 | #6f82c5 |
| Page background | #f6fafc | #fafafa | #f6fafc | #071222 | #000000 | #071222 |
| Main button | #0d6efd | #171717 | #0d6efd | #0d6efd | #ebebeb | #0d6efd |
| Main button, hover | #0b5ed7 | #313131 | #0b5ed7 | #0b5ed7 | #ffffff | #0b5ed7 |
| Links | #0d6efd | #0057db | #0d6efd | #6ea8fe | #6aa5ff | #6ea8fe |
| Main text | #000000 | #171717 | #000000 | #d0d6e3 | #ebebeb | #d0d6e3 |
| Input and checkbox edges | #d5dce0 | #838383 | #d5dce0 | #354151 | #838383 | #354151 |
| Button edges and dividers | #d5dce0 | #838383 | #d5dce0 | #354151 | #838383 | #354151 |
| Column headings | #f8f8f9 | #f5f5f5 | #f8f8f9 | #0a182c | #171717 | #0a182c |
| Column heading text | #4d5865 | #696969 | #4d5865 | #8693c2 | #a5a5a5 | #8693c2 |
| Every second row, hovered row | #8bb1cd at 10% | #ffffff | #f3f7fa | #000000 at 10% | #0a0a0a | #091628 |
| Selected row, selection bar | #0d6efd at 12% | #e5f0ff | #e2eeff | #0d6efd at 12% | #0b1f3f | #0a2245 |
| Selected row that is also current | #0d6efd at 24% | #e5f0ff | #c5dcff | #0d6efd at 24% | #0b1f3f | #0b2d5e |
| Hovered menu item, pressed tool button | #0d6efd at 35% | #e5f0ff | #a4c9fc | #0d6efd at 35% | #0b1f3f | #09326f |
| Current option in a list box | #3875d7 | #f5f5f5 | #3875d7 | #3875d7 | #1f1f1f | #3875d7 |
| Success background | #d1e7dd | #e7f4ea | #d1e7dd | #051b11 | #0c2413 | #051b11 |
| Warning background | #fff3cd | #fff6dc | #fff3cd | #332701 | #2e2000 | #332701 |
| Error background | #f8d7da | #fbeaea | #f8d7da | #2c0b0e | #331012 | #2c0b0e |
| Information background | #cff4fc | #e2f7fb | #cff4fc | #032830 | #04242b | #032830 |
| Destructive button | #dc3545 | #ca2a30 | #dc3545 | #dc3545 | #ff8589 | #dc3545 |
| Current tab and its line | #3c78ff | #171717 | #3c78ff | #6eb5ff | #ebebeb | #6eb5ff |

## Automatic check

A script opened P2 and compared its computed colors with the measured ones: 79 checks in each of light Arabic, light English, dark Arabic and dark English. All 316 match within 2 of 255 steps per channel.

## Remaining differences from the reference

- Font, sizes and touch targets: listed under Deviations in design-tokens.md.
- Charts use the reference's series colors. Its order chart has two more tints of its own, which are not used.
- Layout, icons, text and code are Lozema's own. This is a closely informed preview, not a copy.
- Reference colors that are hard to read were **kept**, as asked. They are listed with a proposal in design-tokens.md, and the owner decides.
