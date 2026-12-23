# Product page pilot: report

22 December 2026. The pilot is ready for the owner's personal review. Nothing here is an approval of the design.

## 1. Summary

The product page works in two layouts, Classic View and Tabbed View, on one shared form. A person can switch at any time, with unsaved changes, errors or a running upload, and nothing is lost or requested again. Classic View stays the default.

All executed tests passed on the final build. Chromium is the only browser that was tested, so Safari, Firefox, real phones and screen readers are still open.

The measured trade-off at 1440 × 900, with 41 fields: Tabbed needs 0.9 steps on average to reach a field and Classic 4.2. Classic is the denser of the two when read from top to bottom, with 6.0 fields per window against 3.8, because every tab repeats the header.

## 2. Preview

- Interactive pilot: https://claude.ai/artifact/VuDXPShVSQFSXHdre36hCF
- Side by side, 15 comparisons and measurements: https://claude.ai/artifact/68P2CSLNcg89MN7vv3D3ve

Both are private. **Preview controls**, at the top of the product page, opens other sample products, hides the proposed fields, changes person and company, makes the next save or upload fail, and places errors in closed sections.

**Simulated:** the server and its delay, saving, uploads, permissions, companies, history, and every field marked "Proposed". Images never leave the browser. The product is fictional and its pictures are original drawings.

## 3. Branch and commit

Branch `claude/project-thread-7qommx`, one commit on top of `03b98e6`, in `study/v1/pilot-product-page/`. It was not pushed or merged. The owner's local repository was not changed: `main` is still at `03b98e6`, with the same 54 uncommitted changes.

The branch is delivered as the file `pilot-branch.bundle`, because writing into the repository's `.git` folder from the cloud was refused. This command, run inside the repository, adds the branch without touching the files that are open:

```
git fetch ~/Downloads/pilot-branch.bundle claude/project-thread-7qommx:claude/project-thread-7qommx
```

## 4. Completed requirements

- Both layouts, the switcher, and one form state, field list, rule set, permission check and data interface.
- Nine tabs that hold every field of today. Tabs without content are left out when proposed fields are hidden.
- Compact header, sticky tabs, sticky action bar, unsaved indicator, and a warning before changes are lost.
- Image manager: upload by button or drop, progress, retry, cancel, order by drag, buttons or keyboard, main image, replace, preview, delete with confirmation, and checks of type and size.
- Error count on each tab, and the first wrong field opens after a failed save.
- Preference per person and company.
- Arabic and English, eight screen sizes, White theme inside the pilot.
- A switch that turns the pilot off, and a tested way back.

## 5. Not included

| Item | Status |
|---|---|
| Real media storage and server | Not available. No backend exists |
| Video files | Links only |
| "Models" as a variation | Color and size only. A third option is a future proposal |
| Preference stored on a server | Kept in this browser. It does not follow the person to another device |
| Global and module preferences | The order is built and tested, but nothing sets them |
| Real check for changes by another person | The dialog of today is kept as a simulation |
| Checks in CI | The repository has no CI. The checks run with `sh tests/run.sh` |
| Reference editor of Amazon Seller Central | It needs a seller account. Only public help pages were found, so the pattern was followed from general knowledge and not measured |

**Fields that are proposals, not existing database fields:** barcode, brand, product type, unit, wholesale price, discount and end date, currency, reserved quantity, reorder quantity, supply time, warehouses, videos, full descriptions, highlights, marketing text, materials, origin, warranty, dimensions, category and custom attributes, variations, weights, package and carton, shipping class, online shop switch, related products and internal notes. Four roles with simulated rights are also a proposal.

## 6. Files

No existing script or stylesheet was changed. `index.html` loads one stylesheet and six scripts in two marked blocks, has another title and description, and opens the product page first.

| New file | Purpose |
|---|---|
| `src/record-page.js`, `.css` | Reusable layout parts |
| `src/media-gallery.js` | Image manager |
| `src/product-schema.js` | Fields, rules, sections and both arrangements |
| `src/product-page.js` | Opens, saves, permissions, preview controls, pilot switch |
| `src/product-sample.js`, `src/pilot-media*` | Fictional data and drawings |
| `tests/` | The checks below |

## 7. Reusable parts

Session (one form state), layout preference, layout switcher, tab row with overflow menu, record header, form section, form grid, error summary, editable rows and media gallery. A layout is only a template with places. Each field element is built once and moved between templates, so there are no duplicate fields or IDs.

New size tokens, defined in the pilot stylesheet only:

| Token | Value | Use |
|---|---|---|
| `--lozema-record-thumb` | 3.5rem | Product image in the header |
| `--lozema-media-tile` | 10.5rem | Smallest width of an image tile |
| `--lozema-record-rest` | 9.75rem | Room for the header, so the action bar stays at the bottom on short tabs |

## 8. Classic View against the page of today

With the current fields only and a product without images, all five cards match in place, size and pixels, in Arabic and English, on desktop and phone.

Intentional differences:

1. The layout switch in the header.
2. The image picker became the image manager.
3. "More actions" gained Save and close, Preview, Refresh and Duplicate where missing.
4. A person without rights sees locked fields.
5. Proposed sections follow below the existing cards and can be hidden.
6. The pilot notice at the top exists only in the preview.

## 9. Tabbed View

Only the open tab is visible. Tabs never wrap. When they do not fit, the row scrolls and a menu lists all sections. The open tab survives refresh and browser Back. In Arabic at 1440 all nine tabs fit. In English the last ones need the menu.

## 10 and 11. Switcher and preference

A switch takes about 29 ms (45 ms with 60 variations and 24 images) and sends no request. The choice is kept per person and company. The lookup order is page, module, global, then Classic.

## 12. Pictures

See the side-by-side page. Baseline pictures were not changed.

## 13. Functional tests

Each scenario ran on both layouts in Arabic and in English.

| Scenario | Classic | Tabbed |
|---|---|---|
| 1 Open a product | PASSED | PASSED |
| 2 Create a product | PASSED | PASSED |
| 3 Edit information | PASSED | PASSED |
| 4 Change pricing | PASSED | PASSED |
| 5 Change inventory | PASSED | PASSED |
| 6 Upload images (simulated) | PASSED | PASSED |
| 7 Reorder images | PASSED | PASSED |
| 8 Change main image | PASSED | PASSED |
| 9 Switch tabs | PASSED (Details, History, Orders) | PASSED (nine tabs) |
| 10 Switch layouts | PASSED | PASSED |
| 11 Switch with unsaved changes | PASSED | PASSED |
| 12 Switch during upload | PASSED | PASSED |
| 13 Errors in closed sections | PASSED (list of errors; no closed tab holds fields) | PASSED |
| 14 Save | PASSED | PASSED |
| 15 Failed saves | PASSED | PASSED |
| 16 Cancel | PASSED | PASSED |
| 17 Refresh the browser | PASSED | PASSED |
| 18 Reopen | PASSED | PASSED |
| 19 Layout preference | PASSED | PASSED |
| 20 Arabic RTL | PASSED | PASSED |
| 21 English LTR | PASSED | PASSED |
| 22 Restricted permissions (simulated) | PASSED | PASSED |
| 23 Read-only (simulated) | PASSED | PASSED |
| 24 Nearly empty product | PASSED | PASSED |
| 25 A lot of data | PASSED | PASSED |
| 26 Many variations | PASSED | PASSED |
| 27 Keyboard | PASSED | PASSED |
| 28 Phone and touch (emulated) | PASSED | PASSED |
| 29 Back and Forward | PASSED | PASSED |
| 30 No unrelated page changed | PASSED | PASSED |

Seven faults were planted on purpose to test the tests. All seven were caught.

Real server, storage and permissions: NOT APPLICABLE, none exist. Safari, Firefox, Windows and real phones: NOT TESTED.

**Screen sizes:** 64 of 64 PASSED (8 sizes, 2 products, 2 layouts, 2 languages), including the state with errors.

## 14. Visual regression

- 16 other pages in four themes, two languages and two sizes: 256 pairs equal. Unequal pairs were taken again, because the browser itself varies slightly between runs on the phone size.
- 27 of 28 existing files are byte for byte the same. `index.html` is the one that differs.
- The component library's own tests were not repeated, because its files and pictures are unchanged. Two of its pages are in the comparison.

## 15. Accessibility

176 of 176 automatic checks PASSED for WCAG 2.2 A and AA, on every tab, dialogs, errors and selection, in White, Azure Accessible and Azure Dark. Keyboard paths passed in scenario 27. Screen readers: NOT TESTED. Automatic checks find only part of all problems.

## 16. Performance

Chromium on a cloud machine. Compare the columns only.

| | Page of today | Classic, current fields | Classic, all | Tabbed, all |
|---|---|---|---|---|
| Form ready, fast connection | 165 ms | 257 ms | 296 ms | 240 ms |
| Form ready, slow connection | 1.8 s | 2.2 s | 2.4 s | 2.2 s |
| Transferred | 365 KB | 806 KB | 806 KB | 445 KB |
| Form elements | 189 | 492 | 1,224 | 281 |

- **The pilot loads later than the page of today.** 120 ms is the simulated server, and the rest is more fields and images. This is not an improvement.
- Compressed scripts grew from 140 to 177 KB, including sample data and preview controls. Styles grew from 19 to 21 KB.
- One load request per opening. Tab and layout switches send none.
- Tab switch 10 ms. Typing 9.4 ms against 9.6 ms today.
- After 210 layout switches, element and listener counts did not grow.

## 17. Arabic and English

Direction, order, language of every visible label, long and mixed names, numbers, codes and barcodes were checked in both. A person whose first language is Arabic should still review the wording.

## 18. Azure protection

2,136 values compared, 0 different. The three Azure themes and `tokens.css` are unchanged.

## 19 and 20. Limits and known issues

1. New images are lost if the browser is refreshed before saving. The page says so. Other changes are restored.
2. Saved changes last until the page is reloaded, because no database exists.
3. On a phone the tabbed header is taller than the classic one, 151 against 118 pixels.
4. In English at 1440 the last tabs are outside the row.
5. In Classic the variations table scrolls sideways inside its card.
6. The page of today keeps old elements in memory: about 26,000 after 46 products, against 5,400 in the pilot. This existed before and was not changed.

**Faults found by the tests and fixed:** the phone page could go blank when tabs showed error counts; image checkboxes were smaller than 24 pixels; an empty message area moved Classic down by 20 pixels; one style rule was too broad.

## 21. Way back

1. **For one browser:** Preview controls, then "Show the previous page". A button below that page returns to the pilot.
2. **For everyone:** delete the two marked blocks in `index.html`. No data has to be changed.
3. **Completely:** delete the branch. `main` never contained the pilot.

Ways 1 and 2 were tested. The previous pages come back equal in pixels.

## 22. Recommended improvements

1. Decide which proposed fields are real before any database work.
2. Shorten English tab names, or accept the menu.
3. Show fewer facts in the header on phones.
4. Watch five to eight people do the same tasks in both layouts before choosing a default. The step counts are calculated and assume the person knows the right tab.

## 23. Proposed roadmap for other modules

A proposal only. Nothing was applied elsewhere.

| Stage | Modules | Reason |
|---|---|---|
| 0 | Product page, after approval, in the production technology | Prove it with a real server, permissions and media |
| 1 | Suppliers and customers | Similar records, low risk |
| 2 | Purchase orders, sales orders and invoices | Need line tables and approval steps |
| 3 | Inventory, warehouses and shipments | Depend on stage 2 |
| 4 | Employees, companies and settings | Sensitive permissions. Settings may not need tabs |

Each stage needs its own field map, tests and approval. Short records should stay in one view.

## 24. Decisions for the owner

1. Is Tabbed View acceptable?
2. Does Classic View need improvements?
3. Which layout is the default? It stays Classic until decided.
4. Do both layouts remain?
5. Is the White theme acceptable?
6. Should the layout go to other modules?
7. Is the design ready for a Design Freeze?
8. May production work begin?

## Work log

| Batch | Goal | Files | Checked by | Left open |
|---|---|---|---|---|
| 1 | Record the state before | `docs/AUDIT.md` | Existing tests | None |
| 2 | Shared session, layouts, switcher | `record-page.*` | Scenarios 9 to 12, 19 | None |
| 3 | Fields, rules, sections | `product-schema.js` | Scenarios 2 to 5, 13, 24 to 26 | Proposed fields need decisions |
| 4 | Images | `media-gallery.js` | Scenarios 6 to 8, 12 | Real storage |
| 5 | Page, save, permissions, pilot switch | `product-page.js` | Scenarios 14 to 18, 22, 23, 29 | Real server |
| 6 | Design rules, protection, way back | `tests/` | Sections 14, 18, 21 | No CI |
| 7 | Comparison and measurements | `compare/` | Side-by-side page | Test with people |
