# Metadata: fields defined once

A field is defined in C#, once. The Lozema Metadata Engine reads the definition and gives it to every page as JSON, for the person who asks and in their language: names, hints, sections, limits, relationships and rights. The smart components of React draw from it, and the server holds every save to the same definition.

## Turn it on

```csharp
services.AddLozemaMetadata().AddFrameworkMetadata();
...
app.MapLozemaMetadata();
```

`AddLozemaMetadata` is in `Lozema.AspNetCore` and knows no admin framework. `AddFrameworkMetadata` is in `Lozema.Bridge` and reads the classes of the admin framework.

## Give a row to pages

Classes with `FormScript` and `ColumnsScript` are read as they are. A row without such a class needs one attribute:

```csharp
[Described, ReadPermission("Suppliers:View"), ModifyPermission("Suppliers:Edit")]
public sealed class SupplierRow : Row<SupplierRow.RowFields>, IIdRow, INameRow
{
    [DisplayText("الرمز"), Size(12), NotNull, Pattern("[A-Z0-9-]+", "Site.Suppliers.CodeHint")]
    public string? Code { get => fields.Code[this]; set => fields.Code[this] = value; }
```

Names, `Size`, `NotNull`, foreign keys, sort order and rights are found by themselves. A row or class without a right is given to nobody.

## Use it in React

```tsx
import { loadForm } from '@lozema/react/metadata';
import { SmartForm, useSmartForm } from '@lozema/react/smart-form';

const description = await loadForm('Shop.Supplier');

function Panel() {
  const form = useSmartForm(description, { Code: null, Name: null }, { isNew: true });
  return <SmartForm {...form.props} />;
}
```

`loadList` gives the same for `SmartTable`, `SmartList`, `SmartCards`, `SmartFilters` and `SmartChart`, through `useSmartData`. When the load fails, `MetadataError.fault` says `signedOut`, `notFound` or `failed`.

## Additions for the page

These are optional and stand on the property that exists already.

| Attribute | What it does |
| --- | --- |
| `[Wide]` | The field takes the whole width of the form |
| `[WrittenIn("en")]` | The language of the text, for its direction and keyboard |
| `[Control("place")]` | The page draws the field with its own control of this name |
| `[Tone(ChoiceTone.Warning)]` | On a value of an enumeration: it is shown as a badge |
| `[Pattern("...", "words")]` | The form of a text, with words for the person in the page and in the refusal |
| `[Placeholder("...")]` | What stands in the field while it is empty |
| `[Currency("SAR")]` | The number is an amount, written with its currency everywhere |
| `[QuietLimits]` | The limits of a number are checked and not named in the field |
| `[MetadataExtension("name", value)]` | Anything else, under `extensions`. Derive an attribute from it to give it a name of its own |

Additions are about looks. A right or a limit does not belong in them, because pages may pass over what they do not know.

## The server decides

- A save through the handlers of the admin framework is checked by itself. A refusal names the field, and the form shows it there.
- Any other service asks the engine:

```csharp
if (engine.Check("Shop.Supplier", values, isNew: true) is [var problem, ..])
    return Results.BadRequest(FormWords.Of(problem));
```

- `ListQuestion` holds the filters, the order and the page that `useSmartData` asks for. `question.ToRequest(list)` turns it into a request of the framework and refuses a field that this person may not see or filter by.

To move a page that has its own fields, follow [Move a page to metadata](move-to-metadata.md).

## Another source of definitions

Write a class with `IMetadataAdapter` and register it. `Keys` says what there is, `Find` gives one definition, `HasRight` answers for a right, and `TextOf` gives the words in the current language. The adapter does not decide who sees what: the engine does. Several adapters can stand beside each other, and the first one that has a key answers, so an application can move one form at a time.

## The addresses

| Address | Answer |
| --- | --- |
| `/api/metadata/v1/` | The keys and names of all forms and lists for this person |
| `/api/metadata/v1/forms/{key}` | The fields to change one record |
| `/api/metadata/v1/lists/{key}` | The columns, filters and measures of many records |

Only people who are signed in get an answer. A form that is not there and one without the right give the same 404. The answers are not kept by the browser, because rights can change. The [OpenAPI document](../../modules/metadata-v1.openapi.json) describes all fields. New optional fields can come within version 1; a change that would break a page gets a new version beside it.
