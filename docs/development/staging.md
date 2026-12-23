# Staging

**State: the package is ready and tested; it is not deployed anywhere.** The owner has not chosen a server yet.

Every change of `develop` publishes the admin application, starts it as a staging server does and keeps the package for 14 days as `staging-<commit>` in the run's artifacts. The page footer shows the version and the commit.

## What the server needs

- Linux with the ASP.NET Core 10 runtime, and PostgreSQL 18 with a database only for Lozema staging
- A proxy that ends HTTPS and sends `X-Forwarded-Proto` and `X-Forwarded-For`; the application itself listens on the machine only
- Access protection before the application, for example a sign-in of the proxy, because staging is private
- A folder for the keys that protect cookies, kept between deployments

## Settings

They live on the server or in the secrets of the repository, never in a file here.

| Variable | Value |
| --- | --- |
| `ASPNETCORE_ENVIRONMENT` | `Staging` |
| `ASPNETCORE_URLS` | `http://127.0.0.1:<port>` |
| `ASPNETCORE_HTTPS_PORT` | `443`, or a plain request is answered without HTTPS |
| `Lozema_UseForwardedHeaders` | `true` |
| `Lozema_DataProtection__FolderPath` | The folder for keys |
| `Lozema_Data__Default__ConnectionString` | A user that may read and write data |
| `Lozema_Data__Migrations__ConnectionString` | A user that may also change tables |

## A deployment

1. Copy the package into a new folder beside the running one.
2. Back up the staging database.
3. Run `./Lozema.Admin migrate`. The first time, also `./Lozema.Admin create-admin <name>`; it prints a password once.
4. Point the service to the new folder and restart it.
5. `/health/ready` must answer 200. If it does not, point the service back to the old folder.

Going back over a database change needs `migrate-down` or the backup. `migrate-down` loses data, so it needs the owner's word even in staging when the data matters.
