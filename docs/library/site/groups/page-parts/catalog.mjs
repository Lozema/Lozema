/* Small parts that pages are finished with, in a file of their own. */
export const groups = [{
  id: 'page-parts', order: 200, icon: 'columns', area: 'content', from: '@lozema/react/page-parts', ar: 'أجزاء للصفحات', en: 'Parts for pages', tests: ['page-parts'], parts: [
    { name: 'Carousel', later: true, ar: 'عارض عناصر', en: 'Carousel', use: { ar: 'بطاقات أو أي محتوى في صف واحد، من واحد إلى أربعة بحسب العرض. لا يتحرك وحده أبدًا.', en: 'Cards or any content in one row, one to four by the width. It never moves by itself.' }, adds: ['LZ-ADD-47'], words: 'slider slides cards row swipe عارض شرائح بطاقات تمرير', uses: ['Card', 'IconButton'] },
    { name: 'WaitDialog', later: true, ar: 'نافذة انتظار', en: 'Wait dialog', use: { ar: 'خطوة طويلة يجب أن تنتظرها الصفحة: ما تم منها، وزر إلغاء إن كان ممكنًا.', en: 'A long step that the page has to wait for: how far it is, and a button to cancel when that is possible.' }, adds: ['LZ-ADD-48'], words: 'busy loading progress modal blocking cancel انتظار تحميل تقدم إلغاء', uses: ['Dialog', 'ProgressBar', 'Spinner'] },
    { name: 'FigureTag', later: true, ar: 'رقم يفتح تفاصيله', en: 'Figure with details', use: { ar: 'رقم في شارة، والضغط عليه يعرض ما وراءه.', en: 'A figure in a badge. A press shows what stands behind it.' }, adds: ['LZ-ADD-49'], words: 'badge count number popover details tag شارة عدد رقم تفاصيل', uses: ['PopoverButton', 'Badge'] },
  ],
}];
