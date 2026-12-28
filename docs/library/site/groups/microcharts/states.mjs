export const states = {
  MicroBullet: [
    ['above', '.lz-micro > svg:has(.lz-micro-target)', { name: ['فوق الهدف وتحته', 'Above and below the target'] }],
    ['table', '.lz-table .lz-micro', { name: ['في خلايا جدول', 'In the cells of a table'], draw: 'MicroTable' }],
    ['no-target', '.lz-micro-bar', { name: ['بلا هدف، والرقم في عمود آخر', 'Without a target, the number in another column'], draw: 'MicroQuiet' }],
  ],
  MicroDelta: [
    ['up', '.lz-micro-good', { name: ['زيادة وانخفاض وبلا تغيير', 'More, less and no change'] }],
    ['better=up', '.lz-micro-good', { name: ['الزيادة أفضل، في جدول', 'More is better, in a table'], draw: 'MicroTable' }],
    ['better=down', '.lz-micro-good', { name: ['الانخفاض أفضل', 'Less is better'], draw: 'MicroCosts' }],
  ],
  MicroShare: [['share', '.lz-micro-track', { name: ['جزء، والكل', 'A part, and all of it'] }]],
  MicroSteps: [
    ['current', '.lz-micro-current', { name: ['الخطوة الحالية', 'The present step'] }],
    ['late', '.lz-micro-late', { name: ['متأخر', 'Late'] }],
  ],
};
