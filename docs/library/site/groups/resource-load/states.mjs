const press = where => ['press', where];
export const states = {
  ResourceLoad: [
    ['over', '.lz-load-over', { name: ['عمل فوق الوقت، بالكلمات وبإطار', 'More work than time, in words and with a frame'] }],
    ['no-day', '.lz-load-much', { name: ['مهمة كلها في إجازة صاحبها', 'A task that lies wholly in the holidays of its person'] }],
    ['tasks', '.lz-load-task', { name: ['مهام الشخص مفتوحة تحته', 'The tasks of a person, open below the name'], act: [press('.lz-load button.lz-load-fold')] }],
    ['scale=days', '.lz-load-has', { name: ['بالأيام', 'In days'] }],
    ['scale=weeks', '.lz-load-over .lz-icon', { name: ['بالأسابيع، وحده', 'In weeks, alone'], draw: 'LoadWeeks' }],
    ['scale=months', '.lz-load-has', { name: ['بالأشهر', 'In months'], draw: 'LoadMonths' }],
    ['loading', '.lz-skeleton', { name: ['الأرقام في الطريق', 'The numbers are on their way'], draw: 'LoadLoading' }],
    ['empty', '.lz-empty', { name: ['لا أشخاص', 'No people'], draw: 'LoadEmpty' }],
  ],
};
