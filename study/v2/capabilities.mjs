/* What components of the reference systems can do and the same component here cannot, read from their public types on 2026-12-24.
   Verdict: `add` (serves pages of an administration, belongs to the entry), `done` (was `add` and is built since; the words say what was missing), `later` (useful, no page needs it yet), `no` (left out on purpose, with the reason).
   `seen` names component and property: A Ant Design 6.7.4, F UI5 web components 2.29.0.
   Names of style classes, inner parts and settings of their own renderer are not listed: a page of Lozema has no use for them. */
const one = (id, name, ar, seen, verdict, why, whyAr) => ({ id, name, ar, seen, verdict, why, whyAr });

export const capabilities = [
  one('LZ-ACT-01', 'Button that is a link', 'زر يعمل كرابط', 'A:Button.href', 'done', 'Pages write the class of a button on an `a` by hand', 'تكتب الصفحات شكل الزر على الرابط يدويًا'),
  one('LZ-ACT-01', 'Icon at the end', 'أيقونة في النهاية', 'A:Button.iconPlacement F:Button.endIcon', 'later', 'An arrow after "Next" is the only case so far', 'السهم بعد «التالي» هو الحالة الوحيدة حتى الآن'),
  one('LZ-ACT-01', 'Full width', 'زر بعرض كامل', 'A:Button.block', 'done', 'Sign-in and phone pages need it and set the width by hand', 'تحتاجه صفحات الدخول والهاتف وتضبط العرض يدويًا'),
  one('LZ-ACT-07', 'Several choices at once', 'اختيار أكثر من جزء', 'F:SegmentedButton.selectionMode', 'no', 'Toggle buttons in a group do this and say it better to a screen reader', 'تؤديه أزرار التبديل داخل مجموعة، ويقرؤها قارئ الشاشة أوضح'),
  one('LZ-NAV-07', 'Menu in a step of the path', 'قائمة داخل خطوة من المسار', 'A:Breadcrumb.menu', 'no', 'The side menu shows the neighbours already', 'القائمة الجانبية تعرض الصفحات المجاورة'),
  one('LZ-NAV-08', 'Tabs that are added and closed', 'تبويبات تُضاف وتُغلق', 'A:Tabs.onEdit', 'no', 'Records open as pages with an address of their own, not as tabs in the page', 'تُفتح السجلات كصفحات لها عنوان، لا كتبويبات داخل الصفحة'),
  one('LZ-NAV-08', 'Order of tabs by dragging', 'ترتيب التبويبات بالسحب', 'F:TabContainer.on:move', 'no', 'The order is part of the design of a record', 'الترتيب جزء من تصميم السجل'),
  one('LZ-INP-01', 'Button that empties the field', 'زر يفرغ الحقل', 'F:Input.showClearIcon', 'done', 'Search and list filters have it, the text field does not', 'موجود في البحث والتصفية وغير موجود في حقل النص'),
  one('LZ-INP-01', 'Suggestions while typing', 'اقتراحات أثناء الكتابة', 'F:Input.showSuggestions', 'later', 'Combobox covers a known list. Free text with suggestions exists for tags only', 'تغطي القائمة القابلة للبحث القيم المعروفة. والنص الحر مع الاقتراحات موجود للوسوم فقط'),
  one('LZ-INP-12', 'Download and preview of a file', 'تنزيل الملف ومعاينته', 'A:Upload.onPreview,onDownload', 'done', 'Files that are saved already have no line of their own; the attachment manager needs it', 'لا يوجد سطر للملفات المحفوظة، ويحتاجه مدير المرفقات'),
  one('LZ-INP-12', 'A limit for the number of files', 'حد لعدد الملفات', 'A:Upload.maxCount', 'done', 'The image manager has one, the file upload does not', 'موجود في مدير الصور وغير موجود في رفع الملفات'),
  one('LZ-INP-12', 'Whole folders', 'رفع مجلد كامل', 'A:Upload.directory', 'no', 'No page takes a folder', 'لا توجد صفحة تستقبل مجلدًا'),
  one('LZ-INP-15', 'Transparency and other notations', 'الشفافية وصيغ أخرى للون', 'A:ColorPicker.format,disabledAlpha', 'no', 'Colors of products and labels are solid; the theme editor has a field of its own', 'ألوان المنتجات والوسوم غير شفافة، ولمحرر المظهر حقل خاص'),
  one('LZ-INP-16', 'Marks on the line', 'علامات على شريط التمرير', 'A:Slider.marks F:Slider.showTickmarks', 'later', 'Useful for few fixed steps', 'مفيد مع خطوات قليلة ثابتة'),
  one('LZ-SEL-07', 'Choose all in the list', 'اختيار الكل في القائمة', 'F:MultiComboBox.showSelectAll', 'later', 'Checkbox group has it; long lists rarely want all', 'موجود في مجموعة مربعات الاختيار، ونادرًا ما يُطلب في القوائم الطويلة'),
  one('LZ-SEL-12', 'One direction only', 'اتجاه واحد فقط', 'A:Transfer.oneWay', 'no', 'Multi-select does this in less room', 'يؤديه الاختيار المتعدد في مساحة أقل'),
  one('LZ-DAT-01', 'Number of the week', 'رقم الأسبوع', 'F:DatePicker.hideWeekNumbers,calendarWeekNumbering', 'later', 'Plans by week use it; no page does yet', 'يُستخدم في التخطيط الأسبوعي، ولا تحتاجه صفحة حتى الآن'),
  one('LZ-DAT-01', 'Button that empties the date', 'زر يفرغ التاريخ', 'F:DatePicker.showClearIcon', 'later', 'The text can be deleted today', 'يمكن حذف النص الآن'),
  one('LZ-DAT-01', 'A second calendar beside the first', 'تقويم ثانٍ بجانب الأول', 'F:DatePicker.secondaryCalendarType', 'no', 'Done in another way: the Hijri day stands in each day when the person wants it', 'منفذ بطريقة أخرى: يظهر اليوم الهجري داخل كل يوم عند الرغبة'),
  one('LZ-DAT-02', 'Two months beside each other', 'شهران متجاوران', 'F:DateRangePicker.showTwoMonths', 'later', 'Shorter way for ranges over the end of a month, on wide screens', 'أسهل للفترات التي تعبر نهاية الشهر على الشاشات العريضة'),
  one('LZ-FRM-01', 'A warning that does not stop saving', 'تحذير لا يمنع الحفظ', 'A:Form.warnings,validateStatus', 'done', 'A price below cost is allowed and worth a word; today only errors exist', 'السعر تحت التكلفة مسموح ويستحق تنبيهًا، والموجود الآن أخطاء فقط'),
  one('LZ-FRM-01', 'More about the field on request', 'شرح إضافي للحقل عند الطلب', 'A:Form.tooltip', 'no', 'The hint stands under the field where everybody can read it', 'الشرح مكتوب تحت الحقل ليقرأه الجميع'),
  one('LZ-GRD-04', 'Search within a chosen area', 'البحث داخل نطاق محدد', 'F:Search.scopeValue', 'later', 'The search of the frame groups its results by kind already', 'بحث الإطار يجمع النتائج حسب النوع'),
  one('LZ-LST-01', 'Card while it loads', 'بطاقة أثناء التحميل', 'A:Card.loading F:Card.loading', 'done', 'Parts of the dashboard load one by one and each writes this by itself', 'تُحمّل أجزاء لوحة المعلومات واحدًا بعد آخر ويكتب كل منها ذلك بنفسه'),
  one('LZ-LST-01', 'Picture at the top', 'صورة أعلى البطاقة', 'A:Card.cover', 'done', 'Cards of products in the list and card switch need it', 'تحتاجه بطاقات المنتجات عند التبديل بين القائمة والبطاقات'),
  one('LZ-LST-02', 'Load more, loading and empty', 'تحميل المزيد والتحميل والخلو', 'A:List.loadMore F:List.growing,loading,noDataText', 'done', 'The activity feed has all three, the item list none', 'موجودة كلها في سجل النشاط وغير موجودة في قائمة العناصر'),
  one('LZ-LST-02', 'Choosing items', 'اختيار العناصر', 'F:List.selectionMode', 'later', 'Belongs to the data grid and the choice cards today', 'يؤديه جدول البيانات وبطاقات الاختيار الآن'),
  one('LZ-LST-10', 'Boxes to choose several', 'مربعات لاختيار عدة عناصر', 'A:Tree.checkable', 'no', 'Tree multi-select does this as a field', 'يؤديه حقل الاختيار المتعدد من شجرة'),
  one('LZ-LST-10', 'Moving by dragging', 'نقل العناصر بالسحب', 'A:Tree.draggable F:Tree.on:move', 'later', 'For categories, once they have levels', 'للتصنيفات عندما تصبح لها مستويات'),
  one('LZ-LST-11', 'Told when a part opens', 'حدث عند فتح جزء', 'A:Collapse.onChange F:Panel.on:toggle', 'done', 'A page cannot load the content of a part when it is opened', 'لا تستطيع الصفحة تحميل المحتوى عند الفتح'),
  one('LZ-FBK-07', 'Waits a moment before it appears', 'ينتظر لحظة قبل الظهور', 'A:Spin.delay F:BusyIndicator.delay', 'done', 'Fast answers make it flash', 'يومض مع الردود السريعة'),
  one('LZ-OVL-01', 'Moved and stretched by the person', 'نافذة يحركها المستخدم ويغير حجمها', 'F:Dialog.draggable,resizable', 'no', 'Three sizes and the full screen on phones are enough; a moved dialog has no way for the keyboard', 'تكفي ثلاثة أحجام وملء شاشة الهاتف، ولا طريقة لتحريكها من لوحة المفاتيح'),
  one('LZ-OVL-01', 'The first field that gets the focus', 'الحقل الذي يبدأ عنده التركيز', 'F:Dialog.initialFocus', 'done', 'Not always the first field is the one to fill in', 'ليس الحقل الأول دائمًا هو المطلوب ملؤه'),
  one('LZ-OVL-03', 'Width changed by the person', 'عرض يغيره المستخدم', 'A:Drawer.resizable', 'later', 'Comes with the splitter, see recommended.md', 'يأتي مع المقسّم، انظر recommended.md'),
  one('LZ-CHT-01', 'Tile while it loads', 'بطاقة رقم أثناء التحميل', 'A:Statistic.loading', 'done', 'As with cards', 'كما في البطاقات'),
];
