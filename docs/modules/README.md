# Modules

A module adds pages, actions, tables, rights, menu lines and parts of pages to a Lozema application while it runs. Nobody rebuilds the application for it. Lozema is complete without any module, asks no license server, and starts also when a module is broken.

- [Write a module](guide.md): from an empty folder to a signed package, step by step
- [Everything a module can use](reference.md): the public interface, the manifest, events, places and limits
- [Test a module](testing.md)
- [Run modules on a server](operating.md): keys, installing, what is in a backup, what to do when something fails
- [Updates, the way back, and recovery](updates.md): new versions of modules and of Lozema itself
- [Announcements](../../examples/modules/Announcements/README.md), the example module

## How it is built

| Part | What it does | Who uses it |
| --- | --- | --- |
| `src/Lozema.Modules` | The module class, its context, the manifest and the package file. It depends on nothing. | Every module |
| `src/Lozema.Modules.Hosting` | Checks, installs, starts and stops modules, on PostgreSQL | The application |
| `src/Lozema.Modules.Testing` | Installs a module in a test, as the application does | Tests of modules |
| `src/Lozema.Modules.Cli` | The command `lozema-module` | Whoever writes a module |
| `examples/Lozema.Admin/Modules/AddOns` | Connects modules with the audit log, rights, texts, menu and pages | The application |

A module and the application exchange data only: a call goes in, markup or JSON comes out. The module never gets an object of the application. That keeps modules working when the application changes inside, and it is what lets the same module run in a process of its own.

## Trust

**An installed module runs inside the application and can do everything the application can.** The rights in a manifest say what people may do in the module. They do not hold the module back. This is why a server takes only packages that somebody signed whose public key stands in its settings.

Running modules of unknown publishers needs a real separation by the operating system and the database. It is not built yet. Until then, do not install what you would not add to the application itself.

## Versions

Modules, the application and the interface follow [semantic versioning](https://semver.org). A module names in `core` the versions of Lozema that it fits, and Lozema refuses to install or start it on others. Before 1.0.0 every minor version may change something, so `lozema-module new` writes a range that ends at the next one.
