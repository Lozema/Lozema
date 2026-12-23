# Proposed contrast corrections

**Proposal only, 2026-12-23. No theme value has changed.** The values of Haly White are approved and those of Haly Blue Classic are locked, so each change below needs the owner's approval.

The goal is WCAG 2.2 AA: 4.5:1 for text, 3:1 for icons, field edges, focus and chart marks. "Worst ratio" is the lowest ratio over every surface in the checks where the color is used.

## Haly White

Quiet text (`text-muted`, `#6e6e6e`) is too weak on a chosen row.

| Surface | Now | With `text-secondary`, `#4f4f4f` |
|---|---|---|
| Chosen row, `#e0edff` | 4.30 | 6.91 |
| Chosen row under the pointer, `#c2daff` | 3.59 | 5.76 |

**Correction:** on chosen rows, quiet text uses the existing color `text-secondary`. No token value changes, and quiet text elsewhere stays as approved.

The other way is to darken `text-muted` everywhere, to `#5e5e5e` or darker. That changes hints and captions on every page, so it is not recommended.

## Haly Blue Classic

| Token | Used for | Now | Worst ratio | Proposed | Worst ratio |
|---|---|---|---|---|---|
| `text-link` | links | `#0d6efd` | 3.84 | `#0b5ed7` | 4.98 |
| `text-placeholder` | hint in an empty field | `#777777` | 4.48 | `#6c757d` | 4.69 |
| `text-section` * | card titles, section titles, side menu sections | `#39a7b9` | 2.70 | `#087990` | 4.82 |
| `nav-active-text`, `nav-hover-text` | side menu, current and under the pointer | `#007eff` | 3.87 | `#2671cb` | 4.88 |
| `tab-text` | tabs | `#7f8bb5` | 3.35 | `#616a9f` | 5.16 |
| `tab-active` | current tab and its line | `#3c78ff` | 3.76 | `#2671cb` | 4.64 |
| `bg-option` | chosen list option, white text | `#3875d7` | 4.47 | `#2671cb` | 4.88 |
| `border-control` | edges of fields and boxes | `#d5dce0` | 1.32 | `#7f8bb5` | 3.19 |
| `ring-field` * | ring of the field in use | `#2671cb` at 25% | 1.41 | `#0d6efd` | 4.50 |
| `ring-field-invalid` * | ring of a wrong field in use | `#2671cb` at 25% | 1.41 | `#dc3545` | 4.53 |
| `field-focus-edge` | edge of the field in use | `#d5dce0` | 1.39 | `#0d6efd` | 4.50 |
| `danger-text` | error text | `#dc3545` | 4.31 | `#bb2d3b` | 5.63 |
| `warning-solid` | warning icon | `#ffc107` | 1.63 | `#997404` | 4.33 |
| `toast-success-bg` | success message, white text | `#51a351` | 3.13 | `#198754` | 4.53 |
| `chart-2` | chart | `#fd7e14` | 2.57 | `#d9680a` | 3.54 |
| `chart-4` | chart | `#20c997` | 2.13 | `#189a74` | 3.55 |

All proposed colors are already in the palette, except the two chart colors, which are darker forms of the same color. The largest visible change is the field edge.

With these values, every pair in `tests/tokens/color-pairs.ts` that WCAG covers reaches its limit in this theme.

\* **Not in the automatic list yet.** `tests/tokens/known-weak-pairs.json` holds 18 pairs for this theme. Four more were found here:

- `text-section` on cards and on the page: these pairs are missing from `color-pairs.ts`.
- `ring-field` and `ring-field-invalid`: the check lays the see-through ring over the dark header instead of the white card, so it passes by mistake.

The same four pairs are strong enough in all other themes and in high contrast.

## Haly Red

No pair is weak. The official red `#e52405` is the logo color in every theme. White on it has 4.58, enough for text. As text it has 4.58 on white but only 4.36 on the page background, so it is not suitable for error text there. Errors use `#b3311f`, with 5.93 on the page.

## If approved

1. Change the values in `src/Lozema.Core/themes/blue-classic/theme.css`, and add the chosen-row rule for Haly White.
2. Update the approved and locked lists in `tests/tokens/` in their own commit, with a link to the approval.
3. Remove the solved pairs from `known-weak-pairs.json`, and add the four missing pairs to the check.
4. Compare all pictures and expect differences only in the changed themes.

The locked list holds 2,136 values for the blue themes together. Haly Blue and Haly Blue Dark stay unchanged.
