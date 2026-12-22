# Selection

13 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Popup aligns to inline start; Arabic search ignores letter variants.
- **Responsive:** Popup becomes full-width sheet on phones.
- **Accessibility:** Combobox or group semantics, arrow keys, type-ahead.
- **Data:** Options, paging, search service.

## LZ-SEL-01 Checkbox

Turn items on. Core. Decision: Adapt.

Anatomy: (1) Box (2) label.

| Topic | Specification |
| --- | --- |
| Variants and states | Mixed, disabled, invalid |
| Properties and data | checked, mixed, disabled |
| Events | change |
| Keyboard | Space |
| Accessibility | native checkbox; mixed is announced |
| Direction and language | box at the inline start |
| Tokens | border-control, accent |
| Used with | Form field (LZ-FRM-01) |
| Example | نشط / Active |
| Acceptance test | the label is clickable and 24 px high or more |

## LZ-SEL-02 Checkbox group

Choose several. Core. Decision: Adapt.

Anatomy: (1) Legend (2) boxes.

| Topic | Specification |
| --- | --- |
| Variants and states | Select all |
| Properties and data | items, values, selectAll |
| Events | change |
| Keyboard | Tab to each; Space |
| Accessibility | fieldset and legend |
| Direction and language | as Checkbox |
| Tokens | as Checkbox |
| Used with | Checkbox (LZ-SEL-01) |
| Example | أيام العمل / Working days |
| Acceptance test | select all shows mixed when some are chosen |

## LZ-SEL-03 Radio group

Choose one. Core. Decision: Adapt.

Anatomy: (1) Legend (2) options.

| Topic | Specification |
| --- | --- |
| Variants and states | Disabled, invalid |
| Properties and data | items, value |
| Events | change |
| Keyboard | arrows move and choose |
| Accessibility | fieldset and legend |
| Direction and language | Left and Right follow the visual order |
| Tokens | border-control, accent |
| Used with | Form field (LZ-FRM-01) |
| Example | نوع العميل / Customer type |
| Acceptance test | one Tab stop for the group |

## LZ-SEL-04 Switch

Instant on or off. Core. Decision: Adapt.

Anatomy: (1) Track (2) label.

| Topic | Specification |
| --- | --- |
| Variants and states | On, off, busy |
| Properties and data | checked, busy |
| Events | change |
| Keyboard | Space |
| Accessibility | switch role; label states the thing, not On or Off |
| Direction and language | thumb starts at the inline start |
| Tokens | accent, border-control |
| Used with | Setting row (LZ-FRM-06) |
| Example | تفعيل الإشعارات / Enable notices |
| Acceptance test | returns to its old state if saving fails |

## LZ-SEL-05 Select

Choose from a short list. Core. Decision: Adapt.

Anatomy: (1) Trigger (2) list.

| Topic | Specification |
| --- | --- |
| Variants and states | Open, invalid |
| Properties and data | items, value, placeholder |
| Events | change, open, close |
| Keyboard | Enter, Space or Down opens; letters jump; Escape closes |
| Accessibility | combobox with listbox |
| Direction and language | arrow at the inline end |
| Tokens | input tokens, bg-raised, bg-selected |
| Used with | Form field (LZ-FRM-01) |
| Example | الحالة / Status |
| Acceptance test | a value of 60 letters does not widen the field |

## LZ-SEL-06 Combobox

Search and choose. Core. Decision: Adapt.

Anatomy: (1) Input (2) list (3) clear.

| Topic | Specification |
| --- | --- |
| Variants and states | Loading, no results |
| Properties and data | items or service, value, minLength, clearable |
| Events | search, change, load |
| Keyboard | typing filters; arrows; Enter chooses; Escape closes |
| Accessibility | `aria-expanded`, `aria-controls`, `aria-activedescendant`; result count announced |
| Direction and language | matching ignores أ إ آ ا, ى ي, ة ه, marks and tatweel |
| Tokens | as Select |
| Used with | Select (LZ-SEL-05), Spinner (LZ-FBK-07), Empty state (LZ-FBK-09) |
| Example | ابحث عن عميل / Find a customer |
| Acceptance test | احمد finds أحمد; مدرسه finds مدرسة; علي finds على |

## LZ-SEL-07 Multi-select

Search and choose several. Core. Decision: Adapt.

Anatomy: (1) Tags (2) list.

| Topic | Specification |
| --- | --- |
| Variants and states | Count summary |
| Properties and data | as Combobox, plus values, maxShown |
| Events | add, remove, change |
| Keyboard | as Combobox; Backspace removes the last tag |
| Accessibility | each tag has a named remove button |
| Direction and language | tags flow from the inline start |
| Tokens | as Select, Tag tokens |
| Used with | Combobox (LZ-SEL-06), Tag (LZ-FBK-03) |
| Example | التصنيفات / Categories |
| Acceptance test | 20 values collapse to a count |

## LZ-SEL-08 Lookup with quick create

Choose or add a related record. Core. Decision: Reuse.

Anatomy: (1) Combobox (2) add button.

| Topic | Specification |
| --- | --- |
| Variants and states | Creating |
| Properties and data | lookup, value, canCreate, dialog |
| Events | change, created |
| Keyboard | as Combobox; add button is a Tab stop |
| Accessibility | button is named Add customer, not Add |
| Direction and language | as Combobox |
| Tokens | as Select |
| Used with | Combobox (LZ-SEL-06), Dialog (LZ-OVL-01) |
| Example | عميل جديد / New customer |
| Acceptance test | the new record is chosen and focus returns to the field |

## LZ-SEL-09 Selectable cards

Choose from rich options. Core. Decision: Build.

Anatomy: (1) Cards.

| Topic | Specification |
| --- | --- |
| Variants and states | Single, multiple |
| Properties and data | items(title, text, icon), multiple, value |
| Events | change |
| Keyboard | as Radio or Checkbox group |
| Accessibility | native inputs inside labels |
| Direction and language | icon at the inline start |
| Tokens | border-default, bg-selected, accent |
| Used with | Card (LZ-LST-01) |
| Example | تصدير الصفحة أو الكل / Export page or all |
| Acceptance test | selection shows a mark as well as color |

## LZ-SEL-10 Record picker dialog

Choose many records from a grid. Core. Decision: Build.

Anatomy: (1) Dialog (2) grid (3) selection.

| Topic | Specification |
| --- | --- |
| Variants and states | Empty, selected |
| Properties and data | service, columns, multiple, excluded |
| Events | confirm, cancel |
| Keyboard | as Dialog and Data grid |
| Accessibility | title says what is being chosen; count announced |
| Direction and language | as Data grid |
| Tokens | as Dialog |
| Used with | Dialog (LZ-OVL-01), Data grid (LZ-GRD-01), Row selection (LZ-GRD-08) |
| Example | اختر المنتجات / Choose products |
| Acceptance test | selection survives paging and search |

## LZ-SEL-11 Tree select

Choose in a hierarchy. Advanced. Decision: Adapt.

Anatomy: (1) Field (2) tree.

- **In scope:** One or many choices in a tree with search.
- **Not in scope:** Editing the tree.
- **States:** Expanded.
- **Built from:** Combobox (LZ-SEL-06), Tree view (LZ-LST-10).
- **Preview:** shown in the catalog, not interactive.

## LZ-SEL-12 Transfer list

Move items between lists. Advanced. Decision: Build.

Anatomy: (1) Two lists (2) buttons.

- **In scope:** Move items by button and keyboard between two filtered lists.
- **Not in scope:** Dragging as the only way.
- **States:** Filtered.
- **Built from:** Checkbox group (LZ-SEL-02), Quick search (LZ-GRD-04).
- **Preview:** shown in the catalog, not interactive.

## LZ-SEL-13 Tag input

Enter free tags. Advanced. Decision: Build.

Anatomy: (1) Tags (2) input.

- **In scope:** Free tags with duplicates refused and suggestions.
- **Not in scope:** Tag management page.
- **States:** Duplicate.
- **Built from:** Tag (LZ-FBK-03), Combobox (LZ-SEL-06).
- **Preview:** shown in the catalog, not interactive.
