# Shell and navigation

16 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Mirrors fully; directional icons flip.
- **Responsive:** Collapses to a drawer below 992 px.
- **Accessibility:** Landmarks, current page announced, arrow or Tab keys, Escape closes.
- **Data:** Navigation data with permissions.

## LZ-NAV-01 App shell

Frame of every admin page. Core. Decision: Build.

Anatomy: (1) Header (2) sidebar (3) main.

| Topic | Specification |
| --- | --- |
| Variants and states | Expanded, collapsed, mobile |
| Properties and data | sidebarCollapsed, area, contentWidth |
| Events | collapse, areachange |
| Keyboard | Tab: skip link, header, sidebar, main |
| Accessibility | header, nav and main landmarks |
| Direction and language | sidebar at the inline start, so on the right in Arabic |
| Tokens | bg-page, bg-surface, border-subtle |
| Used with | Header bar (LZ-NAV-02), Sidebar navigation (LZ-NAV-03), Mobile drawer (LZ-NAV-05) |
| Example | لوحة التحكم / Dashboard page |
| Acceptance test | the frame works at 320, 390, 768, 1280 and 1440 |

## LZ-NAV-02 Header bar

Global tools and identity. Core. Decision: Build.

Anatomy: (1) Brand (2) search (3) actions.

| Topic | Specification |
| --- | --- |
| Variants and states | Default, compact |
| Properties and data | brand, search slot, actions, compact |
| Events | search open, action |
| Keyboard | Tab in visual order |
| Accessibility | banner landmark; each icon button is named |
| Direction and language | order mirrors; logo does not flip |
| Tokens | bg-surface, border-subtle, header layer |
| Used with | Command palette (LZ-OVL-09), Notification center (LZ-OVL-10), User menu (LZ-NAV-11), Language switch (LZ-NAV-12), Theme switch (LZ-NAV-13) |
| Example | بحث أو أمر / Search or command |
| Acceptance test | actions move into a menu at 390 without overlap |

## LZ-NAV-03 Sidebar navigation

Move between modules. Core. Decision: Adapt.

Anatomy: (1) Groups (2) links (3) icons (4) badge.

| Topic | Specification |
| --- | --- |
| Variants and states | Current, expanded, collapsed |
| Properties and data | items(id, text, url, icon, count, children, permission), currentId, collapsed |
| Events | navigate, expand |
| Keyboard | Tab to items; Enter opens; Space or Enter expands a group |
| Accessibility | nav label; `aria-current=page`; `aria-expanded` on groups |
| Direction and language | indent and chevrons mirror |
| Tokens | nav-item, bg-selected, bg-hover |
| Used with | Badge (LZ-FBK-01), Tooltip (LZ-OVL-06), Icons (LZ-FND-04) |
| Example | المبيعات > الطلبات / Sales > Orders |
| Acceptance test | items without permission are absent from the page source |

## LZ-NAV-04 Icon rail

Switch top-level areas. Advanced. Decision: Build.

Anatomy: (1) Icons (2) tooltip.

- **In scope:** A narrow strip of top areas with tooltips beside the sidebar.
- **Not in scope:** User-made areas.
- **States:** Current, hover.
- **Built from:** Sidebar navigation (LZ-NAV-03), Tooltip (LZ-OVL-06).
- **Preview:** shown in the catalog, not interactive.

## LZ-NAV-05 Mobile drawer

Navigation on small screens. Core. Decision: Build.

Anatomy: (1) Panel (2) scrim (3) close.

| Topic | Specification |
| --- | --- |
| Variants and states | Open, closed |
| Properties and data | open, label |
| Events | open, close |
| Keyboard | Escape closes; focus stays inside |
| Accessibility | modal dialog named Navigation; focus returns to the menu button |
| Direction and language | enters from the inline start |
| Tokens | bg-raised, drawer layer, motion base |
| Used with | Sidebar navigation (LZ-NAV-03) |
| Example | القائمة / Menu |
| Acceptance test | page behind does not scroll while open |

## LZ-NAV-06 Skip link

Jump to content. Core. Decision: Build.

Anatomy: (1) Link.

| Topic | Specification |
| --- | --- |
| Variants and states | Hidden, focused |
| Properties and data | targetId |
| Events | activate |
| Keyboard | first Tab stop; Enter moves focus to main |
| Accessibility | visible when focused |
| Direction and language | sits at the inline start |
| Tokens | bg-raised, text-link |
| Used with | App shell (LZ-NAV-01) |
| Example | انتقل إلى المحتوى / Skip to content |
| Acceptance test | focus lands in main, not only the scroll position |

## LZ-NAV-07 Breadcrumb

Show location. Core. Decision: Build.

Anatomy: (1) Links (2) separator.

| Topic | Specification |
| --- | --- |
| Variants and states | Collapsed middle |
| Properties and data | items(text, url), maxItems |
| Events | navigate, expand middle |
| Keyboard | Tab, Enter |
| Accessibility | nav label; last item `aria-current=page` |
| Direction and language | separator chevron flips |
| Tokens | text-secondary, text-link |
| Used with | Page header (LZ-NAV-10), Menu (LZ-OVL-05) |
| Example | العملاء / شركة النور |
| Acceptance test | long names shorten and keep a full accessible name |

## LZ-NAV-08 Tabs

Switch related views. Core. Decision: Adapt.

Anatomy: (1) List (2) tab (3) panel.

| Topic | Specification |
| --- | --- |
| Variants and states | Selected, disabled, count, scroll |
| Properties and data | items(id, label, count, disabled), selected, activation: auto or manual |
| Events | change |
| Keyboard | arrows follow the visual direction; Home, End |
| Accessibility | tablist, tab, tabpanel linked |
| Direction and language | in Arabic Left arrow goes to the next tab |
| Tokens | text-secondary, accent, border-subtle |
| Used with | Badge (LZ-FBK-01), Record page (LZ-ADM-03) |
| Example | بيانات عامة، الطلبات / General, Orders |
| Acceptance test | scrolls inside itself at 390; selected tab is in view |

## LZ-NAV-09 Vertical tabs

Section list for settings. Core. Decision: Build.

Anatomy: (1) List (2) panel.

| Topic | Specification |
| --- | --- |
| Variants and states | Selected |
| Properties and data | items, selected |
| Events | change |
| Keyboard | Up, Down, Home, End |
| Accessibility | tablist with vertical orientation |
| Direction and language | list at the inline start |
| Tokens | bg-selected, text-primary |
| Used with | Settings page (LZ-ADM-05) |
| Example | الأمان / Security |
| Acceptance test | becomes a select or list page on phones |

## LZ-NAV-10 Page header

Title and page actions. Core. Decision: Build.

Anatomy: (1) Title (2) summary (3) actions.

| Topic | Specification |
| --- | --- |
| Variants and states | With back, with status |
| Properties and data | title, summary, status, back, actions |
| Events | action, back |
| Keyboard | Tab through actions |
| Accessibility | one h1 per page |
| Direction and language | title at inline start, actions at inline end |
| Tokens | page-title, text-secondary |
| Used with | Button (LZ-ACT-01), Badge (LZ-FBK-01), Breadcrumb (LZ-NAV-07) |
| Example | الطلبات، 830 طلب / Orders, 830 orders |
| Acceptance test | actions wrap below the title at 390 |

## LZ-NAV-11 User menu

Account actions. Core. Decision: Build.

Anatomy: (1) Avatar (2) name (3) links.

| Topic | Specification |
| --- | --- |
| Variants and states | Open, closed |
| Properties and data | name, email, avatar, items |
| Events | select, sign-out |
| Keyboard | as Menu |
| Accessibility | button name includes the user name |
| Direction and language | email isolated left to right |
| Tokens | as Menu |
| Used with | Avatar (LZ-LST-04), Menu (LZ-OVL-05) |
| Example | حسابي، تسجيل الخروج / My account, Sign out |
| Acceptance test | sign-out is a POST request, not a link |

## LZ-NAV-12 Language switch

Change language and direction. Core. Decision: Adapt.

Anatomy: (1) Button (2) list.

| Topic | Specification |
| --- | --- |
| Variants and states | Current |
| Properties and data | languages(code, nativeName, dir), current |
| Events | change |
| Keyboard | as Menu |
| Accessibility | each name is written in its language with its `lang` |
| Direction and language | page direction changes with the language |
| Tokens | as Menu |
| Used with | Menu (LZ-OVL-05), Theme provider (LZ-FND-08) |
| Example | العربية، English |
| Acceptance test | same page, filters and unsaved check are kept after switching |

## LZ-NAV-13 Theme switch

Change color scheme. Core. Decision: Build.

Anatomy: (1) Button (2) list.

| Topic | Specification |
| --- | --- |
| Variants and states | Light, dark, system |
| Properties and data | value: light, dark, contrast, system |
| Events | change |
| Keyboard | as Menu |
| Accessibility | checked item is announced |
| Direction and language | no change |
| Tokens | as Menu |
| Used with | Menu (LZ-OVL-05), Theme provider (LZ-FND-08) |
| Example | فاتح، داكن / Light, Dark |
| Acceptance test | choice survives reload with no flash |

## LZ-NAV-14 Footer

Legal and version text. Deferred. Decision: Build.

Anatomy: (1) Text (2) links.

- **In scope:** One line of legal and version text.
- **Not in scope:** Site maps, marketing links.
- **States:** Default.
- **Built from:** App shell (LZ-NAV-01).
- **Preview:** specification only.

## LZ-NAV-15 In-page navigation

Jump within long pages. Advanced. Decision: Build.

Anatomy: (1) Link list.

- **In scope:** List of headings that follows scrolling.
- **Not in scope:** Nested levels past two.
- **States:** Current section.
- **Built from:** Link (LZ-NAV-16), Settings page (LZ-ADM-05).
- **Preview:** shown in the catalog, not interactive.

## LZ-NAV-16 Link

Go to a page. Core. Decision: Build.

Anatomy: (1) Text (2) optional icon.

| Topic | Specification |
| --- | --- |
| Variants and states | Visited, external, disabled |
| Properties and data | href, external, icon |
| Events | activate |
| Keyboard | Enter |
| Accessibility | text says where it goes; external is announced |
| Direction and language | arrow icons flip |
| Tokens | text-link, focus-ring |
| Used with | Breadcrumb (LZ-NAV-07), Data grid (LZ-GRD-01) |
| Example | عرض الطلب / View order |
| Acceptance test | links in text are underlined, not only colored |
