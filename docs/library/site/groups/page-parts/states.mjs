const open = ['press', 'button'];
export const states = {
  Carousel: [
    ['moved', '.lz-slides-bar button:first-child:not(:disabled)', { name: ['بعد التالي', 'After going on'], act: [['press', '.lz-slides-bar button:last-child']] }],
    ['most=1', '.lz-slides-track[data-most="1"]', { name: ['واحد فقط', 'Only one'], draw: 'CarouselOne' }],
    ['most=2', '.lz-slides-track[data-most="2"]', { name: ['اثنان على الأكثر', 'Two at most'], draw: 'CarouselMost' }],
    ['most=3', '.lz-slides-track[data-most="3"]', { name: ['ثلاثة على الأكثر', 'Three at most'], draw: 'CarouselMost' }],
    ['most=4', '.lz-slides-track[data-most="4"]', { name: ['أربعة على الأكثر', 'Four at most'] }],
    ['few', '.lz-slides:not(:has(.lz-slides-bar))', { name: ['كلها ظاهرة، فلا أزرار', 'All in view, so no buttons'], draw: 'CarouselFew' }],
  ],
  WaitDialog: [
    ['open', 'dialog[open] .lz-progress', { act: [open] }],
    ['unknown', 'dialog[open] .lz-wait-large', { name: ['المدة غير معروفة ولا يمكن الإلغاء', 'Of unknown length, and it cannot be cancelled'], draw: 'WaitUnknown', act: [open] }],
    ['stopping', 'dialog[open] [aria-busy=true]', { name: ['يجري الإلغاء', 'Being cancelled'], draw: 'WaitStopping', act: [open, ['press', '.lz-dialog-foot button']] }],
    ['failed', 'dialog[open] .lz-callout', { name: ['تعذر الإلغاء', 'It could not be cancelled'], draw: 'WaitNotStopped', act: [open, ['press', '.lz-dialog-foot button']] }],
  ],
  FigureTag: [
    ['open', '.lz-pop', { act: [open] }],
    ['tones', '[data-tone=success]', { name: ['كل الألوان', 'Every tone'], draw: 'FigureTones' }],
  ],
};
