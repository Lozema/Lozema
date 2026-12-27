export const states = {
  MoneyText: [
    ['alone', '.lz-money', { name: ['وحده، من دون عمود', 'Alone, without a column'], draw: 'MoneyAlone' }],
    ['unknown', '.lz-money', { name: ['مبلغ غير معروف', 'An unknown amount'], draw: 'MoneyUnknown' }],
    ['totals', 'tfoot .lz-money-sums', { name: ['مجموع لكل عملة تحت العمود', 'A sum for each currency below the column'], draw: 'MoneyInTable' }],
  ],
};
