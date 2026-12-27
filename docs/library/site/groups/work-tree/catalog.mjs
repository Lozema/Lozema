/* A hierarchy that people change, in a file of its own. */
export const groups = [{
  id: 'work-tree', order: 193, icon: 'list', area: 'content', from: '@lozema/react/work-tree', ar: 'شجرة العمل', en: 'Work tree', tests: ['work-tree'], parts: [
    { name: 'WorkTree', later: true, ar: 'شجرة العمل', en: 'Work tree', use: { ar: 'شجرة يغيّرها الشخص: ينقل العناصر بين الفروع، ويختار عدة عناصر، ويمر على الآلاف بلا بطء.', en: 'A hierarchy that people change: they move nodes between branches, choose several, and go through thousands.' }, adds: ['LZ-ADD-39'], words: 'tree hierarchy drag drop move reorder checkbox categories folders شجرة تصنيفات نقل ترتيب سحب اختيار متعدد', uses: ['TreeView', 'MenuButton', 'Callout', 'Button'] },
  ],
}];
