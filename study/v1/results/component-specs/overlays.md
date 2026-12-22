# Overlays

11 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Opens from the correct inline side.
- **Responsive:** Large overlays fill the phone screen.
- **Accessibility:** Focus trapped where modal, Escape closes, focus returns.
- **Data:** Open state and result.

## LZ-OVL-01 Dialog

Focused task over the page. Core. Decision: Adapt.

Anatomy: (1) Title (2) body (3) footer.

| Topic | Specification |
| --- | --- |
| Variants and states | Sizes, unsaved |
| Properties and data | title, size: sm, md, lg; dirty, closeOnEscape |
| Events | open, close(result) |
| Keyboard | Tab stays inside; Escape closes; asks first when dirty |
| Accessibility | dialog, modal, named by its title; focus returns |
| Direction and language | close button at the inline end |
| Tokens | dialog tokens, dialog layer |
| Used with | Button (LZ-ACT-01), Form section (LZ-FRM-02) |
| Example | تعديل التصنيف / Edit category |
| Acceptance test | fills the screen at 390; the title is announced on opening |

## LZ-OVL-02 Confirmation dialog

Confirm a risky step. Core. Decision: Adapt.

Anatomy: (1) Question (2) buttons.

| Topic | Specification |
| --- | --- |
| Variants and states | Danger |
| Properties and data | title, text, confirmLabel, danger |
| Events | confirm, cancel |
| Keyboard | focus starts on Cancel for danger |
| Accessibility | alertdialog; text linked as description |
| Direction and language | button order: main action at the inline start of the group |
| Tokens | as Dialog, button-danger |
| Used with | Dialog (LZ-OVL-01) |
| Example | حذف الطلب 11077؟ حذف، إلغاء / Delete order 11077? Delete, Cancel |
| Acceptance test | buttons name the action, never Yes or No |

## LZ-OVL-03 Side panel

Details beside the page. Core. Decision: Build.

Anatomy: (1) Title (2) body (3) footer.

| Topic | Specification |
| --- | --- |
| Variants and states | Pinned |
| Properties and data | title, width, pinned, modal |
| Events | open, close, pin |
| Keyboard | Escape closes; F6 moves between page and panel |
| Accessibility | modal: dialog; pinned: complementary region |
| Direction and language | opens from the inline end |
| Tokens | bg-raised, drawer layer |
| Used with | Button (LZ-ACT-01), Key-value list (LZ-LST-03) |
| Example | تفاصيل العميل / Customer details |
| Acceptance test | becomes full width at 390 |

## LZ-OVL-04 Record panel

Open a record in the shell. Core. Decision: Adapt.

Anatomy: (1) Header (2) form (3) side summary.

| Topic | Specification |
| --- | --- |
| Variants and states | New, edit, read-only |
| Properties and data | entity, id, readOnly, sections, side |
| Events | save, delete, close, navigate |
| Keyboard | Ctrl or Command S saves; Escape closes with the dirty check |
| Accessibility | h1 is the record name; address changes so Back works |
| Direction and language | summary at the inline end; next and previous icons flip |
| Tokens | bg-surface, border-subtle |
| Used with | Property form (LZ-FRM-03), Save bar (LZ-FRM-05), Tabs (LZ-NAV-08) |
| Example | الطلب 11077 / Order 11077 |
| Acceptance test | opening the address directly shows the same record |

## LZ-OVL-05 Menu

List of actions. Core. Decision: Adapt.

Anatomy: (1) Items (2) separator.

| Topic | Specification |
| --- | --- |
| Variants and states | Nested, checked |
| Properties and data | items(text, icon, shortcut, danger, checked, children) |
| Events | select, close |
| Keyboard | Down, Up, Home, End, letters; Escape; arrow toward the submenu opens it |
| Accessibility | menu and menuitem roles |
| Direction and language | submenus open to the left in Arabic, with Left arrow |
| Tokens | bg-raised, menu-item, popover layer |
| Used with | Icons (LZ-FND-04) |
| Example | تعديل، نسخ، حذف / Edit, Copy, Delete |
| Acceptance test | flips when there is no room; stays in the window |

## LZ-OVL-06 Tooltip

Explain a control. Core. Decision: Build.

Anatomy: (1) Text.

| Topic | Specification |
| --- | --- |
| Variants and states | Hover, focus |
| Properties and data | text, side, delay |
| Events | none |
| Keyboard | shows on focus; Escape hides |
| Accessibility | `aria-describedby`, or the name for icon buttons |
| Direction and language | side uses inline names |
| Tokens | bg-raised, caption |
| Used with | Icon button (LZ-ACT-02) |
| Example | تحديث القائمة / Refresh the list |
| Acceptance test | stays while the pointer is over it; never holds the only copy of information |

## LZ-OVL-07 Popover

Small extra content. Core. Decision: Build.

Anatomy: (1) Content (2) close.

| Topic | Specification |
| --- | --- |
| Variants and states | Open |
| Properties and data | content, side, modal: false |
| Events | open, close |
| Keyboard | Escape closes; Tab moves through and out |
| Accessibility | named region; focus moves in when it has controls |
| Direction and language | aligned to the inline start |
| Tokens | bg-raised, popover layer |
| Used with | Button (LZ-ACT-01) |
| Example | خيارات العرض / View options |
| Acceptance test | closes on outside click without triggering what is below |

## LZ-OVL-08 Hover card

Preview a record. Advanced. Decision: Build.

Anatomy: (1) Avatar (2) facts.

- **In scope:** Record facts on hover and focus, loaded once.
- **Not in scope:** Editing inside.
- **States:** Loading.
- **Built from:** Popover (LZ-OVL-07), Key-value list (LZ-LST-03).
- **Preview:** shown in the catalog, not interactive.

## LZ-OVL-09 Command palette

Find pages, records, commands. Core. Decision: Build.

Anatomy: (1) Field (2) groups (3) keys.

| Topic | Specification |
| --- | --- |
| Variants and states | No results |
| Properties and data | sources(pages, records, commands), query |
| Events | open, run |
| Keyboard | Ctrl or Command K; arrows; Enter; Escape |
| Accessibility | combobox in a dialog; groups are named |
| Direction and language | same matching rules as Combobox; shortcut keys left to right |
| Tokens | bg-raised, bg-selected |
| Used with | Dialog (LZ-OVL-01), Combobox (LZ-SEL-06) |
| Example | ابحث عن صفحة أو أمر / Find a page or command |
| Acceptance test | results respect permissions on the server |

## LZ-OVL-10 Notification center

Read notices. Core. Decision: Build.

Anatomy: (1) List (2) tabs (3) settings.

| Topic | Specification |
| --- | --- |
| Variants and states | Unread, empty |
| Properties and data | items(title, time, unread, url), tab |
| Events | open, read, read all |
| Keyboard | Tab; Escape closes |
| Accessibility | button name includes the unread count |
| Direction and language | panel opens from the inline end |
| Tokens | bg-raised, accent for unread |
| Used with | Popover (LZ-OVL-07), Tabs (LZ-NAV-08), Empty state (LZ-FBK-09), Relative time (LZ-DAT-09) |
| Example | لديك 3 إشعارات جديدة / 3 new notices |
| Acceptance test | unread is stated in text too |

## LZ-OVL-11 Image viewer

See images large. Advanced. Decision: Adapt.

Anatomy: (1) Image (2) controls.

- **In scope:** Zoom, next, previous, download, text description.
- **Not in scope:** Image editing.
- **States:** Zoomed.
- **Built from:** Dialog (LZ-OVL-01).
- **Preview:** shown in the catalog, not interactive.
