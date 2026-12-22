# Inputs

19 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Text direction follows content; codes, email and URL stay LTR.
- **Responsive:** Full width on phones, 16 px text on touch.
- **Accessibility:** Label, hint and error linked to the field.
- **Data:** Value, change event, validation result.

## LZ-INP-01 Text field

Single-line text. Core. Decision: Adapt.

Anatomy: (1) Label (2) input (3) hint (4) error.

| Topic | Specification |
| --- | --- |
| Variants and states | Read-only, disabled, invalid |
| Properties and data | value, maxLength, placeholder, readOnly, disabled, required, dir: auto |
| Events | input, change |
| Keyboard | native |
| Accessibility | label, hint and error linked; `aria-invalid` |
| Direction and language | direction follows the first strong letter |
| Tokens | input tokens, control-font |
| Used with | Form field (LZ-FRM-01), Field add-ons (LZ-INP-11) |
| Example | اسم الشركة / Company name |
| Acceptance test | شركة ABC 123 keeps its order while typing and after saving |

## LZ-INP-02 Text area

Long text. Core. Decision: Adapt.

Anatomy: (1) Label (2) area (3) counter.

| Topic | Specification |
| --- | --- |
| Variants and states | Auto grow, invalid |
| Properties and data | value, rows, maxRows, maxLength |
| Events | input, change |
| Keyboard | native; Tab leaves |
| Accessibility | counter is announced near the limit only |
| Direction and language | each paragraph sets its own direction |
| Tokens | input tokens |
| Used with | Form field (LZ-FRM-01) |
| Example | ملاحظات / Notes |
| Acceptance test | grows to maxRows, then scrolls |

## LZ-INP-03 Number field

Numeric entry. Core. Decision: Adapt.

Anatomy: (1) Input (2) steps (3) unit.

| Topic | Specification |
| --- | --- |
| Variants and states | Min, max, invalid |
| Properties and data | value, min, max, step, decimals, unit |
| Events | change |
| Keyboard | Up and Down change by step |
| Accessibility | numeric keypad on touch; limits in the hint |
| Direction and language | digits stay left to right; ٠-٩ typed are accepted and stored as 0-9 |
| Tokens | input tokens, tabular digits |
| Used with | Field add-ons (LZ-INP-11) |
| Example | الكمية / Quantity |
| Acceptance test | ١٢٫٥ and 12.5 store the same value |

## LZ-INP-04 Currency field

Money entry. Core. Decision: Adapt.

Anatomy: (1) Input (2) currency.

| Topic | Specification |
| --- | --- |
| Variants and states | Locale formats |
| Properties and data | value, currency, decimals |
| Events | change |
| Keyboard | as Number field |
| Accessibility | currency is part of the name |
| Direction and language | currency position follows the locale; amount stays left to right |
| Tokens | input tokens |
| Used with | Number field (LZ-INP-03) |
| Example | 1,250.00 ر.س / SAR 1,250.00 |
| Acceptance test | currency with 3 decimals, such as KWD, is kept exactly |

## LZ-INP-05 Password field

Secret entry. Core. Decision: Adapt.

Anatomy: (1) Input (2) reveal.

| Topic | Specification |
| --- | --- |
| Variants and states | Hidden, shown |
| Properties and data | value, revealed, autocomplete |
| Events | input, reveal |
| Keyboard | Tab to reveal button |
| Accessibility | reveal button has a pressed state |
| Direction and language | always left to right |
| Tokens | input tokens |
| Used with | Icon button (LZ-ACT-02), Password strength (LZ-INP-06) |
| Example | كلمة المرور / Password |
| Acceptance test | password managers fill it; paste is allowed |

## LZ-INP-06 Password strength

Guide a new password. Core. Decision: Reuse.

Anatomy: (1) Rules (2) meter.

| Topic | Specification |
| --- | --- |
| Variants and states | Weak to strong |
| Properties and data | value, rules, confirmId |
| Events | rule change |
| Keyboard | none |
| Accessibility | rules are a list; result announced after a pause |
| Direction and language | text mirrors, meter fills from the inline start |
| Tokens | success-text, warning-text, danger-text |
| Used with | Password field (LZ-INP-05) |
| Example | 8 أحرف على الأقل / At least 8 characters |
| Acceptance test | server applies the same rules |

## LZ-INP-07 One-time code

Enter a short code. Core. Decision: Build.

Anatomy: (1) Digit boxes.

| Topic | Specification |
| --- | --- |
| Variants and states | Complete, invalid |
| Properties and data | length, value |
| Events | complete, change |
| Keyboard | typing moves on; Backspace moves back; paste fills all |
| Accessibility | one group label; browser code fill allowed |
| Direction and language | boxes stay left to right |
| Tokens | input tokens, code style |
| Used with | Two-factor setup (LZ-ADM-11) |
| Example | رمز التحقق / Verification code |
| Acceptance test | paste of ١٢٣٤٥٦ gives 123456 |

## LZ-INP-08 Email and URL field

Validated address. Core. Decision: Adapt.

Anatomy: (1) Input.

| Topic | Specification |
| --- | --- |
| Variants and states | Invalid |
| Properties and data | type: email or url, value |
| Events | change |
| Keyboard | native |
| Accessibility | error gives an example of a valid value |
| Direction and language | always left to right, aligned to the inline start when empty |
| Tokens | input tokens |
| Used with | Form field (LZ-FRM-01) |
| Example | name@example.com |
| Acceptance test | an Arabic label with a Latin value keeps both in order |

## LZ-INP-09 Phone field

Phone with country code. Advanced. Decision: Build.

Anatomy: (1) Code (2) number.

- **In scope:** Country code list, number stored in international form, always left to right.
- **Not in scope:** Checking that a number is in use.
- **States:** Invalid.
- **Built from:** Combobox (LZ-SEL-06), Text field (LZ-INP-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-INP-10 Masked field

Fixed pattern entry. Advanced. Decision: Build.

Anatomy: (1) Input (2) mask.

- **In scope:** Fixed patterns such as a national ID, digits typed in either script.
- **Not in scope:** Free scripting of masks.
- **States:** Incomplete.
- **Built from:** Text field (LZ-INP-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-INP-11 Field add-ons

Unit, icon or button in a field. Core. Decision: Adapt.

Anatomy: (1) Prefix (2) suffix.

| Topic | Specification |
| --- | --- |
| Variants and states | Interactive, static |
| Properties and data | start, end, interactive |
| Events | action of the add-on |
| Keyboard | Tab reaches only interactive add-ons |
| Accessibility | static units are part of the hint |
| Direction and language | start and end mirror |
| Tokens | text-muted, border-control |
| Used with | Number field (LZ-INP-03), Text field (LZ-INP-01) |
| Example | كجم / kg |
| Acceptance test | add-on never covers the value or the error icon |

## LZ-INP-12 File upload

Attach files. Core. Decision: Adapt.

Anatomy: (1) Drop area (2) list (3) progress.

| Topic | Specification |
| --- | --- |
| Variants and states | Uploading, failed, done |
| Properties and data | accept, maxSize, multiple, files |
| Events | add, progress, remove, error |
| Keyboard | Enter opens the picker; Delete removes the focused file |
| Accessibility | real file input; progress and errors announced |
| Direction and language | file names isolated |
| Tokens | border-default, progress uses accent |
| Used with | Progress bar (LZ-FBK-06), Button (LZ-ACT-01) |
| Example | أسقط الملفات هنا أو اخترها / Drop files here or choose |
| Acceptance test | wrong type and size are refused by the server too |

## LZ-INP-13 Image upload

Attach and preview images. Core. Decision: Adapt.

Anatomy: (1) Drop area (2) thumbnail.

| Topic | Specification |
| --- | --- |
| Variants and states | Uploading, failed |
| Properties and data | as File upload, plus aspect, alt |
| Events | as File upload |
| Keyboard | as File upload |
| Accessibility | asks for a text description when the image has meaning |
| Direction and language | thumbnails flow from the inline start |
| Tokens | as File upload |
| Used with | File upload (LZ-INP-12) |
| Example | صورة المنتج / Product image |
| Acceptance test | failed preview shows the file name, not a broken image |

## LZ-INP-14 Rich text editor

Formatted text. Advanced. Decision: Adapt.

Anatomy: (1) Toolbar (2) area.

- **In scope:** Bold, lists, links, tables, per-paragraph direction, cleaned on the server.
- **Not in scope:** Page layout, comments, shared editing.
- **States:** Read-only.
- **Built from:** Toolbar (LZ-ACT-08), Dialog (LZ-OVL-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-INP-15 Color picker

Choose a color. Advanced. Decision: Build.

Anatomy: (1) Swatch (2) field.

- **In scope:** Preset swatches and a hex value with a contrast hint.
- **Not in scope:** Gradients, screen picker.
- **States:** Selected.
- **Built from:** Popover (LZ-OVL-07), Text field (LZ-INP-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-INP-16 Slider

Choose from a range. Advanced. Decision: Build.

Anatomy: (1) Track (2) handle.

- **In scope:** One or two handles, arrow keys, linked number field.
- **Not in scope:** Vertical sliders.
- **States:** Single, range.
- **Built from:** Number field (LZ-INP-03).
- **Preview:** shown in the catalog, not interactive.

## LZ-INP-17 Rating

Give a score. Deferred. Decision: Build.

Anatomy: (1) Symbols.

- **In scope:** Read-only and 1 to 5 entry as a radio group.
- **Not in scope:** Half steps, custom symbols.
- **States:** Read-only.
- **Built from:** Radio group (LZ-SEL-03).
- **Preview:** specification only.

## LZ-INP-18 Signature pad

Capture a signature. Deferred. Decision: Build.

Anatomy: (1) Canvas (2) clear.

- **In scope:** Drawn signature with clear, plus a typed alternative.
- **Not in scope:** Legal digital signing.
- **States:** Empty, signed.
- **Built from:** Dialog (LZ-OVL-01), File upload (LZ-INP-12).
- **Preview:** specification only.

## LZ-INP-19 Icon picker

Choose an icon. Advanced. Decision: Build.

Anatomy: (1) Field (2) searchable icon list.

- **In scope:** Search the Lozema icon set by Arabic and English names.
- **Not in scope:** Uploading icons.
- **States:** Selected, no results.
- **Built from:** Combobox (LZ-SEL-06), Popover (LZ-OVL-07).
- **Preview:** shown in the catalog, not interactive.
