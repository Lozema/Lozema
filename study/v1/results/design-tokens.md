# Design tokens

2026-12-23. Not approved. The values below are those of preview P3, the three blue themes and high contrast; `design-tokens.json` holds the same for tools. They are locked.

## Where the values of each theme are

| Shown name | Id, never changes | What it is | Colors locked by | State |
| --- | --- | --- | --- | --- |
| Haly Teal | `haly` | Teal actions #138296, brown-gray header #47423E | `haly-theme/haly.tokens.json` | Built in the preview, waits for the owner |
| Haly Red | `haly-red` | The colors of the owner's own app, main red as in the list given | `haly-theme/haly-red.tokens.json` | Built in the preview, waits for the owner |
| Haly White | `lozema-white` | White surfaces, near-black main button #171717, blue links and selection | `white-proposal/docs/02-token-specification.md` | Built in the preview; direction called promising, not approved |
| Haly Blue | `azure-accessible` | Lozema Azure Accessible. **Product default today** | `white-proposal/tests/azure-tokens.lock.json` | Built; waits for the owner |
| Haly Blue Classic | `azure-classic` | Lozema Azure Classic, the measured colors, 16 weak ones included | Same list | Built; waits for the owner |
| Haly Blue Dark | `azure-dark` | Lozema Azure Dark | Same list | Built; waits for the owner |

Folders are in `study/v1/`. The build joins them into one source in IM-01.2 and IM-01.7 to IM-01.9.

## Sizes changed after P3

| Part | P3 | Now | Decided |
| --- | --- | --- | --- |
| Side menu, with rail | 322px | 240px in Arabic, 264px in English | Asked for by the owner, result waits in O-1 |
| Rail only, menu closed at first | Never by itself; the menu was open from 992px | 992 to 1199px | D7 |
| Search field in the header | 420px | 364px | D7 |
| Header | 48px | 48px, always visible; the logo box fills it | Asked for by the owner, result waits in O-1 |

Haly White also sets its own corners, shadows and icon sizes; Haly Teal and Haly Red take them from it. See `white-proposal/docs/02-token-specification.md`.

## The three blue themes

The owner chose the **Azure** theme of the reference and then asked for three themes. The columns Classic and Dark reference were read from that theme; Accessible and Dark are adjusted from them. Every adjustment and its reason is in themes.md. Sources are in color-inventory.md. Values are facts that were measured; no theme file was copied.

## Three levels

1. **Primitive**: raw values, such as `--lozema-blue-618`. Components never use them directly.
2. **Semantic**: roles, such as `--lozema-text-muted`. Themes change only this level.
3. **Component**: parts, such as `--lozema-input-edge`. They point to semantic tokens.

A later brand can replace the primitives without touching a component.

## Primitive colors

The number shows how dark the color is, from 0 for white to 1000 for black.

| Family | Steps |
| --- | --- |
| neutral | 0 #ffffff, 23 #f6fafc, 25 #f8f9fa, 28 #f8f8f9, 35 #f3f7fa, 49 #f3f3f3, 78 #e9ecef, 86 #e9eaea, 89 #e8e9ea, 109 #e4e4e4, 119 #dee2e6, 146 #d5dce0, 207 #c7ccd3, 536 #777777, 548 #6c757d, 556 #6c727f, 605 #606570, 664 #555555, 765 #343a40, 800 #2b3035, 839 #212529, 929 #080a0c, 1000 #000000 |
| blue | 67 #e4f0fb, 74 #e2eeff, 75 #e5eef4, 94 #dbe9ff, 119 #bde8fd, 123 #cfe2ff, 139 #d8dde5, 148 #c5dcff, 166 #d0d6e3, 194 #c8cfdf, 227 #a4c9fc, 230 #b4c6ef, 288 #8bb9fe, 314 #6eb5ff, 323 #50b6ff, 352 #6ea8fe, 423 #8693c2, 455 #7f8bb5, 483 #6f82c5, 496 #007eff, 502 #3c78ff, 536 #3875d7, 538 #0d6efd, 559 #2671cb, 573 #616a9f, 587 #4a68ab, 603 #5c638d, 605 #0b5ed7, 625 #536078, 628 #005fb1, 629 #0a58ca, 639 #0c6190, 657 #4d5865, 696 #284991, 734 #35444e, 741 #354151, 782 #09326f, 783 #2d3542, 804 #052c65, 805 #0b2d5e, 815 #1f2c3e, 839 #12253d, 846 #0a2245, 865 #0d1d36, 869 #0d1c32, 872 #071b36, 883 #0a182c, 887 #031633, 890 #091628, 903 #071222 |
| cyan | 71 #cff4fc, 134 #9eeaf9, 191 #6edff6, 279 #0dcaf0, 404 #39a7b9, 459 #4a95ab, 568 #087990, 706 #055160, 841 #032830 |
| green | 88 #ddede5, 118 #d1e7dd, 232 #a3cfbb, 309 #20c997, 341 #75b798, 434 #51a351, 539 #198754, 717 #0f5132, 803 #0a3622, 885 #051b11 |
| red | 130 #f8d7da, 255 #f1aeb5, 367 #ea868f, 539 #dc3545, 595 #bd362f, 608 #bb2d3b, 631 #b02a37, 720 #842029, 807 #58151c, 888 #2c0b0e |
| amber | 48 #fff3cd, 95 #ffe69c, 136 #ffda6a, 211 #ffc107, 527 #997404, 680 #664d03, 825 #332701 |
| purple | 514 #8075af, 539 #836ba8, 631 #6f42c1, 677 #4a4a8e |
| pink | 364 #e685b5, 538 #d63384 |
| orange | 373 #fd7e14 |

## Semantic colors

**Bold** values differ from the measured reference.

| Token | Role | Azure Classic | Azure Accessible, default | Azure Dark | High contrast |
| --- | --- | --- | --- | --- | --- |
| `bg-page` | Page background | #f6fafc | #f6fafc | #071222 | #ffffff |
| `bg-surface` | Cards, grids, forms | #ffffff | #ffffff | #0a182c | #ffffff |
| `bg-raised` | Dialogs and notification panel | #ffffff | #ffffff | #0a182c | #ffffff |
| `bg-menu` | Menus and quick search | #f6fafc | #f6fafc | #071222 | #ffffff |
| `bg-subtle` | Input add-ons, inactive tabs, hints | #f8f9fa | #f8f9fa | #2b3035 | #ffffff |
| `bg-hover` | Hover on a grid heading or a quiet item | #e4f0fb | #e4f0fb | #0d1d36 | #e9ecef |
| `bg-menu-hover` | Hovered menu item, pressed tool button | #a4c9fc | #a4c9fc | #09326f | #cfe2ff |
| `bg-option` | Current option in a list box | #3875d7 | **#3673d5** | **#3673d5** | #052c65 |
| `bg-search-option` | Current result in quick search | #cfe2ff | #cfe2ff | #031633 | #cfe2ff |
| `text-on-option` | Text on the current option | #ffffff | #ffffff | #ffffff | #ffffff |
| `bg-selected` | Selected row, selection bar | #e2eeff | #e2eeff | #0a2245 | #cfe2ff |
| `bg-active` | Selected row that is also current | #c5dcff | #c5dcff | #0b2d5e | #cfe2ff |
| `bg-disabled` | Read-only field | #f3f3f3 | #f3f3f3 | #0d1c32 | #ffffff |
| `text-primary` | Main text | #000000 | #000000 | #d0d6e3 | #000000 |
| `text-field` | Text typed in a field | #000000 | #000000 | #c8cfdf | #000000 |
| `text-secondary` | Supporting text | #212529 at 75% | #212529 at 75% | #dee2e6 at 75% | #000000 |
| `text-muted` | Hints and captions | #212529 at 75% | #212529 at 75% | #dee2e6 at 75% | #212529 |
| `text-placeholder` | Placeholder text | #777777 | **#727272** | **#74829b** | #212529 |
| `text-disabled` | Disabled text | #606570 | #606570 | #6c727f | #606570 |
| `text-link` | Links | #0d6efd | **#0057d1** | #6ea8fe | #052c65 |
| `text-link-hover` | Links, hover | #0a58ca | **#0045aa** | #8bb9fe | #052c65 |
| `text-on-action` | Text on the main button | #ffffff | #ffffff | #ffffff | #ffffff |
| `text-section` | Section titles in forms and navigation | #39a7b9 | **#047d8d** | #6f82c5 | #000000 |
| `icon-button` | Icon on a default button | #4a4a8e | #4a4a8e | **#8277b2** | #000000 |
| `border-subtle` | Card and dialog edges | #e8e9ea | #e8e9ea | #354151 | #000000 |
| `border-default` | Button edges and dividers | #d5dce0 | #d5dce0 | #354151 | #000000 |
| `border-control` | Input and checkbox edges | #d5dce0 | **#899093** | **#5a6778** | #000000 |
| `border-menu` | Menu edges | #000000 at 18% | #000000 at 18% | #ffffff at 15% | #000000 |
| `border-focus` | Keyboard focus ring | #0d6efd | #0d6efd | **#1672ff** | #052c65 |
| `ring-field` | Ring around a focused field | #2671cb at 25% | **#2671cb** | **#2671cb** | #052c65 |
| `mark-edge` | Extra edge around status labels and bars | #000000 at 0% | #000000 at 0% | #000000 at 0% | #000000 |
| `action-bg` | Main button | #0d6efd | #0d6efd | #0d6efd | #052c65 |
| `action-bg-hover` | Main button, hover | #0b5ed7 | #0b5ed7 | #0b5ed7 | #000000 |
| `accent` | Checked control, progress, first chart series | #0d6efd | #0d6efd | **#3480fe** | #052c65 |
| `header-bg` | Top bar and icon rail | #005fb1 | #005fb1 | #071b36 | #052c65 |
| `header-text` | Name and current area | #ffffff | #ffffff | #e4e4e4 | #ffffff |
| `header-icon` | Icons in the top bar and rail | #bde8fd | #bde8fd | #616a9f | #ffffff |
| `header-hover` | Hovered icon in the top bar | #ffffff at 12% | #ffffff at 12% | #e4e4e4 at 12% | #ffffff at 25% |
| `nav-bg` | Sidebar | #ffffff | #ffffff | #0a182c | #ffffff |
| `nav-text` | Sidebar link | #2d3542 | #2d3542 | #c7ccd3 | #000000 |
| `nav-icon` | Sidebar icon | #0c6190 | #0c6190 | #5c638d | #000000 |
| `nav-active-text` | Current or hovered sidebar link | #007eff | **#046ee0** | #ffffff | #052c65 |
| `nav-active-icon` | Icon of the current link | #007eff | #007eff | #50b6ff | #052c65 |
| `grid-head-bg` | Column headings | #f8f8f9 | #f8f8f9 | #0a182c | #ffffff |
| `grid-head-text` | Column heading text | #4d5865 | #4d5865 | #8693c2 | #000000 |
| `grid-foot-bg` | Totals row | #f8f8f9 | #f8f8f9 | #071222 | #ffffff |
| `grid-alt` | Every second row, hovered row | #f3f7fa | #f3f7fa | #091628 | #ffffff |
| `grid-row-hover` | Hovered row | #f3f7fa | #f3f7fa | #091628 | #e9ecef |
| `grid-group` | Group row | #e5eef4 | #e5eef4 | #12253d | #ffffff |
| `grid-line` | Line between rows | #35444e at 10% | #35444e at 10% | #b4c6ef at 10% | #000000 |
| `tab-text` | Tab | #7f8bb5 | **#657099** | **#8a97c1** | #000000 |
| `tab-active` | Current tab and its line | #3c78ff | **#2e68ee** | #6eb5ff | #052c65 |
| `stat-a-bg` | Figure card, first tone | #dbe9ff | #dbe9ff | **#3d5a9c** | #ffffff |
| `stat-b-bg` | Figure card, second tone | #ddede5 | #ddede5 | **#0d6479** | #ffffff |
| `stat-text` | Text on a figure card | #000000 | #000000 | #d0d6e3 | #000000 |
| `track` | Progress track | #e9ecef | #e9ecef | #343a40 | #e9ecef |
| `code-text` | Code | #d63384 | **#c62077** | #e685b5 | #000000 |
| `success-text` | Success text and icon | #198754 | **#007a49** | **#369c67** | #0a3622 |
| `success-bg` | Success background | #d1e7dd | #d1e7dd | #051b11 | #ffffff |
| `success-on-bg` | Text on the success background | #0a3622 | #0a3622 | #75b798 | #0a3622 |
| `success-edge` | Edge of a success message | #a3cfbb | #a3cfbb | #0f5132 | #0a3622 |
| `success-solid` | Success button, dot and count | #198754 | #198754 | #198754 | #0a3622 |
| `toast-success-bg` | Success toast | #51a351 | **#328534** | **#328534** | #0a3622 |
| `toast-danger-bg` | Error toast | #bd362f | #bd362f | #bd362f | #58151c |
| `danger-text` | Error text and icon | #dc3545 | **#be072d** | **#ff6067** | #58151c |
| `danger-bg` | Error background | #f8d7da | #f8d7da | #2c0b0e | #ffffff |
| `danger-on-bg` | Text on the error background | #58151c | #58151c | #ea868f | #58151c |
| `danger-edge` | Edge of an error message | #f1aeb5 | #f1aeb5 | #842029 | #58151c |
| `danger-field` | Edge of an invalid field | #dc3545 | #dc3545 | #ea868f | #58151c |
| `danger-action-bg` | Destructive button | #dc3545 | #dc3545 | #dc3545 | #58151c |
| `danger-action-hover` | Destructive button, hover | #bb2d3b | #bb2d3b | #bb2d3b | #000000 |
| `danger-on-action` | Text on the destructive button | #ffffff | #ffffff | #ffffff | #ffffff |
| `warning-text` | Warning text | #664d03 | #664d03 | #ffda6a | #664d03 |
| `warning-solid` | Warning icon and dot | #ffc107 | **#aa8003** | #ffc107 | #664d03 |
| `warning-bg` | Warning background | #fff3cd | #fff3cd | #332701 | #ffffff |
| `warning-on-bg` | Text on the warning background | #664d03 | #664d03 | #ffda6a | #664d03 |
| `warning-edge` | Edge of a warning message | #ffe69c | #ffe69c | #997404 | #664d03 |
| `info-text` | Information text | #055160 | #055160 | #6edff6 | #055160 |
| `info-solid` | Information icon | #0dcaf0 | #0dcaf0 | #0dcaf0 | #055160 |
| `info-bg` | Information background | #cff4fc | #cff4fc | #032830 | #ffffff |
| `info-on-bg` | Text on the information background | #055160 | #055160 | #6edff6 | #055160 |
| `info-edge` | Edge of an information message | #9eeaf9 | #9eeaf9 | #087990 | #055160 |
| `neutral-bg` | Neutral status label | #e9eaea | #e9eaea | #1f2c3e | #ffffff |
| `neutral-on-bg` | Text on the neutral label | #080a0c at 84% | #080a0c at 84% | #d8dde5 at 84% | #000000 |
| `chart-1` | Series 1 | #0d6efd | #0d6efd | #0d6efd | #052c65 |
| `chart-2` | Series 2 | #fd7e14 | **#e87101** | #fd7e14 | #664d03 |
| `chart-3` | Series 3 | #6f42c1 | #6f42c1 | #836ba8 | #6f42c1 |
| `chart-4` | Series 4 | #20c997 | **#00a67b** | #20c997 | #0a3622 |
| `chart-5` | Series 5 | #d63384 | #d63384 | #d63384 | #58151c |

Also set by each theme: `ring-width`, the thickness of the ring around a field: 1.5 px in Classic, 2 px in Accessible and Dark, 3 px in high contrast.

The high contrast switch has no reference. It uses Azure's darkest colors.

## Contrast

Calculated with the WCAG formula for 130 pairs in each theme. Accessible, Dark and high contrast pass all of them. Classic does not, on purpose. See themes.md for every value.

## Typography

| Style | Size | Weight | Line height, Latin | Line height, Arabic |
| --- | --- | --- | --- | --- |
| caption | 12 px | 400 | 18 px | 20 px |
| body | 14 px | 400 | 21 px | 24 px |
| body-strong | 14 px | 600 | 21 px | 24 px |
| section | 16 px | 600 | 24 px | 28 px |
| dialog-title | 18 px | 600 | 26 px | 30 px |
| page-title | 24 px | 600 | 32 px | 38 px |
| figure | 28 px | 700 | 36 px | 42 px |
| code | 13 px | 400 | 20 px | 20 px |

- Fonts: **Poppins** for Latin text and **IBM Plex Sans Arabic** for Arabic, both under the SIL Open Font License 1.1, served with the preview. The owner asked for the change on 2026-12-22. Poppins is the font of the reference theme. IBM Plex Sans Arabic was chosen from five candidates because its weights and height sit well beside Poppins.
- Poppins has no digits of equal width, so figures in tables use the Latin digits of IBM Plex Sans Arabic (`--lozema-font-number`).
- Arabic lines are taller because letters and marks reach further up and down. The Arabic values are a proposal to be tested in the preview.
- No letter spacing in Arabic, because it breaks joined letters. No italics for emphasis in Arabic; weight is used.
- Digits in tables have equal width.
- Sizes are written in rem in the preview, so browser text zoom works.

## Spacing, shape and layers

| Scale | Values |
| --- | --- |
| space | 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 |
| radius | sm: 3.5, md: 5.25, lg: 7, full: 9999 |
| z | sticky: 100, header: 200, drawer: 300, dialog: 400, popover: 500, toast: 600 |
| motion | fast: 120ms, base: 200ms, slow: 320ms, ease-out: cubic-bezier(.2,0,0,1) |
| breakpoint | sm: 576, md: 768, lg: 992, xl: 1200, 2xl: 1400 |

Numbers are pixels, except layers and durations. With reduced motion, durations become 0.

## Density

| Token | Compact | Regular | Touch |
| --- | --- | --- | --- |
| control-height | 28 px | 32 px | 44 px |
| grid-row | 30 px | 36 px | 48 px |
| grid-header | 30 px | 32 px | 44 px |
| menu-item | 28 px | 32 px | 44 px |
| field-gap | 8 px | 12 px | 16 px |
| control-font | 13 px | 14 px | 16 px |

Regular matches the reference. Touch applies when the main pointer is a finger. Every target stays at or above 24 px.

## Component tokens

| Component | Binding |
| --- | --- |
| button-main | background action-bg; text text-on-action; radius md; height control-height |
| button-default | background bg-surface; text text-primary; edge border-default |
| button-danger | background danger-action-bg; text danger-on-action |
| input | background bg-surface (dark: bg-page); edge border-control; focused ring ring-field; invalid edge danger-field; radius md |
| grid-header | background grid-head-bg; text grid-head-text; height grid-header |
| grid-row | height grid-row; every second row grid-alt; hover grid-row-hover; selected bg-selected; line grid-line |
| nav-item | text nav-text; icon nav-icon; current and hover nav-active-text |
| card | background bg-surface; edge border-subtle; radius md |
| dialog | background bg-raised; radius lg; shadow overlay |
| badge | background and text from one tone pair |
| focus-ring | 2 px border-focus with 2 px offset |

## Direction rules

- Only logical properties: inline start and end, block start and end. No left or right in component styles.
- Shadows are vertical only, so they do not need mirroring.
- Directional icons (arrows, chevrons, back, next) flip. Clocks, checks, media controls and logos do not.
- Digits, codes, email addresses and Latin names are isolated so that they keep their order.
- Working assumption, **awaiting the owner's confirmation**: Arabic shows Gregorian dates and Latin digits by default. Hijri dates and Arabic digits are settings. Stored dates are always ISO Gregorian.

## Deviations from the reference

| Topic | Reference | Preview | Reason |
| --- | --- | --- | --- |
| Font | Poppins in Azure | Inter and system fonts, as in P1 | The font is decided later with the branding |
| Page and dialog title size | 24.5 and 17.5 px | 24 and 18 px | Whole pixels |
| Menu item height | 28 px | 32 px, 44 px on touch | Easier to hit |
| Row and button height on phones | 36 and 32 px | 48 and 44 px | Finger use |
| Focused button | No visible ring in some states | 2 px ring in the reference's own focus color | Keyboard use |
| List box corners | Square at the top | Rounded | One shape for all menus |
| Toast | 3 px corners, 95% opacity | 5.25 px, solid | Text stays readable |
| High contrast theme | None | Added | Required by the project |

## Open owner decisions

1. Arabic font. Until then the system font is used.
2. Default calendar and digits, as above.
3. The more readable colors above: use them, or keep the reference values as they are.
4. Brand colors, after the reference-based preview is approved.
