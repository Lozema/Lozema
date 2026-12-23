import type { Language } from '@lozema/core';

/** The words that components bring themselves. `#` stands for the part that changes. Everything else comes from the page. */
export interface Texts {
  more: string;
  options: string;
  actionsFor: string;
  copy: string;
  copied: string;
  copyFailed: string;
  yes: string;
  no: string;
  empty: string;
  removed: string;
  onlySpaces: string;
  from: string;
  to: string;
  required: string;
  wrongEmail: string;
  wrongUrl: string;
  showPassword: string;
  tooLong: string;
  lettersLeft: string;
  notNumber: string;
  tooSmall: string;
  tooLarge: string;
  tooManyDecimals: string;
  tooManyDigits: string;
  between: string;
  atLeast: string;
  atMost: string;
  increase: string;
  decrease: string;
  ruleLength: string;
  ruleLetter: string;
  ruleDigit: string;
  ruleSymbol: string;
  rulesMet: string;
  rulesNone: string;
  met: string;
  notMet: string;
  digitOf: string;
  dropHere: string;
  chooseFile: string;
  chooseFiles: string;
  megabytes: string;
  wrongType: string;
  tooBig: string;
  uploaded: string;
  uploadFailed: string;
  uploadAgain: string;
  stopUpload: string;
  removeItem: string;
  selectAll: string;
  notSaved: string;
  clear: string;
  showList: string;
  typeMore: string;
  loading: string;
  loadFailed: string;
  noResults: string;
  firstOnly: string;
  results: string;
  andMore: string;
}

export const texts: Record<Language, Texts> = {
  ar: {
    more: 'المزيد',
    options: 'خيارات أخرى',
    actionsFor: 'إجراءات #',
    copy: 'نسخ',
    copied: 'تم النسخ',
    copyFailed: 'منع المتصفح النسخ. انسخ النص يدويًا.',
    yes: 'نعم',
    no: 'لا',
    empty: 'فارغ',
    removed: 'محذوف',
    onlySpaces: 'مسافات فقط',
    from: 'من',
    to: 'إلى',
    required: 'مطلوب',
    wrongEmail: 'اكتب عنوانًا كاملًا، مثل #',
    wrongUrl: 'اكتب رابطًا كاملًا، مثل #',
    showPassword: 'إظهار كلمة المرور',
    tooLong: 'عدد الحروف الزائدة عن المسموح: #',
    lettersLeft: 'عدد الحروف المتبقية: #',
    notNumber: 'اكتب رقمًا، مثل #',
    tooSmall: 'أقل قيمة مسموحة هي #',
    tooLarge: 'أعلى قيمة مسموحة هي #',
    tooManyDecimals: 'عدد الخانات العشرية المسموحة: #',
    tooManyDigits: 'عدد الأرقام المسموحة: #',
    between: 'من # إلى #.',
    atLeast: '# على الأقل.',
    atMost: '# على الأكثر.',
    increase: 'زيادة',
    decrease: 'إنقاص',
    ruleLength: '10 أحرف على الأقل',
    ruleLetter: 'حرف واحد على الأقل',
    ruleDigit: 'رقم واحد على الأقل',
    ruleSymbol: 'رمز واحد على الأقل، مثل !',
    rulesMet: 'تحقق # من # شروط',
    rulesNone: 'لم تُدخل كلمة مرور بعد',
    met: 'تحقق',
    notMet: 'لم يتحقق',
    digitOf: 'الرقم # من #',
    dropHere: 'أفلت الملفات هنا',
    chooseFile: 'اختيار ملف',
    chooseFiles: 'اختيار ملفات',
    megabytes: 'م.ب',
    wrongType: 'هذا النوع من الملفات غير مسموح',
    tooBig: 'الملف أكبر من المسموح، وهو #',
    uploaded: 'تم الرفع',
    uploadFailed: 'تعذر الرفع. حاول مرة أخرى.',
    uploadAgain: 'إعادة رفع #',
    stopUpload: 'إيقاف رفع #',
    removeItem: 'إزالة #',
    selectAll: 'تحديد الكل',
    notSaved: 'لم يُحفظ التغيير. حاول مرة أخرى.',
    clear: 'مسح',
    showList: 'إظهار القائمة',
    typeMore: 'عدد الحروف المطلوبة للبحث: #',
    loading: 'جارٍ التحميل…',
    loadFailed: 'تعذر التحميل. غيّر البحث أو حاول مرة أخرى.',
    noResults: 'لا توجد نتائج',
    firstOnly: 'هذه أول # نتيجة. اكتب كلمة أخرى للتضييق.',
    results: 'عدد النتائج: #',
    andMore: 'و# غيرها',
  },
  en: {
    more: 'More',
    options: 'More options',
    actionsFor: 'Actions for #',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'The browser blocked copying. Copy the text by hand.',
    yes: 'Yes',
    no: 'No',
    empty: 'Empty',
    removed: 'Removed',
    onlySpaces: 'Only spaces',
    from: 'From',
    to: 'to',
    required: 'required',
    wrongEmail: 'Enter a full address, like #',
    wrongUrl: 'Enter a full address, like #',
    showPassword: 'Show password',
    tooLong: 'Letters over the limit: #',
    lettersLeft: 'Letters left: #',
    notNumber: 'Enter a number, like #',
    tooSmall: 'The lowest value is #',
    tooLarge: 'The highest value is #',
    tooManyDecimals: 'Decimals allowed: #',
    tooManyDigits: 'Digits allowed: #',
    between: 'From # to #.',
    atLeast: 'At least #.',
    atMost: 'At most #.',
    increase: 'Increase',
    decrease: 'Decrease',
    ruleLength: 'At least 10 characters',
    ruleLetter: 'At least one letter',
    ruleDigit: 'At least one digit',
    ruleSymbol: 'At least one symbol, like !',
    rulesMet: '# of # rules met',
    rulesNone: 'No password entered yet',
    met: 'met',
    notMet: 'not met',
    digitOf: 'Digit # of #',
    dropHere: 'Drop files here',
    chooseFile: 'Choose a file',
    chooseFiles: 'Choose files',
    megabytes: 'MB',
    wrongType: 'This type of file is not allowed',
    tooBig: 'The file is larger than #',
    uploaded: 'uploaded',
    uploadFailed: 'The upload failed. Try again.',
    uploadAgain: 'Upload # again',
    stopUpload: 'Stop uploading #',
    removeItem: 'Remove #',
    selectAll: 'Select all',
    notSaved: 'The change was not saved. Try again.',
    clear: 'Clear',
    showList: 'Show the list',
    typeMore: 'Letters needed to search: #',
    loading: 'Loading…',
    loadFailed: 'Loading failed. Change the search or try again.',
    noResults: 'No results',
    firstOnly: 'These are the first # results. Type another word to narrow them.',
    results: 'Results: #',
    andMore: 'and # more',
  },
};
