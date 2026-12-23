# Staging

**State: running since 2026-12-23 at https://staging.lozema.com, behind a password of the server.** Every page: [STAGING-MAP.md](../STAGING-MAP.md).

Every change of `develop` publishes the admin application, starts it as a staging server does and keeps the package for 14 days as `staging-<commit>` in the run's artifacts. The page footer shows the version and the commit.

The package also holds the component library and the theme editor in the folder `library`. The application shows them at `/library`, and only when `ASPNETCORE_ENVIRONMENT` is `Staging`. They need no sign-in of the application, so the password before the application protects them.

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

`deploy/staging/` holds everything. After all checks of a push to `develop` are green, the job "Deploy to staging" sends the package over SSH. Its key can call `lozema-staging` and nothing else.

`lozema-staging deploy <commit>` unpacks the build beside the running one, stops the application, saves a copy of the database, runs `migrate`, switches, starts, and waits until `/health/ready` answers and the page shows the right commit. If any step fails, it puts the copy into a new database, swaps the names and starts the earlier build. It drops no database: the other one stays as `<name>_failed_<time>`.

`lozema-staging rollback` goes back to the build before. It refuses when the running build changed tables. The usual way back is to revert the change in `develop`, which deploys the result.

A server can also fetch a signed release by itself, with `deploy/server/lozema-update`: [Updates](../modules/updates.md). Staging does not use that.

The job needs the variables `STAGING_HOST`, `STAGING_PORT`, `STAGING_USER`, `STAGING_HOST_KEY` and the secret `STAGING_SSH_KEY`. Without `STAGING_HOST` it does not run. `tests/staging/deploy.test.sh` tries all of this on every change, a broken build included.

## On the server, once

`deploy/staging/setup.sh` does it on Ubuntu 24.04 with CloudPanel. `setup.sh check <domain>` only looks; `setup.sh install <domain>` adds one Linux user with one site, PostgreSQL 18 with its own database that only the machine itself reaches, and the .NET runtime in the user's home, with limits of 768 MB for the application and 512 MB for the database. It refuses if PostgreSQL is there already. At the end it prints the five values for GitHub.

After the first deployment, `~/lozema/bin/lozema-staging first-data` makes the administrator, one test person for each role and invented data, and prints the passwords once.

The script was checked in parts (settings, rights of both database users, copy and restore), and it set up the real CloudPanel server on 2026-12-23.
