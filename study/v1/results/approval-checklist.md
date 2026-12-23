# Approval checklist for gate G1

**State: revision P3 submitted, waiting for Husam. Production is on hold.** Only Husam can fill in the last section. Silence, finished research and passing tests are not approval.

## What to look at

| Item | Where |
| --- | --- |
| Preview, revision P3, fingerprint `00d2fd04b7c4` | `study/v1/preview/index.html`, or the [private link](https://claude.ai/artifact/42SCkdDJMXWWVFg1sJjfXh) |
| The three themes side by side | In the preview: component library, Compare themes |
| Every color change and its reason | themes.md |
| Every measured color | color-inventory.md, or the .csv for a spreadsheet |
| Test results and limits | preview-test-report.md |
| Implementation plan | task-backlog.md, section "Detailed build tasks" |
| Branding and naming policy | task-backlog.md, section "Branding and naming policy" |
| Architecture | architecture-proposal.md |
| Quality targets and risks | quality-plan.md, risk-register.md |

## Decisions

| # | Decision | State or recommendation | Effect of waiting |
| --- | --- | --- | --- |
| 1 | Preview P1 | **Colors not accepted** by the owner, 2026-12-22 | - |
| 2 | How React and Serenity work together | **Option A selected** by the owner, 2026-12-22 | - |
| 3 | Reference theme for colors | **Azure selected** by the owner, 2026-12-22 | - |
| 4 | Preview P2 and the plan | **Approved** at 12:22 UTC with a font change and the new package name, then **put on hold** at 12:26 UTC until three themes are ready and approved | - |
| 5 | Weak reference colors | **Decided:** separate themes. Classic keeps them, Accessible corrects them and is the default. | - |
| 6 | Font | **Change requested** by the owner. Poppins with IBM Plex Sans Arabic is in P3 for review. | Part of decision 9 |
| 7 | Package names | **Decided:** Lozema.Bridge replaces Lozema.Serenity. The others stay: Lozema.Core, Lozema.React, Lozema.AspNetCore. | - |
| 8 | Theme names | **Set by the owner:** Lozema Azure Classic, Lozema Azure Accessible, Lozema Azure Dark. Arabic names are a proposal. | Part of decision 9 |
| 9 | Revised design, P3: approve, or list changes | **Open** | Build cannot start |
| 10 | Start of production, following the plan in task-backlog.md | **Open** | Build cannot start |
| 11 | First scope | Core components and the admin first; advanced later. Follows the plan unless the owner changes it. | - |
| 12 | Default digits and calendar | 123 and Gregorian, with ١٢٣ and Hijri as each user's choice | Can change later at low cost |
| 13 | Direction of time in Arabic charts | Right to left | Can change later at low cost |
| 14 | How long audit records are kept | Settled before real data; see security-plan.md | Before real use |

## Owner's words so far

| Time, 2026-12-22 | Words | Effect |
| --- | --- | --- |
| 12:22 UTC | "غير الخط و كمل / غير اسم الحزمة زي المقترح منك و دلوقتي تمت الموافقة ممكن تبدا ف الخطة" | P2 and the plan approved. **Superseded four minutes later.** |
| 12:26 UTC | "This decision is not approval to begin production implementation. Wait for my explicit approval." | Production on hold. No product code was written between the two messages. |

## Approval by the owner

| Field | Owner's words |
| --- | --- |
| Revised design approved, with revision | |
| Start of production approved | |
| Changes requested | |
| Date and where it was written | |
