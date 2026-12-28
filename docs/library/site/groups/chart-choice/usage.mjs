export const usage = {
  ChartChoice: {
    when: ['لرسم بجانب قائمة أو رسوم أخرى، يضيّقها الشخص بالضغط على ما يراه.', 'For a chart beside a list or other charts, which people narrow by pressing what they see.'],
    not: ['للدخول في قيمة واحدة ثم العودة استخدم `ChartFrame`. ولشروط كثيرة على القائمة استخدم `FilterSet`.', 'To go into one value and back use `ChartFrame`. For many conditions on a list use `FilterSet`.'],
    keys: [['ArrowLeft ArrowRight', 'ينقل القراءة إلى القيمة المجاورة في الأعمدة والخطوط.', 'Reads the next value of columns and lines.'], ['Enter', 'يختار القيمة المقروءة، أو يلغي اختيارها.', 'Chooses the value that is read, or lets go of it.'], ['Tab', 'ينتقل بين القيم في الأعمدة الأفقية والحلقة، ثم إلى قائمة المختار.', 'Goes through the values of bars and donuts, and then to what is chosen.']],
    reader: ['تُقرأ كلمة «مختار» بعد اسم القيمة. وفي الأعمدة الأفقية والحلقة كل اسم زر له حالة.', 'The word "chosen" is read after the name of a value. In bars and donuts every name is a button with a state.'],
    arabic: ['تبدأ القيم من اليمين، والسهم الأيسر يذهب إلى التالية.', 'The values begin on the right, and the left arrow goes on.'],
    anatomy: [['chart', 'الرسم كما هو. حول المختار إطار وعلامة، ويخفت الباقي.', 'The chart as it is. What is chosen has a frame and a tick, and the rest steps back.'], ['list', 'المختار بالأسماء. كل اسم زر يلغي اختياره.', 'What is chosen, by name. Each name is a button that lets go of it.']],
    responsive: ['اللمسة تختار، وتمرير الإصبع على الرسم يقرأ فقط. وتلتف قائمة المختار على أسطر.', 'A tap chooses, and moving a finger along the chart only reads. The list of what is chosen wraps.'],
    performance: ['لا يعيد حساب شيء. اطلب من الخادم مرة واحدة بعد كل اختيار، وأبقِ القيم السابقة ظاهرة حتى تصل الجديدة.', 'It works nothing out again. Ask the server once after each choice, and keep the values before in view until the new ones are there.'],
    right: [['لا تصفِّ الرسم الذي يختار منه الشخص باختياره هو، حتى تبقى القيم الأخرى ظاهرة ويمكن إضافتها.', 'Do not filter the chart by its own choice, so that the other values stay and can be added.'], ['حوّل المختار إلى شرط بالدالة `chosenFilter`.', 'Turn the choice into a condition with `chosenFilter`.']],
    wrong: [['لا تضع داخله رسومًا فئاتها مختلفة. لكل نوع من الفئات اختيار خاص به.', 'Do not put charts with different categories inside one. Each kind of category has a choice of its own.'], ['لا تستخدم معه `onSelect` في الرسم، فالضغطة هنا للاختيار.', 'Do not use `onSelect` of a chart with it: here a press chooses.']],
    limits: [['يعمل مع `ColumnChart` و`LineChart` و`BarChart` و`ComboChart` و`BulletChart` و`DonutChart` و`ShareBar`. الرسوم الأخرى داخله تبقى كما هي.', 'It works with `ColumnChart`, `LineChart`, `BarChart`, `ComboChart`, `BulletChart`, `DonutChart` and `ShareBar`. Other charts inside it stay as they are.']],
    near: 'ChartFrame FilterSet ColumnChart DonutChart',
  },
};
