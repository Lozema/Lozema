export const usage = {
  SmartForm: {
    when: ['حين يعرف الخادم حقول السجل وحدودها وصلاحياتها، فيُرسم النموذج منها مباشرة.', 'When the server knows the fields of a record, their limits and rights already, so that the form is drawn from them.'],
    not: ['لنموذج قصير خاص بصفحة واحدة استخدم `Field` مباشرة. ولنموذج داخل إطار الإدارة استخدم نموذجه.', 'For a short form of one page use `Field` itself. Inside the admin framework use its own form.'],
    keys: [['Tab', 'بين الحقول بترتيب الوصف.', 'Between the fields, in the order of the description.']],
    reader: ['لكل حقل اسمه وتلميحه وخطؤه كما في `Field`. وحقل القراءة فقط يصل إليه المؤشر ويُنسخ.', 'Each field has its name, hint and error as in `Field`. A field that is only read can be reached and copied.'],
    arabic: ['تأتي الأسماء من الخادم بلغة القارئ، فلا كلمات في الصفحة.', 'The names come from the server in the language of the reader, so the page holds no words.'],
    anatomy: [['sections', 'الحقول المتتالية من قسم واحد تقف معًا تحت عنوانه.', 'Fields of one section that follow each other stand together under its title.'], ['controls', 'لكل نوع حقله: نص، رقم، تاريخ، اختيار، نعم أو لا.', 'Each kind has its control: text, number, date, choice, yes or no.'], ['other', 'النوع غير المعروف يُعرض للقراءة فقط، إلى أن تعطيه حقلًا في `controls`.', 'A kind that is not known is only shown, until you give it a control in `controls`.']],
    responsive: ['عمودان حيث يتسع المكان، وعمود واحد على الهاتف.', 'Two columns where there is room, one on a phone.'],
    performance: ['لا يجلب شيئًا بنفسه. الصفحة تحضر الوصف والقيم معًا.', 'It fetches nothing. The page brings the description and the values together.'],
    right: [['استخدم `useSmartForm`: يحفظ القيم، ويمنع الحفظ عند الخطأ، ويضم ما رفضه الخادم.', 'Use `useSmartForm`: it keeps the values, stops a save with errors, and joins what the server refused.'], ['افحص القيم في الخادم مرة أخرى بالدالة `FormChecks.Find`. تجد الأخطاء نفسها.', 'Check the values on the server again with `FormChecks.Find`. It finds the same problems.']],
    wrong: [['لا تخفِ حقلًا في الصفحة لأن الشخص لا يحق له رؤيته. لا يجوز أن يصل إلى الصفحة أصلًا.', 'Do not hide a field in the page because somebody may not see it. It must not reach the page at all.']],
    limits: [['القواعد التي تحتاج قاعدة البيانات، مثل رمز مكرر، يعرفها الخادم فقط. أعطها للدالة `refuse`.', 'Rules that need the database, such as a code that exists, are known only to the server. Give them to `refuse`.'], ['لا تظهر حقول أو تختفي بحسب قيمة حقل آخر.', 'Fields do not come and go with the value of another one.']],
    near: 'Field FormSection ErrorSummary SaveBar',
  },
};
