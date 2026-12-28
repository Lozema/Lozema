export const usage = {
  NoticeList: {
    when: ['لإشعارات ينتظر بعضها قرارًا سريعًا مثل الموافقة، أو تأتي من أقسام كثيرة. يعرضها `AppShell` وحده عندما تحمل الإشعارات مجموعة أو أهمية أو أزرارًا.', 'For notices that wait for a quick decision such as an approval, or that come from many sections. `AppShell` shows it by itself when notices have a group, a priority or buttons.'],
    not: ['لإشعارات تُقرأ فقط تكفي قائمة `NotificationCenter`. ولقرار يحتاج إلى قراءة السجل كله افتح السجل.', 'Notices that are only read need no more than `NotificationCenter`. For a decision that needs the whole record, open the record.'],
    keys: [['ArrowDown ArrowUp', 'بين الإشعارات، داخل قائمة الجرس.', 'Between the notices, in the list of the bell.'], ['Tab', 'إلى أزرار الإشعار وعناوين المجموعات.', 'To the buttons of a notice and the titles of the groups.'], ['Escape', 'في حقل السبب يعود إلى الأزرار، ثم يغلق القائمة.', 'In the field for the reason goes back to the buttons, then closes the list.']],
    reader: ['كل زر موصوف بنص إشعاره، فلا يُقرأ «موافقة» وحده. ونتيجة القرار تُقرأ فور وصولها، ويعود التركيز إلى الإشعار.', 'Each button is described by the text of its notice, so "Approve" never stands alone. The result is read out when it arrives, and the focus goes back to the notice.'],
    arabic: ['سهم المجموعة المطوية يشير إلى اليسار، وفي الإنجليزية إلى اليمين.', 'The arrow of a closed group points left, in English right.'],
    anatomy: [['group', 'عنوان يطوي إشعاراته، وعدد غير المقروء فيها.', 'A title that closes its notices, and how many of them are unread.'], ['notice', 'النص ووقته، وكلمة «مهم» لما يسبق غيره.', 'The text and its time, with the word "Important" for what comes first.'], ['buttons', 'قرارات قليلة، ويحل محلها ما حدث.', 'A few decisions. What happened takes their place.']],
    responsive: ['تأخذ عرض الهاتف، وتلتف الأزرار إلى سطر ثانٍ.', 'It takes the width of a phone, and the buttons wrap to a second line.'],
    performance: ['يُحمَّل ملفها عند فتح الجرس أول مرة، فلا يثقل الصفحات.', 'Its file loads when the bell is first opened, so pages do not get heavier.'],
    right: [['اجعل رقم الإجراء يحمل القرار نفسه، مثل approve:12، فلا يُطبَّق على طلب جاء بعده.', 'Let the id of an action name the very decision, such as approve:12, so it never reaches a later one.'], ['أعد نصًا يقول ما حدث، ومنه أن شخصًا آخر قرر قبله.', 'Answer with a text that says what happened, also that somebody else decided first.'], ['أعطِ الأهمية لما ينتظر الشخص نفسه، وارفعها عندما ينتهي.', 'Mark as important what waits for this person, and take it away when it is over.']],
    wrong: [['لا تعتمد على إخفاء الزر: الخادم يتحقق من الصلاحية والحالة.', 'Do not rely on a hidden button: the server checks the right and the state.'], ['لا تضع أكثر من ثلاثة أزرار، ولا حذفًا نهائيًا.', 'No more than three buttons, and none that deletes for good.']],
    limits: [['لا تحفظ أي مجموعة طُويت بعد مغادرة الصفحة.', 'It does not remember after the page is left which groups were closed.']],
    near: 'NotificationCenter AppShell MessageCenter Toasts',
  },
};
