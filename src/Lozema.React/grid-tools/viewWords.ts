import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* Saved views have words of their own, so that a list without a query does not load those. `#` stands for a part that changes. */
const words = {
  ar: {
    views: 'طرق العرض', mine: 'الخاصة بي', shared: 'المشتركة', standard: 'العرض الأساسي', changed: 'معدّل', saveChanges: 'حفظ التغييرات في هذا العرض', saveNew: 'حفظ كعرض جديد', undo: 'التراجع عن التغييرات', makeDefault: 'فتح القائمة بهذا العرض', isDefault: 'تفتح القائمة بهذا العرض', rename: 'إعادة التسمية', remove: 'حذف العرض', name: 'اسم العرض', nameHint: 'مثل: طلبات اليوم غير المدفوعة', needName: 'اكتب اسمًا للعرض.', sameName: 'يوجد عرض بهذا الاسم.', share: 'مشاركة مع كل من يفتح هذه القائمة', removeAsk: 'حذف العرض «#»؟', removeText: 'تبقى البيانات كما هي، ويُحذف ترتيب الأعمدة والتصفية المحفوظان.', removeShared: 'يُحذف عند كل من يستخدمه. تبقى البيانات كما هي.', saved: 'حُفظ العرض', removed: 'حُذف العرض', favorites: 'المفضلة', favorite: 'إضافة إلى المفضلة', unfavorite: 'إزالة من المفضلة', all: 'كل طرق العرض…', favoriteOf: 'تفضيل «#»', findView: 'البحث بالاسم أو بصاحب العرض', noViews: 'لا توجد طريقة عرض بهذا الاسم.', viewsFound: 'عدد النتائج #', by: 'من #', isOpen: 'مفتوح الآن', opensFirst: 'تفتح به القائمة', sharedOne: 'مشترك',
  },
  en: {
    views: 'Views', mine: 'My views', shared: 'Shared views', standard: 'Standard view', changed: 'Changed', saveChanges: 'Save the changes in this view', saveNew: 'Save as a new view', undo: 'Undo the changes', makeDefault: 'Open the list with this view', isDefault: 'The list opens with this view', rename: 'Rename', remove: 'Delete the view', name: 'Name of the view', nameHint: 'Such as: unpaid orders of today', needName: 'Enter a name for the view.', sameName: 'There is a view with this name.', share: 'Share with everyone who opens this list', removeAsk: 'Delete the view "#"?', removeText: 'The records stay as they are. The saved columns and filters are deleted.', removeShared: 'It is deleted for everyone who uses it. The records stay as they are.', saved: 'The view was saved', removed: 'The view was deleted', favorites: 'Favorites', favorite: 'Add to the favorites', unfavorite: 'Remove from the favorites', all: 'All views…', favoriteOf: 'Favorite: #', findView: 'Search by name or owner', noViews: 'There is no view with this name.', viewsFound: 'Results: #', by: 'by #', isOpen: 'Open now', opensFirst: 'The list opens with it', sharedOne: 'Shared',
  },
} satisfies Record<Language, Record<string, string>>;
export const useViewWords = () => words[useReader().language];
