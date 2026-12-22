# Lists and records

13 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Content order mirrors; mixed text isolated.
- **Responsive:** Stacks on phones.
- **Accessibility:** List semantics; whole-row links keep inner buttons usable.
- **Data:** Record collection.

## LZ-LST-01 Card

Group related content. Core. Decision: Build.

Anatomy: (1) Header (2) body (3) footer.

| Topic | Specification |
| --- | --- |
| Variants and states | Linked, toned |
| Properties and data | title, href, footer, tone |
| Events | click when linked |
| Keyboard | one Tab stop for the link; inner buttons separate |
| Accessibility | title is a heading at the right level |
| Direction and language | as page |
| Tokens | card tokens |
| Used with | Badge (LZ-FBK-01), Button (LZ-ACT-01) |
| Example | مبيعات الشهر / Sales this month |
| Acceptance test | text can be selected and inner buttons do not open the card |

## LZ-LST-02 Item list

Short list of records. Core. Decision: Build.

Anatomy: (1) Media (2) title (3) value (4) actions.

| Topic | Specification |
| --- | --- |
| Variants and states | Current |
| Properties and data | items(media, title, text, value, actions) |
| Events | open |
| Keyboard | Tab, Enter |
| Accessibility | list; current item marked |
| Direction and language | media at the inline start, value at the end |
| Tokens | border-subtle, bg-hover |
| Used with | Avatar (LZ-LST-04), Badge (LZ-FBK-01), Row action menu (LZ-ACT-10) |
| Example | أحدث الطلبات / Recent orders |
| Acceptance test | a long Arabic name wraps to 2 lines |

## LZ-LST-03 Key-value list

Show record facts. Core. Decision: Build.

Anatomy: (1) Label (2) value.

| Topic | Specification |
| --- | --- |
| Variants and states | Columns, grid |
| Properties and data | items(label, value, hint), columns |
| Events | none |
| Keyboard | none |
| Accessibility | description list |
| Direction and language | codes, phones and email isolated |
| Tokens | text-muted, text-primary |
| Used with | Copy button (LZ-ACT-09), Badge (LZ-FBK-01) |
| Example | الهاتف: +966 11 234 5678 |
| Acceptance test | an empty value shows a dash with a spoken text |

## LZ-LST-04 Avatar

Represent a person or record. Core. Decision: Build.

Anatomy: (1) Image or initials.

| Topic | Specification |
| --- | --- |
| Variants and states | Sizes, status |
| Properties and data | name, image, size, status |
| Events | none |
| Keyboard | none |
| Accessibility | decorative when the name is beside it |
| Direction and language | Arabic initials are not joined into a new word |
| Tokens | bg-subtle, radius full |
| Used with | Person (LZ-LST-05), Status dot (LZ-FBK-02) |
| Example | م س |
| Acceptance test | a failed image falls back to initials |

## LZ-LST-05 Person

Name with avatar. Core. Decision: Build.

Anatomy: (1) Avatar (2) name (3) detail.

| Topic | Specification |
| --- | --- |
| Variants and states | Linked |
| Properties and data | name, detail, avatar, href |
| Events | open |
| Keyboard | Enter when linked |
| Accessibility | one link, one name |
| Direction and language | name isolated in mixed text |
| Tokens | text-primary, text-secondary |
| Used with | Avatar (LZ-LST-04), Hover card (LZ-OVL-08) |
| Example | سارة أحمد / Sara Ahmed |
| Acceptance test | deleted users show their name without a link |

## LZ-LST-06 Activity feed

History of a record. Core. Decision: Build.

Anatomy: (1) Icon (2) text (3) time.

| Topic | Specification |
| --- | --- |
| Variants and states | Grouped by day |
| Properties and data | entries(actor, action, target, time), groupBy |
| Events | load more, open |
| Keyboard | Tab to links and load more |
| Accessibility | list under day headings |
| Direction and language | whole sentences are translated, never joined from parts |
| Tokens | text-secondary, border-subtle |
| Used with | Avatar (LZ-LST-04), Relative time (LZ-DAT-09), Value change (LZ-LST-08) |
| Example | غيّرت سارة الحالة / Sara changed the status |
| Acceptance test | the sentence is right for male, female and unknown actors |

## LZ-LST-07 Comment thread

Discuss a record. Advanced. Decision: Build.

Anatomy: (1) Comment (2) reply (3) editor.

- **In scope:** Comments, replies, edit own, mention a user.
- **Not in scope:** Reactions, chat.
- **States:** Read-only.
- **Built from:** Text area (LZ-INP-02), Avatar (LZ-LST-04), Relative time (LZ-DAT-09).
- **Preview:** shown in the catalog, not interactive.

## LZ-LST-08 Value change

Show old and new value. Core. Decision: Build.

Anatomy: (1) Old (2) arrow (3) new.

| Topic | Specification |
| --- | --- |
| Variants and states | Added, removed |
| Properties and data | field, before, after, type |
| Events | none |
| Keyboard | none |
| Accessibility | says From and To in text |
| Direction and language | arrow flips; each value isolated |
| Tokens | danger-bg, success-bg |
| Used with | Audit log page (LZ-ADM-09) |
| Example | من "جديد" إلى "مشحون" / From New to Shipped |
| Acceptance test | added and removed are clear without color |

## LZ-LST-09 Status tracker

Steps a record passes. Core. Decision: Build.

Anatomy: (1) Steps (2) dates.

| Topic | Specification |
| --- | --- |
| Variants and states | Done, late |
| Properties and data | steps(label, date, state) |
| Events | none |
| Keyboard | none |
| Accessibility | ordered list; current step marked |
| Direction and language | runs from the inline start |
| Tokens | success-text, accent, text-muted |
| Used with | Badge (LZ-FBK-01) |
| Example | تم الطلب، الشحن، التسليم / Ordered, Shipped, Delivered |
| Acceptance test | stacks vertically at 390 |

## LZ-LST-10 Tree view

Browse a hierarchy. Advanced. Decision: Build.

Anatomy: (1) Node (2) toggle.

- **In scope:** Expand, select, load on demand, full tree keys.
- **Not in scope:** Reordering by dragging only.
- **States:** Selected.
- **Built from:** Icons (LZ-FND-04).
- **Preview:** shown in the catalog, not interactive.

## LZ-LST-11 Accordion

Show and hide sections. Core. Decision: Build.

Anatomy: (1) Header (2) panel.

| Topic | Specification |
| --- | --- |
| Variants and states | Open |
| Properties and data | items, multiple, open |
| Events | toggle |
| Keyboard | Enter, Space; Tab between headers |
| Accessibility | button inside a heading; `aria-expanded` |
| Direction and language | chevron flips |
| Tokens | border-subtle, bg-hover |
| Used with | Form section (LZ-FRM-02) |
| Example | أسئلة شائعة / Common questions |
| Acceptance test | content is found by the browser search where supported |

## LZ-LST-12 Carousel

Browse images. Deferred. Decision: Build.

Anatomy: (1) Slides (2) controls.

- **In scope:** Manual image browsing with visible controls.
- **Not in scope:** Automatic movement.
- **States:** Current.
- **Built from:** Image viewer (LZ-OVL-11).
- **Preview:** specification only.

## LZ-LST-13 Kanban board

Move work between stages. Deferred. Decision: Build.

Anatomy: (1) Columns (2) cards.

- **In scope:** Columns by status, move by menu or dragging.
- **Not in scope:** Swimlanes, limits.
- **States:** Dragging.
- **Built from:** Card (LZ-LST-01), Menu (LZ-OVL-05).
- **Preview:** specification only.
