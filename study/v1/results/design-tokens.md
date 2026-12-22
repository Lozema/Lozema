# Design tokens

Proposed, 2026-12-22. Not approved. This is the specification for the HTML preview; `design-tokens.json` holds the same values for tools.

The owner asked for no new brand colors, fonts or styles before the prototype review. So the values start from what was measured in the reference and change only for the reasons listed under Deviations. Values are facts that were measured; no theme file was copied.

## Three levels

1. **Primitive**: raw values, such as `--lozema-blue-600`. Components never use them directly.
2. **Semantic**: roles, such as `--lozema-text-muted`. Themes change only this level.
3. **Component**: parts, such as `--lozema-input-edge`. They point to semantic tokens.

A later brand can replace the primitives without touching a component.

## Primitive colors

| Family | Steps |
| --- | --- |
| neutral | 0 #ffffff, 25 #fafafa, 50 #f5f5f5, 100 #ebebeb, 200 #dedede, 300 #c9c9c9, 400 #a5a5a5, 500 #838383, 600 #6e6e6e, 650 #696969, 700 #4f4f4f, 800 #313131, 850 #1f1f1f, 900 #171717, 950 #0a0a0a, 1000 #000000 |
| blue | 50 #e5f0ff, 100 #cfe1ff, 300 #6aa5ff, 400 #3d8bff, 600 #0065ff, 700 #0057db, 800 #00419f, 950 #0b1f3f |
| green | 50 #e7f4ea, 300 #62c073, 600 #107d32, 800 #0b5a24, 950 #0c2413 |
| red | 50 #fbeaea, 300 #ff8589, 600 #ca2a30, 800 #9a1c21, 950 #331012 |
| amber | 50 #fff6dc, 300 #ffc107, 700 #8a5300, 900 #5c3700, 950 #2e2000 |
| cyan | 50 #e2f7fb, 300 #0dcaf0, 700 #04697d, 900 #024552, 950 #04242b |

## Semantic colors

| Token | Role | Light | Dark | High contrast |
| --- | --- | --- | --- | --- |
| `bg-page` | Page background | #fafafa | #000000 | #ffffff |
| `bg-surface` | Cards, grids, forms | #ffffff | #0a0a0a | #ffffff |
| `bg-raised` | Menus, dialogs, popovers | #ffffff | #171717 | #ffffff |
| `bg-subtle` | Grid header, group rows | #f5f5f5 | #171717 | #ffffff |
| `bg-hover` | Hovered row or item | #f5f5f5 | #1f1f1f | #ebebeb |
| `bg-selected` | Selected row, current page | #e5f0ff | #0b1f3f | #cfe1ff |
| `bg-disabled` | Disabled control | #ebebeb | #1f1f1f | #ffffff |
| `text-primary` | Main text | #171717 | #ebebeb | #000000 |
| `text-secondary` | Supporting text | #4f4f4f | #a5a5a5 | #000000 |
| `text-muted` | Hints, grid headers | #696969 | #a5a5a5 | #171717 |
| `text-disabled` | Disabled text | #838383 | #6e6e6e | #4f4f4f |
| `text-link` | Links | #0057db | #6aa5ff | #00419f |
| `text-on-action` | Text on main button | #fafafa | #000000 | #ffffff |
| `border-subtle` | Dividers, card edges | #ebebeb | #1f1f1f | #000000 |
| `border-default` | Buttons that also have text | #c9c9c9 | #4f4f4f | #000000 |
| `border-control` | Input, checkbox and switch edges | #838383 | #838383 | #000000 |
| `border-focus` | Keyboard focus ring | #0065ff | #3d8bff | #00419f |
| `action-bg` | Main button | #171717 | #ebebeb | #000000 |
| `action-bg-hover` | Main button, hover | #313131 | #ffffff | #313131 |
| `accent` | Selected control, progress, chart start | #0065ff | #3d8bff | #00419f |
| `success-text` | Success text and icon | #107d32 | #62c073 | #0b5a24 |
| `success-bg` | Success background | #e7f4ea | #0c2413 | #ffffff |
| `danger-text` | Error text, icon and invalid edge | #ca2a30 | #ff8589 | #9a1c21 |
| `danger-bg` | Error background | #fbeaea | #331012 | #ffffff |
| `danger-action-bg` | Destructive button | #ca2a30 | #ff8589 | #9a1c21 |
| `danger-on-action` | Text on destructive button | #ffffff | #000000 | #ffffff |
| `warning-text` | Warning text and icon | #8a5300 | #ffc107 | #5c3700 |
| `warning-bg` | Warning background | #fff6dc | #2e2000 | #ffffff |
| `info-text` | Information text and icon | #04697d | #0dcaf0 | #024552 |
| `info-bg` | Information background | #e2f7fb | #04242b | #ffffff |

## Contrast check

Calculated with the WCAG formula. Text needs 4.5:1; control edges and focus need 3:1. All 96 checks pass. Disabled text and decorative borders are exempt and are not in the table.

| Foreground | Background | Needs | Light | Dark | High contrast |
| --- | --- | --- | --- | --- | --- |
| text-primary | bg-page | 4.5:1 | 17.18 | 17.62 | 21.00 |
| text-primary | bg-surface | 4.5:1 | 17.93 | 16.61 | 21.00 |
| text-primary | bg-raised | 4.5:1 | 17.93 | 15.04 | 21.00 |
| text-primary | bg-hover | 4.5:1 | 16.44 | 13.83 | 17.62 |
| text-primary | bg-selected | 4.5:1 | 15.57 | 13.74 | 15.87 |
| text-secondary | bg-surface | 4.5:1 | 8.19 | 8.04 | 21.00 |
| text-secondary | bg-page | 4.5:1 | 7.85 | 8.53 | 21.00 |
| text-secondary | bg-hover | 4.5:1 | 7.51 | 6.69 | 17.62 |
| text-muted | bg-surface | 4.5:1 | 5.49 | 8.04 | 17.93 |
| text-muted | bg-subtle | 4.5:1 | 5.04 | 7.28 | 17.93 |
| text-muted | bg-page | 4.5:1 | 5.26 | 8.53 | 17.93 |
| text-muted | bg-selected | 4.5:1 | 4.77 | 6.65 | 13.55 |
| text-link | bg-surface | 4.5:1 | 6.20 | 7.96 | 9.31 |
| text-link | bg-selected | 4.5:1 | 5.39 | 6.58 | 7.03 |
| text-link | bg-hover | 4.5:1 | 5.69 | 6.62 | 7.81 |
| text-on-action | action-bg | 4.5:1 | 17.18 | 17.62 | 21.00 |
| text-on-action | action-bg-hover | 4.5:1 | 12.46 | 21.00 | 13.01 |
| danger-on-action | danger-action-bg | 4.5:1 | 5.41 | 8.97 | 8.20 |
| success-text | success-bg | 4.5:1 | 4.63 | 7.29 | 8.39 |
| success-text | bg-surface | 4.5:1 | 5.25 | 8.77 | 8.39 |
| danger-text | danger-bg | 4.5:1 | 4.65 | 7.33 | 8.20 |
| danger-text | bg-surface | 4.5:1 | 5.41 | 8.45 | 8.20 |
| warning-text | warning-bg | 4.5:1 | 5.87 | 9.74 | 10.49 |
| warning-text | bg-surface | 4.5:1 | 6.33 | 12.15 | 10.49 |
| info-text | info-bg | 4.5:1 | 5.70 | 8.30 | 10.63 |
| info-text | bg-surface | 4.5:1 | 6.32 | 10.11 | 10.63 |
| border-control | bg-surface | 3:1 | 3.79 | 5.22 | 21.00 |
| border-control | bg-page | 3:1 | 3.63 | 5.54 | 21.00 |
| border-focus | bg-surface | 3:1 | 4.88 | 5.97 | 9.31 |
| border-focus | bg-page | 3:1 | 4.67 | 6.34 | 9.31 |
| border-focus | bg-selected | 3:1 | 4.24 | 4.94 | 7.03 |
| accent | bg-surface | 3:1 | 4.88 | 5.97 | 9.31 |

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

- Font list: Inter, then the system interface font, then Segoe UI, Geeza Pro, Tahoma, sans-serif. Inter has no Arabic letters, so Arabic uses the system font until the owner chooses one.
- Arabic lines are taller because letters and marks reach further up and down. The Arabic values are a proposal to be tested in the preview.
- No letter spacing in Arabic, because it breaks joined letters. No italics for emphasis in Arabic; weight is used.
- Digits in tables have equal width.
- Sizes are written in rem in the preview, so browser text zoom works.

## Spacing, shape and layers

| Scale | Values |
| --- | --- |
| space | 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 |
| radius | sm: 4, md: 6, lg: 10, full: 9999 |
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

## Component tokens for the preview

| Component | Binding |
| --- | --- |
| button-main | background action-bg; text text-on-action; radius md; height control-height |
| button-default | background bg-surface; text text-primary; edge border-default |
| button-danger | background danger-action-bg; text danger-on-action |
| input | background bg-surface; edge border-control; invalid edge danger-text; radius md |
| grid-header | background bg-subtle; text text-muted; height grid-header |
| grid-row | height grid-row; hover bg-hover; selected bg-selected; line border-subtle |
| nav-item | text text-secondary; current background bg-selected and text text-primary |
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

| Topic | Reference | Proposed | Reason |
| --- | --- | --- | --- |
| Input edge | #b2b2b2, 2.12:1 on white | #838383, 3.79:1 | WCAG asks for 3:1 on control edges |
| Muted text | #6e6e6e | #696969 | The reference value reaches only 4.43:1 on a selected row |
| Page title | 24.5 px | 24 px | Whole pixels |
| Dialog title | 17.5 px, weight 500 | 18 px, weight 600 | Whole pixels, clearer level |
| Menu item | 28 px | 32 px, 44 px on touch | Easier to hit |
| Row and button height on phones | 36 and 32 px | 48 and 44 px | Finger use |
| Dark page | #000000 | #000000 | Kept |
| Dark raised surface | Not measured | #171717 | Separates menus from the page |
| Error color in dark | #ff6166 | #ff8589 | Margin on error backgrounds |
| Warning color for text | #ffc107 | #8a5300 in light | #ffc107 on white is only 1.63:1 |
| Information color for text | #0dcaf0 | #04697d in light | #0dcaf0 on white is only 1.96:1 |
| High contrast theme | None seen in the theme menu | Added | Required by the project |

## Open owner decisions

1. Arabic font. Until then the system font is used.
2. Default calendar and digits, as above.
3. Brand colors, after the prototype review.
