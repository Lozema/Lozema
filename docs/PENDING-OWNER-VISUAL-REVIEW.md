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

### 16. Where the audit log settings and the archive stand

![Arabic](review/16-audit-retention-ar.png) ![English](review/16-audit-retention-en.png)

- **Where:** https://staging.lozema.com/audit/retention, opened from the line under the title of https://staging.lozema.com/audit
- **Question:** may the page about retention and holds stay a link of the audit log, without its own line in the side menu?
- **Built meanwhile:** a link, because few people have the right. The archive is one more filter of the audit log, "Scope", and stands in the second row on a window 1440 pixels wide.
- **Other way:** a line in the side menu, or a section on the page of system settings, which other people may open.
- **Task and pull request:** AD-05.2, #117

## Decided

No entry yet.
