export const usage = {
  SmartChart: {
    when: ['فوق جدول ذكي، ليرى القارئ توزيع السجلات التي صفّاها قبل أن يقرأها واحدًا واحدًا.', 'Above a smart table, so that people see how the records they filtered are spread before they read them one by one.'],
    not: ['لأرقام تأتي من عدة جداول أو تحتاج حسابًا خاصًا استخدم `ChartExplorer` مباشرة. وللرسم الثابت استخدم `ColumnChart`.', 'For numbers from several tables, or with a calculation of their own, use `ChartExplorer` itself. For a fixed chart use `ColumnChart`.'],
    keys: [['Tab', 'بين الاختيارات الأربعة، ثم الرسم، ثم التصفية والجدول.', 'Through the four choices, then the chart, then the filters and the table.']],
    reader: ['كما في `ChartExplorer`: لكل رسم جدول بأرقامه، ويُعلَن اسم الرسم الجديد.', 'As in `ChartExplorer`: every chart has a table of its numbers, and the name of a new chart is announced.'],
    arabic: ['أسماء القياسات والأقسام والحالات من الخادم بلغة القارئ، والشهور بأسمائها في كل لغة.', 'The names of measures, divisions and states come from the server in the language of the reader, and months have their names in each language.'],
    anatomy: [['measures', 'عدد السجلات دائمًا، ومعه كل رقم وضع له الخادم `Measure`.', 'The number of records always, and each number that the server marked with `Measure`.'], ['dimensions', 'كل اختيار ونعم أو لا وتاريخ يمكن التصفية به. والتاريخ باليوم أو بالشهر.', 'Each choice, yes or no, and date that people can filter by. A date by day or by month.']],
    responsive: ['على الهاتف الاختيارات تحت بعضها، والرسم بعرض الشاشة.', 'On a phone the choices stand below each other, and the chart is as wide as the screen.'],
    performance: ['سؤال واحد مع كل تغيير في القيمة أو التقسيم أو التصفية. تقليب الصفحات لا يسأل من جديد.', 'One question for each change of the value, a division or a filter. Turning pages asks nothing again.'],
    right: [['في الخادم افحص السؤال بـ`ChartQuestion.IsOfferedBy` قبل أن يصل اسم من الصفحة إلى قاعدة البيانات.', 'On the server check the question with `ChartQuestion.IsOfferedBy` before a name from the page comes near the database.'], ['ضع `[Currency("SAR")]` على خاصية المبلغ في C#، فيكتبه الجدول والنموذج والرسم بالشكل نفسه.', 'Put `[Currency("SAR")]` on an amount in C#, and the table, the form and the chart write it alike.']],
    wrong: [['لا تضع `Sum` لسعر أو نسبة. مجموع الأسعار لا يعني شيئًا.', 'Do not give `Sum` to a price or a rate. A sum of prices says nothing.']],
    limits: [['العملة واحدة لكل العمود. لسجلات بعملات مختلفة اجمع كل عملة وحدها.', 'A column has one currency. For records in different currencies add up each currency on its own.']],
    near: 'ChartExplorer SmartTable PivotTable',
  },
};
