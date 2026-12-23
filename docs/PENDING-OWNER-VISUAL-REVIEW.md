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

### 3. Which notices also go by email at first

![Arabic](review/3-notice-choices-ar.png) ![English](review/3-notice-choices-en.png)

- **Where:** https://staging.lozema.com/account/notices/choices
- **Question:** may every notice stay inside the application until a person asks for email?
- **Built meanwhile:** yes. Each person chooses alone, and email starts off, so that nobody receives letters without asking.
- **Other way:** email on from the start for changes of rights and ended sessions, because they concern security. One value in `NoticeKinds.cs`.
- **Task and pull request:** IM-03.3 and AD-05.1, #126

### 4. Settings of the system as three lines in the menu

![Arabic](review/4-settings-pages-ar.png) ![English](review/4-settings-pages-en.png)

- **Where:** https://staging.lozema.com/settings/company
- **Question:** may system settings, company details and outgoing email stay three lines in the menu?
- **Built meanwhile:** three lines, because each page is then found by its name in the menu and in the search.
- **Other way:** one line "System settings" with three tabs. The menu becomes shorter, and two of the pages need one more click.
- **Task and pull request:** AD-05.1, #PRN

## Decided

No entry yet.
