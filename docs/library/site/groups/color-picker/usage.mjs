export const usage = {
  ColorPicker: {
    when: ['حين يحتاج الشخص أي لون، مثل لون علامة تجارية أو جزء في محرر.', 'When people need any color, such as that of a brand or of a part in an editor.'],
    not: ['لتصنيف أو حالة تكفي ألوان جاهزة قليلة في `ColorInput`، فتبقى الصفحات متناسقة.', 'For a category or a state a few ready colors in `ColorInput` are enough, and the pages stay consistent.'],
    keys: [['Tab', 'ينقل بين الأشرطة والقيمة والألوان الجاهزة.', 'Goes through the lines, the value and the ready colors.'], ['ArrowLeft ArrowRight ArrowUp ArrowDown', 'تغير الشريط الذي عليه التركيز درجة واحدة.', 'Change the line in focus by one step.'], ['Home End', 'إلى أول الشريط أو آخره.', 'To the start or the end of the line.']],
    reader: ['المساحة الملونة للمؤشر فقط ولا تُقرأ. الأشرطة تحت المساحة تفعل الشيء نفسه، ولكل منها اسم وقيمة بوحدتها.', 'The colored field is for the pointer only and is not read out. The lines below it do the same, each with a name and a value with its unit.'],
    arabic: ['تبدأ المساحة والأشرطة من اليمين، وتبقى قيمة اللون من اليسار إلى اليمين. تُقبل الأرقام العربية.', 'The field and the lines begin at the right, and the value itself stays left to right. Arabic digits are taken.'],
    anatomy: [['field', 'التشبع أفقيًا والسطوع رأسيًا.', 'Saturation across and brightness up.'], ['lines', 'درجة اللون والتشبع والسطوع، والعتامة إن طُلبت.', 'Hue, saturation and brightness, and the opacity where it is offered.'], ['value', 'اللون بصيغة HEX أو RGB أو HSL. يقبل الحقل أي صيغة منها.', 'The color as HEX, RGB or HSL. The field takes any of them.'], ['contrast', 'رقم التباين على الخلفية ولماذا يكفي.', 'The contrast on the background, and what it is enough for.'], ['choices', 'ألوان المظهر والجاهزة والمستخدمة من قبل.', 'Colors of the theme, ready ones and those used before.']],
    responsive: ['تضيق مع الشاشة، والأشرطة كبيرة بما يكفي للإصبع.', 'It narrows with the screen, and the lines are large enough for a finger.'],
    performance: ['ملف مستقل. لا يحمل `ColorInput` منه شيئًا إلا إذا أُعطي `picker={anyColor()}`.', 'A file of its own. `ColorInput` loads nothing of it unless it is given `picker={anyColor()}`.'],
    right: [['اعرض `tokens` حين يجب أن يتغير اللون مع المظهر.', 'Offer `tokens` when the color should change with the theme.'], ['احفظ عند `onCommit` لا مع كل حركة.', 'Save on `onCommit`, not with each move.']],
    wrong: [['لا تعتمد على اللون وحده لنقل معنى.', 'Do not let the color alone carry a meaning.']],
    limits: [['تُحفظ الألوان بنظام sRGB، من دون الألوان الأوسع في الشاشات الحديثة.', 'Colors are kept in sRGB, without the wider ones of recent screens.']],
    near: 'ColorInput IconPicker Slider',
  },
};
