# Staging

**State: the package and its deployment are ready and tested; nothing is deployed yet.** The owner wants an existing Linux server and prefers the name `staging.lozema.com`; server and access wait for the agreed proposal.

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

`deploy/staging/` holds everything. After all checks of a push to `develop` are green, the job "Deploy to staging" sends the package over SSH. Its key can call `lozema-staging` and nothing else.

`lozema-staging deploy <commit>` unpacks the build beside the running one, stops the application, saves a copy of the database, runs `migrate`, switches, starts, and waits until `/health/ready` answers and the page shows the right commit. If any step fails, it puts the copy into a new database, swaps the names and starts the earlier build. It drops no database: the other one stays as `<name>_failed_<time>`.

`lozema-staging rollback` goes back to the build before. It refuses when the running build changed tables. The usual way back is to revert the change in `develop`, which deploys the result.

The job needs the variables `STAGING_HOST`, `STAGING_PORT`, `STAGING_USER`, `STAGING_HOST_KEY` and the secret `STAGING_SSH_KEY`. Without `STAGING_HOST` it does not run. `tests/staging/deploy.test.sh` tries all of this on every change, a broken build included.

## On the server, once

1. A Linux user only for Lozema staging, with `loginctl enable-linger`, and no other rights.
2. The ASP.NET Core 10 runtime, and the PostgreSQL user of the staging database, who may create databases there.
3. `~/lozema/config/app.env` with the settings above and `~/lozema/config/deploy.env` with `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE`, `PGPASSFILE` and `LOZEMA_PORT`. Only the staging user can read them.
4. `lozema-staging` and `lozema-staging.service` from `deploy/staging/`, and the key in `authorized_keys` as `restrict,command="<path>/lozema-staging" <key>`.
5. After the first deployment: `./Lozema.Admin create-admin <name>` and `./Lozema.Admin demo-data`. Each prints its passwords once.
