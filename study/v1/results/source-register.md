# Source register

Checked 2026-12-22.

| Source | Role | Revision or version | License finding | How Lozema may use it |
| --- | --- | --- | --- | --- |
| [Serenity demo](https://demo.serenity.is/) (StartSharp) | Primary visual and UX reference | Live site, 2026-12-22 | Commercial product; public demo with a published login | Observe and measure. No copied code, icons, images or theme files. Screenshots stay private. |
| [StartSharp docs](https://github.com/serenity-is/docs/tree/master/startsharp) | Mandatory technical reference | bcd9e559 | No license file in the repository. The StartSharp page says its content may not be used in an open-source application. | Read as requirements. Link, do not copy text, code or images. |
| [Serenity](https://github.com/serenity-is/Serenity) (includes Serene) | Foundation | ba90ae4e, packages 10.19.0 | MIT; third-party notices in NOTICE.md | Use and extend, keeping notices. |
| [Old Serene repository](https://github.com/serenity-is/Serene) | None | f9253f3a, October 2024 | MIT | Do not use. Its README says that it moved into the Serenity repository. |
| [IBM Carbon](https://www.npmjs.com/package/@carbon/react) | Taxonomy | @carbon/react 1.123.0 | Apache-2.0 | Completeness check only. |
| [SAP Fiori web components](https://www.npmjs.com/package/@ui5/webcomponents-react) | Taxonomy | @ui5/webcomponents-react 2.29.1 | Apache-2.0 | Completeness check only. |
| [Microsoft Fluent UI](https://www.npmjs.com/package/@fluentui/react-components) | Taxonomy | @fluentui/react-components 9.75.3 | MIT | Completeness check only. |
| [Wayfinder skill](https://github.com/mattpocock/skills/blob/main/docs/engineering/wayfinder.md) | Optional planning aid | 6634aff3 | MIT, Matt Pocock | Not installed. See below. |
| Demo folder mentioned in the instructions | None | Not provided | Not applicable | Owner confirmed: continue with online references. |

## Theme used for colors

The owner chose the demo's theme "Azure" on 2026-12-22. Its color values were measured from the open pages. No theme file, picture or code was copied.

## Fonts in the preview

| Font | Source | License |
| --- | --- | --- |
| Poppins 400 to 700, Latin | npm @fontsource/poppins 5.3.1 | SIL OFL 1.1 |
| IBM Plex Sans Arabic 400 to 700, Arabic and Latin | npm @fontsource/ibm-plex-sans-arabic 5.3.1 | SIL OFL 1.1 |

The license texts are in `study/v1/preview/assets/fonts/`.

## Naming trap

The demo's default theme is called "Carbon". It is StartSharp's own theme and is not IBM Carbon.

## Wayfinder

The owner linked this skill after asking to continue without it. The spelling differs from "Wayfind" in START.md. It charts open decisions as tickets on an issue tracker, by default one decision per session, and it depends on other skills from the same collection. It does not replace this plan. Installing it stays the owner's choice, and nothing waits for it.

## Added after P3

| Source | Role | Permitted use |
| --- | --- | --- |
| Reference demo, theme Carbon Light, measured 2026-12-22 | Audit and Haly White | Measured values and behaviour only. Pictures stay private |
| 139 pictures of a commercial seller application, supplied by the owner | Colors of Haly Teal | Values only. The pictures are never added to this repository |
| Color list of the owner's own app, 2026-12-22 | Haly Red | Supplied by the owner for this use |
| `logo/`, commit `a13cef1`, 2026-12-23 | Official Lozema logo: icon, wordmarks, animated SVG and GIF | Supplied by the owner. Not edited. Red #E52405 |
| axe-core, Playwright | Tests | Not shipped and not in the repository |

There is no Latin 700 file of IBM Plex Sans Arabic in the previews, so bold figures use weight 600.
