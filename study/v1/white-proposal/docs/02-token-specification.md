# Lozema White, design token specification

Status on 22 December 2026. Nothing is approved: not the visual proposal, not production, not the Design Freeze, not White as the default. Nothing was changed in the repository, in preview P3 or in production.

Generated from the stylesheet of the proposal. `02-tokens-lozema-white.json` holds the same values for tools.

## Your decisions as values

| Decision | Value |
|---|---|
| D1 | Field borders #8A8A8A |
| D2 | Main button #171717 with #FAFAFA text. Blue #0057DB for links, #0065FF for selection and focus |
| D3 | Poppins, then IBM Plex Sans Arabic, then the device font |
| D4 | `azure-accessible` stays the default. White is planned only, behind its own gate |
| D5 | Arabic charts run right to left, with dates and direction |
| D6 | Rows scroll inside the table on a desktop, the page scrolls on small screens |
| D7 | Icons only from 992 to 1199px, search 364px |
| D8 | Glow #0065FF at 5%, 620 × 260px, end at 72%, mirrored |
| D9 | Activity chart closed at first, choice remembered |

## Layers

1. **Primitives** hold raw values. No component uses them.
2. **Theme values** give each role a value. A theme is one block, chosen by `data-lz-theme`.
3. **Shared values** such as text sizes, small corners, the dark layer behind a dialog and layer order are the same in every theme. This round moved the last loose colors, corners and text sizes there.

Components never name a theme, and pages have no styles of their own.

## Primitives

| Name | Value |
|---|---|
| `white` | #FFFFFF |
| `gray-50` | #FAFAFA |
| `gray-75` | #F7F7F7 |
| `gray-100` | #F3F3F3 |
| `gray-150` | #EBEBEB |
| `gray-200` | #E5E5E5 |
| `gray-300` | #C9C9C9 |
| `gray-400` | #B2B2B2 |
| `gray-500` | #8A8A8A |
| `gray-600` | #6E6E6E |
| `gray-700` | #4F4F4F |
| `gray-800` | #313131 |
| `gray-900` | #171717 |
| `w-blue-50` | #E0EDFF |
| `w-blue-100` | #D6E6FF |
| `w-blue-200` | #C2DAFF |
| `w-blue-500` | #0065FF |
| `w-blue-600` | #0057DB |
| `w-blue-700` | #1550B7 |
| `w-green-50` | #D1E7DD |
| `w-green-200` | #A3CFBB |
| `w-green-600` | #007A49 |
| `w-green-900` | #0A3622 |
| `w-red-50` | #F8D7DA |
| `w-red-200` | #F1AEB5 |
| `w-red-600` | #BE072D |
| `w-red-700` | #9B0525 |
| `w-red-900` | #58151C |
| `w-amber-50` | #FFF3CD |
| `w-amber-200` | #FFE69C |
| `w-amber-800` | #664D03 |
| `w-cyan-50` | #CFF4FC |
| `w-cyan-200` | #9EEAF9 |
| `w-cyan-800` | #055160 |

## Theme values

### Surfaces and text

| Token | White | Azure Accessible now |
|---|---|---|
| `bg-page` | #fafafa | #f6fafc |
| `bg-surface` | #ffffff | #ffffff |
| `bg-raised` | #ffffff | #ffffff |
| `bg-field` | #ffffff | #ffffff |
| `bg-menu` | #fafafa | #f6fafc |
| `bg-subtle` | #f7f7f7 | #f8f9fa |
| `bg-hover` | #e5e5e5 | #e4f0fb |
| `bg-menu-hover` | #e5e5e5 | #a4c9fc |
| `bg-option` | #e5e5e5 | #3673d5 |
| `text-on-option` | #171717 | #ffffff |
| `bg-search-option` | #e0edff | #cfe2ff |
| `bg-selected` | #e0edff | #e2eeff |
| `bg-active` | #c2daff | #c5dcff |
| `bg-disabled` | #f7f7f7 | #f3f3f3 |
| `text-primary` | #171717 | #000000 |
| `text-field` | #171717 | #000000 |
| `text-secondary` | #4f4f4f | rgb(33 37 41/0.749) |
| `text-muted` | #6e6e6e | rgb(33 37 41/0.749) |
| `text-placeholder` | #6e6e6e | #727272 |
| `text-disabled` | #6e6e6e | #606570 |
| `text-link` | #0057db | #0057d1 |
| `text-link-hover` | #1550b7 | #0045aa |
| `text-on-action` | #fafafa | #ffffff |
| `text-section` | #171717 | #047d8d |
| `bg-picked` | #0065ff | #0d6efd |
| `bg-menu-checked` | #e0edff | #0d6efd |
| `text-menu-checked` | #171717 | #ffffff |
| `bg-mark` | #d6e6ff | #e2eeff |
| `grid-head-bg` | #f7f7f7 | #f8f8f9 |
| `grid-head-text` | #4f4f4f | #4d5865 |
| `grid-foot-bg` | #f7f7f7 | #f8f8f9 |
| `grid-alt` | #ffffff | #f3f7fa |
| `grid-row-hover` | #f3f3f3 | #f3f7fa |
| `grid-group` | #f3f3f3 | #e5eef4 |
| `grid-line` | #ebebeb | rgb(53 68 78/0.102) |
| `tab-text` | #4f4f4f | #657099 |
| `tab-active` | #171717 | #2e68ee |
| `tab-line` | #0065ff | #2e68ee |
| `track` | #e5e5e5 | #e9ecef |
| `code-text` | #4f4f4f | #c62077 |

### Borders and focus

| Token | White | Azure Accessible now |
|---|---|---|
| `border-subtle` | #ebebeb | #e8e9ea |
| `border-default` | #c9c9c9 | #d5dce0 |
| `border-control` | #8a8a8a | #899093 |
| `border-control-hover` | #6e6e6e | rgb(33 37 41/0.749) |
| `border-menu` | #c9c9c9 | rgb(0 0 0/0.176) |
| `border-focus` | #0065ff | #0d6efd |
| `field-focus-edge` | #0065ff | #899093 |
| `ring-field` | #0065ff | #2671cb |
| `disabled-bg` | #ebebeb | #f3f3f3 |
| `disabled-border` | #c9c9c9 | #d5dce0 |
| `mark-edge` | transparent | rgb(0 0 0/0) |
| `check-size` | 20px | 18px |
| `ring-width` | 2px | 2px |

### Actions and accents

| Token | White | Azure Accessible now |
|---|---|---|
| `action-bg` | #171717 | #0d6efd |
| `action-bg-hover` | #313131 | #0b5ed7 |
| `accent` | #0065ff | #0d6efd |
| `danger-on-bg` | #58151c | #58151c |
| `danger-action-bg` | #be072d | #dc3545 |
| `danger-action-hover` | #9b0525 | #bb2d3b |
| `danger-on-action` | #fafafa | #ffffff |

### Shell and navigation

| Token | White | Azure Accessible now |
|---|---|---|
| `icon-button` | #6e6e6e | #4a4a8e |
| `header-bg` | #fafafa | #005fb1 |
| `header-text` | #171717 | #ffffff |
| `header-icon` | #6e6e6e | #bde8fd |
| `header-hover` | #e5e5e5 | rgb(255 255 255/0.122) |
| `header-edge` | #ebebeb | transparent |
| `header-focus` | #0065ff | #ffffff |
| `rail-active-bg` | #d6e6ff | rgb(255 255 255/0.122) |
| `rail-active-icon` | #1550b7 | #ffffff |
| `rail-line` | #c9c9c9 | rgb(255 255 255/0.122) |
| `nav-bg` | #ffffff | #ffffff |
| `nav-text` | #4f4f4f | #2d3542 |
| `nav-icon` | #6e6e6e | #0c6190 |
| `nav-active-bg` | #d6e6ff | transparent |
| `nav-active-text` | #171717 | #046ee0 |
| `nav-active-icon` | #1550b7 | #007eff |
| `nav-hover-bg` | #e5e5e5 | transparent |
| `nav-hover-text` | #171717 | #046ee0 |
| `nav-hover-icon` | #171717 | #007eff |
| `nav-section` | #4f4f4f | #047d8d |
| `nav-active-weight` | 600 | 700 |
| `nav-section-size` | .8125rem | 0.75rem |
| `nav-section-case` | none | uppercase |
| `icon-header` | 20px | 1.15em |
| `icon-nav` | 18px | 1.15em |
| `icon-nav-stroke` | 2 | 1.8 |
| `notes-width` | 400px | 360px |

### Status

| Token | White | Azure Accessible now |
|---|---|---|
| `success-text` | #007a49 | #007a49 |
| `success-bg` | #d1e7dd | #d1e7dd |
| `success-on-bg` | #0a3622 | #0a3622 |
| `success-edge` | #a3cfbb | #a3cfbb |
| `success-solid` | #007a49 | #198754 |
| `toast-success-bg` | #007a49 | #328534 |
| `toast-danger-bg` | #be072d | #bd362f |
| `danger-text` | #be072d | #be072d |
| `danger-bg` | #f8d7da | #f8d7da |
| `danger-edge` | #f1aeb5 | #f1aeb5 |
| `danger-field` | #be072d | #dc3545 |
| `warning-text` | #664d03 | #664d03 |
| `warning-solid` | #aa8003 | #aa8003 |
| `warning-bg` | #fff3cd | #fff3cd |
| `warning-on-bg` | #664d03 | #664d03 |
| `warning-edge` | #ffe69c | #ffe69c |
| `info-text` | #055160 | #055160 |
| `info-solid` | #055160 | #0dcaf0 |
| `info-bg` | #cff4fc | #cff4fc |
| `info-on-bg` | #055160 | #055160 |
| `info-edge` | #9eeaf9 | #9eeaf9 |
| `neutral-bg` | #ebebeb | #e9eaea |
| `neutral-on-bg` | #313131 | rgb(8 10 12/0.843) |

### Dashboard and charts

| Token | White | Azure Accessible now |
|---|---|---|
| `stat-a-bg` | #ffffff | #dbe9ff |
| `stat-b-bg` | #ffffff | #ddede5 |
| `stat-text` | #171717 | #000000 |
| `stat-mark` | #0065ff | #000000 |
| `stat-soft` | #4f4f4f | #000000 |
| `stat-up` | #007a49 | #000000 |
| `stat-down` | #be072d | #000000 |
| `stat-link` | #0057db | #000000 |
| `chart-1` | #0065ff | #0d6efd |
| `chart-2` | #d9620a | #e87101 |
| `chart-3` | #00876a | #6f42c1 |
| `chart-4` | #9333c7 | #00a67b |
| `chart-5` | #b8860b | #d63384 |

### Shape, type, depth and glow

| Token | White | Azure Accessible now |
|---|---|---|
| `radius-sm` | 4px | 3.5px |
| `radius-md` | 6px | 5.25px |
| `radius-lg` | 10px | 7px |
| `radius-dialog` | 10px | 7px |
| `shadow-card` | 0 1px 2px rgb(16 24 40/.06),0 2px 8px -2px rgb(16 24 40/.06) | 0 2px 4px rgb(53 65 76/.03) |
| `shadow` | 0 2px 6px -1px rgb(16 24 40/.06),0 14px 36px -8px rgb(16 24 40/.16) | 0 4px 5px rgb(0 0 0/.15) |
| `shadow-panel` | 0 7px 14px rgb(0 0 0/.15) | 0 4px 5px rgb(0 0 0/.15) |
| `shadow-dialog` | 0 6px 12px -4px rgb(16 24 40/.1),0 28px 72px -12px rgb(16 24 40/.16) | 0 0 6px 3px rgb(0 0 0/.1) |
| `glow-color` | rgb(0 101 255/.05) | none |
| `glow-width` | 620px | none |
| `glow-height` | 260px | none |
| `glow-end` | 72% | none |
| `page-glow` | radial-gradient(620px 260px at ? 0,rgb(0 101 255/.05),transparent 72%) | none |


## Contrast, read from the browser

| Pair | Contrast | Needed |
|---|---|---|
| text-primary on bg-page | 17.18 | 4.5:1 |
| text-secondary on bg-surface | 8.19 | 4.5:1 |
| text-muted on bg-page | 4.89 | 4.5:1 |
| text-muted on grid-row-hover | 4.6 | 4.5:1 |
| text-secondary on bg-active | 5.76 | 4.5:1 |
| text-link-hover on bg-active | 5.16 | 4.5:1 |
| text-link on bg-surface | 6.2 | 4.5:1 |
| text-on-action on action-bg | 17.18 | 4.5:1 |
| nav-active-text on nav-active-bg | 14.19 | 4.5:1 |
| nav-active-icon on nav-active-bg | 5.81 | 3:1 |
| border-control on bg-surface | 3.45 | 3:1 |
| ring-field on bg-surface | 4.88 | 3:1 |
| success-on-bg on success-bg | 10.35 | 4.5:1 |
| danger-on-bg on danger-bg | 10.22 | 4.5:1 |
| warning-on-bg on warning-bg | 7.21 | 4.5:1 |
| info-on-bg on info-bg | 7.65 | 4.5:1 |
| chart-1 on bg-surface | 4.88 | 3:1 |

