export const usage = {
  VisualFilterBar: {
    when: ['لقائمة يبدأ الشخص فيها بسؤال «أين المشكلة؟» قبل أن يعرف بماذا يصفّي.', 'For a list where people ask "where is the problem?" before they know what to filter by.'],
    not: ['إن كان الشخص يعرف ما يريد فالحقول أسرع: استخدم `FilterSet`. ولصفحة من الأرقام فقط ضع رسومًا داخل `ChartChoice`.', 'Where people know what they want, fields are faster: use `FilterSet`. For a page of figures alone put charts in a `ChartChoice`.'],
    keys: [['Tab', 'بين البحث والرسوم، ثم مفتاح الشكل وزر اختيار الفلاتر، ثم الفلاتر المطبقة.', 'Through the search and the charts, then the switch and the button that chooses filters, then the active ones.'], ['ArrowLeft ArrowRight', 'في الخط ينقل القراءة إلى اليوم المجاور، وفي المفتاح يبدّل الشكل.', 'In a line it reads the next day. In the switch it changes the look.'], ['Enter', 'يختار القيمة المقروءة، أو يلغي اختيارها.', 'Chooses the value that is read, or lets go of it.']],
    reader: ['كل رسم مجموعة باسم الفلتر، وتُقرأ الفلاتر المطبقة بعد كل تغيير.', 'Each chart is a group with the name of its filter, and the active filters are read after each change.'],
    arabic: ['تبدأ الرسوم وقيمها من اليمين.', 'In Arabic the charts and their values start at the right.'],
    anatomy: [['chart', 'فلتر كرسم صغير، وفوقه ما تعدّه أرقامه.', 'A filter as a small chart, with what its numbers count above it.'], ['switch', 'بين الرسوم والحقول.', 'Between charts and fields.'], ['active', 'كل فلتر مطبق في كلمات، ومعه زر يزيله.', 'Every active filter in words, with a button that removes it.']],
    responsive: ['على الهاتف تظهر الحقول خلف زر واحد، ولا يُحمَّل أي رسم.', 'On a phone the fields stand behind one button, and no chart is loaded.'],
    performance: ['سؤال واحد على الأكثر لكل رسم عند كل تغيير، والسؤال الأحدث يوقف السابق. الرسم الذي تغيّر اختياره لا يسأل، والعودة من الحقول لا تسأل.', 'At most one question for each chart and change, and a newer one ends the one before. The chart whose own choice changed does not ask, and coming back from the fields does not either.'],
    right: [['أنشئ كل رسم بـ`conditionChart`، فيكتب الشرط نفسه الذي يكتبه الحقل.', 'Make each chart with `conditionChart`, so that it writes the same condition as the field.'], ['دع الخادم يحسب الأرقام بالصلاحيات نفسها التي للقائمة.', 'Let the server count with the same rights as the list.'], ['ثلاثة رسوم تكفي. اترك الباقي حقولًا.', 'Three charts are enough. Leave the rest as fields.']],
    wrong: [['لا تضع اختيار الرسم نفسه في سؤاله، وإلا اختفت القيم الأخرى التي يمكن إضافتها.', 'Do not put the choice of a chart into its own question, or the other values that could be added go away.'], ['لا ترسل خمسين مدينة إلى أعمدة. أرسل الأكثر، والباقي في الحقل.', 'Do not send fifty cities to bars. Send the largest, and leave the rest to the field.']],
    limits: [['الحقل الذي ليس من نوع `choice` يقبل من الرسم قيمة واحدة.', 'A field that is not of the type `choice` takes one value from its chart.'], ['شرط مثل «ليس الرياض» يبقى مطبقًا ومذكورًا، ولا يظهر في الرسم.', 'A condition such as "not Riyadh" stays on and is named, but the chart does not show it.']],
    near: 'FilterSet ChartChoice FilterBar SavedViews',
  },
};
