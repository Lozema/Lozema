# Foundations

10 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Direction-neutral values; Arabic type metrics tested.
- **Responsive:** Values adapt by breakpoint and density.
- **Accessibility:** Contrast and visible focus meet WCAG 2.2 AA.
- **Data:** None.

## LZ-FND-01 Color tokens

Name every color by role. Core. Decision: Build.

Anatomy: (1) Primitive (2) semantic (3) component.

| Topic | Specification |
| --- | --- |
| Variants and states | Light, dark, high contrast |
| Properties and data | names from design-tokens.json |
| Events | theme change |
| Keyboard | none |
| Accessibility | not applicable |
| Direction and language | same values in both directions |
| Tokens | all semantic color tokens |
| Used with | every component |
| Example | `background: var(--lozema-bg-surface)` |
| Acceptance test | every pair in the contrast table passes in 3 themes |

## LZ-FND-02 Typography

Text styles for Arabic and Latin. Core. Decision: Build.

Anatomy: (1) Family (2) size (3) line height (4) weight.

| Topic | Specification |
| --- | --- |
| Variants and states | Title, body, caption, code |
| Properties and data | style: caption, body, body-strong, section, dialog-title, page-title, figure, code |
| Events | none |
| Keyboard | none |
| Accessibility | real heading levels, never size alone |
| Direction and language | Arabic line heights apply when the text language is Arabic; no letter spacing |
| Tokens | typography tokens, text-primary, text-secondary |
| Used with | every text |
| Example | عنوان الصفحة / Page title |
| Acceptance test | Arabic marks are not clipped at 200% text zoom |

## LZ-FND-03 Spacing and sizing

One scale for gaps and heights. Core. Decision: Build.

Anatomy: (1) Scale steps.

| Topic | Specification |
| --- | --- |
| Variants and states | Compact, regular, touch |
| Properties and data | step 0 to 12; density: compact, regular, touch |
| Events | density change |
| Keyboard | none |
| Accessibility | targets stay at 24 px or more |
| Direction and language | only inline and block names |
| Tokens | space, density tokens |
| Used with | every component |
| Example | `gap: var(--lozema-space-3)` |
| Acceptance test | no text is cut when density changes |

## LZ-FND-04 Icons

Consistent original or licensed icon set. Core. Decision: Build.

Anatomy: (1) Glyph (2) size (3) label.

| Topic | Specification |
| --- | --- |
| Variants and states | Directional and neutral |
| Properties and data | name, size 16/20/24, label, flip |
| Events | none |
| Keyboard | none |
| Accessibility | hidden from readers unless it has a label |
| Direction and language | arrows, back, next and chevrons flip; clock, check, logo do not |
| Tokens | current text color |
| Used with | Button (LZ-ACT-01), Badge (LZ-FBK-01), Callout (LZ-FBK-04) |
| Example | سهم الرجوع / Back arrow |
| Acceptance test | the flip list renders mirrored in Arabic only |

## LZ-FND-05 Elevation and borders

Depth and separation. Core. Decision: Build.

Anatomy: (1) Shadow (2) border (3) radius.

| Topic | Specification |
| --- | --- |
| Variants and states | Flat, raised, overlay |
| Properties and data | level: flat, raised, overlay; radius: sm, md, lg, full |
| Events | none |
| Keyboard | none |
| Accessibility | never the only separator in high contrast; a border is added |
| Direction and language | vertical shadows only |
| Tokens | border-subtle, border-default, radius |
| Used with | Card (LZ-LST-01), Menu (LZ-OVL-05), Dialog (LZ-OVL-01) |
| Example | raised menu over a page |
| Acceptance test | edges stay visible in high contrast |

## LZ-FND-06 Motion

Timing of changes. Core. Decision: Build.

Anatomy: (1) Duration (2) easing.

| Topic | Specification |
| --- | --- |
| Variants and states | Normal, reduced |
| Properties and data | duration: fast, base, slow |
| Events | none |
| Keyboard | none |
| Accessibility | durations become 0 with reduced motion |
| Direction and language | slides start at the correct inline side |
| Tokens | motion tokens |
| Used with | Side panel (LZ-OVL-03), Dialog (LZ-OVL-01), Toast (LZ-FBK-05) |
| Example | drawer opens in 200 ms |
| Acceptance test | nothing moves with reduced motion on |

## LZ-FND-07 Layout grid

Page columns and breakpoints. Core. Decision: Adapt.

Anatomy: (1) Columns (2) gaps (3) container.

| Topic | Specification |
| --- | --- |
| Variants and states | Fluid, fixed |
| Properties and data | columns 1 to 12, gap, container |
| Events | none |
| Keyboard | none |
| Accessibility | reading order equals source order |
| Direction and language | first column starts at the inline start |
| Tokens | space, breakpoint |
| Used with | App shell (LZ-NAV-01), Property form (LZ-FRM-03) |
| Example | main 8, summary 4 |
| Acceptance test | one column at 390 with no page overflow |

## LZ-FND-08 Theme provider

Apply theme, density and direction. Core. Decision: Adapt.

Anatomy: (1) Root attributes.

| Topic | Specification |
| --- | --- |
| Variants and states | Light, dark, system |
| Properties and data | theme: light, dark, contrast, system; density; dir; lang |
| Events | themechange, languagechange |
| Keyboard | none |
| Accessibility | sets `lang` and `dir` on the root before first paint |
| Direction and language | Arabic and rtl are the default |
| Tokens | all |
| Used with | App shell (LZ-NAV-01) |
| Example | `<html lang="ar" dir="rtl" data-theme="light">` |
| Acceptance test | no flash of the wrong theme or direction on reload |

## LZ-FND-09 Focus ring

Visible keyboard focus. Core. Decision: Adapt.

Anatomy: (1) Outline (2) offset.

| Topic | Specification |
| --- | --- |
| Variants and states | Default, on dark, inset |
| Properties and data | inset, offset |
| Events | none |
| Keyboard | appears for keyboard focus only |
| Accessibility | 3:1 against its background; never removed |
| Direction and language | same on all sides |
| Tokens | border-focus, focus-ring |
| Used with | every interactive part |
| Example | ring around حفظ / Save |
| Acceptance test | every tab stop shows the ring in 3 themes |

## LZ-FND-10 Print styles

Readable printed pages. Advanced. Decision: Adapt.

Anatomy: (1) Print rules.

- **In scope:** Printed grid and record pages without navigation, in both directions.
- **Not in scope:** Report design.
- **States:** Grid, record.
- **Built from:** List page (LZ-ADM-02), Record page (LZ-ADM-03).
- **Preview:** shown in the catalog, not interactive.
