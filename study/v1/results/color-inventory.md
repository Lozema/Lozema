# Color inventory

These are the reference values. Azure Classic uses the light ones unchanged. Changes in the other themes are in themes.md. The column "More readable value, proposed" in the .csv and .json is the earlier proposal and is no longer used.

Measured 2026-12-22 on https://demo.serenity.is/, theme **Azure**, chosen by the owner. Status: ready for review, not approved.

- **How:** each value is a computed style read from the page in Chromium at 1440x900. Nothing was judged by eye. Values with opacity were also checked against the pixels of the screenshots where the area is large enough.
- **Entries:** 298, 149 light and 149 dark. The same data is in color-inventory.csv and color-inventory.json.
- **Arabic and English:** all colors measured in both languages are identical. 24 entries were measured in English only; they are marked in the CSV.
- **Not visible in the demo:** 20 entries are read from the theme's own variables, because no page showed that state. They say so in the source column.
- **Difference:** distance between the color you see in the reference and in P1, in OKLab times 100. Under 2 is too small to see, 2 to 5 slight, 5 to 15 clear, above 15 large. Result for P1: 98 large, 99 clear, 50 slight, 27 too small to see, 18 the same, 6 new.
- **Screenshots:** file names in the owner's private files, folder `lozema/private-evidence/v2/ref/`. They show a commercial product and are not in this repository.
- **P1 token:** what the same part used in preview P1.

## Light mode

### Top bar and icon rail

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L001 | Top bar | Background | #005fb1 | rgb(0, 95, 177) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | large (53.5) | `--lozema-header-bg` |
| LZ-CLR-L002 | Top bar | Product name | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (79.5) | `--lozema-header-text` |
| LZ-CLR-L003 | Top bar icons | Icon | #bde8fd | rgb(189, 232, 253) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (70.5) | `--lozema-header-icon` |
| LZ-CLR-L004 | Top bar icons | Background | #ffffff | rgb(255, 255, 255) | 12% | hover | https://demo.serenity.is/Northwind/Order | none for this state, computed style only | #f5f5f5 | `--lozema-bg-hover` | large (45.0) | `--lozema-header-hover` |
| LZ-CLR-L005 | Top bar search box | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |
| LZ-CLR-L006 | Top bar search box | Text | #212529 | rgb(33, 37, 41) | 75% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #4f4f4f | `--lozema-text-secondary` | slight (4.4) | `--lozema-text-secondary` |
| LZ-CLR-L007 | Top bar search box | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #838383 | `--lozema-border-control` | large (28.0) | `--lozema-border-default` |
| LZ-CLR-L008 | Top bar search box | Edge | #212529 | rgb(33, 37, 41) | 75% | hover | https://demo.serenity.is/Northwind/Order | none for this state, computed style only | #838383 | `--lozema-border-control` | clear (13.9) | `--lozema-text-secondary` |
| LZ-CLR-L009 | Shortcut key | Text | #212529 | rgb(33, 37, 41) | 75% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #4f4f4f | `--lozema-text-secondary` | slight (4.4) | `--lozema-text-secondary` |
| LZ-CLR-L010 | Shortcut key | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #c9c9c9 | `--lozema-border-default` | clear (5.5) | `--lozema-border-default` |
| LZ-CLR-L011 | Icon rail | Background | #005fb1 | rgb(0, 95, 177) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | large (53.5) | `--lozema-header-bg` |
| LZ-CLR-L012 | Icon rail | Text | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (79.5) | `--lozema-header-text` |

### Sidebar and navigation

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L013 | Sidebar | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-nav-bg` |
| LZ-CLR-L014 | Navigation group title | Text | #39a7b9 | rgb(57, 167, 185) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #696969 | `--lozema-text-muted` | large (18.3) | `--lozema-text-section` |
| LZ-CLR-L015 | Navigation link | Text | #2d3542 | rgb(45, 53, 66) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #4f4f4f | `--lozema-text-secondary` | clear (10.4) | `--lozema-nav-text` |
| LZ-CLR-L016 | Navigation icon | Icon | #0c6190 | rgb(12, 97, 144) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #4f4f4f | `--lozema-text-secondary` | clear (11.4) | `--lozema-nav-icon` |
| LZ-CLR-L017 | Navigation link | Text | #007eff | rgb(0, 126, 255) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-nav-hover.png` | #4f4f4f | `--lozema-text-secondary` | large (28.1) | `--lozema-nav-active-text` |
| LZ-CLR-L018 | Navigation link | Text | #007eff | rgb(0, 126, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (45.9) | `--lozema-nav-active-text` |
| LZ-CLR-L019 | Navigation icon | Icon | #007eff | rgb(0, 126, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (45.9) | `--lozema-nav-active-icon` |

### Page and content

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L020 | Page | Background | #f6fafc | rgb(246, 250, 252) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #fafafa | `--lozema-bg-page` | too small to see (0.6) | `--lozema-bg-page` |
| LZ-CLR-L021 | Page | Main text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L022 | Page title | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L023 | Hint text | Supporting text | #212529 | rgb(33, 37, 41) | 75% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #4f4f4f | `--lozema-text-secondary` | slight (4.4) | `--lozema-text-secondary` |
| LZ-CLR-L024 | Sign-in page | Background | #f6fafc | rgb(246, 250, 252) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-light-en/login.png` | #fafafa | `--lozema-bg-page` | too small to see (0.6) | `--lozema-bg-page` |
| LZ-CLR-L025 | Sign-in card | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-light-en/login.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |
| LZ-CLR-L026 | Sign-in card | Edge | #e8e9ea | rgb(232, 233, 234) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-light-en/login.png` | #ebebeb | `--lozema-border-subtle` | too small to see (0.7) | `--lozema-border-subtle` |
| LZ-CLR-L027 | Link | Text | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-light-en/login.png` | #0057db | `--lozema-text-link` | clear (7.6) | `--lozema-text-link` |
| LZ-CLR-L028 | Code text | Text | #d63384 | rgb(214, 51, 132) | 100% | default | https://demo.serenity.is/Samples/Components/Foundations | `azure-light-en/foundations.png` | #171717 | `--lozema-text-primary` | large (44.3) | `--lozema-code-text` |

### Cards and panels

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L029 | Card | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |
| LZ-CLR-L030 | Card | Edge | #e8e9ea | rgb(232, 233, 234) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #ebebeb | `--lozema-border-subtle` | too small to see (0.7) | `--lozema-border-subtle` |
| LZ-CLR-L031 | Card title | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L032 | Form panel | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |
| LZ-CLR-L033 | Form panel | Edge | #e8e9ea | rgb(232, 233, 234) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #ebebeb | `--lozema-border-subtle` | too small to see (0.7) | `--lozema-border-subtle` |
| LZ-CLR-L034 | Figure card, first tone | Background | #0d6efd | rgb(13, 110, 253) | 15% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #ffffff | `--lozema-bg-surface` | clear (7.7) | `--lozema-stat-a-bg` |
| LZ-CLR-L035 | Figure card, first tone | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-stat-text` |
| LZ-CLR-L036 | Figure card, second tone | Background | #198754 | rgb(25, 135, 84) | 15% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #ffffff | `--lozema-bg-surface` | clear (7.1) | `--lozema-stat-b-bg` |
| LZ-CLR-L037 | Figure card, second tone | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-stat-text` |
| LZ-CLR-L038 | Progress bar | Track | #e9ecef | rgb(233, 236, 239) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #ebebeb | `--lozema-bg-disabled` | too small to see (0.5) | `--lozema-track` |
| LZ-CLR-L039 | Progress bar | Fill | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #0065ff | `--lozema-accent` | slight (2.2) | `--lozema-accent` |
| LZ-CLR-L040 | Calendar | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |

### Table

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L041 | Table frame | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |
| LZ-CLR-L042 | Table frame | Edge | #e8e9ea | rgb(232, 233, 234) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ebebeb | `--lozema-border-subtle` | too small to see (0.7) | `--lozema-border-subtle` |
| LZ-CLR-L043 | Table header | Background | #f8f8f9 | rgb(248, 248, 249) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #f5f5f5 | `--lozema-bg-subtle` | too small to see (0.9) | `--lozema-grid-head-bg` |
| LZ-CLR-L044 | Table header | Text | #4d5865 | rgb(77, 88, 101) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #696969 | `--lozema-text-muted` | clear (7.0) | `--lozema-grid-head-text` |
| LZ-CLR-L045 | Table header | Background | #e4f0fb | rgb(228, 240, 251) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-th-hover.png` | #f5f5f5 | `--lozema-bg-subtle` | slight (2.9) | `--lozema-bg-hover` |
| LZ-CLR-L046 | Table row, first of two | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |
| LZ-CLR-L047 | Table row, first of two | Line between rows | #35444e | rgb(53, 68, 78) | 10% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ebebeb | `--lozema-border-subtle` | too small to see (0.3) | `--lozema-grid-line` |
| LZ-CLR-L048 | Table row, second of two | Background | #8bb1cd | rgb(139, 177, 205) | 10% | alternating | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | slight (2.7) | `--lozema-grid-alt` |
| LZ-CLR-L049 | Table row | Background | #8bb1cd | rgb(139, 177, 205) | 10% | hover | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-row-hover.png` | #f5f5f5 | `--lozema-bg-hover` | too small to see (0.7) | `--lozema-grid-row-hover` |
| LZ-CLR-L050 | Table row | Background | #0d6efd | rgb(13, 110, 253) | 12% | selected | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-selected.png` | #e5f0ff | `--lozema-bg-selected` | too small to see (0.7) | `--lozema-bg-selected` |
| LZ-CLR-L051 | Table row | Background | #0d6efd | rgb(13, 110, 253) | 24% | selected and current | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-selected.png` | #e5f0ff | `--lozema-bg-selected` | clear (7.0) | `--lozema-bg-active` |
| LZ-CLR-L052 | Selection bar | Background | #0d6efd | rgb(13, 110, 253) | 12% | selected | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-bulk.png` | #e5f0ff | `--lozema-bg-selected` | too small to see (0.7) | `--lozema-bg-selected` |
| LZ-CLR-L053 | Table cell | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L054 | Table link | Text | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #0057db | `--lozema-text-link` | clear (7.6) | `--lozema-text-link` |
| LZ-CLR-L055 | Table link | Text | #0a58ca | rgb(10, 88, 202) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-row-hover.png` | #0057db | `--lozema-text-link` | slight (2.7) | `--lozema-text-link-hover` |
| LZ-CLR-L056 | Table code column | Text | #212529 | rgb(33, 37, 41) | 75% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #4f4f4f | `--lozema-text-secondary` | slight (4.4) | `--lozema-text-secondary` |
| LZ-CLR-L057 | Table group row | Background | #8bb1cd | rgb(139, 177, 205) | 22% | default | https://demo.serenity.is/Samples/Grouping | `azure-light-en/grouping.png` | #f5f5f5 | `--lozema-bg-subtle` | slight (2.9) | `--lozema-grid-group` |
| LZ-CLR-L058 | Table totals row | Background | #f8f8f9 | rgb(248, 248, 249) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #f5f5f5 | `--lozema-bg-subtle` | too small to see (0.9) | `--lozema-grid-foot-bg` |
| LZ-CLR-L059 | Table checkbox | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-field` |
| LZ-CLR-L060 | Table checkbox | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #838383 | `--lozema-border-control` | large (28.0) | `--lozema-border-control` |
| LZ-CLR-L061 | Table checkbox | Background | #0d6efd | rgb(13, 110, 253) | 100% | checked | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-selected.png` | #0065ff | `--lozema-accent` | slight (2.2) | `--lozema-accent` |

### Buttons

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L062 | Main button | Background | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-action-bg` | large (43.8) | `--lozema-action-bg` |
| LZ-CLR-L063 | Main button | Text | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #fafafa | `--lozema-text-on-action` | too small to see (1.5) | `--lozema-text-on-action` |
| LZ-CLR-L064 | Main button | Background | #0b5ed7 | rgb(11, 94, 215) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-primary-hover.png` | #313131 | `--lozema-action-bg-hover` | large (28.4) | `--lozema-action-bg-hover` |
| LZ-CLR-L065 | Main button | Background | #0d6efd | rgb(13, 110, 253) | 100%, element at 65% | disabled, 65% opacity | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #ebebeb | `--lozema-bg-disabled` | large (42.8) | `--lozema-action-bg` |
| LZ-CLR-L066 | Main button | Text | #ffffff | rgb(255, 255, 255) | 100%, element at 65% | disabled, 65% opacity | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #838383 | `--lozema-text-disabled` | large (39.0) | `--lozema-text-on-action` |
| LZ-CLR-L067 | Default button | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-surface` |
| LZ-CLR-L068 | Default button | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L069 | Default button | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #c9c9c9 | `--lozema-border-default` | clear (5.5) | `--lozema-border-default` |
| LZ-CLR-L070 | Default button icon | Icon | #4a4a8e | rgb(74, 74, 142) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | large (26.3) | `--lozema-icon-button` |
| LZ-CLR-L071 | Default button | Background | #ffffff | rgb(255, 255, 255) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-default-hover.png` | #f5f5f5 | `--lozema-bg-hover` | slight (3.0) | `--lozema-bg-surface` |
| LZ-CLR-L072 | Tool button | Background | #0d6efd | rgb(13, 110, 253) | 35% | pressed | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #e5f0ff | `--lozema-bg-selected` | clear (13.7) | `--lozema-bg-menu-hover` |
| LZ-CLR-L073 | Destructive button | Background | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #ca2a30 | `--lozema-danger-action-bg` | slight (4.6) | `--lozema-danger-action-bg` |
| LZ-CLR-L074 | Destructive button | Text | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #ffffff | `--lozema-danger-on-action` | same | `--lozema-danger-on-action` |
| LZ-CLR-L075 | Destructive button | Background | #bb2d3b | rgb(187, 45, 59) | 100% | hover | https://demo.serenity.is/Samples/Components/Bootstrap | none for this state, computed style only | #ca2a30 | `--lozema-danger-action-bg` | slight (3.2) | `--lozema-danger-action-hover` |
| LZ-CLR-L076 | Success button | Background | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #107d32 | `--lozema-success-text` | slight (4.7) | `--lozema-success-solid` |
| LZ-CLR-L077 | Delete icon | Icon | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/order-form.png` | #ca2a30 | `--lozema-danger-text` | slight (4.6) | `--lozema-danger-text` |

### Inputs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L078 | Text field | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-field` |
| LZ-CLR-L079 | Text field | Typed text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-field` |
| LZ-CLR-L080 | Text field | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #838383 | `--lozema-border-control` | large (28.0) | `--lozema-border-control` |
| LZ-CLR-L081 | Text field | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | focus | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #838383 | `--lozema-border-control` | large (28.0) | `--lozema-border-control` |
| LZ-CLR-L082 | Text field | Ring | #2671cb | rgb(38, 113, 203) | 25% | focus | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #0065ff | `--lozema-border-focus` | large (38.4) | `--lozema-ring-field` |
| LZ-CLR-L083 | Text field | Edge | #dc3545 | rgb(220, 53, 69) | 100% | invalid | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-invalid.png` | #ca2a30 | `--lozema-danger-text` | slight (4.6) | `--lozema-danger-field` |
| LZ-CLR-L084 | Text field | Placeholder | #777777 | rgb(119, 119, 119) | 100% | placeholder | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #696969 | `--lozema-text-muted` | slight (4.8) | `--lozema-text-placeholder` |
| LZ-CLR-L085 | Required mark | Text | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #ca2a30 | `--lozema-danger-text` | slight (4.6) | `--lozema-danger-text` |
| LZ-CLR-L086 | Checkbox | Background | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #ffffff | `--lozema-bg-surface` | same | `--lozema-bg-field` |
| LZ-CLR-L087 | Checkbox | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #838383 | `--lozema-border-control` | large (28.0) | `--lozema-border-control` |
| LZ-CLR-L088 | Checkbox | Background | #0d6efd | rgb(13, 110, 253) | 100% | checked | https://demo.serenity.is/Northwind/Product | `azure-light-en/order-form.png` | #0065ff | `--lozema-accent` | slight (2.2) | `--lozema-accent` |
| LZ-CLR-L089 | Field add-on | Background | #f8f9fa | rgb(248, 249, 250) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/order-form.png` | #f5f5f5 | `--lozema-bg-subtle` | too small to see (1.2) | `--lozema-bg-subtle` |
| LZ-CLR-L090 | Field add-on | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/order-form.png` | #c9c9c9 | `--lozema-border-default` | clear (5.5) | `--lozema-border-default` |
| LZ-CLR-L091 | Field label | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L092 | Form section title | Text | #39a7b9 | rgb(57, 167, 185) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-form.png` | #171717 | `--lozema-text-primary` | large (48.0) | `--lozema-text-section` |
| LZ-CLR-L093 | Keyboard focus | Ring | #0d6efd | rgb(13, 110, 253) | 100% | focus | https://demo.serenity.is/Samples/Components/Foundations | `azure-light-en/foundations.png` | #0065ff | `--lozema-border-focus` | slight (2.2) | `--lozema-border-focus` |

### Tabs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L094 | Tab | Text | #7f8bb5 | rgb(127, 139, 181) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/order-form.png` | #4f4f4f | `--lozema-text-secondary` | large (22.5) | `--lozema-tab-text` |
| LZ-CLR-L095 | Tab | Text | #3c78ff | rgb(60, 120, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-light-en/order-form.png` | #171717 | `--lozema-text-primary` | large (45.7) | `--lozema-tab-active` |
| LZ-CLR-L096 | Tab | Line | #3c78ff | rgb(60, 120, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-light-en/order-form.png` | #0065ff | `--lozema-accent` | clear (5.8) | `--lozema-tab-active` |
| LZ-CLR-L097 | Boxed tab | Background | #f8f9fa | rgb(248, 249, 250) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #f5f5f5 | `--lozema-bg-subtle` | too small to see (1.2) | `--lozema-bg-subtle` |

### Dropdown menus

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L098 | List box | Background | #ffffff | rgb(255, 255, 255) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-dropdown.png` | #ffffff | `--lozema-bg-raised` | same | `--lozema-bg-field` |
| LZ-CLR-L099 | List box | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-dropdown.png` | #c9c9c9 | `--lozema-border-default` | clear (5.5) | `--lozema-border-default` |
| LZ-CLR-L100 | List option | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-dropdown.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-field` |
| LZ-CLR-L101 | List option | Background | #3875d7 | rgb(56, 117, 215) | 100% | current | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-dropdown.png` | #f5f5f5 | `--lozema-bg-hover` | large (42.9) | `--lozema-bg-option` |
| LZ-CLR-L102 | List option | Text | #ffffff | rgb(255, 255, 255) | 100% | current | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-dropdown.png` | #171717 | `--lozema-text-primary` | large (79.5) | `--lozema-text-on-option` |
| LZ-CLR-L103 | Menu | Background | #f6fafc | rgb(246, 250, 252) | 100% | open | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-row-menu.png` | #ffffff | `--lozema-bg-raised` | too small to see (1.8) | `--lozema-bg-menu` |
| LZ-CLR-L104 | Menu | Edge | #000000 | rgb(0, 0, 0) | 18% | open | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-row-menu.png` | #c9c9c9 | `--lozema-border-default` | too small to see (1.4) | `--lozema-border-menu` |
| LZ-CLR-L105 | Menu item | Text | #000000 | rgb(0, 0, 0) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-row-menu.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L106 | Menu item | Background | #0d6efd | rgb(13, 110, 253) | 35% | hover | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-row-menu.png` | #f5f5f5 | `--lozema-bg-hover` | large (16.5) | `--lozema-bg-menu-hover` |
| LZ-CLR-L107 | Menu item, destructive | Text | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-row-menu.png` | #ca2a30 | `--lozema-danger-text` | slight (4.6) | `--lozema-danger-text` |
| LZ-CLR-L108 | Menu item | Background | #0d6efd | rgb(13, 110, 253) | 100% | checked | https://demo.serenity.is/ | `azure-light-en/user-menu.png` | #e5f0ff | `--lozema-bg-selected` | large (42.6) | `--lozema-action-bg` |
| LZ-CLR-L109 | Menu item | Text | #ffffff | rgb(255, 255, 255) | 100% | checked | https://demo.serenity.is/ | `azure-light-en/user-menu.png` | #171717 | `--lozema-text-primary` | large (79.5) | `--lozema-text-on-action` |
| LZ-CLR-L110 | Quick search result | Background | #cfe2ff | rgb(207, 226, 255) | 100% | current | https://demo.serenity.is/ | `azure-light-en/search.png` | #e5f0ff | `--lozema-bg-selected` | slight (4.9) | `--lozema-bg-search-option` |
| LZ-CLR-L111 | Quick search hints | Background | #f8f9fa | rgb(248, 249, 250) | 100% | default | https://demo.serenity.is/ | `azure-light-en/search.png` | #f5f5f5 | `--lozema-bg-subtle` | too small to see (1.2) | `--lozema-bg-subtle` |

### Dialogs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L112 | Dialog | Background | #ffffff | rgb(255, 255, 255) | 100% | open | https://demo.serenity.is/Northwind/Region | `azure-light-en/region-dialog.png` | #ffffff | `--lozema-bg-raised` | same | `--lozema-bg-raised` |
| LZ-CLR-L113 | Dialog | Edge | #e8e9ea | rgb(232, 233, 234) | 100% | open | https://demo.serenity.is/Northwind/Region | `azure-light-en/region-dialog.png` | #c9c9c9 | `--lozema-border-default` | clear (9.8) | `--lozema-border-subtle` |
| LZ-CLR-L114 | Dialog title | Text | #000000 | rgb(0, 0, 0) | 100% | open | https://demo.serenity.is/Northwind/Region | `azure-light-en/region-dialog.png` | #171717 | `--lozema-text-primary` | large (20.5) | `--lozema-text-primary` |
| LZ-CLR-L115 | Page behind a dialog | Cover | #000000 | rgb(0, 0, 0) | 28% | open | https://demo.serenity.is/Northwind/Region | `azure-light-en/region-dialog.png` | #000000 45% | fixed value | clear (12.7) | dialog backdrop |
| LZ-CLR-L116 | Notification panel | Background | #ffffff | rgb(255, 255, 255) | 100% | open | https://demo.serenity.is/ | `azure-light-en/notifications.png` | #ffffff | `--lozema-bg-raised` | same | `--lozema-bg-raised` |
| LZ-CLR-L117 | Notification panel | Edge | #d5dce0 | rgb(213, 220, 224) | 100% | open | https://demo.serenity.is/ | `azure-light-en/notifications.png` | #c9c9c9 | `--lozema-border-default` | clear (5.5) | `--lozema-border-default` |

### Success

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L118 | Success message | Background | #d1e7dd | rgb(209, 231, 221) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #e7f4ea | `--lozema-success-bg` | slight (4.7) | `--lozema-success-bg` |
| LZ-CLR-L119 | Success message | Text | #0a3622 | rgb(10, 54, 34) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #107d32 | `--lozema-success-text` | large (23.6) | `--lozema-success-on-bg` |
| LZ-CLR-L120 | Success message | Edge | #a3cfbb | rgb(163, 207, 187) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #107d32 | `--lozema-success-text` | large (31.6) | `--lozema-success-edge` |
| LZ-CLR-L121 | Status label icon | Icon | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders-shipped.png` | #107d32 | `--lozema-success-text` | slight (4.7) | `--lozema-success-solid` |
| LZ-CLR-L122 | Count label | Background | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/ | `azure-light-en/dashboard.png` | #107d32 | `--lozema-success-text` | slight (4.7) | `--lozema-success-solid` |
| LZ-CLR-L123 | Success toast | Background | #51a351 | rgb(81, 163, 81) | 100% | open | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-light-en/messages.png` | #ffffff | `--lozema-bg-raised` | large (38.3) | `--lozema-toast-success-bg` |
| LZ-CLR-L124 | Success toast | Text | #ffffff | rgb(255, 255, 255) | 100% | open | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-light-en/messages.png` | #171717 | `--lozema-text-primary` | large (79.5) | `--lozema-danger-on-action` |

### Warning

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L125 | Warning message | Background | #fff3cd | rgb(255, 243, 205) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #fff6dc | `--lozema-warning-bg` | too small to see (1.8) | `--lozema-warning-bg` |
| LZ-CLR-L126 | Warning message | Text | #664d03 | rgb(102, 77, 3) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #8a5300 | `--lozema-warning-text` | clear (7.1) | `--lozema-warning-on-bg` |
| LZ-CLR-L127 | Warning message | Edge | #ffe69c | rgb(255, 230, 156) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #8a5300 | `--lozema-warning-text` | large (43.7) | `--lozema-warning-edge` |
| LZ-CLR-L128 | Warning dialog button | Background | #ffc107 | rgb(255, 193, 7) | 100% | default | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-light-en/message-warning.png` | #8a5300 | `--lozema-warning-text` | large (35.8) | `--lozema-warning-solid` |

### Error

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L129 | Error message | Background | #f8d7da | rgb(248, 215, 218) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #fbeaea | `--lozema-danger-bg` | slight (4.7) | `--lozema-danger-bg` |
| LZ-CLR-L130 | Error message | Text | #58151c | rgb(88, 21, 28) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #ca2a30 | `--lozema-danger-text` | large (25.6) | `--lozema-danger-on-bg` |
| LZ-CLR-L131 | Error message | Edge | #f1aeb5 | rgb(241, 174, 181) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #ca2a30 | `--lozema-danger-text` | large (29.3) | `--lozema-danger-edge` |
| LZ-CLR-L132 | Error toast | Background | #bd362f | rgb(189, 54, 47) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-invalid.png` | #ffffff | `--lozema-bg-raised` | large (49.6) | `--lozema-toast-danger-bg` |
| LZ-CLR-L133 | Error toast | Text | #ffffff | rgb(255, 255, 255) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-light-en/product-invalid.png` | #171717 | `--lozema-text-primary` | large (79.5) | `--lozema-danger-on-action` |

### Information

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L134 | Information message | Background | #cff4fc | rgb(207, 244, 252) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #e2f7fb | `--lozema-info-bg` | slight (2.5) | `--lozema-info-bg` |
| LZ-CLR-L135 | Information message | Text | #055160 | rgb(5, 81, 96) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #04697d | `--lozema-info-text` | clear (8.1) | `--lozema-info-on-bg` |
| LZ-CLR-L136 | Information message | Edge | #9eeaf9 | rgb(158, 234, 249) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-light-en/bootstrap.png` | #04697d | `--lozema-info-text` | large (41.2) | `--lozema-info-edge` |
| LZ-CLR-L137 | Information dialog button | Background | #0dcaf0 | rgb(13, 202, 240) | 100% | default | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-light-en/message-info.png` | #04697d | `--lozema-info-text` | large (29.9) | `--lozema-info-solid` |

### Neutral status

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L138 | Status label | Background | #212529 | rgb(33, 37, 41) | 10% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #ebebeb | `--lozema-bg-disabled` | too small to see (0.4) | `--lozema-neutral-bg` |
| LZ-CLR-L139 | Status label | Text | #080a0c | rgb(8, 10, 12) | 84% | default | https://demo.serenity.is/Northwind/Order | `azure-light-en/orders.png` | #171717 | `--lozema-text-primary` | clear (9.1) | `--lozema-neutral-on-bg` |

### Inputs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L140 | Read-only field | Background | #f3f3f3 | rgb(243, 243, 243) | 100% | read-only | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #ebebeb | `--lozema-bg-disabled` | slight (2.4) | `--lozema-bg-disabled` |
| LZ-CLR-L141 | Disabled text | Text | #606570 | rgb(96, 101, 112) | 100% | disabled | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #838383 | `--lozema-text-disabled` | clear (10.5) | `--lozema-text-disabled` |

### Success

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L142 | Success text | Text and icon | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #107d32 | `--lozema-success-text` | slight (4.7) | `--lozema-success-text` |

### Warning

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L143 | Warning text | Text | #664d03 | rgb(102, 77, 3) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #8a5300 | `--lozema-warning-text` | clear (7.1) | `--lozema-warning-text` |

### Information

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L144 | Information text | Text | #055160 | rgb(5, 81, 96) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #04697d | `--lozema-info-text` | clear (8.1) | `--lozema-info-text` |

### Charts

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-L145 | Chart series 1 | Line or area | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #0065ff | `--lozema-accent` | slight (2.2) | `--lozema-chart-1` |
| LZ-CLR-L146 | Chart series 2 | Line or area | #fd7e14 | rgb(253, 126, 20) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #696969 | `--lozema-text-muted` | large (27.5) | `--lozema-chart-2` |
| LZ-CLR-L147 | Chart series 3 | Line or area | #6f42c1 | rgb(111, 66, 193) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | not used | none | new | `--lozema-chart-3` |
| LZ-CLR-L148 | Chart series 4 | Line or area | #20c997 | rgb(32, 201, 151) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | not used | none | new | `--lozema-chart-4` |
| LZ-CLR-L149 | Chart series 5 | Line or area | #d63384 | rgb(214, 51, 132) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | not used | none | new | `--lozema-chart-5` |

## Dark mode

### Top bar and icon rail

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D001 | Top bar | Background | #071b36 | rgb(7, 27, 54) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (9.8) | `--lozema-header-bg` |
| LZ-CLR-D002 | Top bar | Product name | #e4e4e4 | rgb(228, 228, 228) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | slight (2.1) | `--lozema-header-text` |
| LZ-CLR-D003 | Top bar icons | Icon | #616a9f | rgb(97, 106, 159) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | large (40.9) | `--lozema-header-icon` |
| LZ-CLR-D004 | Top bar icons | Background | #e4e4e4 | rgb(228, 228, 228) | 12% | hover | https://demo.serenity.is/Northwind/Order | none for this state, computed style only | #1f1f1f | `--lozema-bg-hover` | clear (9.3) | `--lozema-header-hover` |
| LZ-CLR-D005 | Top bar search box | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |
| LZ-CLR-D006 | Top bar search box | Text | #dee2e6 | rgb(222, 226, 230) | 75% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-secondary` | slight (3.4) | `--lozema-text-secondary` |
| LZ-CLR-D007 | Top bar search box | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #838383 | `--lozema-border-control` | large (24.1) | `--lozema-border-default` |
| LZ-CLR-D008 | Top bar search box | Edge | #dee2e6 | rgb(222, 226, 230) | 75% | hover | https://demo.serenity.is/Northwind/Order | none for this state, computed style only | #838383 | `--lozema-border-control` | clear (14.4) | `--lozema-text-secondary` |
| LZ-CLR-D009 | Shortcut key | Text | #dee2e6 | rgb(222, 226, 230) | 75% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-secondary` | slight (3.4) | `--lozema-text-secondary` |
| LZ-CLR-D010 | Shortcut key | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #4f4f4f | `--lozema-border-default` | clear (6.5) | `--lozema-border-default` |
| LZ-CLR-D011 | Icon rail | Background | #071b36 | rgb(7, 27, 54) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (9.8) | `--lozema-header-bg` |
| LZ-CLR-D012 | Icon rail | Text | #e4e4e4 | rgb(228, 228, 228) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | slight (2.1) | `--lozema-header-text` |

### Sidebar and navigation

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D013 | Sidebar | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-nav-bg` |
| LZ-CLR-D014 | Navigation group title | Text | #6f82c5 | rgb(111, 130, 197) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-muted` | clear (14.6) | `--lozema-text-section` |
| LZ-CLR-D015 | Navigation link | Text | #c7ccd3 | rgb(199, 204, 211) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-secondary` | clear (12.2) | `--lozema-nav-text` |
| LZ-CLR-D016 | Navigation icon | Icon | #5c638d | rgb(92, 99, 141) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-secondary` | large (22.1) | `--lozema-nav-icon` |
| LZ-CLR-D017 | Navigation link | Text | #ffffff | rgb(255, 255, 255) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-nav-hover.png` | #a5a5a5 | `--lozema-text-secondary` | large (27.8) | `--lozema-nav-active-text` |
| LZ-CLR-D018 | Navigation link | Text | #ffffff | rgb(255, 255, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | clear (6.0) | `--lozema-nav-active-text` |
| LZ-CLR-D019 | Navigation icon | Icon | #50b6ff | rgb(80, 182, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | large (23.9) | `--lozema-nav-active-icon` |

### Page and content

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D020 | Page | Background | #071222 | rgb(7, 18, 34) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #000000 | `--lozema-bg-page` | large (18.5) | `--lozema-bg-page` |
| LZ-CLR-D021 | Page | Main text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D022 | Page title | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D023 | Hint text | Supporting text | #dee2e6 | rgb(222, 226, 230) | 75% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #a5a5a5 | `--lozema-text-secondary` | slight (3.4) | `--lozema-text-secondary` |
| LZ-CLR-D024 | Sign-in page | Background | #071222 | rgb(7, 18, 34) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-dark-en/login.png` | #000000 | `--lozema-bg-page` | large (18.5) | `--lozema-bg-page` |
| LZ-CLR-D025 | Sign-in card | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-dark-en/login.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |
| LZ-CLR-D026 | Sign-in card | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-dark-en/login.png` | #1f1f1f | `--lozema-border-subtle` | clear (13.6) | `--lozema-border-subtle` |
| LZ-CLR-D027 | Link | Text | #6ea8fe | rgb(110, 168, 254) | 100% | default | https://demo.serenity.is/Account/Login/ | `azure-dark-en/login.png` | #6aa5ff | `--lozema-text-link` | too small to see (1.0) | `--lozema-text-link` |
| LZ-CLR-D028 | Code text | Text | #e685b5 | rgb(230, 133, 181) | 100% | default | https://demo.serenity.is/Samples/Components/Foundations | `azure-dark-en/foundations.png` | #ebebeb | `--lozema-text-primary` | large (24.4) | `--lozema-code-text` |

### Cards and panels

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D029 | Card | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |
| LZ-CLR-D030 | Card | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #1f1f1f | `--lozema-border-subtle` | clear (13.6) | `--lozema-border-subtle` |
| LZ-CLR-D031 | Card title | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D032 | Form panel | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |
| LZ-CLR-D033 | Form panel | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #1f1f1f | `--lozema-border-subtle` | clear (13.6) | `--lozema-border-subtle` |
| LZ-CLR-D034 | Figure card, first tone | Background | #4a68ab | rgb(74, 104, 171) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #0a0a0a | `--lozema-bg-surface` | large (39.7) | `--lozema-stat-a-bg` |
| LZ-CLR-D035 | Figure card, first tone | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-stat-text` |
| LZ-CLR-D036 | Figure card, second tone | Background | #4a95ab | rgb(74, 149, 171) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #0a0a0a | `--lozema-bg-surface` | large (49.3) | `--lozema-stat-b-bg` |
| LZ-CLR-D037 | Figure card, second tone | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-stat-text` |
| LZ-CLR-D038 | Progress bar | Track | #343a40 | rgb(52, 58, 64) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #1f1f1f | `--lozema-bg-disabled` | clear (10.7) | `--lozema-track` |
| LZ-CLR-D039 | Progress bar | Fill | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #3d8bff | `--lozema-accent` | clear (8.1) | `--lozema-accent` |
| LZ-CLR-D040 | Calendar | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |

### Table

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D041 | Table frame | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |
| LZ-CLR-D042 | Table frame | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #1f1f1f | `--lozema-border-subtle` | clear (13.6) | `--lozema-border-subtle` |
| LZ-CLR-D043 | Table header | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #171717 | `--lozema-bg-subtle` | slight (4.5) | `--lozema-grid-head-bg` |
| LZ-CLR-D044 | Table header | Text | #8693c2 | rgb(134, 147, 194) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-muted` | clear (8.8) | `--lozema-grid-head-text` |
| LZ-CLR-D045 | Table header | Background | #4481ef | rgb(68, 129, 239) | 5% | hover | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-th-hover.png` | #171717 | `--lozema-bg-subtle` | clear (6.0) | `--lozema-bg-hover` |
| LZ-CLR-D046 | Table row, first of two | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |
| LZ-CLR-D047 | Table row, first of two | Line between rows | #b4c6ef | rgb(180, 198, 239) | 10% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #1f1f1f | `--lozema-border-subtle` | clear (6.3) | `--lozema-grid-line` |
| LZ-CLR-D048 | Table row, second of two | Background | #000000 | rgb(0, 0, 0) | 10% | alternating | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (6.8) | `--lozema-grid-alt` |
| LZ-CLR-D049 | Table row | Background | #000000 | rgb(0, 0, 0) | 10% | hover | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-row-hover.png` | #1f1f1f | `--lozema-bg-hover` | clear (5.7) | `--lozema-grid-row-hover` |
| LZ-CLR-D050 | Table row | Background | #0d6efd | rgb(13, 110, 253) | 12% | selected | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-selected.png` | #0b1f3f | `--lozema-bg-selected` | too small to see (1.4) | `--lozema-bg-selected` |
| LZ-CLR-D051 | Table row | Background | #0d6efd | rgb(13, 110, 253) | 24% | selected and current | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-selected.png` | #0b1f3f | `--lozema-bg-selected` | clear (6.8) | `--lozema-bg-active` |
| LZ-CLR-D052 | Selection bar | Background | #0d6efd | rgb(13, 110, 253) | 12% | selected | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-bulk.png` | #0b1f3f | `--lozema-bg-selected` | too small to see (1.4) | `--lozema-bg-selected` |
| LZ-CLR-D053 | Table cell | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D054 | Table link | Text | #6ea8fe | rgb(110, 168, 254) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #6aa5ff | `--lozema-text-link` | too small to see (1.0) | `--lozema-text-link` |
| LZ-CLR-D055 | Table link | Text | #8bb9fe | rgb(139, 185, 254) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-row-hover.png` | #6aa5ff | `--lozema-text-link` | clear (6.8) | `--lozema-text-link-hover` |
| LZ-CLR-D056 | Table code column | Text | #dee2e6 | rgb(222, 226, 230) | 75% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-secondary` | slight (3.4) | `--lozema-text-secondary` |
| LZ-CLR-D057 | Table group row | Background | #6eb5ff | rgb(110, 181, 255) | 8% | default | https://demo.serenity.is/Samples/Grouping | `azure-dark-en/grouping.png` | #171717 | `--lozema-bg-subtle` | clear (7.7) | `--lozema-grid-group` |
| LZ-CLR-D058 | Table totals row | Background | #071222 | rgb(7, 18, 34) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #171717 | `--lozema-bg-subtle` | slight (4.4) | `--lozema-grid-foot-bg` |
| LZ-CLR-D059 | Table checkbox | Background | #071222 | rgb(7, 18, 34) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (5.2) | `--lozema-bg-field` |
| LZ-CLR-D060 | Table checkbox | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #838383 | `--lozema-border-control` | large (24.1) | `--lozema-border-control` |
| LZ-CLR-D061 | Table checkbox | Background | #0d6efd | rgb(13, 110, 253) | 100% | checked | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-selected.png` | #3d8bff | `--lozema-accent` | clear (8.1) | `--lozema-accent` |

### Buttons

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D062 | Main button | Background | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-action-bg` | large (42.8) | `--lozema-action-bg` |
| LZ-CLR-D063 | Main button | Text | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #000000 | `--lozema-text-on-action` | large (100.0) | `--lozema-text-on-action` |
| LZ-CLR-D064 | Main button | Background | #0b5ed7 | rgb(11, 94, 215) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-primary-hover.png` | #ffffff | `--lozema-action-bg-hover` | large (52.5) | `--lozema-action-bg-hover` |
| LZ-CLR-D065 | Main button | Background | #0d6efd | rgb(13, 110, 253) | 100%, element at 65% | disabled, 65% opacity | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #1f1f1f | `--lozema-bg-disabled` | large (40.9) | `--lozema-action-bg` |
| LZ-CLR-D066 | Main button | Text | #ffffff | rgb(255, 255, 255) | 100%, element at 65% | disabled, 65% opacity | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #6e6e6e | `--lozema-text-disabled` | large (46.2) | `--lozema-text-on-action` |
| LZ-CLR-D067 | Default button | Background | #0a182c | rgb(10, 24, 44) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #0a0a0a | `--lozema-bg-surface` | clear (7.8) | `--lozema-bg-surface` |
| LZ-CLR-D068 | Default button | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D069 | Default button | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #4f4f4f | `--lozema-border-default` | clear (6.5) | `--lozema-border-default` |
| LZ-CLR-D070 | Default button icon | Icon | #8075af | rgb(128, 117, 175) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | large (35.6) | `--lozema-icon-button` |
| LZ-CLR-D071 | Default button | Background | #0a182c | rgb(10, 24, 44) | 100% | hover | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-default-hover.png` | #1f1f1f | `--lozema-bg-hover` | clear (5.4) | `--lozema-bg-surface` |
| LZ-CLR-D072 | Tool button | Background | #0d6efd | rgb(13, 110, 253) | 35% | pressed | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #0b1f3f | `--lozema-bg-selected` | clear (10.0) | `--lozema-bg-menu-hover` |
| LZ-CLR-D073 | Destructive button | Background | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #ff8589 | `--lozema-danger-action-bg` | large (17.1) | `--lozema-danger-action-bg` |
| LZ-CLR-D074 | Destructive button | Text | #ffffff | rgb(255, 255, 255) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #000000 | `--lozema-danger-on-action` | large (100.0) | `--lozema-danger-on-action` |
| LZ-CLR-D075 | Destructive button | Background | #bb2d3b | rgb(187, 45, 59) | 100% | hover | https://demo.serenity.is/Samples/Components/Bootstrap | none for this state, computed style only | #ff8589 | `--lozema-danger-action-bg` | large (23.0) | `--lozema-danger-action-hover` |
| LZ-CLR-D076 | Success button | Background | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #62c073 | `--lozema-success-text` | large (18.1) | `--lozema-success-solid` |
| LZ-CLR-D077 | Delete icon | Icon | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/order-form.png` | #ff8589 | `--lozema-danger-text` | large (17.1) | `--lozema-danger-text` |

### Inputs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D078 | Text field | Background | #071222 | rgb(7, 18, 34) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #0a0a0a | `--lozema-bg-surface` | clear (5.2) | `--lozema-bg-field` |
| LZ-CLR-D079 | Text field | Typed text | #c8cfdf | rgb(200, 207, 223) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #ebebeb | `--lozema-text-primary` | clear (8.9) | `--lozema-text-field` |
| LZ-CLR-D080 | Text field | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #838383 | `--lozema-border-control` | large (24.1) | `--lozema-border-control` |
| LZ-CLR-D081 | Text field | Edge | #354151 | rgb(53, 65, 81) | 100% | focus | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #838383 | `--lozema-border-control` | large (24.1) | `--lozema-border-control` |
| LZ-CLR-D082 | Text field | Ring | #2671cb | rgb(38, 113, 203) | 25% | focus | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #3d8bff | `--lozema-border-focus` | large (38.3) | `--lozema-ring-field` |
| LZ-CLR-D083 | Text field | Edge | #ea868f | rgb(234, 134, 143) | 100% | invalid | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-invalid.png` | #ff8589 | `--lozema-danger-text` | slight (3.7) | `--lozema-danger-field` |
| LZ-CLR-D084 | Text field | Placeholder | #536078 | rgb(83, 96, 120) | 100% | placeholder | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #a5a5a5 | `--lozema-text-muted` | large (23.8) | `--lozema-text-placeholder` |
| LZ-CLR-D085 | Required mark | Text | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #ff8589 | `--lozema-danger-text` | large (17.1) | `--lozema-danger-text` |
| LZ-CLR-D086 | Checkbox | Background | #071222 | rgb(7, 18, 34) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #0a0a0a | `--lozema-bg-surface` | clear (5.2) | `--lozema-bg-field` |
| LZ-CLR-D087 | Checkbox | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #838383 | `--lozema-border-control` | large (24.1) | `--lozema-border-control` |
| LZ-CLR-D088 | Checkbox | Background | #0d6efd | rgb(13, 110, 253) | 100% | checked | https://demo.serenity.is/Northwind/Product | `azure-dark-en/order-form.png` | #3d8bff | `--lozema-accent` | clear (8.1) | `--lozema-accent` |
| LZ-CLR-D089 | Field add-on | Background | #2b3035 | rgb(43, 48, 53) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/order-form.png` | #171717 | `--lozema-bg-subtle` | clear (10.2) | `--lozema-bg-subtle` |
| LZ-CLR-D090 | Field add-on | Edge | #354151 | rgb(53, 65, 81) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/order-form.png` | #4f4f4f | `--lozema-border-default` | clear (6.5) | `--lozema-border-default` |
| LZ-CLR-D091 | Field label | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D092 | Form section title | Text | #6f82c5 | rgb(111, 130, 197) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-form.png` | #ebebeb | `--lozema-text-primary` | large (33.7) | `--lozema-text-section` |
| LZ-CLR-D093 | Keyboard focus | Ring | #0d6efd | rgb(13, 110, 253) | 100% | focus | https://demo.serenity.is/Samples/Components/Foundations | `azure-dark-en/foundations.png` | #3d8bff | `--lozema-border-focus` | clear (8.1) | `--lozema-border-focus` |

### Tabs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D094 | Tab | Text | #7f8bb5 | rgb(127, 139, 181) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/order-form.png` | #a5a5a5 | `--lozema-text-secondary` | clear (10.2) | `--lozema-tab-text` |
| LZ-CLR-D095 | Tab | Text | #6eb5ff | rgb(110, 181, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-dark-en/order-form.png` | #ebebeb | `--lozema-text-primary` | large (22.4) | `--lozema-tab-active` |
| LZ-CLR-D096 | Tab | Line | #6eb5ff | rgb(110, 181, 255) | 100% | active | https://demo.serenity.is/Northwind/Order | `azure-dark-en/order-form.png` | #3d8bff | `--lozema-accent` | clear (12.6) | `--lozema-tab-active` |
| LZ-CLR-D097 | Boxed tab | Background | #2b3035 | rgb(43, 48, 53) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #171717 | `--lozema-bg-subtle` | clear (10.2) | `--lozema-bg-subtle` |

### Dropdown menus

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D098 | List box | Background | #071222 | rgb(7, 18, 34) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-dropdown.png` | #171717 | `--lozema-bg-raised` | slight (4.4) | `--lozema-bg-field` |
| LZ-CLR-D099 | List box | Edge | #354151 | rgb(53, 65, 81) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-dropdown.png` | #4f4f4f | `--lozema-border-default` | clear (6.5) | `--lozema-border-default` |
| LZ-CLR-D100 | List option | Text | #c8cfdf | rgb(200, 207, 223) | 100% | default | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-dropdown.png` | #ebebeb | `--lozema-text-primary` | clear (8.9) | `--lozema-text-field` |
| LZ-CLR-D101 | List option | Background | #3875d7 | rgb(56, 117, 215) | 100% | current | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-dropdown.png` | #1f1f1f | `--lozema-bg-hover` | large (37.2) | `--lozema-bg-option` |
| LZ-CLR-D102 | List option | Text | #ffffff | rgb(255, 255, 255) | 100% | current | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-dropdown.png` | #ebebeb | `--lozema-text-primary` | clear (6.0) | `--lozema-text-on-option` |
| LZ-CLR-D103 | Menu | Background | #071222 | rgb(7, 18, 34) | 100% | open | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-row-menu.png` | #171717 | `--lozema-bg-raised` | slight (4.4) | `--lozema-bg-menu` |
| LZ-CLR-D104 | Menu | Edge | #ffffff | rgb(255, 255, 255) | 15% | open | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-row-menu.png` | #4f4f4f | `--lozema-border-default` | clear (10.3) | `--lozema-border-menu` |
| LZ-CLR-D105 | Menu item | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-row-menu.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D106 | Menu item | Background | #0d6efd | rgb(13, 110, 253) | 35% | hover | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-row-menu.png` | #1f1f1f | `--lozema-bg-hover` | clear (14.7) | `--lozema-bg-menu-hover` |
| LZ-CLR-D107 | Menu item, destructive | Text | #dc3545 | rgb(220, 53, 69) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-row-menu.png` | #ff8589 | `--lozema-danger-text` | large (17.1) | `--lozema-danger-text` |
| LZ-CLR-D108 | Menu item | Background | #0d6efd | rgb(13, 110, 253) | 100% | checked | https://demo.serenity.is/ | `azure-dark-en/user-menu.png` | #0b1f3f | `--lozema-bg-selected` | large (37.2) | `--lozema-action-bg` |
| LZ-CLR-D109 | Menu item | Text | #ffffff | rgb(255, 255, 255) | 100% | checked | https://demo.serenity.is/ | `azure-dark-en/user-menu.png` | #ebebeb | `--lozema-text-primary` | clear (6.0) | `--lozema-text-on-action` |
| LZ-CLR-D110 | Quick search result | Background | #031633 | rgb(3, 22, 51) | 100% | current | https://demo.serenity.is/ | `azure-dark-en/search.png` | #0b1f3f | `--lozema-bg-selected` | slight (3.9) | `--lozema-bg-search-option` |
| LZ-CLR-D111 | Quick search hints | Background | #2b3035 | rgb(43, 48, 53) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/search.png` | #171717 | `--lozema-bg-subtle` | clear (10.2) | `--lozema-bg-subtle` |

### Dialogs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D112 | Dialog | Background | #0a182c | rgb(10, 24, 44) | 100% | open | https://demo.serenity.is/Northwind/Region | `azure-dark-en/region-dialog.png` | #171717 | `--lozema-bg-raised` | slight (4.5) | `--lozema-bg-raised` |
| LZ-CLR-D113 | Dialog | Edge | #354151 | rgb(53, 65, 81) | 100% | open | https://demo.serenity.is/Northwind/Region | `azure-dark-en/region-dialog.png` | #4f4f4f | `--lozema-border-default` | clear (6.5) | `--lozema-border-subtle` |
| LZ-CLR-D114 | Dialog title | Text | #d0d6e3 | rgb(208, 214, 227) | 100% | open | https://demo.serenity.is/Northwind/Region | `azure-dark-en/region-dialog.png` | #ebebeb | `--lozema-text-primary` | clear (6.7) | `--lozema-text-primary` |
| LZ-CLR-D115 | Page behind a dialog | Cover | #000000 | rgb(0, 0, 0) | 28% | open | https://demo.serenity.is/Northwind/Region | `azure-dark-en/region-dialog.png` | #000000 45% | fixed value | too small to see (0.1) | dialog backdrop |
| LZ-CLR-D116 | Notification panel | Background | #0a182c | rgb(10, 24, 44) | 100% | open | https://demo.serenity.is/ | `azure-dark-en/notifications.png` | #171717 | `--lozema-bg-raised` | slight (4.5) | `--lozema-bg-raised` |
| LZ-CLR-D117 | Notification panel | Edge | #354151 | rgb(53, 65, 81) | 100% | open | https://demo.serenity.is/ | `azure-dark-en/notifications.png` | #4f4f4f | `--lozema-border-default` | clear (6.5) | `--lozema-border-default` |

### Success

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D118 | Success message | Background | #051b11 | rgb(5, 27, 17) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #0c2413 | `--lozema-success-bg` | slight (3.7) | `--lozema-success-bg` |
| LZ-CLR-D119 | Success message | Text | #75b798 | rgb(117, 183, 152) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #62c073 | `--lozema-success-text` | clear (6.7) | `--lozema-success-on-bg` |
| LZ-CLR-D120 | Success message | Edge | #0f5132 | rgb(15, 81, 50) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #62c073 | `--lozema-success-text` | large (35.0) | `--lozema-success-edge` |
| LZ-CLR-D121 | Status label icon | Icon | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders-shipped.png` | #62c073 | `--lozema-success-text` | large (18.1) | `--lozema-success-solid` |
| LZ-CLR-D122 | Count label | Background | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/ | `azure-dark-en/dashboard.png` | #62c073 | `--lozema-success-text` | large (18.1) | `--lozema-success-solid` |
| LZ-CLR-D123 | Success toast | Background | #51a351 | rgb(81, 163, 81) | 100% | open | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-dark-en/messages.png` | #171717 | `--lozema-bg-raised` | large (46.2) | `--lozema-toast-success-bg` |
| LZ-CLR-D124 | Success toast | Text | #ffffff | rgb(255, 255, 255) | 100% | open | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-dark-en/messages.png` | #ebebeb | `--lozema-text-primary` | clear (6.0) | `--lozema-danger-on-action` |

### Warning

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D125 | Warning message | Background | #332701 | rgb(51, 39, 1) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #2e2000 | `--lozema-warning-bg` | slight (2.6) | `--lozema-warning-bg` |
| LZ-CLR-D126 | Warning message | Text | #ffda6a | rgb(255, 218, 106) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #ffc107 | `--lozema-warning-text` | clear (6.7) | `--lozema-warning-on-bg` |
| LZ-CLR-D127 | Warning message | Edge | #997404 | rgb(153, 116, 4) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #ffc107 | `--lozema-warning-text` | large (27.0) | `--lozema-warning-edge` |
| LZ-CLR-D128 | Warning dialog button | Background | #ffc107 | rgb(255, 193, 7) | 100% | default | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-dark-en/message-warning.png` | #ffc107 | `--lozema-warning-text` | same | `--lozema-warning-solid` |

### Error

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D129 | Error message | Background | #2c0b0e | rgb(44, 11, 14) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #331012 | `--lozema-danger-bg` | slight (2.3) | `--lozema-danger-bg` |
| LZ-CLR-D130 | Error message | Text | #ea868f | rgb(234, 134, 143) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #ff8589 | `--lozema-danger-text` | slight (3.7) | `--lozema-danger-on-bg` |
| LZ-CLR-D131 | Error message | Edge | #842029 | rgb(132, 32, 41) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #ff8589 | `--lozema-danger-text` | large (34.4) | `--lozema-danger-edge` |
| LZ-CLR-D132 | Error toast | Background | #bd362f | rgb(189, 54, 47) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-invalid.png` | #171717 | `--lozema-bg-raised` | large (37.3) | `--lozema-toast-danger-bg` |
| LZ-CLR-D133 | Error toast | Text | #ffffff | rgb(255, 255, 255) | 100% | open | https://demo.serenity.is/Northwind/Product | `azure-dark-en/product-invalid.png` | #ebebeb | `--lozema-text-primary` | clear (6.0) | `--lozema-danger-on-action` |

### Information

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D134 | Information message | Background | #032830 | rgb(3, 40, 48) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #04242b | `--lozema-info-bg` | too small to see (1.5) | `--lozema-info-bg` |
| LZ-CLR-D135 | Information message | Text | #6edff6 | rgb(110, 223, 246) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #0dcaf0 | `--lozema-info-text` | clear (7.8) | `--lozema-info-on-bg` |
| LZ-CLR-D136 | Information message | Edge | #087990 | rgb(8, 121, 144) | 100% | default | https://demo.serenity.is/Samples/Components/Bootstrap | `azure-dark-en/bootstrap.png` | #0dcaf0 | `--lozema-info-text` | large (24.7) | `--lozema-info-edge` |
| LZ-CLR-D137 | Information dialog button | Background | #0dcaf0 | rgb(13, 202, 240) | 100% | default | https://demo.serenity.is/Samples/CustomDialogs/Messages | `azure-dark-en/message-info.png` | #0dcaf0 | `--lozema-info-text` | same | `--lozema-info-solid` |

### Neutral status

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D138 | Status label | Background | #dee2e6 | rgb(222, 226, 230) | 10% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #1f1f1f | `--lozema-bg-disabled` | clear (6.3) | `--lozema-neutral-bg` |
| LZ-CLR-D139 | Status label | Text | #d8dde5 | rgb(216, 221, 229) | 84% | default | https://demo.serenity.is/Northwind/Order | `azure-dark-en/orders.png` | #ebebeb | `--lozema-text-primary` | clear (13.1) | `--lozema-neutral-on-bg` |

### Inputs

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D140 | Read-only field | Background | #0d1c32 | rgb(13, 28, 50) | 100% | read-only | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #1f1f1f | `--lozema-bg-disabled` | slight (5.0) | `--lozema-bg-disabled` |
| LZ-CLR-D141 | Disabled text | Text | #6c727f | rgb(108, 114, 127) | 100% | disabled | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #6e6e6e | `--lozema-text-disabled` | slight (2.5) | `--lozema-text-disabled` |

### Success

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D142 | Success text | Text and icon | #198754 | rgb(25, 135, 84) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #62c073 | `--lozema-success-text` | large (18.1) | `--lozema-success-text` |

### Warning

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D143 | Warning text | Text | #ffda6a | rgb(255, 218, 106) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #ffc107 | `--lozema-warning-text` | clear (6.7) | `--lozema-warning-text` |

### Information

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D144 | Information text | Text | #6edff6 | rgb(110, 223, 246) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #0dcaf0 | `--lozema-info-text` | clear (7.8) | `--lozema-info-text` |

### Charts

| Color ID | Component | Usage | Measured HEX | RGB | Opacity | State | Source page | Screenshot (private) | Lozema P1 | P1 token | Difference | Corrected token |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LZ-CLR-D145 | Chart series 1 | Line or area | #0d6efd | rgb(13, 110, 253) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #3d8bff | `--lozema-accent` | clear (8.1) | `--lozema-chart-1` |
| LZ-CLR-D146 | Chart series 2 | Line or area | #fd7e14 | rgb(253, 126, 20) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | #a5a5a5 | `--lozema-text-muted` | large (18.3) | `--lozema-chart-2` |
| LZ-CLR-D147 | Chart series 3 | Line or area | #836ba8 | rgb(131, 107, 168) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | not used | none | new | `--lozema-chart-3` |
| LZ-CLR-D148 | Chart series 4 | Line or area | #20c997 | rgb(32, 201, 151) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | not used | none | new | `--lozema-chart-4` |
| LZ-CLR-D149 | Chart series 5 | Line or area | #d63384 | rgb(214, 51, 132) | 100% | default | https://demo.serenity.is/ (theme variable) | none, value read from the theme variables | not used | none | new | `--lozema-chart-5` |

## Borders, shadows and radii

| Component | Radius | Shadow | P1 radius | P2 radius |
| --- | --- | --- | --- | --- |
| Top bar icons | 5.25px | none | 6px | 5.25px |
| Top bar search box | 5.25px | none | 6px | 5.25px |
| Shortcut key | 3.5px | none | 4px | 3.5px |
| Sign-in card | 5.25px | rgba(53, 65, 76, 0.03) 0px 2px 4px 0px | 6px | 5.25px |
| Card | 5.25px | rgba(53, 65, 76, 0.03) 0px 2px 4px 0px | 6px | 5.25px |
| Form panel | 5.25px | rgba(53, 65, 76, 0.03) 0px 2px 4px 0px | 6px | 5.25px |
| Figure card, first tone | 5.25px | none | 6px | 5.25px |
| Figure card, second tone | 5.25px | none | 6px | 5.25px |
| Progress bar | 5.25px | none | 6px | 5.25px |
| Calendar | 5px | none | 6px | 5.25px |
| Table frame | 5.25px | rgba(53, 65, 76, 0.03) 0px 2px 4px 0px | 6px | 5.25px |
| Table header | 0px | color(srgb 0 0 0 / 0.101961) 0px 1px 2px 0px | none | none |
| Table checkbox | 3.5px | none | 4px | 3.5px |
| Main button | 5.25px | none | 6px | 5.25px |
| Default button | 5.25px | none | 6px | 5.25px |
| Tool button | 5.25px | none | 6px | 5.25px |
| Destructive button | 5.25px | none | 6px | 5.25px |
| Success button | 5.25px | none | 6px | 5.25px |
| Text field | 5.25px | none | 6px | 5.25px |
| Checkbox | 3.5px | none | 4px | 3.5px |
| Field add-on | 5.25px | none | 6px | 5.25px |
| Keyboard focus | 5.25px | none | 6px | 5.25px |
| Boxed tab | 5.25px | none | 6px | 5.25px |
| List box | 0px | rgba(0, 0, 0, 0.15) 0px 4px 5px 0px | 6px | 5.25px, kept rounded |
| Menu | 5.25px | none | 6px | 5.25px |
| Quick search result | 5.25px | none | 6px | 5.25px |
| Dialog | 7px | rgba(0, 0, 0, 0.1) 0px 0px 6px 3px | 10px | 7px |
| Notification panel | 7px | rgba(0, 0, 0, 0.15) 0px 7px 14px 0px | 10px | 7px |
| Count label | 5.25px | none | 6px | 5.25px |
| Success toast | 3px | rgb(153, 153, 153) 0px 0px 12px 0px | 6px | 5.25px |
| Warning dialog button | 5.25px | none | 6px | 5.25px |
| Error toast | 3px | rgb(153, 153, 153) 0px 0px 12px 0px | 6px | 5.25px |
| Information dialog button | 5.25px | none | 6px | 5.25px |
| Status label | 999px | oklab(0.262091 -0.00351528 -0.00880849 / 0.164784) 0px 0px 0px 1px inset | 4px | full |

Line widths are 1 px everywhere, except 2 px under the active notification tab and around the upload area, and 5 px on top of messages.

## States that are not in the demo

- Info and warning toasts were not seen. The demo's own examples open green toasts. Lozema shows these two on a neutral panel.
- The default button does not change on hover in the reference. Lozema follows that.
- A high contrast theme does not exist in the reference. Lozema's high contrast theme is built from Azure's darker colors and is an addition for accessibility.
