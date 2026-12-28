const openAll = ['press', '.lz-work-bar .lz-btn'];
export const states = {
  WorkTree: [
    ['chooses=below', '[aria-checked=mixed]', { name: ['بعض الفرع مختار', 'A part of a branch is chosen'] }],
    ['chooses=one', '.lz-work-some', { name: ['كل عنصر وحده', 'Each node for itself'], draw: 'TreeOnes' }],
    ['menu', '[role=menu]', { name: ['قائمة العنصر', 'The menu of a node'], act: [['press', '[data-id=desks] .lz-btn']] }],
    ['taken', '.lz-work-bar > output', { name: ['اختيار مكان بعيد', 'Looking for a place far away'], act: [['press', '[data-id=desks] .lz-btn'], ['press', '[role=menu] > :nth-last-child(1 of [role=menuitem])']] }],
    ['refused', '.lz-callout', { name: ['رفض الخادم النقل', 'The server refused the move'], draw: 'TreeRefuses', act: [['press', '[data-id=chairs] .lz-btn'], ['press', '[role=menu] > :nth-child(2)']] }],
    ['load', '[aria-level="2"]', { name: ['فرع يُحمّل عند فتحه', 'A branch loaded when it opens'], draw: 'TreeLoads', act: [['press', '.lz-node-turn']] }],
    ['many', '[role=presentation]', { name: ['عشرة آلاف عنصر', 'Ten thousand nodes'], draw: 'TreeMany', act: [openAll] }],
  ],
};
