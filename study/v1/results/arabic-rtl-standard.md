# Arabic and right-to-left standard

Proposed, 2026-12-22, not approved. Arabic is the baseline: a screen is designed, built and tested in Arabic first, then checked in English. "Verified" means that it was tested in this study. Each rule has a test that can fail.

## 1. Page and language

| ID | Rule | Test |
| --- | --- | --- |
| AR-01 | The server sends `lang="ar"` and `dir="rtl"` on the root element for every page, sign-in and error pages included. No script sets direction after load. | Page source with scripts off |
| AR-02 | With no saved choice, the language is Arabic. The browser's language is not used to change it. | New visitor with an English browser gets Arabic |
| AR-03 | The order is: user's saved choice, then cookie, then Arabic. | Three cases in a server test |
| AR-04 | Changing language keeps the address, filters and record. Typed values that are not saved are kept. | Switch on a filtered list and on a changed form |
| AR-05 | Text in the other language carries its own `lang`. | Screen reader changes voice on the language menu |

Findings in free Serenity: its main layout sets `lang` but not `dir`, and the list of supported cultures in the Serene template does **not** include Arabic, although Arabic texts are shipped. Lozema's layout and culture list must add both.

## 2. Layout

| ID | Rule | Test |
| --- | --- | --- |
| AR-06 | Styles use logical properties only: inline-start, inline-end, block-start, block-end. | Style check fails on left, right, and physical margins and borders |
| AR-07 | Icons that show direction flip: arrows, chevrons, back, next, send, indent, undo. | Icon page in both directions |
| AR-08 | Icons that do not show direction never flip: clock, check, search, media controls, logos, numbers. | Same page |
| AR-09 | Arrow keys follow what the eye sees in tabs, grids, calendars and menus. | Keyboard test in both directions |
| AR-10 | Scrollbars, drawers, toasts and pinned columns follow inline start and end. | Screenshots in both directions |
| AR-11 | Charts put categories, and time, from right to left in Arabic. A setting can turn this off. | Chart page. Decided by the owner on 2026-12-22 (D5): the first and last dates and the direction are shown and read out. |

## 3. Mixed text

| ID | Rule | Test |
| --- | --- | --- |
| AR-12 | Values from data are isolated with `bdi` or `dir="auto"`. | "شركة ABC (2026)" beside a number keeps its order |
| AR-13 | Codes, email, URL, phone, file paths and versions are always left to right. | +966 11 234 5678 inside an Arabic sentence |
| AR-14 | A date with a time is one isolated unit. | 22/12/2026 10:30 never shows as 10:30 22/12/2026. Free Serenity fails this today (verified). |
| AR-15 | Free text fields use automatic direction, for each paragraph. | Arabic and English lines in one note |
| AR-16 | Hidden direction marks are not stored with data. | Copy and paste from a document, then read the stored value |

## 4. Numbers, money and dates

| ID | Rule | Test |
| --- | --- | --- |
| AR-17 | Stored values are neutral: plain numbers, ISO 8601 Gregorian dates, ISO currency codes. | Database value is the same from both languages |
| AR-18 | **Awaiting the owner's confirmation:** Arabic shows Latin digits (0-9). Arabic digits (٠-٩) are a user setting. | Setting changes every number, and none in codes |
| AR-19 | **Awaiting the owner's confirmation:** Arabic shows Gregorian dates. Hijri (Umm al-Qura) is an optional second date, always with its year and the letters هـ. | 22 ديسمبر 2026 beside 13 رجب 1448 هـ |
| AR-20 | Fields accept both kinds of digits, and the separators ٫ and ٬. | ١٢٫٥ saves as 12.5 |
| AR-21 | Currency decimals follow the currency: 2 for SAR, 3 for KWD, 0 for JPY. | 1.234 KWD is kept |
| AR-22 | The .NET culture is `ar` with a stated calendar and digits. A country culture such as `ar-SA` is not used without checking its calendar, because it may switch dates to Hijri. | Server test prints one date in each supported culture (to be run in stage 9) |
| AR-23 | The first day of the week follows the organization's setting. Proposal: Sunday. | Calendar in both languages |

## 5. Search and sorting

Searching compares a normalized copy. The original text is never changed.

| Step | Example |
| --- | --- |
| Use standard letter forms | ﻻ becomes لا |
| Remove vowel marks and tatweel | مُحَمَّد becomes محمد; كتـاب becomes كتاب |
| Join alef forms | أ إ آ ٱ become ا |
| Join final forms | ى becomes ي; ة becomes ه |
| Join hamza carriers | ؤ becomes و; ئ becomes ي |
| Join digits | ١٢٣ becomes 123 |
| Ignore letter case | ABC becomes abc |

| ID | Rule | Test |
| --- | --- | --- |
| AR-24 | The browser and the database use the same steps and the same shared test list. | One file of word pairs runs in both |
| AR-25 | Exact matches come before normalized matches. | علي before على when علي is typed |
| AR-26 | Sorting uses an Arabic collation in the database. | آدم، أحمد، احمد، إيمان، بدر |
| AR-27 | Users can search with or without the article ال. Matches at the start of a word come first, and the article does not count as the start. Matches inside a word appear only when nothing starts with the term. | نور finds شركة النور; منتجات finds المنتجات |
| AR-41 | An old and a new value follow the direction of the interface. Each value is isolated, and the arrow points to the new one. | 132 pairs in both directions, empty values included, on real audit records (F-002) |
| AR-42 | Search accepts Arabic and English words in both interfaces. | 34 bilingual queries |
| AR-43 | The logo never mirrors. The back arrow before it does. | Header in both languages |

Verified on PostgreSQL 16: a normalizing function finds أحمد from احمد, مدرسة from مدرسه, على from علي, and طلب ١٢٣ from 123. A trigram index on that function answered a search over 200,000 rows in about 2 ms on the test machine. The collation `ar-x-icu` gave the order in AR-26, while the plain order put احمد after إيمان. The planned version, PostgreSQL 18, still has to be tested.

## 6. Words and grammar

| ID | Rule | Test |
| --- | --- | --- |
| AR-28 | Sentences and button labels are whole phrases, never joined from parts. | "طلب جديد", not "جديد طلب" |
| AR-29 | Counts use the six Arabic plural forms. | 0, 1, 2, 3, 11 and 100 طلب |
| AR-30 | Sentences about people do not guess gender. Neutral wording is used where possible. | Review list in the text files |
| AR-31 | Every key exists in Arabic and English before release. Missing keys fail the build. | Text check in the build |
| AR-32 | Validation, API errors, emails and exports are translated too. | Trigger each kind once |
| AR-33 | Tone is clear modern standard Arabic. Buttons use verbal nouns: حفظ, إلغاء, حذف. | Native speaker review |

Plural forms for "order":

| Count | Text |
| --- | --- |
| 0 | لا توجد طلبات |
| 1 | طلب واحد |
| 2 | طلبان |
| 3 to 10 | 3 طلبات |
| 11 to 99 | 11 طلبًا |
| 100 | 100 طلب |

## 7. Type

| ID | Rule | Test |
| --- | --- | --- |
| AR-34 | Arabic line height is larger than Latin, as in design-tokens.md. | Marks are not cut at 200% text zoom |
| AR-35 | No letter spacing, no italics and no capital-letter styling on Arabic. | Style check |
| AR-36 | Underlines leave room for dots below letters. | Links with ي and ب |
| AR-37 | Fonts are served by the application, not by an outside host. | No outside font request |

The owner asked for a font change on 2026-12-22. Preview P3 uses IBM Plex Sans Arabic beside Poppins. Candidates that were considered, both under the SIL Open Font License 1.1: [Noto Sans Arabic](https://www.npmjs.com/package/@fontsource-variable/noto-sans-arabic) and [IBM Plex Sans Arabic](https://www.npmjs.com/package/@fontsource/ibm-plex-sans-arabic). The license text must be shipped with the font.

## 8. Exports and print

| ID | Rule | Test |
| --- | --- | --- |
| AR-38 | Excel sheets open right to left in Arabic. | Open the file |
| AR-39 | PDF files join Arabic letters and keep mixed text in order. | Compare text with the screen |
| AR-40 | CSV files are UTF-8 and open correctly in Excel. | Open the file |

## 9. Test text

Every component is tested with: شركة النور للتجارة (short), a 60-letter name, شركة ABC 123 (mixed), مُحَمَّد (marks), +966 11 234 5678 (phone), and an empty value.
