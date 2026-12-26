export const usage = {
  ChartFrame: {
    when: ['حول رسم في لوحة أو تقرير يحتاج الشخص إلى أرقامه أو إلى رؤيته أكبر أو إلى الدخول في قيمة منه.', 'Around a chart in a dashboard or a report whose numbers people want to read, that they want to see larger, or whose values they go into.'],
    not: ['لرسم صغير بجانب نص. فلكل رسم رابط إلى جدوله من دون الإطار.', 'For a small chart beside a text. Every chart has a link to its table without the frame too.'],
    keys: [['Tab', 'إلى زر الجدول وزر الشاشة ثم المستويات والرسم.', 'To the switch, the button for the screen, then the levels and the chart.'], ['ArrowLeft ArrowRight', 'بين الرسم والجدول.', 'Between the chart and its table.'], ['Escape', 'ينهي ملء الشاشة، ويعود التركيز إلى الزر.', 'Ends the full screen, and the focus returns to the button.']],
    reader: ['منطقة باسم العنوان. وكل خطوة إلى الداخل أو الخارج تُقرأ: «المعروض الآن: الغربية».', 'A region named by its title. Each step in or out is read out: "Now shown: Western".'],
    arabic: ['سهم العودة يشير إلى اليمين، والمستويات تُقرأ من اليمين.', 'In Arabic the arrow back points to the right, and the levels are read from the right.'],
    anatomy: [['title', 'العنوان، ومستواه في الصفحة بـ `level`.', 'The title. `level` fits its heading to the page.'], ['tools', 'ما تضيفه الصفحة، مثل اختيار الفترة.', 'What the page adds, such as a choice of the period.'], ['switch', 'الرسم أو جدوله. يظهر فقط لرسم له جدول.', 'The chart or its table. It is there only for a chart that has one.'], ['full', 'ملء الشاشة وإنهاؤه.', 'The whole screen and back.'], ['levels', 'زر العودة خطوة، والطريق من البداية.', 'A button one step back, and the way from the start.']],
    responsive: ['على الهاتف تنزل الأزرار تحت العنوان إن لم يكفها السطر.', 'On a phone the buttons go below the title when the line is too short.'],
    performance: ['الرسم نفسه ينتقل إلى الشاشة الكاملة ويعود، فلا يُحسب ولا يُحمّل من جديد.', 'The same chart moves to the whole screen and back. It is not loaded or made again.'],
    right: [['احفظ `path` في عنوان الصفحة، فيعمل زر الرجوع في المتصفح والرابط المرسل.', 'Keep `path` in the address of the page. Then Back of the browser works, and so does a link that is sent.'], ['مرر الرسم كدالة وأعطه `height`، فيكبر مع الشاشة.', 'Give the chart as a function and pass on its `height`, so that it grows with the screen.']],
    wrong: [['لا تغيّر معنى الرسم بين المستويات. الداخل تفصيل لما ضُغط، ومجموعه هو القيمة نفسها.', 'Do not change what is measured between levels. What is inside is a part of what was pressed and adds up to it.']],
    limits: [['الإطار لا يحمّل البيانات. الصفحة تفعل ذلك وتمرر `loading`.', 'The frame loads no data. The page does, and sets `loading` meanwhile.']],
    near: 'BarChart TreeMap ComboChart',
  },
};
