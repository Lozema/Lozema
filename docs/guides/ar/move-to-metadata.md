# نقل صفحة إلى البيانات الوصفية

يأخذ هذا الدليل صفحة تحتفظ بقائمة حقولها، ويجعلها تقرأ الحقول من C#. يبقى شكل الصفحة وعملها كما هما، ويختفي التعريف الثاني فقط. اقرأ أولًا [البيانات الوصفية: تعريف الحقل مرة واحدة](metadata.md).

انقل صفحة واحدة في كل مرة. ويمكن أن يجمع التطبيق بين النوعين ما شئت من الوقت.

## 1. حدّد ما ينتقل

| في الصفحة | ما تفعله |
| --- | --- |
| نموذج لسجل واحد | `SmartForm` كاملًا أو على أجزاء |
| قائمة جديدة فيها بحث وتصفية وترتيب وصفحات | `SmartTable` أو `SmartList` أو `SmartCards` |
| قائمة كبيرة يعرفها الناس، فيها تجميع أو آلاف الصفوف | أبقِ جدول البيانات. ويأخذ الأسماء والأنواع والخيارات والألوان من الوصف |
| سجلات قليلة لدى الصفحة أصلًا | `describedColumns` مع `SimpleTable` |
| تصفية فوق رسوم وبطاقات | `SmartFilters` مع `useSmartData` نفسه الذي يأخذه `SmartChart` |
| خطوة في عملية، مثل «شحن» أو «استرداد» | أبقِ النافذة، وأعطها الحدود من C# مع بيانات الصفحة |
| شيء ليس حقلًا، مثل رسم أو شجرة صلاحيات | أبقِه بجانب الأجزاء الذكية |

## 2. اجعل C# يقول كل شيء

انظر إلى الصفحة واكتب ما لا يعرفه غيرها: طول، أو شكل، أو تلميح، أو قيمة أولى، أو نص بديل. ينتقل كل ذلك إلى C#.

ما يجب أن يلتزم به كل حفظ يوضع على السجل:

```csharp
[Described, ReadPermission("Suppliers:View"), ModifyPermission("Suppliers:Edit")]
public sealed class SupplierRow : Row<SupplierRow.RowFields>, IIdRow, INameRow
{
    [DisplayText("السعر"), Size(12), Scale(2), Currency("SAR"), NotNull]
    public decimal? Price { get => fields.Price[this]; set => fields.Price[this] = value; }
```

وما يعرفه نموذج واحد فقط يوضع على صنف النموذج. يسمّي هذا الصنف حقول النموذج بترتيبها، ويأخذ الأسماء والأطوال والصلاحيات من السجل:

```csharp
[FormScript("Shop.Supplier"), BasedOnRow(typeof(SupplierRow), CheckNames = true)]
public sealed class SupplierForm
{
    [Pattern("[A-Z0-9-]+", "Site.Suppliers.CodeHint"), Hint("حروف لاتينية كبيرة وأرقام.")]
    public string? Code { get; set; }

    [Placeholder("اختر فئة")]
    public int? CategoryId { get; set; }

    [DefaultValue("draft"), Required]
    public string? Status { get; set; }
}
```

- اكتب التلميح والنص البديل بالعربية في السمة. وتوضع الكلمات الإنجليزية في ملف النصوص بالمفتاحين `Forms.Shop.Supplier.Code_Hint` و`Forms.Shop.Supplier.CategoryId_Placeholder`. والمفتاح على السجل هو `Db.Shop.Supplier.Code_Hint`.
- السجل الذي يُعرض فقط، مثل سجل الأحداث، يأخذ `[Described(ListOnly = true)]`. وتعطي `ShowsNumber = true` رقمه أيضًا.
- السجل الذي تكتبه خدمة من عندك يبقى مغلقًا. ويفتح صنف نموذجه الحقول بـ `[Insertable(true), Updatable(true)]` وله `Permission` خاصة. وتستدعي تلك الخدمة `MetadataEngine.Check`.
- تكتب `[Currency]` المبلغ مع عملته في كل مكان. وتجعل `[Tone]` على قيمة في تعداد تلك القيمة شارة في كل مكان.
- تفحص `[QuietLimits]` حدود الرقم دون ذكرها في الحقل.

صنف النموذج الذي يحمل مفتاح السجل يُطبَّق على كل حفظ لذلك السجل، فتسري حدوده على الاستيراد والبرامج الأخرى أيضًا. وتعمل فحوص معالج الحفظ أولًا، وتبقى رموز أخطائها كما هي.

## 3. أعطِ الوصف للصفحة

مع الصفحة نفسها إذا كان النموذج فيها من البداية، فلا يُحمَّل شيء من أجله:

```csharp
public JsonElement? Form { get; init; }
...
Form = metadata.Form("Shop.Supplier").ForPage(),
```

وبـ `loadForm` إذا كان النموذج يفتح في لوحة لا يفتحها معظم الناس.

## 4. استبدل الحقول في React

```tsx
import { ErrorSummary } from '@lozema/react';
import { SmartForm, useSmartForm, type DescribedData, type FormValues, type SmartChoice } from '@lozema/react/smart-form';

export function Supplier({ description, saved, categories }: { description: DescribedData; saved: FormValues; categories: SmartChoice[] }) {
  const form = useSmartForm(description, saved, { id: 'supplier' });
  return (
    <>
      <ErrorSummary errors={form.errors} attempt={form.attempt} />
      <SmartForm {...form.props} names={['Code', 'CategoryId']} choices={{ CategoryId: categories }} />
    </>
  );
}
```

- ترسم `names` هذه الحقول وحدها وبهذا الترتيب. والصفحة ذات التبويبات تستخدمها مرة في كل تبويب، مع `useSmartForm` واحد لها كلها.
- تعطي `choices` قائمة موجودة في قاعدة البيانات. وتأتي من خدمتها وبصلاحياتها.
- تستبدل `controls` عنصر حقل واحد، ويبقى اسمه وتلميحه وخطؤه.
- `form.check()` قبل الحفظ، و`form.refuse({ Code: '...' })` لما يقوله الخادم، و`form.reset(values)` بعده.
- يأخذ `form.rebase(saved)` سجلًا أحدث من الخادم ويُبقي ما غيّره هذا الشخص.
- تسمّي `form.wrong` الحقول التي لا يمكن حفظها، لوضع علامة على التبويب.
- تعطي `changedValues(before, now)` ما تغيّر فقط.

ثم احذف ما صار يُقال مرتين: واجهة النموذج، والأطوال، وعلامات `required`، والفحوص، ونصوص «هذا الحقل مطلوب»، ونصوص التلميحات التي انتقلت.

معرّفات الحقول بالشكل `supplier-Code`، فغيّر المحددات في اختباراتك.

## 5. القوائم

القائمة التي تبقى في جدول البيانات تأخذ أعمدتها من الوصف. تأتي معه العناوين والأنواع والخيارات والألوان، والحقل الذي لا يحق لهذا الشخص أن يراه ليس فيه، فلا يظهر عموده ولا تصفيته.

ولسجلات قليلة بلا تصفية:

```tsx
import { useReader } from '@lozema/react';
import { SimpleTable } from '@lozema/react/simple-table';
import { describedColumns, type DescribedData } from '@lozema/react/smart-data';

interface Order { OrderId: number; Status: string; Total: number }

export function NewOrders({ list, orders }: { list: DescribedData; orders: Order[] }) {
  const columns = describedColumns<Order>(list, useReader(), { names: ['OrderId', 'Status', 'Total'], href: order => `/orders/${order.OrderId}` });
  return <SimpleTable label="New orders" rows={orders} rowId={order => String(order.OrderId)} rowName={order => String(order.OrderId)} columns={columns} />;
}
```

ويرسم `SmartTable` أعمدته بالدالة نفسها.

## 6. تأكد أن شيئًا لم يتغير

1. التقط صورًا للصفحة قبل النقل وبعده، باللغتين وعلى الهاتف: فارغة، ومملوءة، وفيها أخطاء. كل فرق إما خطأ وإما قرار.
2. ادخل بحساب بلا صلاحية. الحقل ليس في الجواب، ويُرفض الحفظ الذي يرسله رغم ذلك.
3. أرسل قيمة خاطئة إلى الخدمة مباشرة دون الصفحة. يسمّي الرفض الحقل.
4. قارن حجم الصفحة. وحمّل النموذج عند فتحه إذا اقتربت الصفحة من حدها.
5. شغّل اختبارات هذه الصفحة. وشغّلها كلها عندما تنتهي مجموعة صفحات.

## متى تُبقي صفحة من عندك

تصف البيانات الوصفية الحقول، ولا تصف عملية. أبقِ صفحة من عندك عندما:

- يعتمد المطلوب على الخطوة، مثل كمية لا تزيد عما بقي محجوزًا؛
- تكون الصفحة في معظمها شيئًا آخر، مثل رسم أو تقويم أو لوحة مهام؛
- يعرف الناس الصفحة جيدًا، وسيختلف شكل المكوّن الذكي أو سلوكه.

وتأخذ هذه الصفحة أيضًا الأسماء والخيارات والحدود من C# مع بيانات الصفحة. وتجد `formProblems` من `@lozema/react/form-checks` المشكلات نفسها التي يجدها `SmartForm` دون أن ترسم شيئًا. فالرقم المكتوب في مكانين يتباعد: في مثالنا نفسه توقفت صفحة عند 200 حرف والخادم يقبل 300.

الصفحات التي انتقلت في التطبيق المثال، وسبب بقاء غيرها، في [سجل النقل](../../roadmaps/component-expansion/METADATA-MIGRATION.md).
