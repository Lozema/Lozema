# The data grid, feature by feature

<!-- Made by study/v2/make.mjs. Change the files that it reads, then run: pnpm design-system:docs -->

Every feature that the owner named on 2026-12-24. "On a real page" means that a person can use it in the application, not only a test.

| State | Number |
| --- | --- |
| On a real page | 28 |
| Built, on no page | 2 |
| Partly built | 14 |
| Not built | 4 |
| Together | 48 |

| Feature | Entry | State | Where | DevExtreme option | Ant Design option | To know |
| --- | --- | --- | --- | --- | --- | --- |
| Main data grid<br>الجدول الرئيسي | LZ-GRD-01 | On a real page | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | DataGrid | Table | – |
| Reusable simple table<br>جدول بسيط | LZ-GRD-02 | Not built | – | DataGrid | Table | – |
| Local data<br>بيانات محلية | LZ-GRD-01 | Built, on no page | [grid.test.ts](https://github.com/Lozema/Lozema/tree/develop/tests/browser/grid.test.ts) | dataSource | dataSource | Shown in tests only |
| Server-side data<br>بيانات من الخادم | LZ-GRD-01 | On a real page | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | remoteOperations | onChange | – |
| Sorting<br>الترتيب | LZ-GRD-01 | On a real page | [accessibility.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid/accessibility.ts) | sorting | sorter | – |
| Multi-column sorting<br>الترتيب بعدة أعمدة | LZ-GRD-01 | On a real page | [accessibility.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid/accessibility.ts) | sorting.mode | sorter.multiple | With Shift. Only the first column is announced as sorted, because ARIA allows one |
| Filters above the list<br>التصفية فوق القائمة | LZ-GRD-05 | On a real page | [FilterBar.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/filters/FilterBar.tsx) | filterPanel | – | – |
| Column filters<br>تصفية الأعمدة | LZ-GRD-06 | On a real page | [ColumnFilter.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/grid-tools/ColumnFilter.tsx) | filterRow | filterDropdown | – |
| Excel-style value lists<br>قائمة القيم مثل Excel | LZ-GRD-06 | On a real page | [ColumnFilter.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/grid-tools/ColumnFilter.tsx) | headerFilter | filters | – |
| Query builder<br>منشئ الاستعلام | LZ-GRD-07, LZ-FRM-09 | On a real page | [QueryBar.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/grid-tools/QueryBar.tsx) | filterBuilder | – | The typed bar is on pages, the builder with groups is on none |
| Search<br>البحث | LZ-GRD-04 | On a real page | [FilterBar.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/filters/FilterBar.tsx) | searchPanel | – | – |
| Pages<br>ترقيم الصفحات | LZ-GRD-03 | On a real page | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | pager | pagination | – |
| Rows on a page<br>عدد الصفوف في الصفحة | LZ-GRD-03 | On a real page | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | pager.allowedPageSizes | pagination.pageSizeOptions | – |
| Choosing rows<br>اختيار الصفوف | LZ-GRD-08 | Partly built | [ProductsGrid.tsx](https://github.com/Lozema/Lozema/tree/develop/examples/Lozema.Admin/Modules/Sales/Products/ProductsGrid.tsx) | selection | rowSelection | Written for the products page, not reusable |
| Select all<br>اختيار الكل | LZ-GRD-08 | Partly built | [ProductsGrid.tsx](https://github.com/Lozema/Lozema/tree/develop/examples/Lozema.Admin/Modules/Sales/Products/ProductsGrid.tsx) | selection.allowSelectAll | rowSelection.selections | All results of a filter, not only the page, has to be offered and said |
| Bulk actions<br>إجراءات جماعية | LZ-GRD-09 | Partly built | [ChosenProducts.tsx](https://github.com/Lozema/Lozema/tree/develop/examples/Lozema.Admin/Modules/Sales/Products/ChosenProducts.tsx) | – | – | Written for the products page, not reusable |
| Column chooser<br>اختيار الأعمدة | LZ-GRD-10 | Partly built | [dialogs.css](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/theme/dialogs.css) | columnChooser | – | Look only |
| Column width<br>عرض العمود | LZ-GRD-11 | Partly built | [grid](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid) | allowColumnResizing | – | Mouse only |
| Column order<br>ترتيب الأعمدة | LZ-GRD-10 | Partly built | [grid](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid) | allowColumnReordering | – | Mouse only |
| Column pinning by the user<br>تثبيت الأعمدة | LZ-GRD-11 | Partly built | [grid.test.ts](https://github.com/Lozema/Lozema/tree/develop/tests/browser/grid.test.ts) | columnFixing | fixed | Only the programmer can pin |
| Header stays in view<br>رأس ثابت | LZ-GRD-01 | On a real page | [findings.test.ts](https://github.com/Lozema/Lozema/tree/develop/tests/app/findings.test.ts) | scrolling | sticky | Finding F-004 |
| Grouping<br>التجميع | LZ-GRD-13 | On a real page | [GroupingBar.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/grid-tools/GroupingBar.tsx) | groupPanel | – | The rows of a group are those of the loaded page |
| Totals of a group<br>إجمالي المجموعة | LZ-GRD-14 | Partly built | [groups.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid/groups.ts) | summary.groupItems | – | The page can write a sum into the line of a group; there is no ready one |
| Grand totals<br>الإجمالي العام | LZ-GRD-14 | Partly built | [OrdersGrid.tsx](https://github.com/Lozema/Lozema/tree/develop/examples/Lozema.Admin/Modules/Sales/Orders/OrdersGrid.tsx) | summary.totalItems | summary | On the orders page, not reusable |
| Expandable detail rows<br>صف تتفتح تفاصيله | LZ-GRD-15 | Not built | – | masterDetail | expandable | – |
| Master and detail<br>سجل رئيسي وتفاصيله | LZ-GRD-15, LZ-ADM-04 | Partly built | [RecordPanel.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/overlays/RecordPanel.tsx) | masterDetail | expandable | As a split view beside the list only |
| Editing cells<br>تعديل الخلايا | LZ-GRD-16 | On a real page | [edit.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/rows/edit.ts) | editing | – | – |
| Checking values<br>فحص القيم | LZ-GRD-16 | On a real page | [edit.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/rows/edit.ts) | editing | – | – |
| Saving many changes at once<br>حفظ عدة تغييرات معًا | LZ-GRD-16 | On a real page | [changes.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/rows/changes.ts) | editing.mode | – | – |
| Row actions<br>إجراءات الصف | LZ-ACT-10 | On a real page | [RowActions.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/actions/RowActions.tsx) | columns.buttons | – | – |
| Context menu<br>قائمة الزر الأيمن | LZ-OVL-05 | Not built | – | onContextMenuPreparing | onRow | The row menu has the same actions |
| Virtual scrolling<br>تمرير القوائم الطويلة | LZ-GRD-17 | On a real page | [endless.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/rows/endless.ts) | scrolling.mode | virtual | – |
| Loading while scrolling<br>التحميل أثناء التمرير | LZ-GRD-17 | On a real page | [endless.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/rows/endless.ts) | scrolling.mode | – | – |
| Tree grid<br>جدول شجري | LZ-GRD-18 | Built, on no page | [tree.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/rows/tree.ts) | TreeList | expandable | – |
| Pivot table<br>جدول محوري | LZ-GRD-19 | On a real page | [PivotTable.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/pivot-table/PivotTable.tsx) | PivotGrid | – | – |
| Card view<br>عرض البطاقات | LZ-GRD-22 | Partly built | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | CardView | – | On phones only |
| Switch between list and cards<br>التبديل بين القائمة والبطاقات | LZ-GRD-22 | Not built | – | – | – | – |
| Saved views<br>طرق عرض محفوظة | LZ-GRD-12 | On a real page | [SavedViews.tsx](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.React/grid-tools/SavedViews.tsx) | stateStoring | – | – |
| Choices kept for the person<br>تفضيلات المستخدم | LZ-GRD-10, LZ-GRD-12 | Partly built | [Preferences.cs](https://github.com/Lozema/Lozema/tree/develop/examples/Lozema.Admin/Modules/Settings/Preferences.cs) | stateStoring | – | Density and layout are kept; columns are not |
| Density<br>كثافة الصفوف | LZ-GRD-01 | On a real page | [row-height.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid/row-height.ts) | – | size | Finding F-038 |
| Export dialog<br>نافذة التصدير | LZ-GRD-20 | Partly built | [ExportMenu.tsx](https://github.com/Lozema/Lozema/tree/develop/examples/Lozema.Admin/Modules/Shared/ExportMenu.tsx) | export | – | A menu without choices |
| CSV and Excel files<br>ملفات CSV وExcel | LZ-GRD-20 | On a real page | [sendFile.ts](https://github.com/Lozema/Lozema/tree/develop/examples/Lozema.Admin/Modules/Shared/sendFile.ts) | export.formats | – | – |
| Print view<br>الطباعة | LZ-FND-10 | On a real page | [print.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid/print.ts) | – | – | – |
| Loading state<br>حالة التحميل | LZ-GRD-01 | On a real page | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | loadPanel | loading | – |
| Empty state<br>حالة الخلو | LZ-GRD-01 | On a real page | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | noDataText | locale | – |
| Error state<br>حالة الخطأ | LZ-GRD-01 | Partly built | [endless.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/rows/endless.ts) | errorRowEnabled | – | Long lists have a button to ask again. Lists with pages only say it in the line of the pages |
| Phone layout<br>شكل الهاتف | LZ-GRD-22 | On a real page | [list-grid.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/list-grid.ts) | columnHidingEnabled | responsive | – |
| Right to left<br>من اليمين إلى اليسار | LZ-GRD-01 | On a real page | [accessibility.ts](https://github.com/Lozema/Lozema/tree/develop/src/Lozema.Bridge/grid/accessibility.ts) | rtlEnabled | – | – |

The findings F-002, F-004, F-036 and F-038 are not closed by this table. They stay open until their own conditions are met.
