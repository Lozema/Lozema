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

## The quick sign-in

Staging opens with the username and password in `deploy/staging/quick-sign-in.json`, so that the owner can try things without a password manager. The build puts this file into the staging package, and the application makes the account at every start: an administrator, switched on. It adds no invented data.

- It works only when `ASPNETCORE_ENVIRONMENT` is `Staging` **and** the file is there. The database never holds this password, so a copy of it elsewhere opens nothing. `QuickSignInTests` and `tests/staging/smoke.mjs` prove it with the same package and database in `Production`.
- The rules for passwords stay as they are for everybody.
- **The password is public, because this repository is.** Only the password of the server before the application keeps strangers out. Keep that one on, and put no real data on staging while this file exists.
- To end it, remove the file and its step in `.github/workflows/ci.yml`. From the next deployment on the short password is refused. The account stays with a random password that nobody knows.

There is an administrator already then, so `first-data` stops at its first step. The invented data alone comes with `cd ~/lozema/current && (set -a; . ~/lozema/config/app.env; ./Lozema.Admin demo-data)`.

## Encrypted copies

Each deployment keeps a plain copy of the database on the server, for the way back. `deploy/server/lozema-backup` makes copies for the day when the server is lost:

| Step | Where | What |
| --- | --- | --- |
| `lozema-backup key <folder>` | A computer of the owner | Makes `backup.pem` for the server and `backup.private.pem`, with a password, which never goes there. **Without the private half and its password no copy can be opened**, so keep both in two places |
| `lozema-backup make` | The server | Copies the database while people go on working, together with the keys of the cookies and the settings. Brings the copy into a trial database, compares the number of rows of every table, removes the trial, then encrypts. A copy that cannot be brought back is not kept. The newest 14 stay in `backups/sealed` |
| `lozema-backup open <copy> <private key>` | Where the copy should come back | Checks and opens it, and puts it into a new database beside the present one. It changes nothing else and prints the name |

To use it, copy the script to `~/lozema/bin/` and `backup.pem` to `~/lozema/config/`, run `make` once by hand, and then turn on `lozema-backup.timer` for every night. It needs free space of three times the database.

On a new server, first make the users of the database: `users.sql` in the opened copy names them, without passwords. Then `open` the copy, give the new database the name of the old one, and put `keys/` and `config/` back.

**A copy on the same server does not help when that server is lost.** Something has to fetch `backups/sealed` to another place. Which place is the owner's decision. The copies are unreadable there without the private half.

Every change tries all of this in `tests/staging/deploy.test.sh`, with a wrong key and a damaged copy. **It is not set up on the staging server yet.**

## On the server, once

`deploy/staging/setup.sh` does it on Ubuntu 24.04 with CloudPanel. `setup.sh check <domain>` only looks; `setup.sh install <domain>` adds one Linux user with one site, PostgreSQL 18 with its own database that only the machine itself reaches, and the .NET runtime in the user's home, with limits of 768 MB for the application and 512 MB for the database. It refuses if PostgreSQL is there already. At the end it prints the five values for GitHub.

On a server without the quick sign-in, `~/lozema/bin/lozema-staging first-data` makes the administrator, one test person for each role and invented data, and prints the passwords once.

The script was checked in parts (settings, rights of both database users, copy and restore), and it set up the real CloudPanel server on 2026-12-23.
