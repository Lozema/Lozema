# Visual decisions for the owner's review

The owner reviews the whole application once, after the implementation (decided on 2026-12-23). Until then nobody asks about single pages, colors, spacing or icons. Whoever makes a visual choice that the approved design does not settle adds an entry here and goes on.

**What belongs here:** a choice that the owner may want otherwise. **What does not:** a fault. Repair it.

## How to add an entry

1. Take the pictures from the real application with invented data, in Arabic and in English, at double pixel density. Save them as `docs/review/<number>-<short-name>-ar.png` and `-en.png`. Only Lozema may be seen in them, never another product or real people.
2. Copy the block below to the end of "Open", with the next free number. A number is never used twice.
3. When the owner has decided, move the entry to "Decided" with the owner's words and the date.

```
### 1. What the choice is about, in a few words

![Arabic](review/1-short-name-ar.png) ![English](review/1-short-name-en.png)

- **Where:** https://staging.lozema.com/...
- **Question:** one sentence that can be answered with yes, no or a name.
- **Built meanwhile:** what is there now, and why.
- **Other way:** what else is possible, and what it costs.
- **Task and pull request:** AD-04.2, #0
```

## Open

### 1. Old and new value in the audit log (finding F-002)

![Arabic](review/1-old-and-new-value-ar.png) ![English](review/1-old-and-new-value-en.png)

- **Where:** https://staging.lozema.com/audit, then the time of any entry. Entries exist there after `first-data` and a first change.
- **Question:** is F-002 closed? It is the only finding that blocks the Design Freeze, and only the owner closes it.
- **Built meanwhile:** the old value comes first in the direction of reading, crossed out on red; then an arrow, then the new value on green. "Empty" and "Removed" are written as words, so color is never the only sign. Codes, sizes, prices and dates keep their own direction inside Arabic text.
- **Checked:** `tests/app/audit.test.ts` changes records in the running application, reads the entries from the database and compares every value, its order and its direction with the page, in both languages, on every pull request.
- **Other way:** two columns, "before" and "after". Easier to compare many fields, but too wide for the panel and for phones.
- **Task and pull request:** AD-05.2, #113

### 15. Short name of the saved views on a phone

![Arabic](review/15-saved-views-phone-ar.png) ![English](review/15-saved-views-phone-en.png)

- **Where:** https://staging.lozema.com/orders on a phone.
- **Question:** may the button show only the name of the view on a phone, without the word "Views"?
- **Built meanwhile:** yes, so that it shares a line with the export. Screen readers still hear the whole name, and wide screens show it.
- **Also:** the row under the pointer has a light background now, in every list.
- **Other way:** the full name, which takes a line of its own.
- **Task and pull request:** IM-04.4, #132

## Decided

No entry yet.
