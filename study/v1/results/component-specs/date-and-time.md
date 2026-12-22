# Date and time

9 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Calendar grid mirrors; stored value stays ISO Gregorian.
- **Responsive:** Picker becomes sheet on phones.
- **Accessibility:** Grid keys for dates, typed entry always possible.
- **Data:** Date value, limits, locale, calendar type.

## LZ-DAT-01 Date picker

Choose a date. Core. Decision: Adapt.

Anatomy: (1) Field (2) calendar.

| Topic | Specification |
| --- | --- |
| Variants and states | Invalid, limited |
| Properties and data | value ISO, min, max, calendar: gregorian or hijri display |
| Events | change, open |
| Keyboard | typing always works; arrows by day; PageUp by month; Home, End by week |
| Accessibility | dialog with a grid; full date is each day's name |
| Direction and language | grid mirrors, so Left is the next day in Arabic |
| Tokens | input tokens, bg-raised, bg-selected |
| Used with | Text field (LZ-INP-01), Popover (LZ-OVL-07) |
| Example | 22/12/2026 |
| Acceptance test | the stored value is 2026-12-22 in both languages |

## LZ-DAT-02 Date range picker

Choose a period. Core. Decision: Build.

Anatomy: (1) Two dates (2) presets.

| Topic | Specification |
| --- | --- |
| Variants and states | Incomplete |
| Properties and data | from, to, presets, max days |
| Events | change |
| Keyboard | as Date picker; Tab between two fields |
| Accessibility | two labelled fields in one group |
| Direction and language | start field at the inline start |
| Tokens | as Date picker |
| Used with | Date picker (LZ-DAT-01), Menu (LZ-OVL-05) |
| Example | آخر 30 يومًا / Last 30 days |
| Acceptance test | an end before the start explains the problem |

## LZ-DAT-03 Time picker

Choose a time. Core. Decision: Adapt.

Anatomy: (1) Field (2) list.

| Topic | Specification |
| --- | --- |
| Variants and states | 12 and 24 hour |
| Properties and data | value HH:mm, step, hour12 |
| Events | change |
| Keyboard | typing; Up and Down by step |
| Accessibility | field with a list of suggestions |
| Direction and language | time stays left to right; ص and م follow the locale |
| Tokens | input tokens |
| Used with | Text field (LZ-INP-01) |
| Example | 10:30 ص / 10:30 AM |
| Acceptance test | midnight and noon are right in both formats |

## LZ-DAT-04 Date and time picker

Choose a moment. Core. Decision: Adapt.

Anatomy: (1) Field (2) calendar (3) time.

| Topic | Specification |
| --- | --- |
| Variants and states | Time zone |
| Properties and data | value ISO with offset, zone |
| Events | change |
| Keyboard | as both parts |
| Accessibility | one group label; time zone shown when it differs |
| Direction and language | date and time are isolated, so 22/12/2026 10:30 never swaps |
| Tokens | as Date picker |
| Used with | Date picker (LZ-DAT-01), Time picker (LZ-DAT-03) |
| Example | موعد الاجتماع / Meeting time |
| Acceptance test | a time on a clock change day saves correctly |

## LZ-DAT-05 Multiple dates picker

Choose several dates. Advanced. Decision: Build.

Anatomy: (1) Field (2) calendar.

- **In scope:** Choose separate days in one calendar.
- **Not in scope:** Repeating rules.
- **States:** Selected.
- **Built from:** Date picker (LZ-DAT-01), Tag (LZ-FBK-03).
- **Preview:** shown in the catalog, not interactive.

## LZ-DAT-06 Month and year picker

Choose a period unit. Advanced. Decision: Adapt.

Anatomy: (1) Field (2) grid.

- **In scope:** Month grid and year list, stored as ISO month.
- **Not in scope:** Fiscal periods.
- **States:** Selected.
- **Built from:** Date picker (LZ-DAT-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-DAT-07 Hijri date display

Show the Hijri equivalent. Core. Decision: Build.

Anatomy: (1) Text beside date.

| Topic | Specification |
| --- | --- |
| Variants and states | On, off |
| Properties and data | date, calendar: umm al-qura |
| Events | none |
| Keyboard | none |
| Accessibility | full text such as 13 Rajab 1448 AH |
| Direction and language | isolated beside the Gregorian date |
| Tokens | text-secondary |
| Used with | Date picker (LZ-DAT-01), Key-value list (LZ-LST-03) |
| Example | 22 ديسمبر 2026 (الموافق 13 رجب 1448 هـ) |
| Acceptance test | always shows the year; matches the platform calendar data for 50 sample dates |

## LZ-DAT-08 Event calendar

See records by date. Advanced. Decision: Build.

Anatomy: (1) Month (2) week (3) day (4) agenda.

- **In scope:** Month, week, day and agenda views, week start by locale.
- **Not in scope:** Syncing with outside calendars.
- **States:** Empty, busy.
- **Built from:** Popover (LZ-OVL-07), Segmented control (LZ-ACT-07).
- **Preview:** shown in the catalog, not interactive.

## LZ-DAT-09 Relative time

Say how long ago. Core. Decision: Build.

Anatomy: (1) Text (2) exact time.

| Topic | Specification |
| --- | --- |
| Variants and states | Live |
| Properties and data | date, maxAge |
| Events | none |
| Keyboard | none |
| Accessibility | time element; exact time available on focus |
| Direction and language | plural forms follow Arabic rules |
| Tokens | text-secondary |
| Used with | Tooltip (LZ-OVL-06), Activity feed (LZ-LST-06) |
| Example | قبل 5 دقائق / 5 minutes ago |
| Acceptance test | Arabic forms for 1, 2, 3, 11 and 100 are correct |
