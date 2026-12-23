# Lozema.Admin

The admin application, on ASP.NET Core 10 and PostgreSQL 18. It holds fictional data only.

## First run

Needs the .NET 10 SDK, Node 22 with pnpm 10, and an empty PostgreSQL database (18 is the version the checks use). Run from the root of the repository.

```sh
pnpm install --frozen-lockfile
pnpm build

# The connection stays in your own environment, never in a file of the repository.
export Lozema_Data__Default__ConnectionString="Host=localhost;Database=lozema;Username=...;Password=..."

cd examples/Lozema.Admin
dotnet run -c Release -- migrate
dotnet run -c Release -- create-admin your-name    # prints a password, once
dotnet run -c Release                              # http://localhost:5000
```

To choose the password yourself, set `Lozema_AdminPassword` for that one command. No account with a known password is ever created.

## Settings

Every setting can be given as an environment variable that starts with `Lozema_`; two underscores separate the parts.

| Setting | Meaning |
| --- | --- |
| `Data:Default:ConnectionString` | The database, for the running application |
| `Data:Migrations:ConnectionString` | Optional. A second database user that may change tables, used only by migrations |
| `Database:MigrateOnStart` | On in development. Elsewhere the server refuses to start on a database that is behind |
| `DataProtection:FolderPath` | Where the keys that protect cookies are kept. Needed when more than one server runs, or people are signed out at each restart |
| `UseForwardedHeaders` | On behind a proxy that ends HTTPS |

## Commands

| Command | Does |
| --- | --- |
| `migrate` | Brings the database up to date |
| `migrate-down <version> --accept-data-loss` | Goes back to a version; `0` removes every table and its data |
| `create-admin <username>` | Creates the first administrator, and refuses when there is one |

`/health/live` answers when the process runs. `/health/ready` also needs the database with every migration.

## Folders

| Folder | Holds |
| --- | --- |
| `Host/` | Start, order of a request, sign-in check, rights, database updates |
| `Migrations/` | Numbered changes of the database, each with a way back |
| `Modules/Administration/` | Accounts, roles and rights |

## Rules

- Rights come from roles. The role `administrator` has every right; no username is special.
- Each service states its right with `ServiceAuthorize`. A test calls every service without rights and fails when one answers.
- Times are stored as `timestamptz` in UTC.

## Tests

`LOZEMA_TEST_DATABASE` names a PostgreSQL server whose user may create databases. Each run creates its own database and removes it.

```sh
dotnet test --solution Lozema.slnx -c Release
```
