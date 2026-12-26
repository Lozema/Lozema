export const states = {
  ChartFrame: [
    ['table', '.lz-chart-inside[data-view=table]', { name: ['جدول الرسم', 'The table of the chart'], act: [['press', '.lz-chart-tools .lz-seg > :last-child']] }],
    ['inside', '.lz-chart-levels', { name: ['داخل منطقة', 'Inside a region'], act: [['press', '.lz-bars button']] }],
    ['tools', '.lz-chart-tools > .lz-btn', { name: ['مع زر من الصفحة', 'With a button of the page'], draw: 'FrameLine' }],
    ['full', 'dialog[open].lz-chart-full', { name: ['ملء الشاشة', 'On the whole screen'], draw: 'FrameLine', act: [['press', '.lz-chart-tools > .lz-btn-icon']] }],
    ['levels', '.lz-chart-levels', { name: ['ثلاثة مستويات، والعودة من المتصفح', 'Three levels, with Back of the browser'], draw: 'FrameLevels', act: [['press', '.lz-treemap-press'], ['press', '.lz-treemap-press']] }],
    ['loading', '[aria-busy=true]', { draw: 'FrameLoading' }],
  ],
};
