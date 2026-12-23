/* Fictional data for the pilot. No real product, brand or company. It is kept apart from data.js, so lists, orders and search show what they showed before. */
'use strict';
(() => {
  const img = (f, ar, en, w, h, size) => ({ id: 'm-' + f, url: `assets/pilot-media/${f}.jpg`, name: f + '.jpg', ar, en, w, h, size });
  const IMAGES = MEDIA_FACTS.map(([f, ar, en, w, h, s]) => img(f, ar, en, w, h, s));
  PILOT.categoryAttributes = {
    furn: [['لون الهيكل', 'Frame color'], ['نوع التنجيد', 'Upholstery'], ['يحتاج إلى تركيب', 'Assembly needed'], ['الحمولة القصوى', 'Maximum load']],
    tech: [['نوع الاتصال', 'Connection'], ['التوافق', 'Compatibility'], ['الطاقة', 'Power']], light: [['القدرة', 'Power'], ['درجة حرارة الضوء', 'Color temperature'], ['نوع القاعدة', 'Socket']], paper: [['عدد الأوراق', 'Sheets'], ['الوزن الورقي', 'Paper weight']], kitchen: [['السعة', 'Capacity'], ['آمن لغسالة الأطباق', 'Dishwasher safe']], clean: [['الحجم', 'Volume'], ['طريقة الاستخدام', 'How to use']], pack: [['السماكة', 'Thickness'], ['قابل لإعادة التدوير', 'Recyclable']], decor: [['الأسلوب', 'Style'], ['طريقة التثبيت', 'Mounting']]
  };
  const furn = v => PILOT.categoryAttributes.furn.map((name, i) => ({ name, ar: v[i][0], en: v[i][1] }));
  const make = (colors, sizes, f) => colors.flatMap((c, i) => sizes.map((z, j) => ({ color: c, size: z, on: true, ...f(i, j) })));
  PILOT.extra[1] = {
    note: 'كرسي مكتب بظهر شبكي يسمح بمرور الهواء، ودعم قابل للتعديل لأسفل الظهر. مناسب ليوم عمل كامل.',
    barcode: '6281000010075', brand: 'wathba', ptype: 'goods', unit: 'pc', whole: 560, disc: 10, discTo: '2027-01-31', reserved: 2, reorder: 20, lead: 14,
    longAr: 'صُمم هذا الكرسي لمن يجلسون إلى المكتب ساعات طويلة. الظهر من نسيج شبكي مشدود يسمح بمرور الهواء، ووسادة المقعد من إسفنج عالي الكثافة لا يهبط مع الاستخدام.\n\nيمكن تعديل ارتفاع المقعد ومسندي الذراعين ودعم أسفل الظهر كل على حدة. القاعدة خماسية بعجلات هادئة تناسب الأرضيات الصلبة والسجاد القصير.\n\nيصل الكرسي مفككًا، ويحتاج التركيب إلى نحو 20 دقيقة. المفتاح اللازم مرفق في العلبة.',
    longEn: 'Made for people who sit at a desk for many hours. The back is a tight mesh that lets air through, and the seat cushion is high-density foam that keeps its shape.\n\nSeat height, armrests and lower back support adjust separately. The five-point base has quiet casters for hard floors and short carpet.\n\nThe chair arrives in parts. Assembly takes about 20 minutes, and the key you need is in the box.',
    promo: 'خصم 10% حتى نهاية يناير. Save 10% until the end of January.', points: [{ ar: 'ظهر شبكي يسمح بمرور الهواء', en: 'Breathable mesh back' }, { ar: 'دعم قابل للتعديل لأسفل الظهر', en: 'Adjustable lower back support' }, { ar: 'عجلات هادئة لا تخدش الأرضيات', en: 'Quiet casters that do not scratch floors' }],
    mat: 'نسيج شبكي، إسفنج عالي الكثافة، نايلون مقوى', origin: 'tr', warranty: 24, w: 66, d: 64, h: 118, weight: 14.2, pweight: 16.8, shipc: 'bulky', pl: 68, pw: 34, ph: 62, carton: 1,
    attrs: furn([['أسود', 'Black'], ['شبكي للظهر وقماش للمقعد', 'Mesh back, fabric seat'], ['نعم، نحو 20 دقيقة', 'Yes, about 20 minutes'], ['120 كجم', '120 kg']]), custom: [{ name: 'مدى ارتفاع المقعد', val: '45 - 55 سم' }, { name: 'Tilt lock', val: '3 positions' }],
    related: [3, 8, 22], shop: true, inner: 'المورد يطلب 14 يومًا على الأقل. راجع الكمية قبل العروض.', videos: [{ title: 'طريقة التركيب', url: 'https://example.com/videos/chair-setup' }],
    wh: [{ name: ['المستودع الرئيسي', 'Main warehouse'], qty: '3', held: '1', bin: 'A-04-12' }, { name: ['معرض الرياض', 'Riyadh showroom'], qty: '2', held: '1', bin: 'S-01' }, { name: ['مستودع جدة', 'Jeddah warehouse'], qty: '0', held: '0', bin: '' }],
    options: { color: ['أسود', 'رمادي', 'أزرق'], size: ['عادي', 'كبير'] }, variants: make(['أسود', 'رمادي', 'أزرق'], ['عادي', 'كبير'], (i, j) => ({ sku: `FU-1007-${['BK', 'GR', 'BL'][i]}${j ? 'L' : ''}`, bar: '62810000101' + String(12 + i * 2 + j), price: j ? '690' : '640', stock: ['2', '1', '1', '0', '1', '0'][i * 2 + j], on: !(i === 2 && j) })),
    media: IMAGES
  };
  /* a record at the edge: long names in both languages, 60 variations, 24 images, many rows */
  const long = { id: 9001, code: 'FU-990011', ar: 'كرسي مكتب تنفيذي قابل للتعديل بظهر شبكي مرتفع ومسند رأس ودعم لأسفل الظهر وقاعدة ألومنيوم مصقولة وعجلات هادئة، إصدار 2027 (Executive Pro)', en: 'Executive adjustable office chair with high mesh back, headrest, lower back support, polished aluminium base and quiet casters, 2027 edition (كرسي تنفيذي)', cat: 'furn', price: 12499.95, cost: 8120.4, stock: 12480, min: 250, tax: 15, note: 'وصف قصير طويل نسبيًا يختلط فيه العربي مع English words وأرقام مثل 2027 و 12,499.95 للتأكد من ترتيب النص.', status: 'active', added: '2025-03-02', changed: '2026-12-20T14:35' };
  const cs = ['أسود', 'رمادي فاتح', 'رمادي داكن', 'أزرق', 'أزرق كحلي', 'أخضر زيتوني', 'بني', 'بيج', 'أبيض', 'أحمر داكن'], zs = ['XS', 'S', 'M', 'L', 'XL', 'مقاس خاص'];
  const bare = { id: 9002, code: 'FU-990022', ar: 'منتج بلا تفاصيل', en: '', cat: 'furn', price: 100, cost: 0, stock: 0, min: 0, tax: 15, note: '', status: 'draft', added: '2026-12-22', changed: '2026-12-22T09:00' };
  PILOT.samples.push(long, bare);
  PILOT.extra[9001] = { ...structuredClone(PILOT.extra[1]), barcode: '06281000099001', disc: '', discTo: '', whole: 10999.5, reserved: 1320, longAr: Array(4).fill(PILOT.extra[1].longAr).join('\n\n'), longEn: Array(4).fill(PILOT.extra[1].longEn).join('\n\n'),
    points: Array.from({ length: 10 }, (_, i) => ({ ar: `ميزة رقم ${i + 1} بنص عربي أطول من المعتاد قليلًا`, en: `Highlight ${i + 1} with a slightly longer English text` })), custom: Array.from({ length: 20 }, (_, i) => ({ name: i % 2 ? `Custom attribute ${i + 1}` : `خاصية إضافية ${i + 1}`, val: `${(i + 1) * 5} mm` })), videos: Array.from({ length: 4 }, (_, i) => ({ title: `فيديو ${i + 1}`, url: `https://example.com/videos/long-address-for-video-number-${i + 1}` })),
    wh: Array.from({ length: 8 }, (_, i) => ({ name: [`مستودع ${i + 1}`, `Warehouse ${i + 1}`], qty: '1560', held: '165', bin: `A-${i + 1}` })), options: { color: cs, size: zs }, variants: make(cs, zs, (i, j) => ({ sku: `FU-990011-${i + 1}${zs[j].slice(0, 2)}`, bar: '', price: String(12499.95 + j * 100), stock: '208' })), media: Array.from({ length: 24 }, (_, i) => ({ ...IMAGES[i % IMAGES.length], id: 'l-' + i, name: `long-image-file-name-number-${i + 1}.jpg` })) };
})();
