export const usage = {
  Timeline: {
    when: ['لسجل يطول ويُبحث فيه، مثل تاريخ عقد أو عميل، ولخطوات قليلة تُقرأ من جانب إلى جانب مثل رحلة طلب.', 'For a history that grows and is searched, such as that of a contract or a customer, and for a few steps read from side to side, such as the way of an order.'],
    not: ['لآخر الأحداث على لوحة أو في سجل قصير استخدم `ActivityFeed`. ولخطوات لم تحدث بعد استخدم `StatusTracker`. ولعمل له بداية ونهاية استخدم `GanttChart`.', 'For the latest events on a dashboard or in a short record use `ActivityFeed`. For steps that are still to come use `StatusTracker`. For work with a start and an end use `GanttChart`.'],
    keys: [['Tab', 'إلى البحث ثم التصفية ثم ما في الأحداث من روابط ثم زر المزيد.', 'To the search, the filters, the links in the entries, then the button for more.'], ['ArrowRight ArrowLeft', 'تحرّك الخطوات المتجاورة عندما يكون التركيز عليها.', 'Move along the steps beside each other while they have the focus.']],
    reader: ['الخطوات المتجاورة قائمة مرقمة عند قارئ الشاشة. ويُقرأ عدد النتائج بعد كل بحث.', 'Steps beside each other are a numbered list for a screen reader. The number of results is read out after each search.'],
    arabic: ['تبدأ الخطوات المتجاورة من اليمين، ويشير السهمان إلى جهة القراءة. واكتب الجملة كاملة، فالفعل يتغير مع الشخص.', 'Steps beside each other start at the right, and the arrows follow the direction of reading. Write whole sentences, because the verb changes with the person.'],
    anatomy: [['bar', 'البحث والنوع والفترة. تظهر مع onQuery.', 'Search, kinds and period. It shows with onQuery.'], ['headings', 'اليوم أو الشهر أو النوع.', 'The day, the month or the kind.'], ['entry', 'صورة الشخص أو أيقونة، والجملة، والوقت، وتفاصيل إن وُجدت.', 'The picture of the person or an icon, the sentence, the time, and details if there are any.']],
    responsive: ['على الهاتف تنتقل التصفية إلى لوحة خلف زر واحد، وتصير الخطوات المتجاورة قائمة من أعلى إلى أسفل.', 'On a phone the filters move into a panel behind one button, and steps beside each other become a list from top to bottom.'],
    performance: ['يرسم المتصفح ما يظهر فقط، فيمر سجل من 10,000 حدث بسلاسة. حمّل 50 أو 100 في كل مرة.', 'The browser works only on what is in sight, so a history of 10,000 entries scrolls well. Load 50 or 100 at a time.'],
    right: [['احفظ ما يُبحث عنه في عنوان الصفحة، فيعود بعد إعادة التحميل ويمكن إرساله.', 'Keep the query in the address of the page, so that it survives a reload and can be sent on.'], ['أرسل قاعدة الفترة كما هي إلى الخادم، وهو يحسب أيامها.', 'Send the rule of the period to the server as it is. The server works out its days.']],
    wrong: [['لا تبحث في المحمّل وحده، فيبدو أن الحدث غير موجود.', 'Do not search only what is loaded, or an event seems not to be there.'], ['لا تستخدم المجموعات بالنوع مع سجل يُحمّل على دفعات، فالجديد يظهر في وسط الصفحة.', 'Do not group by kind when the history loads in parts, because new entries appear in the middle of the page.']],
    limits: [['مع أكثر من 50 حدثًا لا تظهر الخطوات متجاورة، بل قائمة.', 'With more than 50 entries the steps do not stand beside each other but in a list.']],
    near: 'ActivityFeed StatusTracker GanttChart FilterSet',
  },
};
