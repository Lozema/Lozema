# Forms

10 components. Proposed, 2026-12-22, not approved. Read [the shared rules](README.md) first; they are not repeated here.

## Rules for this category

- **Direction:** Labels at inline start or above.
- **Responsive:** One column on phones.
- **Accessibility:** Fieldset and legend, error summary receives focus.
- **Data:** Field definitions and server errors.

## LZ-FRM-01 Form field

Label, hint and error around a control. Core. Decision: Adapt.

Anatomy: (1) Label (2) control (3) hint (4) error.

| Topic | Specification |
| --- | --- |
| Variants and states | Required, invalid |
| Properties and data | label, required, hint, error, layout: start or top |
| Events | none |
| Keyboard | none |
| Accessibility | label `for`; hint and error in `aria-describedby`; required in text |
| Direction and language | label at the inline start above 768 px, else on top |
| Tokens | field-gap, text-muted, danger-text |
| Used with | every input |
| Example | البريد الإلكتروني (مطلوب) / Email (required) |
| Acceptance test | error text appears under the field, not only in a tooltip |

## LZ-FRM-02 Form section

Group fields. Core. Decision: Adapt.

Anatomy: (1) Title (2) fields.

| Topic | Specification |
| --- | --- |
| Variants and states | Collapsed |
| Properties and data | title, description, collapsible, open |
| Events | toggle |
| Keyboard | Enter, Space on the title |
| Accessibility | heading; `aria-expanded` when it collapses |
| Direction and language | chevron flips |
| Tokens | section style, border-subtle |
| Used with | Form field (LZ-FRM-01) |
| Example | بيانات الشحن / Shipping |
| Acceptance test | a closed section opens when it holds an error |

## LZ-FRM-03 Property form

Form built from C# definitions. Core. Decision: Reuse.

Anatomy: (1) Sections (2) fields.

| Topic | Specification |
| --- | --- |
| Variants and states | Conditional fields |
| Properties and data | items from C#, value, readOnly, conditions |
| Events | change, validate |
| Keyboard | Tab in visual order |
| Accessibility | as Form field |
| Direction and language | as Form field |
| Tokens | space, field-gap |
| Used with | Form section (LZ-FRM-02), Form field (LZ-FRM-01) |
| Example | نموذج العميل / Customer form |
| Acceptance test | a new C# property appears with no client code |

## LZ-FRM-04 Error summary

List all form errors. Core. Decision: Build.

Anatomy: (1) Title (2) links.

| Topic | Specification |
| --- | --- |
| Variants and states | Shown |
| Properties and data | errors(fieldId, message) |
| Events | jump |
| Keyboard | Enter moves to the field |
| Accessibility | receives focus after a failed save; alert once |
| Direction and language | as Callout |
| Tokens | danger-text, danger-bg |
| Used with | Callout (LZ-FBK-04), Link (LZ-NAV-16) |
| Example | يوجد خطآن / There are 2 errors |
| Acceptance test | client and server errors use the same list |

## LZ-FRM-05 Save bar

Keep save in view. Core. Decision: Build.

Anatomy: (1) Status (2) save (3) discard.

| Topic | Specification |
| --- | --- |
| Variants and states | Dirty, saving |
| Properties and data | dirty, saving, message |
| Events | save, discard |
| Keyboard | Ctrl or Command S saves |
| Accessibility | status announced; does not cover focused fields |
| Direction and language | main action at the inline start of the group |
| Tokens | bg-raised, border-subtle, sticky layer |
| Used with | Button (LZ-ACT-01), Form section (LZ-FRM-02) |
| Example | تغييرات غير محفوظة / Unsaved changes |
| Acceptance test | leaving the page with changes asks once |

## LZ-FRM-06 Setting row

One setting with its control. Core. Decision: Build.

Anatomy: (1) Name (2) hint (3) control.

| Topic | Specification |
| --- | --- |
| Variants and states | Overridden, locked |
| Properties and data | name, hint, control, overridden, locked |
| Events | change |
| Keyboard | as the control |
| Accessibility | name labels the control |
| Direction and language | control at the inline end |
| Tokens | body-strong, text-secondary |
| Used with | Switch (LZ-SEL-04), Select (LZ-SEL-05) |
| Example | مهلة الجلسة / Session timeout |
| Acceptance test | control moves under the text at 390 |

## LZ-FRM-07 Inline edit field

Edit a value in place. Advanced. Decision: Build.

Anatomy: (1) Text (2) field.

- **In scope:** Click or Enter to edit, Enter saves, Escape restores.
- **Not in scope:** Whole-form editing.
- **States:** Viewing, editing.
- **Built from:** Text field (LZ-INP-01), Icon button (LZ-ACT-02).
- **Preview:** shown in the catalog, not interactive.

## LZ-FRM-08 Translation fields

Enter each language of a value. Core. Decision: Adapt.

Anatomy: (1) Language tabs (2) fields.

| Topic | Specification |
| --- | --- |
| Variants and states | Missing |
| Properties and data | languages, values, required |
| Events | change |
| Keyboard | as Tabs |
| Accessibility | each field has its `lang`; missing languages listed |
| Direction and language | each field uses its own language direction |
| Tokens | as Tabs |
| Used with | Tabs (LZ-NAV-08), Text field (LZ-INP-01) |
| Example | العربية، English |
| Acceptance test | the Arabic value stays right to left on an English page |

## LZ-FRM-09 Filter builder

Compose conditions. Advanced. Decision: Adapt.

Anatomy: (1) Rows (2) operators (3) groups.

- **In scope:** Conditions with groups of all or any, saved as Serenity criteria.
- **Not in scope:** Raw SQL.
- **States:** Invalid.
- **Built from:** Combobox (LZ-SEL-06), Date picker (LZ-DAT-01), Dialog (LZ-OVL-01).
- **Preview:** shown in the catalog, not interactive.

## LZ-FRM-10 Step wizard

Complete a task in steps. Core. Decision: Build.

Anatomy: (1) Steps (2) content (3) buttons.

| Topic | Specification |
| --- | --- |
| Variants and states | Done, current, error |
| Properties and data | steps, current, canSkip |
| Events | next, back, finish |
| Keyboard | Tab; Enter on completed steps |
| Accessibility | ordered list; `aria-current=step`; focus moves to the step title |
| Direction and language | steps run from the inline start |
| Tokens | accent, success-text |
| Used with | Button (LZ-ACT-01), Form section (LZ-FRM-02), Error summary (LZ-FRM-04) |
| Example | الخطوة 2 من 4 / Step 2 of 4 |
| Acceptance test | going back keeps entered values |
