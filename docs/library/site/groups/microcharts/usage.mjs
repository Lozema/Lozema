const own = {
  performance: ['رسم SVG ثابت بلا مستمعين ولا قياس، فلا يبطئ مئات الصفوف.', 'A still SVG that listens to nothing and measures nothing, so hundreds of rows stay fast.'],
  responsive: ['عرض ثابت. وفي بطاقات الجدول على الهاتف يقف بجانب اسم العمود.', 'Its width is fixed. In the cards of a table on a phone it stands beside the name of the column.'],
};
const grid = ['في شبكة إطار الإدارة تعطي `microElement` من `@lozema/core/microcharts` العنصر نفسه بلا React.', 'In the grid of the administration framework, `microElement` from `@lozema/core/microcharts` gives the same element without React.'];
const reader = ['الرسم مخفي عن قارئ الشاشة، ومعه جملة تقول كل ما فيه.', 'The picture is hidden from screen readers. A sentence beside it says all that it shows.'];
const anatomy = [['picture', 'الرسم، بارتفاع واحد للأنواع الأربعة.', 'The picture, with one height for all four kinds.'], ['number', 'الرقم بجانبه. يُخفى بـ `quiet`.', 'The number beside it. `quiet` leaves it out.']];
export const usage = {
  MicroBullet: {
    when: ['في عمود جدول، حين تُقارن الصفوف بأهدافها.', 'In a column of a table whose rows are compared with their targets.'],
    not: ['لقيمة وحدها في لوحة استخدم `BulletChart`، ففيه الاسم والحدود.', 'For one value on a dashboard use `BulletChart`, which has the name and the ranges.'],
    reader, anatomy, ...own,
    arabic: ['يبدأ الشريط من اليمين.', 'In Arabic the bar starts on the right.'],
    right: [['مرر `max` نفسه لكل الصفوف، فيكون الشريط الأطول هو الأكبر فعلًا.', 'Give all rows the same `max`, so that the longer bar really is the larger value.'], grid],
    wrong: [['لا تضع أكثر من عمودين من الرسوم في جدول واحد. تصعب قراءته.', 'Do not put more than two columns of charts into one table. It becomes hard to read.']],
    limits: [['ما زاد على `max` يُرسم ممتلئًا، والرقم يقول الحقيقة.', 'A value past `max` is drawn full. The number says how much it is.']],
    near: 'BulletChart Sparkline MicroShare',
  },
  MicroDelta: {
    when: ['في عمود يقول كم تغير كل صف عن الفترة السابقة أو عن الخطة.', 'In a column that says how much each row changed since the last period, or from the plan.'],
    not: ['لرقم كبير مع تغيره استخدم `KpiTile`. ولتفسير الفرق خطوة خطوة استخدم `WaterfallChart`.', 'For one large figure with its change use `KpiTile`. To explain a difference step by step use `WaterfallChart`.'],
    reader, anatomy, ...own,
    arabic: ['الزيادة تمتد إلى اليسار، مع اتجاه القراءة.', 'In Arabic an increase goes to the left, with the direction of reading.'],
    right: [['احسب `most` من كل صفوف العمود، لا من الصفحة الظاهرة وحدها.', 'Work out `most` from all rows of the column, not only from the page that shows.'], ['اجعل `better` بقيمة `down` للتكلفة والمرتجعات.', 'Set `better` to `down` for costs and returns.'], grid],
    wrong: [['لا تقرّب التغير الصغير إلى صفر. اكتب الرقم كما هو.', 'Do not round a small change to zero. Write the number as it is.']],
    limits: [['الجانب والسهم يقولان الاتجاه، فلا يعتمد شيء على اللون.', 'The side and the arrow say the direction, so nothing depends on color.']],
    near: 'KpiTile WaterfallChart MicroBullet',
  },
  MicroShare: {
    when: ['في عمود يقول كم تم من كل سجل، مثل الكمية المستلمة من المطلوبة.', 'In a column that says how much of each record is done, such as the received part of what was ordered.'],
    not: ['لعمل يجري الآن استخدم `ProgressBar`. ولأجزاء كثيرة لكل واحد استخدم `ShareBar`.', 'For work that is going on right now use `ProgressBar`. For the many parts of one whole use `ShareBar`.'],
    reader, anatomy, ...own,
    arabic: ['يمتلئ من اليمين.', 'In Arabic it fills from the right.'],
    right: [['مرر القيمة والكل، لا النسبة. فتُقرأ «75%، 18 من 24».', 'Give the value and the whole, not the percentage. Then "75%, 18 of 24" is read out.'], grid],
    wrong: [['لا تستخدمه لأجزاء لا تنتمي إلى الكل نفسه في كل صف.', 'Do not use it when the rows are not parts of what stands in `of`.']],
    limits: [['كل قدره صفر يظهر 0%.', 'A whole of zero shows as 0%.']],
    near: 'ShareBar Meter ProgressBar',
  },
  MicroSteps: {
    when: ['في قائمة سجلات تمر بخطوات ثابتة، مثل الطلبات والاعتمادات.', 'In a list of records that go through fixed steps, such as orders and approvals.'],
    not: ['في صفحة السجل نفسه استخدم `StatusTracker`، ففيه الأسماء والتواريخ.', 'On the page of the record use `StatusTracker`, which has the names and the dates.'],
    reader: ['يُقرأ: «2 من 4، الآن: شُحن (متأخر)».', '"2 of 4, now: Shipped (late)" is read out.'],
    anatomy: [['dot', 'لكل حالة شكل: ممتلئة لما تم، حلقة للحالية، مثلث للمتأخرة، نقطة صغيرة لما بقي.', 'Each state has a shape: full for done, a ring for the present one, a triangle for a late one, a small dot for what is left.'], ['number', 'كم خطوة تمت.', 'How many steps are done.']],
    ...own,
    arabic: ['الخطوة الأولى في اليمين.', 'In Arabic the first step stands on the right.'],
    right: [['اعرض الخطوات نفسها بالترتيب نفسه في كل الصفوف.', 'Show the same steps in the same order in all rows.'], grid],
    wrong: [['لا تكتفِ به لمعرفة الحالة. ضع بجانبه `StatusMark` إن كانت الحالة تُبحث أو تُصفّى.', 'Do not let it stand for the state alone. Put a `StatusMark` beside it when people search or filter by state.']],
    limits: [['عشر خطوات على الأكثر، وإلا رُفض بخطأ واضح.', 'At most ten steps. More are refused with a clear error.']],
    near: 'StatusTracker StatusMark',
  },
};
