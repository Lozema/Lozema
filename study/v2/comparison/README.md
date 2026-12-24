# Lozema beside the reference systems

<!-- Made by study/v2/make.mjs. Change the files that it reads, then run: pnpm design-system:docs -->

All 172 entries of the original inventory, each with its place in the code, its counterparts and its gaps. The same as data: [comparison.json](../comparison.json). This is about the code. How much of it the library shows, documents and tests is measured apart, at each build.

| Category | Entries | Built | Partly built | Not built | Different on purpose |
| --- | --- | --- | --- | --- | --- |
| [Foundations](foundations.md) | 10 | 7 | 3 | 0 | 0 |
| [Shell and navigation](shell-and-navigation.md) | 16 | 12 | 1 | 1 | 2 |
| [Buttons and actions](buttons-and-actions.md) | 10 | 10 | 0 | 0 | 0 |
| [Inputs](inputs.md) | 19 | 15 | 2 | 2 | 0 |
| [Selection](selection.md) | 13 | 11 | 1 | 0 | 1 |
| [Date and time](date-and-time.md) | 9 | 9 | 0 | 0 | 0 |
| [Forms](forms.md) | 10 | 10 | 0 | 0 | 0 |
| [Data grid](data-grid.md) | 22 | 11 | 9 | 2 | 0 |
| [Lists and records](lists-and-records.md) | 13 | 10 | 1 | 2 | 0 |
| [Feedback and status](feedback-and-status.md) | 12 | 12 | 0 | 0 | 0 |
| [Overlays](overlays.md) | 11 | 11 | 0 | 0 | 0 |
| [Charts and figures](charts-and-figures.md) | 12 | 9 | 2 | 1 | 0 |
| [Admin patterns](admin-patterns.md) | 15 | 15 | 0 | 0 | 0 |
| **Together** | 172 | 142 | 19 | 8 | 3 |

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

## The 33 gaps in the code

| Severity | Entry | Closed by | What is missing |
| --- | --- | --- | --- |
| High | LZ-SEL-08 Lookup with quick create | DS-08 | Combobox adds a record through its property create, chooses it and gives the focus back. There is no ready dialog with fields and errors, no property for the right, and no example |
| High | LZ-GRD-01 Data grid | DS-07 | No example, playground or property table in the library |
| High | LZ-GRD-01 Data grid | DS-18 | Only through the free widgets of the framework. How an application without the server uses it is not shown or tested |
| High | LZ-GRD-02 Simple table | DS-07 | Not built. Each page writes its own table |
| High | LZ-GRD-09 Bulk action bar | DS-07 | Written inside the application, not in the library |
| High | LZ-GRD-10 Column picker | DS-07 | Only the dialog of the framework has the look. No list of the application opens it and nothing is kept for a person |
| High | LZ-GRD-11 Column resize and pin | DS-07 | A person cannot pin a column. Width and order can be changed with the mouse only, against the keyboard line of the specification |
| High | LZ-GRD-15 Expandable row | DS-07 | Not built |
| High | LZ-GRD-20 Export dialog | DS-07 | A menu with Excel and CSV. Rows, columns and summaries cannot be chosen |
| High | LZ-GRD-22 Card view | DS-07 | Cards appear on phones only. On a wide screen nobody can switch to them |
| High | LZ-LST-13 Kanban board | DS-12 | Not built as a reusable part. A board for tasks is in work elsewhere and has to be joined with it |
| High | LZ-CHT-02 Column and bar chart | DS-08 | Only upright columns. Horizontal bars are not built |
| Medium | LZ-FND-07 Layout grid | DS-10 | There are no public classes for columns 1 to 12 with a gap; pages write their own CSS grid |
| Medium | LZ-FND-08 Theme provider | DS-18 | LozemaProvider sets language, digits and dates only. Theme, density and direction are attributes that the application writes itself, which a React application without the server has no part for |
| Medium | LZ-NAV-01 App shell | DS-09 | Plain HTML only. A React application has to write the markup by hand |
| Medium | LZ-NAV-14 Footer | DS-12 | Not built |
| Medium | LZ-NAV-16 Link | DS-09 | No reusable part for an external or an unavailable link |
| Medium | LZ-INP-17 Rating | DS-12 | Not built |
| Medium | LZ-INP-18 Signature pad | DS-12 | Not built |
| Medium | LZ-GRD-03 Pagination | DS-07 | Only the pager of the framework in Lozema dress. A React list has no part of its own |
| Medium | LZ-GRD-08 Row selection | DS-07 | Not shown whether only this page or all results are chosen; no reusable part |
| Medium | LZ-GRD-14 Summary row | DS-07 | No reusable part that says whether a total covers the page or all results |
| Medium | LZ-LST-12 Carousel | DS-12 | Not built |
| Medium | LZ-CHT-10 Map | DS-12 | Not built |
| Low | LZ-FND-04 Icons | DS-10 | The specification names the sizes 16, 20 and 24 and a label; Icon takes only a name |
| Low | LZ-NAV-10 Page header | DS-09 | No back property: the back arrow stands in the header of the frame, on every page (approved design) |
| Low | LZ-NAV-16 Link | DS-09 | The specification asks for an underline. The owner decided on 2026-12-24 that nothing is underlined, so a link differs in color and weight |
| Low | LZ-INP-06 Password strength | DS-08 | The specification compares a second entry of the password (confirmId); there is no such property |
| Low | LZ-INP-13 Image upload | DS-08 | The specification names a fixed ratio of the image (aspect); there is no such property |
| Low | LZ-SEL-05 Select | DS-11 | The list is the one of the browser, so a page can neither open it nor hear that it opens or closes. Chosen for the list of the phone and for screen readers; the combobox has a list of its own |
| Low | LZ-LST-04 Avatar | DS-11 | The specification has a status on the picture; Avatar takes none |
| Low | LZ-CHT-03 Line and area chart | DS-08 | The area is drawn by itself for a single series without gaps. It cannot be chosen or left out |
| Waits for the owner | LZ-LST-08 Value change | IM-02.6 | Finding F-002 stays open until the owner has confirmed it on stored entries |
