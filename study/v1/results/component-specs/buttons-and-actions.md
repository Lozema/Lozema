# Buttons and actions

10 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Icon sits at the inline start; only directional icons flip.
- **Responsive:** Labels may move into a menu when narrow.
- **Accessibility:** Native button, Enter and Space, accessible name.
- **Data:** Action callback and permission.

## LZ-ACT-01 Button

Start an action. Core. Decision: Adapt.

Anatomy: (1) Label (2) icon.

| Topic | Specification |
| --- | --- |
| Variants and states | Primary, secondary, quiet, danger; busy, disabled |
| Properties and data | variant: main, default, quiet, danger; size; icon; busy; disabled |
| Events | click |
| Keyboard | Enter, Space |
| Accessibility | busy sets `aria-busy` and blocks a second click; name stays |
| Direction and language | icon at the inline start |
| Tokens | button-main, button-default, button-danger, control-height |
| Used with | Icons (LZ-FND-04), Spinner (LZ-FBK-07) |
| Example | حفظ / Save |
| Acceptance test | double click sends one request |

## LZ-ACT-02 Icon button

Compact action. Core. Decision: Build.

Anatomy: (1) Icon (2) tooltip.

| Topic | Specification |
| --- | --- |
| Variants and states | Default, toggled, disabled |
| Properties and data | icon, label, pressed, disabled |
| Events | click |
| Keyboard | Enter, Space |
| Accessibility | label required; also shown as tooltip |
| Direction and language | flip follows Icons |
| Tokens | text-secondary, bg-hover, control-height |
| Used with | Tooltip (LZ-OVL-06), Icons (LZ-FND-04) |
| Example | تحديث / Refresh |
| Acceptance test | name is announced; target is 24 px or more, 44 on touch |

## LZ-ACT-03 Button group

Related actions. Core. Decision: Adapt.

Anatomy: (1) Buttons.

| Topic | Specification |
| --- | --- |
| Variants and states | Joined, spaced |
| Properties and data | items, joined |
| Events | click of item |
| Keyboard | Tab to each button |
| Accessibility | group with a label |
| Direction and language | outer corners mirror |
| Tokens | border-default, radius |
| Used with | Button (LZ-ACT-01) |
| Example | تصدير، طباعة / Export, Print |
| Acceptance test | rounded corners are on the outer ends in both directions |

## LZ-ACT-04 Split button

Main action with options. Core. Decision: Adapt.

Anatomy: (1) Button (2) menu.

| Topic | Specification |
| --- | --- |
| Variants and states | Open, disabled |
| Properties and data | label, items, variant |
| Events | click, select |
| Keyboard | Enter runs the main action; Down on the arrow opens |
| Accessibility | two buttons, each named; `aria-haspopup=menu` |
| Direction and language | arrow part at the inline end |
| Tokens | as Button and Menu |
| Used with | Button (LZ-ACT-01), Menu (LZ-OVL-05) |
| Example | حفظ، حفظ وإغلاق / Save, Save and close |
| Acceptance test | menu stays in view at both screen edges |

## LZ-ACT-05 Menu button

Several actions behind one button. Core. Decision: Adapt.

Anatomy: (1) Button (2) menu.

| Topic | Specification |
| --- | --- |
| Variants and states | Open |
| Properties and data | label, items |
| Events | open, select |
| Keyboard | Enter, Space or Down opens at the first item |
| Accessibility | `aria-haspopup`, `aria-expanded` |
| Direction and language | menu aligns to the inline start |
| Tokens | as Button and Menu |
| Used with | Button (LZ-ACT-01), Menu (LZ-OVL-05) |
| Example | المزيد / More |
| Acceptance test | focus returns to the button after Escape |

## LZ-ACT-06 Toggle button

Turn a view option on. Core. Decision: Adapt.

Anatomy: (1) Label (2) icon.

| Topic | Specification |
| --- | --- |
| Variants and states | On, off |
| Properties and data | label, icon, pressed |
| Events | change |
| Keyboard | Enter, Space |
| Accessibility | `aria-pressed`; label does not change with state |
| Direction and language | no change |
| Tokens | bg-selected, text-primary |
| Used with | Icons (LZ-FND-04) |
| Example | إظهار المحذوف / Show deleted |
| Acceptance test | state is clear without color |

## LZ-ACT-07 Segmented control

Choose one of few views. Core. Decision: Adapt.

Anatomy: (1) Segments.

| Topic | Specification |
| --- | --- |
| Variants and states | Selected, disabled |
| Properties and data | name, items(value, text, count, disabled), value, label |
| Events | change |
| Keyboard | arrows move and choose |
| Accessibility | radio group with a label |
| Direction and language | visual arrows, as Tabs |
| Tokens | bg-subtle, bg-surface, border-default |
| Used with | Badge (LZ-FBK-01) |
| Example | قائمة، بطاقات / List, Cards |
| Acceptance test | a segment without text still has a name |

## LZ-ACT-08 Toolbar

Group page or grid actions. Core. Decision: Adapt.

Anatomy: (1) Buttons (2) separator (3) overflow.

| Topic | Specification |
| --- | --- |
| Variants and states | Overflowed |
| Properties and data | items(button, separator, group), label, overflow: menu or wrap |
| Events | action |
| Keyboard | Tab enters once; arrows move |
| Accessibility | toolbar with a label |
| Direction and language | visual arrows; order mirrors |
| Tokens | control-height, space-2 |
| Used with | Button (LZ-ACT-01), Menu button (LZ-ACT-05), Quick search (LZ-GRD-04) |
| Example | طلب جديد، تحديث / New order, Refresh |
| Acceptance test | hidden items appear in the More menu at 390 |

## LZ-ACT-09 Copy button

Copy a value. Core. Decision: Build.

Anatomy: (1) Icon (2) confirmation.

| Topic | Specification |
| --- | --- |
| Variants and states | Copied, failed |
| Properties and data | value, label |
| Events | copied, failed |
| Keyboard | Enter, Space |
| Accessibility | result announced politely |
| Direction and language | copied value keeps its order |
| Tokens | success-text |
| Used with | Icon button (LZ-ACT-02) |
| Example | نسخ رقم الطلب / Copy order number |
| Acceptance test | failure is shown when the clipboard is blocked |

## LZ-ACT-10 Row action menu

Actions for one record. Core. Decision: Build.

Anatomy: (1) Trigger (2) menu.

| Topic | Specification |
| --- | --- |
| Variants and states | Open, danger item |
| Properties and data | record, items(permission, danger) |
| Events | select |
| Keyboard | Enter opens; Escape closes |
| Accessibility | name includes the record, such as Actions for order 11077 |
| Direction and language | menu opens toward the free side |
| Tokens | as Menu |
| Used with | Menu (LZ-OVL-05), Icon button (LZ-ACT-02) |
| Example | تعديل، حذف / Edit, Delete |
| Acceptance test | opening it does not open the row |
