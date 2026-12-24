# Lozema beside the reference systems

<!-- Made by study/v2/make.mjs. Change the files that it reads, then run: pnpm design-system:docs -->

All 172 entries of the original inventory, each with its place in the code, its counterparts and its gaps. The same as data: [comparison.json](../comparison.json). This is about the code. How much of it the library shows, documents and tests is measured apart, at each build.

| Category | Entries | Built | Partly built | Not built | Different on purpose |
| --- | --- | --- | --- | --- | --- |
| [Foundations](foundations.md) | 10 | 7 | 3 | 0 | 0 |
| [Shell and navigation](shell-and-navigation.md) | 16 | 13 | 1 | 0 | 2 |
| [Buttons and actions](buttons-and-actions.md) | 10 | 10 | 0 | 0 | 0 |
| [Inputs](inputs.md) | 19 | 18 | 1 | 0 | 0 |
| [Selection](selection.md) | 13 | 12 | 1 | 0 | 0 |
| [Date and time](date-and-time.md) | 9 | 9 | 0 | 0 | 0 |
| [Forms](forms.md) | 10 | 10 | 0 | 0 | 0 |
| [Data grid](data-grid.md) | 22 | 19 | 3 | 0 | 0 |
| [Lists and records](lists-and-records.md) | 13 | 12 | 1 | 0 | 0 |
| [Feedback and status](feedback-and-status.md) | 12 | 12 | 0 | 0 | 0 |
| [Overlays](overlays.md) | 11 | 11 | 0 | 0 | 0 |
| [Charts and figures](charts-and-figures.md) | 12 | 11 | 1 | 0 | 0 |
| [Admin patterns](admin-patterns.md) | 15 | 15 | 0 | 0 | 0 |
| **Together** | 172 | 159 | 11 | 0 | 2 |

## What was read

| System | Package | Version | License | Parts compared |
| --- | --- | --- | --- | --- |
| [IBM Carbon](https://carbondesignsystem.com/) | @carbon/react | 1.123.0 | Apache-2.0 | 80 |
| [SAP Fiori](https://experience.sap.com/fiori-design-web/) | @ui5/webcomponents and @ui5/webcomponents-fiori | 2.29.0 | Apache-2.0 | 91 |
| [Microsoft Fluent UI](https://react.fluentui.dev/) | @fluentui/react-components | 9.75.3 | MIT | 61 |
| [Ant Design](https://ant.design/components/overview/) | antd | 6.7.4 | MIT | 74 |
| [DevExtreme](https://js.devexpress.com/React/Demos/WidgetsGallery/) | devextreme-react | 26.2.3 | Commercial. Only public names were read | 76 |
| [Serenity (free)](https://github.com/serenity-is/Serenity) | @serenity-is/corelib | 10.22.0 | MIT | 41 |

Read on 2026-12-24. Only public names, addresses and documentation were used. No code, picture or style of these systems is in Lozema, and none of them is needed to run it.

## The 15 gaps in the code

| Severity | Entry | Closed by | What is missing |
| --- | --- | --- | --- |
| High | LZ-GRD-01 Data grid | DS-18 | Only through the free widgets of the framework. How an application without the server uses it is not shown or tested |
| Medium | LZ-FND-07 Layout grid | DS-10 | There are no public classes for columns 1 to 12 with a gap; pages write their own CSS grid |
| Medium | LZ-FND-08 Theme provider | DS-18 | LozemaProvider sets language, digits and dates only. Theme, density and direction are attributes that the application writes itself, which a React application without the server has no part for |
| Medium | LZ-NAV-01 App shell | DS-09 | Plain HTML only. A React application has to write the markup by hand |
| Medium | LZ-NAV-16 Link | DS-09 | No reusable part for an external or an unavailable link |
| Medium | LZ-GRD-08 Row selection | DS-07 | In the main grid Shift with the arrows does not choose more rows, as the specification asks. In the simple table it does |
| Low | LZ-FND-04 Icons | DS-10 | The specification names the sizes 16, 20 and 24 and a label; Icon takes only a name |
| Low | LZ-NAV-10 Page header | DS-09 | No back property: the back arrow stands in the header of the frame, on every page (approved design) |
| Low | LZ-NAV-16 Link | DS-09 | The specification asks for an underline. The owner decided on 2026-12-24 that nothing is underlined, so a link differs in color and weight |
| Low | LZ-INP-06 Password strength | DS-08 | The specification compares a second entry of the password (confirmId); there is no such property |
| Low | LZ-SEL-05 Select | DS-11 | The specification has the events open and close; only change is reported |
| Low | LZ-GRD-14 Summary row | DS-07 | The arrow keys do not go from the last row to the totals, as the specification asks. A screen reader reaches them as text |
| Low | LZ-LST-04 Avatar | DS-11 | The specification has a status on the picture; Avatar takes none |
| Low | LZ-CHT-03 Line and area chart | DS-08 | The area is drawn by itself for a single series without gaps. It cannot be chosen or left out |
| Waits for the owner | LZ-LST-08 Value change | IM-02.6 | Finding F-002 stays open until the owner has confirmed it on stored entries |
