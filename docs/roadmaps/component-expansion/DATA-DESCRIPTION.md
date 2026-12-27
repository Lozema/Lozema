# Decision: where a page gets the description of its data

Tasks [CX-50, CX-56 and CX-57](IMPLEMENTATION-TASKS.md). State: **decided by the owner on 27 December 2026.** The definitions in C# are the only source, and the Lozema Metadata Engine reads them.

## The question

A form or a list needs the same facts in several places: which fields there are, what they are called in Arabic and in English, how long a text may be, what is required, and who may see or change it. C# has them. The React components did not, so the author of a React page wrote them again, and the two could drift apart.

## The decision

| Rule | How it is kept |
| --- | --- |
| A field is defined once, in C# | The engine reads the row, form and columns classes that exist already |
| The engine is independent | `src/Lozema.AspNetCore/metadata` names no other framework, and a test looks at what the library refers to |
| The admin framework can be replaced | One interface, `IMetadataAdapter`, with four methods. `src/Lozema.Bridge/metadata` has the one for the framework, and the tests have a second one that reads a dictionary |
| The answer belongs to Lozema | `/api/metadata/v1`, with a version in the address and in the answer, and no word of the framework in it |
| One contract for all | `SmartForm`, `SmartTable`, `SmartList`, `SmartCards`, `SmartFilters` and `SmartChart` read the same JSON |
| React stays free of the framework | A test reads the sources and the finished files of the library |
| The server decides | Rights and limits are checked at each save, whatever the page checked before |
| Other programs can read it | OpenAPI at `/api/metadata/v1/openapi.json`; a copy stands in [metadata-v1.openapi.json](../../modules/metadata-v1.openapi.json), and a test fails when the two differ |

```
C# definitions ──> adapter ──> Metadata Engine ──> /api/metadata/v1 ──> smart components
                                      │
                                      └──> checks of every save
```

How to use it is in the [guide](../../guides/en/metadata.md), and how to move a page in [another](../../guides/en/move-to-metadata.md). The pages of the example application have moved: [what moved and what did not](METADATA-MIGRATION.md).

## Alternatives that were turned down

- **A second set of attributes on each record.** Every field would be described twice wherever the admin framework is used too.
- **JSON Schema or OpenAPI as the description itself.** Such a document is the same for everybody and in one language, while rights and names differ from person to person. OpenAPI describes the addresses instead.

## What is stricter than the admin framework

- A class without a right, of its own or of its row, is given to nobody. The framework gives it to everybody who is signed in.
- A row is given only with `[Described]`, so nothing becomes readable by accident.
- Who may not open a form gets the same answer as for one that does not exist.
- A save of a described row is held to all limits of the definition, also those that stand on a form class alone.

## What stays open

- The description says that a field is a choice of another record, and which list it comes from, but not what the choices are. They come from that list, with its rights, and the page connects them.
- A service that does not save through the handlers of the framework calls `MetadataEngine.Check` itself. One line, but the author has to write it.
