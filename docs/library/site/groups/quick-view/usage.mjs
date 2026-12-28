export const usage = {
  QuickView: {
    when: ['لرابط سجل يحتاج الشخص منه حقيقة أو إجراءً صغيرًا، مثل هاتف عميل من قائمة الطلبات، ثم يكمل عمله.', 'For a link to a record of which a person needs a fact or a small action, such as the phone of a customer in a list of orders, before going on.'],
    not: ['لحقائق لا يُضغط فيها شيء تكفي `HoverCard`. ولسجل يُقرأ كله بجانب القائمة استخدم `SidePanel`.', 'For facts without anything to press `HoverCard` is enough. For a whole record beside a list use `SidePanel`.'],
    keys: [['Tab', 'من الرابط إلى زر العين، ثم داخل البطاقة.', 'From the link to the button with the eye, then through the card.'], ['Enter Space', 'على الزر تفتح البطاقة وتنقل التركيز إليها.', 'On the button open the card and move the focus into it.'], ['Escape', 'يغلقها، ويعود التركيز إلى الزر.', 'Closes it, and the focus goes back to the button.']],
    reader: ['الزر يحمل اسم السجل: «عرض سريع: الطلب 11077». وعند الانتقال إلى سجل مرتبط يُقرأ اسمه.', 'The button has the name of the record: "Quick view: Order 11077". On the way to a related record its name is read out.'],
    arabic: ['تبدأ البطاقة عند بداية الرابط من اليمين، ويشير سهم العودة إلى اليمين.', 'The card starts where the link starts, at the right, and the arrow back points right.'],
    anatomy: [['head', 'الاسم وسطر ثانٍ وحالة، وسهم العودة بعد سجل مرتبط.', 'The name, a second line and a state, with the way back after a related record.'], ['body', 'حقائق في مجموعات، ثم السجلات المرتبطة.', 'Facts in groups, then the related records.'], ['foot', 'إجراءات قليلة، ورابط صفحة السجل.', 'A few actions, and the link to the page of the record.']],
    responsive: ['على الهاتف تأتي البطاقة من أسفل الشاشة بعد ضغط الزر، ويبقى ضغط الاسم يفتح الصفحة.', 'On a phone the card comes from below after a press on the button, and a press on the name still opens the page.'],
    performance: ['يُطلب السجل عند فتح البطاقة، لا مع القائمة.', 'The record is asked for when the card opens, not with the list.'],
    right: [['أرسل من الخادم الإجراءات المسموح بها الآن فقط، وتحقق منها مرة أخرى عند الضغط.', 'Send only the actions that are allowed now, and check them again on the server when one is pressed.'], ['اكتف بخمس أو ست حقائق يُسأل عنها كثيرًا.', 'Keep to the five or six facts that people ask for often.']],
    wrong: [['لا تضع فيها ما لا يوجد في صفحة السجل.', 'Put nothing in it that is not on the page of the record.'], ['لا تضع حذفًا ولا نموذجًا طويلًا.', 'No deleting, and no long form.']],
    limits: [['لا توضع داخل فقرة p لأن البطاقة تحتوي على عناوين وقوائم.', 'It cannot stand in a p element, because the card holds headings and lists.']],
    near: 'HoverCard SidePanel PopoverButton RecordPanel',
  },
};
