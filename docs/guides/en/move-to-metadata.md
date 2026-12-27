# Move a page to metadata

This guide takes a page that keeps its own list of fields and lets it read them from C#. The page looks and works as before; what goes away is the second definition. Read [Metadata: fields defined once](metadata.md) first.

Move one page at a time. An application can have both kinds of pages for as long as it likes.

## 1. Decide what moves

| The page has | What to do |
| --- | --- |
| A form for one record | `SmartForm`, whole or in parts |
| A list with search, filters, order and pages, made anew | `SmartTable`, `SmartList` or `SmartCards` |
| A large list that people know, with groups or thousands of rows | Keep the data grid. It takes names, kinds, choices and colors from the description |
| A few records that the page has already | `describedColumns` with `SimpleTable` |
| Filters above charts and cards | `SmartFilters` with the same `useSmartData` as `SmartChart` |
| A step of a process, such as "ship" or "refund" | Keep the dialog. Give it the limits from C# with the data of the page |
| Something that is no field, such as a drawing or a tree of rights | Keep it beside the smart parts |

## 2. Let C# say everything

Look at the page and write down what only the page knows: a length, a pattern, a hint, a first value, a placeholder. Each of these moves to C#.

What every save has to keep belongs on the row:

```csharp
[Described, ReadPermission("Suppliers:View"), ModifyPermission("Suppliers:Edit")]
public sealed class SupplierRow : Row<SupplierRow.RowFields>, IIdRow, INameRow
{
    [DisplayText("السعر"), Size(12), Scale(2), Currency("SAR"), NotNull]
    public decimal? Price { get => fields.Price[this]; set => fields.Price[this] = value; }
```

What only one form knows belongs on a form class. It names the fields of the form in their order, and takes names, lengths and rights from the row:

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

- Write hints and placeholders in Arabic in the attribute. The English words stand in the text file as `Forms.Shop.Supplier.Code_Hint` and `Forms.Shop.Supplier.CategoryId_Placeholder`. On a row the key is `Db.Shop.Supplier.Code_Hint`.
- A row that is only looked at, such as a log, takes `[Described(ListOnly = true)]`. `ShowsNumber = true` also gives its number.
- A record that a service of your own writes keeps its row closed. Its form class opens the fields with `[Insertable(true), Updatable(true)]` and has a `Permission` of its own. That service calls `MetadataEngine.Check`.
- `[Currency]` writes an amount with its currency everywhere. `[Tone]` on a value of an enumeration makes it a badge everywhere.
- `[QuietLimits]` checks the limits of a number without naming them in the field.

A form class with the key of a row is used for every save of that row, so its limits also hold for imports and for other programs. Checks in the save handler run first, and their own error codes stay as they are.

## 3. Give the description to the page

With the page itself, when the form is on it from the start. Nothing is loaded for it:

```csharp
public JsonElement? Form { get; init; }
...
Form = metadata.Form("Shop.Supplier").ForPage(),
```

With `loadForm`, when the form opens in a panel that most people never open.

## 4. Replace the fields in React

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

- `names` draws only these fields, in this order. A page with tabs uses it once in each tab, with one `useSmartForm` for all of them.
- `choices` gives a list that lives in the database. It comes from its own service, with its own rights.
- `controls` replaces the control of one field and keeps its name, hint and error.
- `form.check()` before a save, `form.refuse({ Code: '...' })` for what the server says, and `form.reset(values)` after it.
- `form.rebase(saved)` takes a newer record from the server and keeps what this person changed.
- `form.wrong` names the fields that cannot be saved, for a mark on a tab.
- `changedValues(before, now)` gives only what changed.

Then delete what is now said twice: the interface of the form, the lengths, the `required` marks, the checks, the texts for "this field is required", and the texts for hints that moved.

The fields have ids of the form `supplier-Code`. Change the selectors in your tests.

## 5. Lists

A list that stays in the data grid takes its columns from the description. Titles, kinds, choices and colors come with it, and a field that this person may not see is not in it, so its column and its filter are not there either.

A few records without filters:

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

`SmartTable` draws its columns with the same function.

## 6. Check that nothing changed

1. Take pictures of the page before and after, in both languages and on a phone: empty, filled in, and with errors. Every difference is a fault or a decision.
2. Sign in as somebody without the right. The field is not in the answer, and a save that sends it anyway is refused.
3. Send a wrong value straight to the service, past the page. The refusal names the field.
4. Compare the size of the page. Load the form when it is opened if the page is near its limit.
5. Run the tests of this page. Run all of them when a group of pages is done.

## When to keep a page of your own

Metadata describes fields. It does not describe a process. Keep a page of your own when:

- what is asked depends on the step, such as a quantity up to what is still reserved;
- the page is mostly something else, such as a drawing, a calendar or a board;
- people know the page well and the smart component would look or behave differently.

Such a page still takes names, choices and limits from C#, in the data of the page. `formProblems` from `@lozema/react/form-checks` finds the same problems as `SmartForm`, without drawing anything. A number that is written in both places drifts: in our own example a page stopped at 200 letters where the server took 300.

Which pages of the example application moved, and why others did not, stands in the [record of the move](../../roadmaps/component-expansion/METADATA-MIGRATION.md).
