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

### 17. Where the hint of a search field begins

![Arabic](review/17-search-field-ar.png) ![English](review/17-search-field-en.png)

- **Where:** https://staging.lozema.com/products
- **Question:** Should the hint of an empty search field begin where the page begins, on the right in Arabic, and end with dots when it is too long?
- **Built meanwhile:** Yes. Before, a long Arabic hint lost its first word on a phone, and the search sign touched the edge of the field.
- **Other way:** Shorter hints that fit on every screen. The search would then say less about what it finds.
- **Task and pull request:** IM-02.3, pull request 107

## Decided

No entry yet.
