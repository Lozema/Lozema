# Security plan

Proposed, 2026-12-22, for the later ASP.NET Core application. Nothing is built. **The HTML preview has no real security**: its sign-in, roles and users are simulated and labelled so.

"In free Serenity" was read in source version 10.19.0. It was not penetration tested.

## Main threats

| Threat | Example | Main answers |
| --- | --- | --- |
| Reading or changing another user's data | Changing an ID in a request | SEC-05, SEC-06 |
| Stolen account | Password guessing | SEC-01 to SEC-04 |
| Script injected into a page | A product name with script | SEC-09, SEC-10 |
| Request sent from another site | Hidden form | SEC-08 |
| Database injection | Search or sort field | SEC-11 |
| Dangerous files | Upload of a program | SEC-12 |
| Data leaving through exports | Formula in a cell | SEC-13 |
| Administrator misuse | Giving oneself rights | SEC-07, SEC-14 |

## Controls

| ID | Control | In free Serenity | Lozema work | Test |
| --- | --- | --- | --- | --- |
| SEC-01 | Password hashing | PBKDF2 with SHA-512, 210,000 rounds by default, can be changed | Set to at least 220,000, the [OWASP value](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) read on this date | Read the stored format |
| SEC-02 | Limits on sign-in attempts | Yes, by account and address | Arabic messages that do not reveal which part is wrong | 20 wrong tries |
| SEC-03 | Second factor | Hooks only | Authenticator app codes and recovery codes; passkeys studied later | Reused and late codes fail |
| SEC-04 | Sessions | 30-minute sliding cookie; sign-out of disabled users; session list needs a store | Session store, end other sessions, secure and same-site cookie flags set openly, new session after sign-in | Old cookie after sign-out fails |
| SEC-05 | Permission check on every request | Yes, on service handlers | A test that fails when an endpoint has no permission | Call each endpoint without rights |
| SEC-06 | Check of each record, not only the page | Possible in handlers | Rule for tenant or owner fields where they exist | Change the ID in a request |
| SEC-07 | Limits on granting rights | Yes, grant rules in extensions | Nobody can grant a right they lack or remove the last administrator | Direct request |
| SEC-08 | Protection from cross-site requests | Yes, antiforgery check on requests | Same for new endpoints and sign-out | Request without the token fails |
| SEC-09 | Output encoding and HTML cleaning | Encoding, and a cleaner for HTML | Rich text cleaned on the server as well | Script samples in every text field |
| SEC-10 | Content Security Policy | Page nonce is ready, but the policy is commented out | Turn it on, with no inline scripts | Browser reports no violations |
| SEC-11 | Safe queries | Parameters and field lists | No SQL built from input; sort fields from a list | Injection samples |
| SEC-12 | Upload checks | Size, type and image checks; optional ClamAV scan | Files outside the web root, new names, permission on download | Renamed program, huge image |
| SEC-13 | Exports | Formula protection is on by default for CSV | Same for Excel; same rights and filters as the screen; audit entry | A cell that starts with = |
| SEC-14 | Audit log | Contract only | Store, page and cleaning rules; entries cannot be edited; secrets masked | Change and delete a record |
| SEC-15 | Asking for the password again | Yes, elevation | For users, roles, keys and second factor | Old session tries to change a role |
| SEC-16 | Secrets | - | Never in code or settings files in the repository; scan on each change | Scanner in the build |
| SEC-17 | Error pages | Basic | Reference number only; details go to the log | Force an error |
| SEC-18 | Dependencies | - | Fixed versions, weekly check, license list | Build fails on a known serious problem |
| SEC-19 | Transport | HTTPS redirect and HSTS outside development | Same, plus security headers | Header check |
| SEC-20 | Return address after sign-in | Same-origin check | Used on every redirect | Address of another site |

## Validation

Rules live on the C# row and form. The browser repeats them only to help the user. The server answer is final and uses the same field names and the user's language.

## Roles in the example application

| Role | Can |
| --- | --- |
| Administrator | Everything except removing the last administrator |
| Manager | Products, orders, reports |
| Editor | Add and edit products |
| Viewer | Read only |

New roles start with no rights.

## Points added by the audit

- Global search shows people only to those allowed to see them. The server decides, not the page (F-018, task AD-02.3).
- Invitations expire and can be withdrawn. Sending needs the mail service (F-071, task AD-05.4).
- Rights, uploads and saving on the product page pilot are simulated. AD-04.3 needs real checks: SEC-05, SEC-06 and SEC-12.

## Data and logs

- Logs hold no passwords, codes, cookies or full personal records.
- How long audit entries are kept is a setting. Proposal: 1 year. The owner decides.
- Backups are encrypted, and restoring is tested. This belongs to the host's plan.

## Migrations

Migrations run with a separate database user. The application's own user cannot change tables. Each migration is reviewed for locks and lost data, and a backup comes before a production run.

## Checks before a release

1. The tests above pass in the build.
2. A review against OWASP ASVS level 2.
3. An independent penetration test before the first public release that handles real data. This is a proposal, and its cost is the owner's decision.
4. A `SECURITY.md` file with a private way to report problems.

## Not covered yet

Hosting, network and backup details depend on where the owner runs the application. Two-person approval, single sign-on and passkeys are later topics.
