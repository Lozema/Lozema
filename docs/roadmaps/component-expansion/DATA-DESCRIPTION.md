# Decision: where a page gets the description of its data

Task [CX-50](IMPLEMENTATION-TASKS.md). State: **proposed, waits for the owner.** The smart components of release 1.4 (CX-51 to CX-55) all read what is decided here.

## The question

A form or a list needs the same facts in several places: which fields there are, what they are called in Arabic and in English, how long a text may be, what is required, and who may see or change it. The admin framework reads them from classes in C#. The React components do not, so the author of a React page writes them again, and the two can drift apart. From where should React get them?

## The options

| | A. What C# defines already | B. New attributes of Lozema | C. JSON Schema or OpenAPI |
| --- | --- | --- | --- |
| What an author writes | Nothing new: the form and columns class | A second set of attributes on each record | Nothing new for types |
| A field is described once | Yes | No, twice wherever the admin framework is used too | No: names, sections and rights are not part of the standard and need additions |
| Rights by person | Applied on the server for each request | The same, but to be built | The document is the same for everybody |
| Arabic and English | The texts that exist | To be connected | One language for a document |
| Depends on the admin framework | Yes, on the server only | No | No |
| Tools of others can read it | No | No | Yes |

## Recommendation: A

The server reads the classes marked with `FormScript` and `ColumnsScript` and gives one versioned JSON, for one person and in one language. The page knows only that JSON, not where it came from. If the framework is ever replaced, or a module wants to describe its data in another way, a second reader writes the same JSON and no component changes. That keeps option B open for later without paying for it now.

## What the trial showed

`src/Lozema.Bridge/descriptions` reads the classes, and `src/Lozema.AspNetCore/descriptions` holds the JSON, which knows nothing of the admin framework. Both are tested in `DataDescriptionTests`, with a form for the test and the real form and list of the texts of the application:

- The form and the list came out without a line added to their classes, in Arabic and in English.
- A field that the person may not read is absent from the answer. One that they may not change is marked as read-only.
- Who may not open a form gets the same answer as for a form that does not exist.
- The types for TypeScript are written from the C# records by a program, and a test fails when they differ.

## What it costs, and what stays open

- A class without a right, of its own or of its row, is not given to anybody. The admin framework gives it to everybody who is signed in. This is stricter on purpose, and an author notices it at once.
- The description says that a field is a choice, not what the choices are. They come from the list that the field names, with the rights of that list. CX-51 connects them.
- A special editor that Lozema does not know arrives as `other` with its name. The page draws it itself, which CX-51 allows for any field.
- The description helps a page to ask well. Rights and limits are checked again on the server when something is saved, as now.
- A module that uses no form class writes one, with the same attributes, before it can use the smart components. The ordinary components stay as they are.
