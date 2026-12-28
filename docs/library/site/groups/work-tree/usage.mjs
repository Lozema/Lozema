export const usage = {
  WorkTree: {
    when: ['لتسلسل يديره الشخص، مثل تصنيفات المنتجات أو أقسام الشركة، حيث ينقل أو يختار عدة عناصر.', 'For a hierarchy that people look after, such as product categories or departments, where they move nodes or choose several.'],
    not: ['للتصفح وحده استخدم `TreeView`. ولحقل في نموذج استخدم `TreeSelect` أو `TreeMultiSelect`.', 'Only to browse use `TreeView`. For a field in a form use `TreeSelect` or `TreeMultiSelect`.'],
    keys: [['ArrowUp ArrowDown', 'بين العناصر الظاهرة.', 'Between the nodes in sight.'], ['ArrowLeft ArrowRight', 'يفتح الفرع أو يطويه.', 'Opens a branch or closes it.'], ['Alt ArrowUp ArrowDown', 'ينقل العنصر بين إخوته.', 'Moves the node among those beside it.'], ['Alt ArrowLeft ArrowRight', 'ينقله إلى داخل الفرع الذي فوقه، أو إلى خارج فرعه.', 'Moves it into the branch above it, or out of its own.'], ['Space', 'يختار العنصر.', 'Chooses the node.'], ['Tab', 'إلى قائمة العنصر.', 'To the menu of the node.'], ['Escape', 'ينهي السحب أو البحث عن مكان.', 'Ends dragging or looking for a place.']],
    reader: ['يُقرأ المستوى والموضع وحالة الاختيار. وبعد النقل: «انتقل «كراسي» إلى «إضاءة»، الموضع 2».', 'The level, the position and the choice are read out. After a move: ""Chairs" moved to "Lamps", position 2".'],
    arabic: ['تنفتح الفروع إلى اليسار، والسهم الأيسر يفتح ويُدخل.', 'In Arabic branches open to the left, and the left arrow opens and goes in.'],
    anatomy: [['bar', 'فتح الكل وطيه. وأثناء النقل يظهر مكانه السؤال عن المكان الجديد.', 'Opens and closes all. While a place is looked for, the question stands here.'], ['box', 'كله أو بعضه أو لا شيء.', 'All, a part or nothing.'], ['menu', 'كل ما يفعله السحب، للوحة المفاتيح واللمس.', 'All that dragging does, for the keyboard and for touch.']],
    responsive: ['على شاشة اللمس تظهر القائمة دائمًا، ويبدأ السحب بعد ضغطة طويلة، فيبقى التمرير بالإصبع كما هو.', 'On a touch screen the menu always shows. Dragging starts after a long press, so a finger still scrolls.'],
    performance: ['فوق 500 عنصر تُرسم الصفوف الظاهرة فقط. أعطِ الشجرة `height`، أو اتركها تمتد مع الصفحة.', 'Above 500 nodes only those in view are drawn. Give the tree a `height`, or let it run with the page.'],
    right: [['أرسل إلى الخادم `parent` و`after`، لا رقم الموضع. فقد ينقل غيرك في الوقت نفسه.', 'Send `parent` and `after` to the server and not the number of the place, because others may move nodes too.'], ['تحقق في الخادم من الحقوق ومن أن العنصر لا يدخل تحت نفسه.', 'Let the server check the rights, and that no node goes below itself.']],
    wrong: [['لا تحفظ كل نقل بلا طريق للعودة إن كان له أثر كبير. اسأل أولًا.', 'Do not save a move with large effects without a way back. Ask first.']],
    limits: [['لكل الصفوف ارتفاع واحد، والاسم الطويل يُقطع بنقاط.', 'All rows have one height, and a long name ends in dots.'], ['«فتح الكل» يفتح ما حُمّل فقط.', '"Open all" opens only what is loaded.']],
    near: 'TreeView TreeSelect TreeMultiSelect Kanban',
  },
};
