# Approval checklist for gate G1

**State: waiting for Husam. Nothing is approved.** Only Husam can fill in the last section. Silence, finished research and passing tests are not approval.

## What to look at

| Item | Where |
| --- | --- |
| Preview, revision P1, fingerprint `c370f7e358fa` | `study/v1/preview/index.html`, or the [private link](https://claude.ai/artifact/42SCkdDJMXWWVFg1sJjfXh) |
| Test results, comparison and limits | preview-test-report.md |
| Screenshots in Arabic and English, 1440 to 320 px | study/v1/preview/screenshots/ |
| Build plan | task-backlog.md, section "Detailed build tasks" |
| Architecture and the React decision | architecture-proposal.md |
| Quality targets and risks | quality-plan.md, risk-register.md |

## Decisions needed

| # | Decision | Recommendation | Effect of waiting |
| --- | --- | --- | --- |
| 1 | Preview: approve, or list changes | - | Build cannot start |
| 2 | How React and Serenity work together | Shared design layer with a small bridge (option A) | Build cannot start |
| 3 | First scope | Core components and the admin first; advanced later | Build cannot start |
| 4 | Default digits and calendar | 123 and Gregorian, with ١٢٣ and Hijri as each user's choice | Can change later at low cost |
| 5 | Direction of time in Arabic charts | Right to left | Can change later at low cost |
| 6 | How long audit records are kept | Settled before real data; see security-plan.md | Before real use |
| 7 | Arabic font and branding | After the preview is accepted | Before release |
| 8 | Package names | Lozema.Core, Lozema.React, Lozema.AspNetCore, Lozema.Serenity | Before release |

## Approval by the owner

| Field | Owner's words |
| --- | --- |
| Preview revision approved | |
| Build scope approved | |
| Decisions 2 and 3 | |
| Changes requested | |
| Date and where it was written | |
