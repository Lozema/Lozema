export const states = {
  ChartChoice: [
    ['chosen', '.lz-chart-chosen', { name: ['قيمتان مختارتان', 'Two values chosen'], draw: 'ChoiceMade' }],
    ['parts', '.lz-chart-pick[aria-pressed=true]', { name: ['من رسم حلقي', 'In a donut'], draw: 'ChoiceParts' }],
    ['rows', '.lz-bars .lz-chart-pick[aria-pressed=true]', { name: ['من أعمدة أفقية', 'In bars'], draw: 'ChoiceRows' }],
    ['line', 'svg:has(.lz-chart-line) > .lz-chart-chosen', { name: ['من خط الزمن، وقيمة لم تعد في الرسم', 'In a line, with a value that the chart no longer has'], draw: 'ChoiceLine' }],
  ],
};
