# Technical baseline

Checked 2026-12-22. "Verified" means read in an official source or package. "Open" means a later task decides it.

## Versions

| Technology | Current | Finding | Status |
| --- | --- | --- | --- |
| [.NET and ASP.NET Core](https://dotnet.microsoft.com/platform/support/policy/dotnet-core) | .NET 10 (LTS) 10.0.16; .NET 11 (STS) 11.0.1 | Microsoft lists the same end of support for both: 14 November 2028. Serenity 10.19.0 targets net10.0. | Verified. Proposal: .NET 10. |
| Serenity and Serene | 10.19.0 | MIT packages on NuGet and npm. | Verified |
| [PostgreSQL](https://www.postgresql.org/support/versioning) | 19.0 newest; 15 to 19 supported | Serene ships set up for SQL Server. PostgreSQL needs the Npgsql package, connection settings and one line enabled in Startup. Serenity's own package list pins Npgsql 10. | Provider option verified; migrations on PostgreSQL are open. Proposal: PostgreSQL 18, supported until November 2030. |
| React | 19.3.1 | MIT. Serenity does not depend on it. | Verified |
| TypeScript | 7.1.2 | Apache-2.0. Serenity's workspace pins 7.1.1-rc. | Verified; alignment open |

## Main constraint: React and Serenity

The free Serene application compiles its TSX files with Serenity's own library, DomWise (`jsxImportSource: @serenity-is/domwise`). DomWise creates real page elements. It is not React. React components therefore cannot simply be dropped into Serenity screens.

Options for ST-21, none chosen yet:

1. **Shared design layer, two renderers.** Lozema Core provides tokens and CSS. Serenity screens use native widgets with that CSS. React components use the same CSS elsewhere.
2. **React islands.** React components are mounted inside chosen Serenity screens. This adds a second runtime and needs lifecycle handling.
3. **Web components shared by both.** One implementation, with extra work for forms, server rendering and types.

Option 1 fits the instruction not to replace Serenity's native runtime. Option 2 can be added for single complex components.

## Arabic and right-to-left

### Free Serenity (source)

- The three core text packages checked (core, services, web) have every text key in Arabic: 19, 66 and 231 keys. Quality was not reviewed.
- The free template's list of supported languages has no Arabic, so Arabic must be added in configuration.
- The minimal page layout sets the page direction from the server culture. The main layout sets the language but not the direction, so Lozema's own layout must set both.
- SleekGrid detects right-to-left direction and mirrors column positions, resizing and keyboard movement. This was confirmed in a browser. The grid has no accessibility roles.
- The search in selection fields ignores alef forms and vowel marks, but not ة and ه, ى and ي, or tatweel. A date with a time shows its two parts in the wrong order.
- The style sheets still mix physical and logical properties. In the free CSS, `margin-left`, `margin-right`, `padding-left`, `padding-right`, `border-left` and `border-right` occur 145 times, against 39 uses of the logical inline versions. Lozema Core should use logical properties only.
- No Hijri calendar code was found by searching for "Hijri" and "UmAlQura".

### Demo in Arabic (12 pages)

- The page is delivered with `lang="ar"` and `dir="rtl"`, and the shell mirrors correctly.
- **Dates are ambiguous.** The Orders grid shows Hijri dates without a year, such as "22 ذو الحجة", while User Management shows Gregorian dates such as "01/12/2026". The same order shows a Hijri date in the grid and Gregorian "2026/12/22" in its form. Lozema needs one stated default.
- **The product name is reversed.** "StartSharp" appears as "SharpStart" in the Arabic header, because its two parts are laid out right to left. Latin names need isolation.
- Numbers use Latin digits with Arabic separators, such as `1٬373٫91`.
- **Word order is wrong in generated labels.** "New Order" becomes "جديد طلب" instead of "طلب جديد", because the text is assembled from parts. Lozema needs whole translated phrases.
- Parts of the dashboard, calendar, wizard and component pages stay in English.
- The font is Inter with system fallbacks. No Arabic typeface was named in the measured font list.

## Reference measurements so far

Orders page, 1440x900, light theme. All values are computed styles.

| Element | Measured |
| --- | --- |
| Header height | 48 px |
| Sidebar width, including icon band | 322 px |
| Page title | 24.5 px, weight 600 |
| Body text | 14 px, line height 21 px |
| Toolbar button | 32 px high, radius 6 px, weight 500 |
| Grid header and row | 32 px and 36 px |
| Text, page and card colors | #171717, #fafafa, #ffffff |
| Accent and danger | #0065ff, #ca2a30 |

These describe the reference. Proposed Lozema tokens will be kept apart in design-tokens.md.

## Owner decisions needed later

1. Default calendar for Arabic: Gregorian or Hijri. Proposal: Gregorian, with optional Hijri display.
2. Default digits for Arabic: Latin (1234) or Arabic-Indic (١٢٣٤). Proposal: Latin, with a setting.
3. How closely the first preview may resemble StartSharp, given its commercial license. Proposal: same layout logic and density, original icons, code and assets.

None of these blocks the research.
