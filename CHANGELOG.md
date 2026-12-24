# Changelog

What people who use Lozema notice. The newest version stands first. [Versions and migration](docs/guides/en/versioning-migration.md) says what a number means. [العربية](CHANGELOG.ar.md)

## Not released

No version has been released. The packages carry the number 0.1.0 while they are made.

### New

- The packages `@lozema/core`, `@lozema/react` and `@lozema/bridge` can be made as files and installed in any application. They bring type files for bundlers and for Node, and the full licenses of what they contain.
- `@lozema/bridge/grid.css`: the look of the data grid for an application without the admin framework.
- `@lozema/react/shell`: the frame of an application as one React component, with menu, drawer, quick search and notices; theme, density and direction in one provider; and links that say when they open a window or cannot be used.
- `examples/react-app`: an application that knows only the packages.
- Guides in Arabic and English.

### Changed

- `@lozema/react` no longer installs the packages of the text editor. They are inside its file already.
- `adaptGrid` takes a grid of `@serenity-is/sleekgrid` as it is, without a type cast.
