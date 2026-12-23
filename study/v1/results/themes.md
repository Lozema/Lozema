# Lozema themes

2026-12-23. Status: ready for review, **nothing approved**.

## The six themes

| Shown name | Id, never changes | What it is | Colors locked by | State |
| --- | --- | --- | --- | --- |
| Haly Teal | `haly` | Teal actions #138296, brown-gray header #47423E | `haly-theme/haly.tokens.json` | Built in the preview, waits for the owner |
| Haly Red | `haly-red` | The colors of the owner's own app, main red as in the list given | `haly-theme/haly-red.tokens.json` | Built in the preview, waits for the owner |
| Haly White | `lozema-white` | White surfaces, near-black main button #171717, blue links and selection | `white-proposal/docs/02-token-specification.md` | Built in the preview; direction called promising, not approved |
| Haly Blue | `azure-accessible` | Lozema Azure Accessible. **Product default today** | `white-proposal/tests/azure-tokens.lock.json` | Built; waits for the owner |
| Haly Blue Classic | `azure-classic` | Lozema Azure Classic, the measured colors, 16 weak ones included | Same list | Built; waits for the owner |
| Haly Blue Dark | `azure-dark` | Lozema Azure Dark | Same list | Built; waits for the owner |

Folders are in `study/v1/`. High contrast stays a separate aid, not a brand theme.

- **Names.** The owner gave every theme a Haly name on 2026-12-22. Only the shown names changed. The words Teal, Classic and Dark are proposals.
- **Locked values.** 267 token names in the three blue themes and high contrast, in two languages, make 2,136 values. They stay as they are, and a script compares every one. The three newer themes are locked in the same way once the owner approves them.
- **Default.** Haly Blue in the product. Haly Teal comes first in its own preview only. The owner decides later (O-3).
- **Logo.** White on its own red box in all six themes. It is not a color token, so no theme value depends on it.
- **Checks.** Haly Teal: 86 color pairs pass. Haly Red: 89 pass. Haly White: see `white-proposal/results/contrast.json`. Closest to its limit is the main button of Haly Teal, white on #138296, with 4.50 where 4.5 is needed.
- **Own primitive names.** White uses `gray-*` and `w-*`, because P3 already has `neutral-800` with another value.

## The three blue themes

The rest of this file describes the three themes of preview P3 under their first names: Lozema Azure Classic is now Haly Blue Classic, Lozema Azure Accessible is Haly Blue, and Lozema Azure Dark is Haly Blue Dark. The same data for tools: `theme-adjustments.json` and `design-tokens.json`.

| Theme | Key | What it is | WCAG 2.2 AA contrast |
| --- | --- | --- | --- |
| Lozema Azure Classic, لوزيما أزور الكلاسيكي | `azure-classic` | The measured light colors of the reference, unchanged | **Not met.** 16 colors are too weak in some places |
| Lozema Azure Accessible, لوزيما أزور الواضح | `azure-accessible` | The same look, 17 colors changed. **Default** | Met in every checked pair |
| Lozema Azure Dark, لوزيما أزور الداكن | `azure-dark` | The measured dark colors of the reference, 13 colors changed | Met in every checked pair |

A separate **high contrast** switch stays in Settings, Appearance, for people who need black on white. It is an aid, not a fourth brand theme. A second switch uses Azure Dark while the device is dark; it is off by default.

## How it works

- **One token system.** In P3, `tokens.css` has the same 89 color names for every theme. The later previews add finer names for all themes; the blue themes give them their old values. Only the values differ.
- **One set of components.** `app.css` never names a theme. A theme is one attribute, `data-lz-theme`, on the page or on any part of it. The comparison page uses this to show three themes at once.
- **Saved choice.** Settings, Appearance keeps the choice in the browser. In the product it would be stored with the user's account; that is part of task AD-05.
- **Arabic and English.** Direction and theme are independent, so every theme works in both.

## Rule for adjustments

The hue stays. Only the lightness changes, and the color strength where a screen could not show it otherwise, by the smallest step that passes in every place where the color is used. 130 pairs were calculated in each theme: 4.5:1 for text, 3:1 for edges, icons, focus rings and chart shapes. Five of these pairs were added after a test of every component state found two weak places in Dark that the list had missed.

The first review named 24 weak pairs, 14 light and 10 dark, from a list of 50. The longer list finds 38 weak pairs in light and 25 in dark. All 24 are included and corrected. One color can be weak in several pairs, so the number of changed colors is smaller. The earlier proposal took other colors from the same palette. That changed some hues, for example section titles from teal to blue, so this rule replaces it.

## Changes in Azure Accessible

| Token | Part | Reference | New | Contrast before | Contrast after | Needs | Weakest on | WCAG | Reason |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `bg-option` | Current option in a list | #3875d7 | #3673d5 | 4.47:1 | 4.59:1 | 4.5:1 | `text-on-option` | 1.4.3 | White text on it is hard to read |
| `text-placeholder` | Example text inside a field | #777777 | #727272 | 4.26:1 | 4.58:1 | 4.5:1 | `bg-page` | 1.4.3 | The example is too faint |
| `text-link` | Links | #0d6efd | #0057d1 | 3.22:1 | 4.58:1 | 4.5:1 | `bg-active` | 1.4.3 | Links are weak on tinted and selected rows |
| `text-link-hover` | Links under the pointer | #0a58ca | #0045aa | 4.61:1 | 6.19:1 | 4.5:1 | `bg-active` | 1.4.3 | Moves with the link color so the change on hover stays visible |
| `text-section` | Section titles | #39a7b9 | #047d8d | 2.7:1 | 4.62:1 | 4.5:1 | `bg-page` | 1.4.3 | Titles are too light for their size |
| `border-control` | Edges of inputs and checkboxes | #d5dce0 | #899093 | 1.32:1 | 3.08:1 | 3:1 | `bg-page` | 1.4.11 | The edge is almost invisible, so the field is hard to find |
| `ring-field` | Ring around the active field | #2671cb at 25% | #2671cb | 1.39:1 | 4.64:1 | 3:1 | `bg-page` | 1.4.11, 2.4.7 | Keyboard users cannot see which field is active |
| `nav-active-text` | Current page in the navigation | #007eff | #046ee0 | 3.68:1 | 4.63:1 | 4.5:1 | `bg-page` | 1.4.3 | The current page name is too light |
| `tab-text` | Tabs that are not selected | #7f8bb5 | #657099 | 3.18:1 | 4.59:1 | 4.5:1 | `bg-subtle` | 1.4.3 | Tab names look disabled |
| `tab-active` | Selected tab | #3c78ff | #2e68ee | 3.75:1 | 4.61:1 | 4.5:1 | `bg-page` | 1.4.3 | The selected name is too light |
| `code-text` | Codes and technical text | #d63384 | #c62077 | 3.83:1 | 4.62:1 | 4.5:1 | `bg-selected` | 1.4.3 | Small text on a tinted page is weak |
| `success-text` | Success text | #198754 | #007a49 | 3.86:1 | 4.61:1 | 4.5:1 | `bg-selected` | 1.4.3 | Weak on tinted, selected or dark rows |
| `toast-success-bg` | Success message | #51a351 | #328534 | 3.13:1 | 4.62:1 | 4.5:1 | `danger-on-action` | 1.4.3 | White text on the green is hard to read |
| `danger-text` | Error and delete text | #dc3545 | #be072d | 3.24:1 | 4.62:1 | 4.5:1 | `bg-active` | 1.4.3 | Weak on menus and tinted rows |
| `warning-solid` | Warning icon and bar | #ffc107 | #aa8003 | 1.39:1 | 3.08:1 | 3:1 | `bg-selected` | 1.4.11 | Yellow almost disappears on white |
| `chart-2` | Second chart color | #fd7e14 | #e87101 | 2.57:1 | 3.09:1 | 3:1 | `bg-surface` | 1.4.11 | The shape is weak on white |
| `chart-4` | Fourth chart color | #20c997 | #00a67b | 2.12:1 | 3.11:1 | 3:1 | `bg-surface` | 1.4.11 | The shape is weak on white |

`text-link-hover` passed on its own. It moved with the link color, so that the change under the pointer stays visible.

## Changes in Azure Dark

| Token | Part | Reference | New | Contrast before | Contrast after | Needs | Weakest on | WCAG | Reason |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `bg-option` | Current option in a list | #3875d7 | #3673d5 | 4.47:1 | 4.59:1 | 4.5:1 | `text-on-option` | 1.4.3 | White text on it is hard to read |
| `text-placeholder` | Example text inside a field | #536078 | #74829b | 2.8:1 | 4.58:1 | 4.5:1 | `bg-surface` | 1.4.3 | The example is too faint |
| `icon-button` | Icon on a pressed button | #8075af | #8277b2 | 2.99:1 | 3.08:1 | 3:1 | `bg-menu-hover` | 1.4.11 | The icon is slightly too dark on the pressed color |
| `border-control` | Edges of inputs and checkboxes | #354151 | #5a6778 | 1.71:1 | 3.09:1 | 3:1 | `bg-surface` | 1.4.11 | The edge is almost invisible, so the field is hard to find |
| `border-focus` | Keyboard focus ring | #0d6efd | #1672ff | 2.95:1 | 3.09:1 | 3:1 | `bg-subtle` | 1.4.11 | The ring is slightly too dark on gray parts |
| `ring-field` | Ring around the active field | #2671cb at 25% | #2671cb | 1.3:1 | 3.85:1 | 3:1 | `bg-page` | 1.4.11, 2.4.7 | Keyboard users cannot see which field is active |
| `accent` | Switches, checked boxes and progress | #0d6efd | #3480fe | 2.55:1 | 3.1:1 | 3:1 | `track` | 1.4.11 | The filled part is weak on dark rows |
| `tab-text` | Tabs that are not selected | #7f8bb5 | #8a97c1 | 3.97:1 | 4.61:1 | 4.5:1 | `bg-subtle` | 1.4.3 | Tab names look disabled |
| `stat-a-bg` | First figure card | #4a68ab | #3d5a9c | 3.73:1 | 4.58:1 | 4.5:1 | `stat-text` | 1.4.3 | White text on the card is weak |
| `stat-b-bg` | Second figure card | #4a95ab | #0d6479 | 2.33:1 | 4.62:1 | 4.5:1 | `stat-text` | 1.4.3 | White text on the card is weak |
| `success-text` | Success text | #198754 | #369c67 | 3.49:1 | 4.6:1 | 4.5:1 | `bg-selected` | 1.4.3 | Weak on tinted, selected or dark rows |
| `toast-success-bg` | Success message | #51a351 | #328534 | 3.13:1 | 4.62:1 | 4.5:1 | `danger-on-action` | 1.4.3 | White text on the green is hard to read |
| `danger-text` | Error and delete text | #dc3545 | #ff6067 | 2.99:1 | 4.59:1 | 4.5:1 | `bg-active` | 1.4.3 | Weak on menus and tinted rows |

All other dark values are the measured ones. A color in Dark that is not in this table equals the reference.

## Limits of Azure Classic

These stay on purpose, because the owner asked for the measured colors without modification. The table shows the weakest place for each color.

| Token | Part | Reference | Contrast | Needs | Weakest on | WCAG | Reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `bg-option` | Current option in a list | #3875d7 | 4.47:1 | 4.5:1 | `text-on-option` | 1.4.3 | White text on it is hard to read |
| `text-placeholder` | Example text inside a field | #777777 | 4.26:1 | 4.5:1 | `bg-page` | 1.4.3 | The example is too faint |
| `text-link` | Links | #0d6efd | 3.22:1 | 4.5:1 | `bg-active` | 1.4.3 | Links are weak on tinted and selected rows |
| `text-section` | Section titles | #39a7b9 | 2.7:1 | 4.5:1 | `bg-page` | 1.4.3 | Titles are too light for their size |
| `border-control` | Edges of inputs and checkboxes | #d5dce0 | 1.32:1 | 3:1 | `bg-page` | 1.4.11 | The edge is almost invisible, so the field is hard to find |
| `ring-field` | Ring around the active field | #2671cb at 25% | 1.39:1 | 3:1 | `bg-page` | 1.4.11, 2.4.7 | Keyboard users cannot see which field is active |
| `nav-active-text` | Current page in the navigation | #007eff | 3.68:1 | 4.5:1 | `bg-page` | 1.4.3 | The current page name is too light |
| `tab-text` | Tabs that are not selected | #7f8bb5 | 3.18:1 | 4.5:1 | `bg-subtle` | 1.4.3 | Tab names look disabled |
| `tab-active` | Selected tab | #3c78ff | 3.75:1 | 4.5:1 | `bg-page` | 1.4.3 | The selected name is too light |
| `code-text` | Codes and technical text | #d63384 | 3.83:1 | 4.5:1 | `bg-selected` | 1.4.3 | Small text on a tinted page is weak |
| `success-text` | Success text | #198754 | 3.86:1 | 4.5:1 | `bg-selected` | 1.4.3 | Weak on tinted, selected or dark rows |
| `toast-success-bg` | Success message | #51a351 | 3.13:1 | 4.5:1 | `danger-on-action` | 1.4.3 | White text on the green is hard to read |
| `danger-text` | Error and delete text | #dc3545 | 3.24:1 | 4.5:1 | `bg-active` | 1.4.3 | Weak on menus and tinted rows |
| `warning-solid` | Warning icon and bar | #ffc107 | 1.39:1 | 3:1 | `bg-selected` | 1.4.11 | Yellow almost disappears on white |
| `chart-2` | Second chart color | #fd7e14 | 2.57:1 | 3:1 | `bg-surface` | 1.4.11 | The shape is weak on white |
| `chart-4` | Fourth chart color | #20c997 | 2.12:1 | 3:1 | `bg-surface` | 1.4.11 | The shape is weak on white |

- People with low vision, and anyone in bright light, can find it hard to see field edges, the active field, placeholder text and links on selected rows.
- An organization that must meet WCAG 2.2 AA should use Accessible or Dark. The theme picker says that some Classic colors have weak contrast.
- Everything except color works the same: names for screen readers, keyboard and structure.

## Not covered

- Disabled controls are exempt from the contrast rules and stay faint.
- Row lines, card edges and the soft edges of messages are decoration and are not held to 3:1.
