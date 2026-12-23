# Everything a module can use

The types stand in the package `Lozema.Modules`, and each has a description that your editor shows. Whatever is not listed here is not part of the interface and may change at any time.

## module.json

| Field | Meaning |
| --- | --- |
| `schema` | `1` |
| `id` | `publisher.name`: small letters, digits and dots, at most 40 letters. Ids that begin with `core.` are taken. |
| `version` | The version, such as `1.4.0` or `1.5.0-beta.1` |
| `name`, `description` | Texts in `ar` and `en` |
| `publisher`, `license` | Who made it, and the short name of the license |
| `homepage` | Optional, `https://` only |
| `core` | The versions of Lozema that fit: `>=0.1.0 <0.2.0`, `^1.2.0`, `~1.2.0` or `1.2.0` for exactly one |
| `dependencies` | Other modules with the versions that fit: `{ "example.announcements": "^1.0.0" }` |
| `assembly` | The `.dll` with the module class |
| `rights` | `key`, `name`, and in `implies` the rights that come with it. In the application the right is `Module:<id>:<key>`. |
| `menu` | `page`, `name`, `icon`, `right` |

An unknown field is a mistake and not ignored. `^1.2.3` fits up to `2.0.0`, `^0.2.3` up to `0.3.0`, `~1.2.3` up to `1.3.0`. A version before a release, such as `1.5.0-beta.1`, fits only when the range names one of the same version.

Icons: `menu search bell globe sun moon user users home box cart gear book palette history shield text plus x check next back last first down up arrow more edit trash copy download upload refresh filter columns list cards eye calendar clock info alert stop done image file lock out pin panel chart phone mail star key send`.

## The module class

One public class that inherits from `LozemaModule`, with a constructor without arguments.

| Method | When | When it fails |
| --- | --- | --- |
| `Configure` | At each start | The module does not start |
| `InstalledAsync` | After the tables were made | The installation is taken back |
| `UpdatedAsync` | After a newer version took over | The update is taken back, with all rows as before |
| `CheckAsync` | At the end of each change of the version. Throw when something that the module needs is missing. | The same |
| `ActivatedAsync` | After it was switched on | It stays off |
| `DeactivatedAsync`, `RemovingAsync` | Before that | It happens all the same |

## IModuleBuilder

| Method | What it adds |
| --- | --- |
| `Page(name, right, draw)` | `/m/<id>/<name>`. The first page has an empty name. |
| `Action(name, right, run)` | A POST request that only pages of the application can send |
| `Part(place, name, right, draw)` | A part of a page: `ModulePlaces.Home`, `Dashboard`, `Product`, `Order`. For the last two, `request["record"]` is the number of the record. |
| `On(eventName, hear)` | Hears an event. The name may end with `*`. |

Names have small letters, digits and hyphens. `files` is taken.

## IModuleContext

| Member | What it is |
| --- | --- |
| `Caller` | Who asks: number, name, language, rights. `Has("Edit")` asks for a right. For events and steps it is the application itself. |
| `CompanyId` | The company that the call is for |
| `Database` | `QueryAsync<T>`, `ExecuteAsync`, and `RunAsync` for several commands in one transaction. The column `created_date` fills `CreatedDate`. |
| `Settings` | `ReadAsync`, `WriteAsync`: small values for each company |
| `Events` | `PublishAsync("name", data)`: others hear it as `<id>/name` |
| `Text(key)`, `Text(key, values)` | A text of the module in the language of the caller |
| `PageAddress(page)`, `FileAddress(path)` | Addresses for links and pictures |
| `Log(level, message)` | A line in the log of the application. Never write what people typed. |

## Events of the core

Every change that the audit log records is an event `core/<type>/<action>` in small letters, such as `core/sales.order/update`. `CoreEvents.Orders`, `Products` and `People` stand for every change of one type.

The data is a `CoreRecordEvent`: type, id, action, and who did it. It does not hold the values, because not everyone who uses the module may read them.

A module does not hear what happened while it was switched off.

## Limits

| What | Limit |
| --- | --- |
| Package | 30 MB, 120 MB unpacked, 2000 files |
| One call | 10 seconds (`Modules:CallSeconds`) |
| One command to the database | 10 seconds, 10,000 rows, 100 commands in one transaction |
| One request to an action | 1 MB |
| One value in settings, one event | 100 KB |
| Events | Kept for 7 days |
| Files in `web/` that a browser gets | `.js .css .json .svg .png .jpg .webp .woff2` |
| Not possible | Native files, and satellite assemblies with texts |

The package must not hold `Lozema.Modules.dll`. Other packages that the module needs travel with it, and two modules can use different versions of one.
