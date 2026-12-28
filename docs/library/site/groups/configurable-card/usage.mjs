export const usage = {
  ConfigurableCard: {
    when: ['للوحة معلومات يضيف إليها غيرك: وحدة، أو خدمة أخرى، أو مدير يختار بطاقاته.', 'For a dashboard that others add to: a module, another service, or an administrator who chooses the cards.'],
    not: ['لبطاقة تكتبها أنت في صفحتك استخدم `Card` مباشرة. ولبطاقة فيها أزرار أو نموذج اكتب مكوّنًا.', 'For a card that you write in your own page use `Card` itself. For one with buttons or a form write a component.'],
    keys: [['Tab', 'بين روابط البطاقة، كما في المكوّن الذي يرسمها.', 'Through the links of the card, as in the component that draws it.']],
    reader: ['كل بطاقة قسم باسم عنوانها. وللرسم جملة تصفه وجدول بأرقامه.', 'Each card is a section named by its title. A chart has a sentence about it and a table of its numbers.'],
    arabic: ['يكتب الخادم النص بلغة القارئ. أما الأرقام والعملات والتواريخ فتُكتب هنا، بأرقام القارئ.', 'The server writes the text in the language of the reader. Numbers, money and dates are written here, with the digits of the reader.'],
    anatomy: [['kind', 'نوع البطاقة: `figure` و`list` و`table` و`chart` و`calendar` و`timeline`. ولكل نوع حقوله.', 'The kind of card: `figure`, `list`, `table`, `chart`, `calendar` and `timeline`. Each has fields of its own.'], ['href', 'العنوان الذي تقود إليه. لا يصبح `javascript:` وأمثاله رابطًا أبدًا.', 'Where it leads. `javascript:` and its kind never become a link.']],
    responsive: ['ضعها في `lz-cards`، فتقف بجانب بعضها حيث يتسع المكان.', 'Put them in `lz-cards`, and they stand beside each other where there is room.'],
    performance: ['الرسم والجدول والتقويم تُحمّل عندما تحتاجها أول بطاقة من نوعها.', 'Charts, tables and calendars are loaded when the first card of their kind needs them.'],
    right: [['في C# استخدم سجلات `ModuleCard`، مثل `FigureCard` و`ListCard`، فلا تكتب JSON بيدك.', 'In C# use the records of `ModuleCard`, such as `FigureCard` and `ListCard`, so that you write no JSON by hand.'], ['لبطاقة من وحدة لا تثق بها أعطِ `allows` صفحاتها وحدها.', 'For a card of a module that you do not trust, let `allows` take its own pages only.']],
    wrong: [['لا تضع HTML في النص. يظهر كما كُتب.', 'Do not put HTML in a text. It shows as it was written.']],
    limits: [['حتى 50 سطرًا في القائمة والخط الزمني، و100 صف و12 عمودًا في الجدول، و5 سلاسل في الرسم. الأكثر خطأ في الوصف.', 'At most 50 lines in a list and a timeline, 100 rows and 12 columns in a table, and 5 series in a chart. More is a fault of the description.']],
    near: 'Card KpiTile SmartTable',
  },
};
