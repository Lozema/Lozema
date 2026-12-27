# البيانات الوصفية: تعريف الحقل مرة واحدة

يُعرَّف الحقل في C# مرة واحدة. يقرأ محرك Lozema للبيانات الوصفية هذا التعريف ويعطيه لكل صفحة بصيغة JSON، حسب الشخص الذي يطلبه وبلغته: الأسماء والتلميحات والأقسام والحدود والعلاقات والصلاحيات. ترسم مكونات React الذكية منه، ويطبّق الخادم التعريف نفسه على كل حفظ.

## التشغيل

```csharp
services.AddLozemaMetadata().AddFrameworkMetadata();
...
app.MapLozemaMetadata();
```

`AddLozemaMetadata` في `Lozema.AspNetCore` ولا يعرف أي إطار إدارة. و`AddFrameworkMetadata` في `Lozema.Bridge` ويقرأ أصناف إطار الإدارة.

## إتاحة سجل للصفحات

تُقرأ الأصناف التي عليها `FormScript` و`ColumnsScript` كما هي. ويحتاج السجل الذي ليس له صنف كهذا إلى سمة واحدة:

```csharp
[Described, ReadPermission("Suppliers:View"), ModifyPermission("Suppliers:Edit")]
public sealed class SupplierRow : Row<SupplierRow.RowFields>, IIdRow, INameRow
{
    [DisplayText("الرمز"), Size(12), NotNull, Pattern("[A-Z0-9-]+", "Site.Suppliers.CodeHint")]
    public string? Code { get => fields.Code[this]; set => fields.Code[this] = value; }
```

تُعرف الأسماء و`Size` و`NotNull` والمفاتيح الخارجية والترتيب والصلاحيات تلقائيًا. والسجل أو الصنف الذي بلا صلاحية لا يُعطى لأحد.

## الاستخدام في React

```tsx
import { loadForm } from '@lozema/react/metadata';
import { SmartForm, useSmartForm } from '@lozema/react/smart-form';

const description = await loadForm('Shop.Supplier');

function Panel() {
  const form = useSmartForm(description, { Code: null, Name: null }, { isNew: true });
  return <SmartForm {...form.props} />;
}
```

وتعطي `loadList` الشيء نفسه لـ `SmartTable` و`SmartList` و`SmartCards` و`SmartFilters` و`SmartChart` عن طريق `useSmartData`. وإذا فشل التحميل تقول `MetadataError.fault` السبب: `signedOut` أو `notFound` أو `failed`.

## إضافات للصفحة

هذه اختيارية، وتوضع على الخاصية الموجودة نفسها.

| السمة | ما تفعله |
| --- | --- |
| `[Wide]` | يأخذ الحقل عرض النموذج كله |
| `[WrittenIn("en")]` | لغة النص، لاتجاهه ولوحة مفاتيحه |
| `[Control("place")]` | ترسم الصفحة الحقل بعنصرها الذي يحمل هذا الاسم |
| `[Tone(ChoiceTone.Warning)]` | على قيمة في تعداد: تظهر كشارة |
| `[Pattern("...", "words")]` | شكل النص، مع كلمات للشخص في الصفحة وعند الرفض |
| `[Placeholder("...")]` | ما يظهر في الحقل وهو فارغ |
| `[Currency("SAR")]` | الرقم مبلغ، ويُكتب مع عملته في كل مكان |
| `[QuietLimits]` | تُفحص حدود الرقم ولا تُذكر في الحقل |
| `[MetadataExtension("name", value)]` | أي شيء آخر، تحت `extensions`. واشتق منها سمة إذا أردت لها اسمًا خاصًا |

الإضافات للمظهر فقط. ولا توضع فيها صلاحية ولا حد، لأن الصفحة قد تتجاوز ما لا تعرفه.

## القرار للخادم

- يُفحص الحفظ الذي يمر بمعالجات إطار الإدارة تلقائيًا. ويسمّي الرفض الحقل، فيظهر عنده في النموذج.
- وتسأل أي خدمة أخرى المحرك:

```csharp
if (engine.Check("Shop.Supplier", values, isNew: true) is [var problem, ..])
    return Results.BadRequest(FormWords.Of(problem));
```

- يحمل `ListQuestion` التصفية والترتيب والصفحة التي يطلبها `useSmartData`. ويحوّله `question.ToRequest(list)` إلى طلب للإطار، ويرفض الحقل الذي لا يحق لهذا الشخص أن يراه أو يصفّي به.

لنقل صفحة لها حقولها الخاصة، اتبع [نقل صفحة إلى البيانات الوصفية](move-to-metadata.md).

## مصدر آخر للتعريفات

اكتب صنفًا يطبّق `IMetadataAdapter` وسجّله. تقول `Keys` ما الموجود، وتعطي `Find` تعريفًا واحدًا، وتجيب `HasRight` عن صلاحية، وتعطي `TextOf` الكلمات باللغة الحالية. لا يقرر المحوّل من يرى ماذا، بل المحرك. ويمكن أن تعمل عدة محوّلات معًا ويجيب أول من لديه المفتاح، فينتقل التطبيق نموذجًا بعد نموذج.

## العناوين

| العنوان | الجواب |
| --- | --- |
| `/api/metadata/v1/` | مفاتيح وأسماء كل النماذج والقوائم المتاحة لهذا الشخص |
| `/api/metadata/v1/forms/{key}` | حقول تعديل سجل واحد |
| `/api/metadata/v1/lists/{key}` | أعمدة السجلات وتصفيتها ومقاييسها |

لا يحصل على جواب إلا من سجّل الدخول. والنموذج غير الموجود والنموذج الذي بلا صلاحية لهما الجواب 404 نفسه. ولا يحتفظ المتصفح بالأجوبة لأن الصلاحيات قد تتغير. ويصف [ملف OpenAPI](../../modules/metadata-v1.openapi.json) كل الحقول. وقد تأتي حقول اختيارية جديدة ضمن الإصدار 1، أما التغيير الذي يكسر صفحة فيأخذ إصدارًا جديدًا بجانبه.
