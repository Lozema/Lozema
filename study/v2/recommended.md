# Components beyond the 172

<!-- Made by study/v2/make.mjs. Change the files that it reads, then run: pnpm design-system:docs -->

What the owner asked to look at on 2026-12-24, and what the reference systems have. This is a list of its own: nothing here is counted in the 172. The essential and the recommended ones were ordered later the same day, the large ones on 2026-12-26. They have an inventory of their own: [additions.md](additions.md).

| Class | Number |
| --- | --- |
| Lozema has it | 22 |
| Essential for the core | 4 |
| Recommended reusable part | 59 |
| Large, ordered on 2026-12-26 | 9 |
| Belongs to a business module | 2 |
| Out of scope | 7 |

## Lozema has it

| Component | Why | In other systems |
| --- | --- | --- |
| **Command palette**<br>لوحة الأوامر<br>LZ-OVL-09 | Pages, commands and records with Ctrl K | – |
| **Advanced filter builder**<br>منشئ تصفية متقدم<br>LZ-FRM-09 | Groups with all or any | [DevExtreme: FilterBuilder](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/FilterBuilder/WithDataGrid/) |
| **Query builder**<br>منشئ استعلامات<br>LZ-GRD-07, LZ-FRM-09 | The typed query bar and the filter builder together | [Serenity (free): FilterPanel](https://github.com/serenity-is/Serenity) |
| **Rich text editor**<br>محرر نص منسق<br>LZ-INP-14 | Headings, lists, links and tables | [DevExtreme: HtmlEditor](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/HtmlEditor/Overview/) |
| **Multi-date picker**<br>اختيار عدة أيام<br>LZ-DAT-05 | Separate days in one calendar | – |
| **Date range picker**<br>اختيار فترة<br>LZ-DAT-02 | With ready periods | [DevExtreme: DateRangeBox](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/DateRangeBox/Overview/) |
| **Phone number input**<br>رقم الهاتف<br>LZ-INP-09 | Country and number | – |
| **Currency input**<br>حقل المبلغ<br>LZ-INP-04 | With the decimals of each currency | – |
| **Permission matrix**<br>مصفوفة الصلاحيات<br>LZ-ADM-07 | The editor of roles and rights | – |
| **Tree selector**<br>الاختيار من شجرة<br>LZ-SEL-11 | For one or several | [Ant Design: TreeSelect](https://ant.design/components/tree-select) |
| **Transfer list**<br>قائمتا النقل<br>LZ-SEL-12 | Two filtered lists | [Ant Design: Transfer](https://ant.design/components/transfer) |
| **Stepper**<br>مؤشر الخطوات<br>LZ-FRM-10, LZ-LST-09 | Part of the wizard and of the status tracker | [DevExtreme: Stepper](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Stepper/Overview/)<br>[Ant Design: Steps](https://ant.design/components/steps) |
| **Wizard**<br>الخطوات المتتابعة<br>LZ-FRM-10 | Checks each step | [SAP Fiori: Wizard](https://ui5.github.io/webcomponents/components/) |
| **Timeline**<br>خط زمني<br>LZ-LST-06 | As the activity feed | [SAP Fiori: Timeline](https://ui5.github.io/webcomponents/components/)<br>[Ant Design: Timeline](https://ant.design/components/timeline) |
| **Calendar**<br>التقويم<br>LZ-DAT-01, LZ-DAT-08 | Month alone, and the event calendar | [Ant Design: Calendar](https://ant.design/components/calendar) |
| **Sparkline**<br>الرسم المصغّر<br>LZ-CHT-05 | Line and columns | [DevExtreme: Sparkline](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Charts/SimpleSparklines/) |
| **Activity feed**<br>سجل النشاط<br>LZ-LST-06 | Grouped by day | – |
| **Mention input**<br>ذكر الأشخاص<br>LZ-LST-07 | Inside the comments only; not yet a field of its own | [Ant Design: Mentions](https://ant.design/components/mentions) |
| **Comment thread**<br>التعليقات<br>LZ-LST-07 | With replies | – |
| **Import wizard**<br>الاستيراد من ملف<br>LZ-GRD-21 | File, columns, check, result | – |
| **Column mapping**<br>مطابقة الأعمدة<br>LZ-GRD-21 | A step of the import | – |
| **Counter badge**<br>شارة العدد<br>LZ-ACT-02, LZ-NAV-08 | Part of icon button, tab and segment | [IBM Carbon: BadgeIndicator](https://www.carbondesignsystem.com/building-blocks/core/components/overview)<br>[Microsoft Fluent UI: CounterBadge](https://react.fluentui.dev/) |

## Essential for the core

| Component | Why | In other systems |
| --- | --- | --- |
| **QR code**<br>رمز QR | The setup of the second step draws one already, on the server. A part for any text makes it reusable | [Ant Design: QrCode](https://ant.design/components/qr-code)<br>[Ant Design: Qrcode](https://ant.design/components/qr-code) |
| **Splitter and resizable panels**<br>مقسّم ولوحات بحجم متغير | Split view and side panels have fixed widths. Dragging and the keyboard would serve both | [Ant Design: Splitter](https://ant.design/components/splitter)<br>[DevExtreme: Splitter](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Splitter/Overview/)<br>[DevExtreme: Resizable](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Resizable/Overview/)<br>[SAP Fiori: FlexibleColumnLayout](https://ui5.github.io/webcomponents/components/) |
| **Attachment manager**<br>مدير المرفقات | Images have a manager, other files only the upload. Tasks have built one of their own | [SAP Fiori: UploadCollection](https://ui5.github.io/webcomponents/components/) |
| **Divider**<br>فاصل | A border token is used by hand everywhere | [Microsoft Fluent UI: Divider](https://react.fluentui.dev/)<br>[Ant Design: Divider](https://ant.design/components/divider) |

## Recommended reusable part

| Component | Why | In other systems |
| --- | --- | --- |
| **Rule builder**<br>منشئ قواعد | The rules of tasks already need when, if and then. The filter builder covers only the middle part | – |
| **Time range picker**<br>اختيار مدى زمني | Work hours and quiet hours are entered with two time fields today; one part would check their order | – |
| **Recurrence editor**<br>محرر التكرار | Built inside the tasks. Worth moving here once a second module repeats something | – |
| **Barcode input**<br>إدخال باركود | Useful for stock. A scanner that types works with the text field today; the camera is the missing part | [SAP Fiori: BarcodeScannerDialog](https://ui5.github.io/webcomponents/components/) |
| **Address editor**<br>محرر العنوان | Saudi and Egyptian addresses have fixed parts that every shop needs | – |
| **Unit selector**<br>اختيار الوحدة | The number field shows a fixed unit; choosing among units is missing | – |
| **Work calendar**<br>تقويم العمل | Offices in Saudi Arabia plan by Hijri months, teams plan by week, and holidays have to be seen before a day is chosen | – |
| **Carousel**<br>عارض عناصر | Suggested products and short stories need little room, and pages made such a row by hand | – |
| **Wait dialog**<br>نافذة انتظار | An import or a posting must not be disturbed, and people want to see how far it is and stop it | – |
| **Figure with details**<br>رقم يفتح تفاصيله | A figure beside a title raises the question what it is made of | – |
| **Amounts in one line**<br>مبالغ بفواصل في خط واحد | Whoever buys in several countries compares amounts with two, three or no decimals in one column | – |
| **Time with now**<br>وقت مع زر الآن | What happens now is noted now, and logs of machines need seconds | – |
| **Color panel**<br>لوحة الألوان | Brand colors and parts of an editor need a color that is on no list, and people paste it in the form in which they got it | – |
| **Quick view**<br>العرض السريع | Lists are full of links to customers, products and orders. A phone number or a quick approval should not cost the place in the list | – |
| **Scheduler**<br>جدولة المواعيد<br>LZ-DAT-08 | The event calendar shows events. Moving and stretching them, and rows for people or rooms, are missing | [DevExtreme: Scheduler](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Scheduler/Overview/) |
| **Gantt**<br>مخطط جانت | A timeline with dependencies is built for the tasks. It can become a general part, as the Kanban board does | [DevExtreme: Gantt](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Gantt/Overview/) |
| **Heatmap**<br>خريطة حرارية | A table with toned cells; useful for hours by day | – |
| **Comparison viewer**<br>عارض المقارنة<br>LZ-LST-08 | One value before and after exists. Two whole records side by side do not | – |
| **Code block**<br>مقطع شيفرة | The library site has one of its own | [IBM Carbon: CodeSnippet](https://www.carbondesignsystem.com/building-blocks/core/components/code-snippet) |
| **Shortened text with more**<br>نص يُختصر ويُفتح | Long notes in lists and records | [IBM Carbon: TruncatedText](https://www.carbondesignsystem.com/building-blocks/core/components/overview)<br>[SAP Fiori: ExpandableText](https://ui5.github.io/webcomponents/components/ExpandableText/) |
| **Avatar group**<br>مجموعة صور الأشخاص | Several people on one task or record | [SAP Fiori: AvatarGroup](https://ui5.github.io/webcomponents/components/AvatarGroup/)<br>[Microsoft Fluent UI: AvatarGroup](https://react.fluentui.dev/) |
| **Chosen filters**<br>فلاتر يختارها المستخدم | The filter bar shows all its filters to everybody and does not name the active ones | [SAP Fiori: FilterItem](https://ui5.github.io/webcomponents/components/)<br>[SAP Fiori: ViewSettingsDialog](https://ui5.github.io/webcomponents/components/) |
| **Message center**<br>مركز الرسائل | Errors, warnings and notes of one page stand in different places, and only the errors lead to their fields | – |
| **Work dialog**<br>نافذة العمل | Longer work in a dialog hides the list that it is about | – |
| **Marks on records**<br>علامات السجلات | A draft, a lock and a favorite look different on every page, because each page chooses a badge for them | – |
| **Chart choice**<br>الاختيار من الرسم | People see the month that is too low and want its orders. Without this they read the chart, and then look for the same month in a filter | – |
| **Visual filter bar**<br>فلاتر كرسوم | A field says which values there are, not how many records each has. People try one after the other until the list is short enough | – |
| **Analytical page**<br>لوحة تحليلية | People see a figure on the dashboard, open the list and build the same filter again by hand to find out why. With one set of filters for all parts the question goes on where it began | – |
| **Resource load**<br>حمل العمل على الأشخاص | A plan says when each task runs and not whether anybody has time for it. People find out when two tasks fall on one person in the same week | – |
| **Date strip**<br>شريط الأيام | A near day is chosen again and again, for a delivery or above a list. A field needs three presses for it and a whole month takes too much room | – |
| **Calendar card**<br>بطاقة تقويم | A dashboard shows figures and lists but not which days are busy, so people open the full calendar only to look | – |
| **Smart form**<br>نموذج ذكي | The server knows the fields, their limits and the rights already, and the author of a React page writes all of it again | – |
| **Smart table**<br>جدول ذكي | Each list page of React repeats the columns, their names, formats and filters that the server knows already, with its own code for pages, views and late answers | – |
| **Smart list**<br>قائمة ذكية | The same records are needed beside an open record or on a phone, and a second list would ask the server in its own way | – |
| **Smart filters**<br>تصفية ذكية | A page of charts follows one set of filters and has no table to bring them | – |
| **Smart cards**<br>بطاقات ذكية | Products, people and contracts are looked at one by one, and a page of cards would describe its fields a second time | – |
| **Smart chart**<br>رسم ذكي | People filter a list and still cannot see how the records are spread, and a chart written by hand can show other numbers than the table | – |
| **Configurable card**<br>بطاقة قابلة للضبط | Every module wants a place on the dashboard, and without a shared description each brings markup and scripts of its own | – |
| **AI notice**<br>تنبيه الذكاء الاصطناعي | People must know when a text comes from AI and where their own text goes. Each module would word it differently | – |
| **AI mark**<br>علامة الذكاء الاصطناعي | A text made by AI looks like any other once it is saved | – |
| **AI answer**<br>إجابة الذكاء الاصطناعي | An answer takes seconds. Without its states people press again or leave | – |
| **AI button**<br>زر الذكاء الاصطناعي | A long answer must be stopped where it was started | – |
| **Quick prompts**<br>طلبات سريعة | Most people ask for the same few things and do not want to type them | – |
| **Guided prompt**<br>طلب موجّه | Many people do not know how to ask, and get a poor text | – |
| **Answer versions**<br>نسخ الإجابة | The first wording is seldom the best, and the one before must not be lost | – |
| **Writing assistant**<br>مساعد الكتابة | Descriptions and messages are written all day, and copying them to another tool takes data out of the company | – |
| **AI review**<br>مراجعة الاقتراحات | AI reads data out of files and is sometimes wrong. A person must decide before it is saved | – |
| **Chart explorer**<br>مستكشف الرسوم | Reports answer the questions that somebody thought of. For the others people export the records and draw charts in a sheet, often of a kind that misleads | – |
| **Waterfall chart**<br>رسم الشلال | Reports of sales and profit explain how one number becomes another. A table alone does not show which step matters | – |
| **Bullet chart**<br>رسم الأداء مقابل الهدف | Branches and people are measured against targets. The meter shows one value and says no difference | – |
| **Scatter and bubble chart**<br>رسم النقاط والفقاعات | Which products are expensive and still sell well, or which customers buy much and pay late, needs two values of one record in one picture | – |
| **Work tree**<br>شجرة العمل | Categories, departments and accounts are put in order by people. Each module would write its own dragging and its own checks | – |
| **Timeline**<br>الخط الزمني | The history of an order or a contract grows for years. Who changed the price, and when, must be found without reading all of it | – |
| **List of notices**<br>قائمة الإشعارات | An approval or a limit of stock is decided in a second, but today the notice only leads to the page. Each module would build its own list with buttons | – |
| **Charts for a cell**<br>رسوم الخلية | Lists compare rows with targets and with the period before. A number alone hides it, and each module would draw its own bars | – |
| **Chart frame**<br>إطار الرسم | Reports need the same buttons around every chart, and a way back after going into a region or a product. Each module would build it again | – |
| **Combination chart**<br>رسم مركب | Sales with their margin, and planned beside actual, are asked of every report | – |
| **Dynamic date range**<br>فترة متحركة | The ready periods of the date range turn into two fixed dates at once, so a saved filter grows old | [SAP Fiori: DynamicDateRange](https://ui5.github.io/webcomponents/components/DynamicDateRange/) |
| **Free arrangement by dragging**<br>ترتيب بالسحب | Dashboard editor, image manager and Kanban each have their own; one shared part would keep the keyboard way the same | [DevExtreme: Draggable](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Scheduler/DragAndDrop/)<br>[DevExtreme: Sortable](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Sortable/Kanban/)<br>[SAP Fiori: DropIndicator](https://ui5.github.io/webcomponents/components/) |

## Large, ordered on 2026-12-26

| Component | Why | In other systems |
| --- | --- | --- |
| **Formula editor**<br>محرر معادلات | Needs a safe language of its own on the server first | – |
| **File manager**<br>مدير ملفات | Excluded by the research (R058). Tree view and file upload cover its parts | [DevExtreme: FileManager](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/FileManager/Overview/) |
| **Document viewer**<br>عارض مستندات | Office files need a converter on the server | – |
| **Product tour**<br>جولة تعريفية | After the first release, as the research decided | [IBM Carbon: Coachmark](https://www.carbondesignsystem.com/building-blocks/core/components/overview)<br>[Microsoft Fluent UI: TeachingPopover](https://react.fluentui.dev/)<br>[Ant Design: Tour](https://ant.design/components/tour) |
| **Diagram**<br>مخطط العناصر | Steps and what joins them, such as the way of an approval | [DevExtreme: Diagram](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Diagram/Overview/) |
| **Sankey chart**<br>مخطط التدفق | How amounts go from one place to the next | [DevExtreme: Sankey](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Charts/SankeyChart/) |
| **Tree map**<br>خريطة الأجزاء | Many parts of one whole, where a ring holds six | [DevExtreme: TreeMap](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Charts/HierarchicalDataStructure/) |
| **Polar chart**<br>الرسم القطبي | Hours, months and shapes on a circle | [DevExtreme: PolarChart](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Charts/ContinuousData/) |
| **Range selector**<br>محدد الفترة | A part of a long time, chosen below its chart | [DevExtreme: RangeSelector](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/RangeSelector/NumericScaleLightweight/) |

## Belongs to a business module

| Component | Why | In other systems |
| --- | --- | --- |
| **Organization chart**<br>هيكل تنظيمي | Belongs to a module for employees | [DevExtreme: Diagram](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/Diagram/Overview/) |
| **Notification preferences**<br>تفضيلات الإشعارات | A page of the application, built with setting rows | [SAP Fiori: UserSettingsNotificationsView](https://ui5.github.io/webcomponents/components/) |

## Out of scope

| Component | Why | In other systems |
| --- | --- | --- |
| **Markdown editor**<br>محرر Markdown | A second way to write the same texts. The people who use an administration rarely know the signs | – |
| **PDF viewer**<br>عارض PDF | The browser shows PDF files itself, with search and printing | – |
| **AI label and chat**<br>وسم الذكاء الاصطناعي والمحادثة | No such feature is planned | [IBM Carbon: AILabel](https://www.carbondesignsystem.com/building-blocks/core/components/ai-label)<br>[IBM Carbon: AISkeleton](https://www.carbondesignsystem.com/building-blocks/core/components/ai-label)<br>[IBM Carbon: ChatButton](https://www.carbondesignsystem.com/building-blocks/core/components/overview)<br>[DevExtreme: SpeechToText](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/SpeechToText/Overview/) |
| **Fixed ratio box**<br>إطار بنسبة ثابتة | One line of CSS today | [IBM Carbon: AspectRatio](https://www.carbondesignsystem.com/building-blocks/core/components/overview) |
| **Floating buttons**<br>أزرار عائمة | They cover content on phones; the save bar and the page header carry the actions | [Ant Design: FloatButton](https://ant.design/components/float-button)<br>[Ant Design: BackTop](https://ant.design/components/float-button)<br>[Ant Design: Affix](https://ant.design/components/affix)<br>[DevExtreme: SpeedDialAction](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/FloatingActionButton/Overview/)<br>[DevExtreme: ActionSheet](https://js.devexpress.com/React/Demos/WidgetsGallery/Demo/ActionSheet/Basics/) |
| **Product switch**<br>التنقل بين التطبيقات | Lozema serves one application at a time | [SAP Fiori: ProductSwitch](https://ui5.github.io/webcomponents/components/)<br>[Microsoft Fluent UI: AppItemStatic](https://react.fluentui.dev/) |
| **Hero, masonry, moving border, watermark**<br>عناصر تسويقية | Not for administration | [SAP Fiori: HeroBanner](https://ui5.github.io/webcomponents/components/)<br>[Ant Design: Masonry](https://ant.design/components/masonry)<br>[Ant Design: BorderBeam](https://ant.design/components/border-beam)<br>[Ant Design: Watermark](https://ant.design/components/watermark) |
