# Feedback and status

12 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Icon at inline start.
- **Responsive:** Full width on phones.
- **Accessibility:** Live region; color is never the only signal.
- **Data:** Message, severity, action.

## LZ-FBK-01 Badge

Show a status or count. Core. Decision: Build.

Anatomy: (1) Text (2) icon.

| Topic | Specification |
| --- | --- |
| Variants and states | Five tones |
| Properties and data | text, tone: neutral, success, warning, danger, info; icon |
| Events | none |
| Keyboard | none |
| Accessibility | text carries the meaning |
| Direction and language | icon at the inline start |
| Tokens | badge tone pairs |
| Used with | Data grid (LZ-GRD-01), Tabs (LZ-NAV-08) |
| Example | مشحون / Shipped |
| Acceptance test | all 5 tones pass 4.5:1 in 3 themes |

## LZ-FBK-02 Status dot

Quiet status. Core. Decision: Build.

Anatomy: (1) Dot (2) text.

| Topic | Specification |
| --- | --- |
| Variants and states | Live |
| Properties and data | text, tone, live |
| Events | none |
| Keyboard | none |
| Accessibility | text required; pulse is decoration |
| Direction and language | dot at the inline start |
| Tokens | tone text colors |
| Used with | Avatar (LZ-LST-04), Item list (LZ-LST-02) |
| Example | متصل / Online |
| Acceptance test | pulse stops with reduced motion |

## LZ-FBK-03 Tag

Label or filter chip. Core. Decision: Build.

Anatomy: (1) Text (2) remove.

| Topic | Specification |
| --- | --- |
| Variants and states | Selected |
| Properties and data | text, removable, selected |
| Events | remove, select |
| Keyboard | Delete or Backspace removes when focused |
| Accessibility | remove button names the tag |
| Direction and language | remove at the inline end |
| Tokens | bg-subtle, border-default |
| Used with | Multi-select (LZ-SEL-07), Quick filters (LZ-GRD-05) |
| Example | جملة × / Wholesale × |
| Acceptance test | focus moves to the next tag after removal |

## LZ-FBK-04 Callout

Message that stays on a page. Core. Decision: Build.

Anatomy: (1) Icon (2) text (3) actions.

| Topic | Specification |
| --- | --- |
| Variants and states | Info, success, warning, danger |
| Properties and data | tone, title, text, actions, closable |
| Events | close, action |
| Keyboard | Tab to actions |
| Accessibility | alert only when it appears after an action |
| Direction and language | icon at the inline start |
| Tokens | tone pairs |
| Used with | Button (LZ-ACT-01), Error summary (LZ-FRM-04) |
| Example | تعذر الحفظ / Could not save |
| Acceptance test | tone is given by icon and title, not only color |

## LZ-FBK-05 Toast

Short result message. Core. Decision: Adapt.

Anatomy: (1) Text (2) action.

| Topic | Specification |
| --- | --- |
| Variants and states | Four tones |
| Properties and data | tone, text, action, duration |
| Events | close, action |
| Keyboard | a shortcut moves focus to it; Escape closes |
| Accessibility | polite; errors assertive; pauses on hover and focus |
| Direction and language | enters from the inline end |
| Tokens | bg-raised, toast layer |
| Used with | Button (LZ-ACT-01) |
| Example | تم الحفظ / Saved |
| Acceptance test | errors stay until closed; no essential action exists only here |

## LZ-FBK-06 Progress bar

Known progress. Core. Decision: Adapt.

Anatomy: (1) Track (2) value.

| Topic | Specification |
| --- | --- |
| Variants and states | Paused, failed |
| Properties and data | value, max, label, state |
| Events | none |
| Keyboard | none |
| Accessibility | progressbar with value text |
| Direction and language | fills from the inline start |
| Tokens | accent, bg-subtle |
| Used with | File upload (LZ-INP-12), Bulk action bar (LZ-GRD-09) |
| Example | 45% من الملفات / 45% of files |
| Acceptance test | announced at steps, not every percent |

## LZ-FBK-07 Spinner

Unknown wait. Core. Decision: Build.

Anatomy: (1) Indicator (2) label.

| Topic | Specification |
| --- | --- |
| Variants and states | Sizes |
| Properties and data | label, size |
| Events | none |
| Keyboard | none |
| Accessibility | status text after 1 second |
| Direction and language | turning direction does not flip |
| Tokens | text-muted, accent |
| Used with | Button (LZ-ACT-01), Combobox (LZ-SEL-06) |
| Example | جارٍ التحميل / Loading |
| Acceptance test | never blocks reading of old content without need |

## LZ-FBK-08 Loading skeleton

Hold space while loading. Core. Decision: Build.

Anatomy: (1) Shapes.

| Topic | Specification |
| --- | --- |
| Variants and states | List, record, card |
| Properties and data | shape: list, record, card; count |
| Events | none |
| Keyboard | none |
| Accessibility | hidden; the region has `aria-busy` |
| Direction and language | shapes start at the inline start |
| Tokens | bg-subtle |
| Used with | Data grid (LZ-GRD-01), Card (LZ-LST-01) |
| Example | list with 5 rows |
| Acceptance test | no layout jump when content arrives |

## LZ-FBK-09 Empty state

Explain missing content. Core. Decision: Build.

Anatomy: (1) Icon (2) title (3) action.

| Topic | Specification |
| --- | --- |
| Variants and states | No data, no results, no access |
| Properties and data | kind: no data, no results, no access; title, text, action |
| Events | action |
| Keyboard | Tab to the action |
| Accessibility | heading and text; no results is announced |
| Direction and language | centered text keeps its direction |
| Tokens | text-secondary, text-muted |
| Used with | Button (LZ-ACT-01), Data grid (LZ-GRD-01) |
| Example | لا توجد نتائج. امسح البحث / No results. Clear search |
| Acceptance test | each kind has its own text and next step |

## LZ-FBK-10 Error page

Explain a failed page. Core. Decision: Build.

Anatomy: (1) Title (2) text (3) action.

| Topic | Specification |
| --- | --- |
| Variants and states | 403, 404, 500, offline |
| Properties and data | code: 403, 404, 500, offline; reference |
| Events | home, retry |
| Keyboard | Tab to actions |
| Accessibility | h1 states the problem; page title matches |
| Direction and language | reference code isolated |
| Tokens | page-title, text-secondary |
| Used with | Button (LZ-ACT-01), Copy button (LZ-ACT-09) |
| Example | الصفحة غير موجودة / Page not found |
| Acceptance test | right HTTP status; no technical details shown |

## LZ-FBK-11 Status history

Recent runs at a glance. Advanced. Decision: Build.

Anatomy: (1) Blocks (2) legend.

- **In scope:** Recent runs as small blocks with a text summary.
- **Not in scope:** Live streaming.
- **States:** Tones.
- **Built from:** Tooltip (LZ-OVL-06).
- **Preview:** shown in the catalog, not interactive.

## LZ-FBK-12 Session timeout notice

Warn before sign-out. Advanced. Decision: Build.

Anatomy: (1) Text (2) countdown.

- **In scope:** Warning with time left and Stay signed in.
- **Not in scope:** Changing server session length.
- **States:** Expired.
- **Built from:** Dialog (LZ-OVL-01).
- **Preview:** shown in the catalog, not interactive.
