const press = where => ['press', where];
export const states = {
  VisualFilterBar: [
    ['look=charts', '.lz-visual-on .lz-filter-chart .lz-chart-choice', { name: ['الفلاتر كرسوم', 'The filters as charts'] }],
    ['look=fields', '.lz-visual-filters:not(.lz-visual-on) .lz-filter-button', { name: ['الفلاتر نفسها كحقول', 'The same filters as fields'], act: [press('.lz-filter-tools .lz-seg label:last-child')] }],
    ['chosen', '.lz-tag-list li', { name: ['قيمة مختارة في كل رسم', 'A value chosen in each chart'], draw: 'VisualChosen' }],
    ['waiting', '.lz-filter-chart > [aria-busy] .lz-skeleton', { name: ['الأرقام في الطريق', 'The numbers are on their way'], draw: 'VisualWaiting' }],
    ['failed', '.lz-filter-chart > .lz-btn', { name: ['لم تصل الأرقام', 'The numbers did not come'], draw: 'VisualFailed' }],
  ],
};
