# What the reference components can do and ours cannot

<!-- Made by study/v2/make.mjs. Change the files that it reads, then run: pnpm design-system:docs -->

Read property by property and event by event from the public types of all five systems. Things that Lozema does under another name are not listed. The options of the DevExtreme grid are compared in grid.md.

| Verdict | Number |
| --- | --- |
| Built after the comparison | 4 |
| Will be added | 15 |
| Useful, not needed yet | 22 |
| Left out on purpose | 15 |

## Built after the comparison

| Entry | Capability | Why | Seen in |
| --- | --- | --- | --- |
| LZ-DAT-01 | **Days that cannot be chosen**<br>أيام لا يمكن اختيارها | Only a first and a last day exist; holidays and days without delivery fall between them<br>يوجد حد أول وأخير فقط، والعطلات وأيام عدم التوصيل تقع بينهما | IBM Carbon: `DatePicker.disable`<br>DevExtreme: `Calendar.disabledDates` |
| LZ-DAT-08 | **Line for the present time**<br>خط الوقت الحالي | In the week and the day a person looks for "now" first<br>أول ما يبحث عنه المستخدم في عرض الأسبوع واليوم هو الوقت الحالي | DevExtreme: `Scheduler.showCurrentTimeIndicator` |
| LZ-GRD-19 | **Records behind a number**<br>السجلات وراء الرقم | A sum that looks wrong can only be checked by seeing its records<br>لا يمكن مراجعة مجموع يبدو خاطئًا إلا برؤية سجلاته | DevExtreme: `PivotGrid.onCellClick` |
| LZ-CHT-02 | **Line for a target**<br>خط الهدف | Sales against a goal is the first question to such a chart<br>مقارنة المبيعات بالهدف هي أول سؤال على هذا الرسم | DevExtreme: `Chart.valueAxis` |

## Will be added

| Entry | Capability | Why | Seen in |
| --- | --- | --- | --- |
| LZ-ACT-01 | **Button that is a link**<br>زر يعمل كرابط | Pages write the class of a button on an `a` by hand<br>تكتب الصفحات شكل الزر على الرابط يدويًا | Ant Design: `Button.href`<br>IBM Carbon: `Button.href,rel` |
| LZ-ACT-01 | **Full width**<br>زر بعرض كامل | Sign-in and phone pages need it and set the width by hand<br>تحتاجه صفحات الدخول والهاتف وتضبط العرض يدويًا | Ant Design: `Button.block` |
| LZ-ACT-01 | **Disabled, but still reached by the keyboard**<br>زر معطل يصل إليه مستخدم لوحة المفاتيح | A person with a keyboard or screen reader never learns that the action exists or why it is off<br>لا يعرف مستخدم لوحة المفاتيح أو قارئ الشاشة أن الإجراء موجود ولا سبب تعطيله | Microsoft Fluent UI: `Button.disabledFocusable` |
| LZ-INP-01 | **Button that empties the field**<br>زر يفرغ الحقل | Search and list filters have it, the text field does not<br>موجود في البحث والتصفية وغير موجود في حقل النص | SAP Fiori: `Input.showClearIcon` |
| LZ-INP-01 | **Counter of letters**<br>عداد الحروف | The text area has it; names and titles for search engines have limits too<br>موجود في مربع النص الطويل، وللأسماء وعناوين محركات البحث حدود أيضًا | IBM Carbon: `TextInput.enableCounter,maxCount` |
| LZ-INP-12 | **Download and preview of a file**<br>تنزيل الملف ومعاينته | Files that are saved already have no line of their own; the attachment manager needs it<br>لا يوجد سطر للملفات المحفوظة، ويحتاجه مدير المرفقات | Ant Design: `Upload.onPreview,onDownload` |
| LZ-INP-12 | **A limit for the number of files**<br>حد لعدد الملفات | The image manager has one, the file upload does not<br>موجود في مدير الصور وغير موجود في رفع الملفات | Ant Design: `Upload.maxCount` |
| LZ-FRM-01 | **A warning that does not stop saving**<br>تحذير لا يمنع الحفظ | A price below cost is allowed and worth a word; today only errors exist<br>السعر تحت التكلفة مسموح ويستحق تنبيهًا، والموجود الآن أخطاء فقط | Ant Design: `Form.warnings,validateStatus`<br>IBM Carbon: `TextInput.warnText,warn` |
| LZ-LST-01 | **Card while it loads**<br>بطاقة أثناء التحميل | Parts of the dashboard load one by one and each writes this by itself<br>تُحمّل أجزاء لوحة المعلومات واحدًا بعد آخر ويكتب كل منها ذلك بنفسه | Ant Design: `Card.loading`<br>SAP Fiori: `Card.loading` |
| LZ-LST-01 | **Picture at the top**<br>صورة أعلى البطاقة | Cards of products in the list and card switch need it<br>تحتاجه بطاقات المنتجات عند التبديل بين القائمة والبطاقات | Ant Design: `Card.cover` |
| LZ-LST-02 | **Load more, loading and empty**<br>تحميل المزيد والتحميل والخلو | The activity feed has all three, the item list none<br>موجودة كلها في سجل النشاط وغير موجودة في قائمة العناصر | Ant Design: `List.loadMore`<br>SAP Fiori: `List.growing,loading,noDataText`<br>DevExtreme: `List.pageLoadMode,indicateLoading,noDataText` |
| LZ-LST-11 | **Told when a part opens**<br>حدث عند فتح جزء | A page cannot load the content of a part when it is opened<br>لا تستطيع الصفحة تحميل المحتوى عند الفتح | Ant Design: `Collapse.onChange`<br>SAP Fiori: `Panel.on:toggle`<br>Microsoft Fluent UI: `Accordion.onToggle` |
| LZ-FBK-07 | **Waits a moment before it appears**<br>ينتظر لحظة قبل الظهور | Fast answers make it flash<br>يومض مع الردود السريعة | Ant Design: `Spin.delay`<br>SAP Fiori: `BusyIndicator.delay`<br>Microsoft Fluent UI: `Spinner.delay`<br>DevExtreme: `LoadPanel.delay` |
| LZ-OVL-01 | **The first field that gets the focus**<br>الحقل الذي يبدأ عنده التركيز | Not always the first field is the one to fill in<br>ليس الحقل الأول دائمًا هو المطلوب ملؤه | SAP Fiori: `Dialog.initialFocus`<br>IBM Carbon: `Modal.selectorPrimaryFocus` |
| LZ-CHT-01 | **Tile while it loads**<br>بطاقة رقم أثناء التحميل | As with cards<br>كما في البطاقات | Ant Design: `Statistic.loading` |

## Useful, not needed yet

| Entry | Capability | Why | Seen in |
| --- | --- | --- | --- |
| LZ-ACT-01 | **Icon at the end**<br>أيقونة في النهاية | An arrow after "Next" is the only case so far<br>السهم بعد «التالي» هو الحالة الوحيدة حتى الآن | Ant Design: `Button.iconPlacement`<br>SAP Fiori: `Button.endIcon`<br>Microsoft Fluent UI: `Button.iconPosition` |
| LZ-INP-01 | **Suggestions while typing**<br>اقتراحات أثناء الكتابة | Combobox covers a known list. Free text with suggestions exists for tags only<br>تغطي القائمة القابلة للبحث القيم المعروفة. والنص الحر مع الاقتراحات موجود للوسوم فقط | SAP Fiori: `Input.showSuggestions` |
| LZ-INP-12 | **Large files in parts**<br>رفع الملفات الكبيرة على أجزاء | The page sends the file itself and can do this; no file is that large yet<br>الصفحة هي التي ترسل الملف وتستطيع ذلك، ولا توجد ملفات بهذا الحجم حتى الآن | DevExtreme: `FileUploader.chunkSize,uploadChunk` |
| LZ-INP-14 | **Naming people and fields in the text**<br>ذكر الأشخاص والحقول داخل النص | The comment thread names people; templates of messages will want fields<br>يُذكر الأشخاص في التعليقات، وستحتاج قوالب الرسائل إلى الحقول | DevExtreme: `HtmlEditor.mentions,variables` |
| LZ-INP-16 | **Marks on the line**<br>علامات على شريط التمرير | Useful for few fixed steps<br>مفيد مع خطوات قليلة ثابتة | Ant Design: `Slider.marks`<br>SAP Fiori: `Slider.showTickmarks` |
| LZ-SEL-07 | **Choose all in the list**<br>اختيار الكل في القائمة | Checkbox group has it; long lists rarely want all<br>موجود في مجموعة مربعات الاختيار، ونادرًا ما يُطلب في القوائم الطويلة | SAP Fiori: `MultiComboBox.showSelectAll`<br>DevExtreme: `TagBox.selectAllText` |
| LZ-DAT-01 | **Number of the week**<br>رقم الأسبوع | Plans by week use it; no page does yet<br>يُستخدم في التخطيط الأسبوعي، ولا تحتاجه صفحة حتى الآن | SAP Fiori: `DatePicker.hideWeekNumbers,calendarWeekNumbering`<br>DevExtreme: `Calendar.showWeekNumbers` |
| LZ-DAT-01 | **Button that empties the date**<br>زر يفرغ التاريخ | The text can be deleted today<br>يمكن حذف النص الآن | SAP Fiori: `DatePicker.showClearIcon` |
| LZ-DAT-02 | **Two months beside each other**<br>شهران متجاوران | Shorter way for ranges over the end of a month, on wide screens<br>أسهل للفترات التي تعبر نهاية الشهر على الشاشات العريضة | SAP Fiori: `DateRangePicker.showTwoMonths`<br>DevExtreme: `DateRangeBox.multiView` |
| LZ-DAT-08 | **Moving and stretching events**<br>نقل المواعيد وتغيير مدتها بالسحب | Needs a way for the keyboard as well; the calendar only shows today<br>يحتاج بديلًا بلوحة المفاتيح، والتقويم يعرض فقط الآن | DevExtreme: `Scheduler.appointmentDragging,editing` |
| LZ-DAT-08 | **Working hours and repeated events**<br>ساعات العمل والمواعيد المتكررة | The page can already give each repetition as an event of its own<br>تستطيع الصفحة الآن تمرير كل تكرار كموعد مستقل | DevExtreme: `Scheduler.startDayHour,endDayHour,recurrenceEditMode` |
| LZ-DAT-08 | **A column for each person or room**<br>عمود لكل شخص أو قاعة | For planning of teams, together with the timeline<br>لتخطيط الفرق، مع المخطط الزمني | DevExtreme: `Scheduler.groups,resources` |
| LZ-FRM-10 | **Steps below each other**<br>خطوات تحت بعضها | For more than five steps on a wide screen<br>لأكثر من خمس خطوات على الشاشات العريضة | IBM Carbon: `ProgressIndicator.vertical`<br>DevExtreme: `Stepper.orientation` |
| LZ-GRD-04 | **Search within a chosen area**<br>البحث داخل نطاق محدد | The search of the frame groups its results by kind already<br>بحث الإطار يجمع النتائج حسب النوع | SAP Fiori: `Search.scopeValue` |
| LZ-LST-02 | **Choosing items**<br>اختيار العناصر | Belongs to the data grid and the choice cards today<br>يؤديه جدول البيانات وبطاقات الاختيار الآن | SAP Fiori: `List.selectionMode`<br>DevExtreme: `List.selectionMode` |
| LZ-LST-07 | **Files in a comment**<br>ملفات داخل التعليق | The attachment manager comes first<br>يأتي مدير المرفقات أولًا | DevExtreme: `Chat.fileUploaderOptions` |
| LZ-LST-07 | **Deleting a comment**<br>حذف التعليق | A record of work should keep what was said; needs a rule first<br>يجب أن يحتفظ سجل العمل بما قيل، ويحتاج قاعدة أولًا | DevExtreme: `Chat.onMessageDeleted` |
| LZ-LST-10 | **Moving by dragging**<br>نقل العناصر بالسحب | For categories, once they have levels<br>للتصنيفات عندما تصبح لها مستويات | Ant Design: `Tree.draggable`<br>SAP Fiori: `Tree.on:move` |
| LZ-OVL-03 | **Width changed by the person**<br>عرض يغيره المستخدم | Comes with the splitter, see recommended.md<br>يأتي مع المقسّم، انظر recommended.md | Ant Design: `Drawer.resizable`<br>IBM Carbon: `SidePanel.resizable` |
| LZ-OVL-05 | **Menu by right click**<br>قائمة بالنقر الأيمن | The same actions stand in the menu of the row; the grid may add it as a shortcut<br>الإجراءات نفسها في قائمة الصف، ويمكن للجدول إضافته كاختصار | Microsoft Fluent UI: `Menu.openOnContext`<br>DevExtreme: `ContextMenu.showEvent` |
| LZ-CHT-02 | **Notes on a point**<br>ملاحظات على نقطة | To explain a jump, such as a campaign<br>لتفسير قفزة مثل حملة إعلانية | DevExtreme: `Chart.annotations` |
| LZ-CHT-03 | **Zoom and moving along the axis**<br>التكبير والتحرك على المحور | The choice of the period above the chart does it for now<br>يؤديه اختيار الفترة أعلى الرسم الآن | DevExtreme: `Chart.zoomAndPan` |

## Left out on purpose

| Entry | Capability | Why | Seen in |
| --- | --- | --- | --- |
| LZ-NAV-07 | **Menu in a step of the path**<br>قائمة داخل خطوة من المسار | The side menu shows the neighbours already<br>القائمة الجانبية تعرض الصفحات المجاورة | Ant Design: `Breadcrumb.menu` |
| LZ-NAV-08 | **Tabs that are added and closed**<br>تبويبات تُضاف وتُغلق | Records open as pages with an address of their own, not as tabs in the page<br>تُفتح السجلات كصفحات لها عنوان، لا كتبويبات داخل الصفحة | Ant Design: `Tabs.onEdit`<br>IBM Carbon: `Tabs.dismissable` |
| LZ-NAV-08 | **Order of tabs by dragging**<br>ترتيب التبويبات بالسحب | The order is part of the design of a record<br>الترتيب جزء من تصميم السجل | SAP Fiori: `TabContainer.on:move` |
| LZ-ACT-07 | **Several choices at once**<br>اختيار أكثر من جزء | Toggle buttons in a group do this and say it better to a screen reader<br>تؤديه أزرار التبديل داخل مجموعة، ويقرؤها قارئ الشاشة أوضح | SAP Fiori: `SegmentedButton.selectionMode`<br>IBM Carbon: `ContentSwitcher.selectionMode`<br>DevExtreme: `ButtonGroup.selectionMode` |
| LZ-INP-12 | **Whole folders**<br>رفع مجلد كامل | No page takes a folder<br>لا توجد صفحة تستقبل مجلدًا | Ant Design: `Upload.directory` |
| LZ-INP-15 | **Transparency and other notations**<br>الشفافية وصيغ أخرى للون | Colors of products and labels are solid; the theme editor has a field of its own<br>ألوان المنتجات والوسوم غير شفافة، ولمحرر المظهر حقل خاص | Ant Design: `ColorPicker.format,disabledAlpha`<br>DevExtreme: `ColorBox.editAlphaChannel` |
| LZ-SEL-12 | **One direction only**<br>اتجاه واحد فقط | Multi-select does this in less room<br>يؤديه الاختيار المتعدد في مساحة أقل | Ant Design: `Transfer.oneWay` |
| LZ-DAT-01 | **A second calendar beside the first**<br>تقويم ثانٍ بجانب الأول | Done in another way: the Hijri day stands in each day when the person wants it<br>منفذ بطريقة أخرى: يظهر اليوم الهجري داخل كل يوم عند الرغبة | SAP Fiori: `DatePicker.secondaryCalendarType` |
| LZ-FRM-01 | **More about the field on request**<br>شرح إضافي للحقل عند الطلب | The hint stands under the field where everybody can read it<br>الشرح مكتوب تحت الحقل ليقرأه الجميع | Ant Design: `Form.tooltip` |
| LZ-LST-01 | **Card that opens for more**<br>بطاقة تتوسع لعرض المزيد | Accordion and form section do this, with a heading<br>يؤديه الأكورديون وقسم النموذج مع عنوان | IBM Carbon: `Tile.expanded` |
| LZ-LST-02 | **Pull to load again and swipe to delete**<br>السحب للتحديث والتمرير للحذف | Gestures that nobody sees and a keyboard cannot do<br>إيماءات غير ظاهرة ولا تؤديها لوحة المفاتيح | DevExtreme: `List.pullRefreshEnabled,itemDeleteMode` |
| LZ-LST-10 | **Boxes to choose several**<br>مربعات لاختيار عدة عناصر | Tree multi-select does this as a field<br>يؤديه حقل الاختيار المتعدد من شجرة | Ant Design: `Tree.checkable`<br>IBM Carbon: `TreeView.multiselect`<br>DevExtreme: `TreeView.showCheckBoxesMode` |
| LZ-FBK-07 | **Cover over a part while it loads**<br>غطاء فوق جزء أثناء التحميل | Skeletons show the shape that comes and leave the rest usable<br>تعرض الهياكل المؤقتة شكل المحتوى وتترك الباقي قابلًا للاستخدام | IBM Carbon: `Loading.withOverlay`<br>DevExtreme: `LoadPanel.container` |
| LZ-OVL-01 | **Moved and stretched by the person**<br>نافذة يحركها المستخدم ويغير حجمها | Three sizes and the full screen on phones are enough; a moved dialog has no way for the keyboard<br>تكفي ثلاثة أحجام وملء شاشة الهاتف، ولا طريقة لتحريكها من لوحة المفاتيح | SAP Fiori: `Dialog.draggable,resizable`<br>DevExtreme: `Popup.dragEnabled,resizeEnabled` |
| LZ-CHT-03 | **A second axis**<br>محور ثانٍ | Two scales in one picture suggest a relation that is not there; draw two charts<br>مقياسان في رسم واحد يوحيان بعلاقة غير موجودة، والأفضل رسمان | DevExtreme: `Chart.synchronizeMultiAxes` |
