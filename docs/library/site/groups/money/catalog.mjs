/* Amounts of several currencies in one column. */
export const groups = [{
  id: 'money', order: 245, icon: 'list', area: 'grid', from: '@lozema/react/money', ar: 'المبالغ', en: 'Amounts', tests: ['money'], parts: [
    { name: 'MoneyText', later: true, ar: 'مبلغ بعملته', en: 'Amount with its currency', use: { ar: 'مبلغ بعملته. وفي العمود تقف الفواصل العشرية للعملات المختلفة في خط واحد.', en: 'An amount with its currency. In a column the decimal points of different currencies stand in one line.' }, adds: ['LZ-ADD-46'], words: 'money currency amount decimal SAR EGP KWD JPY column align مبلغ عملة ريال جنيه دينار محاذاة', uses: ['SimpleTable'] },
    { name: 'MoneyTotals', later: true, ar: 'مجاميع بالعملات', en: 'Sums by currency', use: { ar: 'مجموع لكل عملة في سطر وحده. لا تُجمع عملتان معًا أبدًا.', en: 'A sum for each currency on a line of its own. Two currencies are never added.' }, adds: ['LZ-ADD-46'], words: 'total sum currency footer مجموع إجمالي عملات', uses: ['SimpleTable'] },
  ],
}];
