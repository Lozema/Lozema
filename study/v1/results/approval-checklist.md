# Approval checklist

**State on 2026-12-23: nothing is approved and production is on hold.** Only Husam can fill in the last section. Silence, finished research, passing tests, a push or a merge are not approval.

## What to look at

| Item | Where |
| --- | --- |
| **Newest preview:** six Haly themes, red logo, new header and side menu, product page in two layouts | [Private preview](https://claude.ai/artifact/5dzRfWreT92QWjMTqxvhsX); source in `study/v1/haly-theme/`, merged in `fc778ee` |
| Haly White, full app and component library | [Private proposal](https://claude.ai/artifact/7cZYHhuV8MDcurJDsqTker); documents in `study/v1/white-proposal/docs/` |
| Product page pilot and its eight questions | [Private pilot](https://claude.ai/artifact/VuDXPShVSQFSXHdre36hCF); `study/v1/pilot-product-page/docs/REPORT.md` |
| Audit findings | `study/v1/white-proposal/docs/01-findings-matrix.md` |
| Preview P3, fingerprint `00d2fd04b7c4`, kept as the unchanged starting point | `study/v1/preview/index.html`, or the [private link](https://claude.ai/artifact/42SCkdDJMXWWVFg1sJjfXh) |
| Themes and color changes | themes.md |
| Implementation plan, version 2 | task-backlog.md, section "Detailed build tasks" |
| Architecture, quality targets, risks | architecture-proposal.md, quality-plan.md, risk-register.md |

## Open decisions

Each needs its own answer. A yes to one says nothing about the others.

| ID | Decision | A yes allows | It does not allow | Recommendation |
| --- | --- | --- | --- | --- |
| O-1 | **Haly design:** Haly Teal, Haly Red, logo use, header and side menu | The final preview with its baseline (PV-18), and these parts in the build once O-5 is also a yes | Start of production, a new default theme or the Design Freeze | Look at the newest preview first; everything else builds on it |
| O-2 | **Look of Haly White** | Haly White as a choice in the product | White as default | Can be decided with O-1 or later; only IM-01.7 waits |
| O-3 | **Default theme** of the product, one of the six | One setting changes; people who chose a theme keep it | Removing or changing any theme | Later, after use in the product. Until then Haly Blue stays. White was planned as a future default before the other Haly themes existed |
| O-4 | **Product page:** Classic, Tabbed or both; which one is the default; which proposed fields are real | IM-03.6 and AD-04.3 | The same layout in other modules | Keep both and Classic as default until five to eight people have tried them |
| O-5 | **Start of production,** gate G1. The answer names the preview revision and this plan | The tasks of stages 8 to 10 in their order | Freeze, release or deployment | After O-1 and PV-18, so that the approved revision is the final one. It can also be given together with O-1 |
| O-6 | **Design Freeze** | From then on a visible change needs a new decision | Release or a new default theme | Not yet. F-002 must first be proven in production |
| O-7 | **Release, publishing, deployment** | Each only where named | - | At the end of stage 10 |

## Smaller open points

These do not stop the design decision.

| Point | Proposal | Needed before |
| --- | --- | --- |
| Red of the logo | The owner's files in `logo/` use #E52405. The previews still show #E31F01, measured from the first picture. The plan follows the files. | PV-18 |
| Default digits and calendar in Arabic | 123 and Gregorian, with ١٢٣ and Hijri as each user's choice | AD-03.1; can change later |
| Partly met audit targets F-020, F-036, F-038 | Improve in the build, or accept the measured result | O-6 |
| Invitations and activity for each person (F-071) | Build after the audit log, AD-05.4 | O-6 |
| Arabic theme names | Haly names are set; the Arabic wording is a proposal | PV-18 |
| How long audit records are kept | 1 year; see security-plan.md | Real data |
| First scope | Core components and the admin first; advanced later | O-5 |

## Decided

| Decision | By the owner |
| --- | --- |
| Option A, shared design system with a bridge | 2026-12-22, 11:30 UTC |
| Reference theme Azure for measured colors; P1 colors not accepted | 2026-12-22 |
| P2 and the plan approved 12:22 UTC, **put on hold** 12:26 UTC | 2026-12-22 |
| Package name Lozema.Bridge instead of Lozema.Serenity | 2026-12-22, 12:22 UTC |
| Fonts Poppins and IBM Plex Sans Arabic in White | 2026-12-22, 15:07 UTC (D3) |
| Control edges #8A8A8A and main button #171717 in White (D1, D2); Azure themes stay and White does not become the default yet (D4) | 2026-12-22, 15:07 UTC |
| Time in Arabic charts runs right to left, with dates and direction shown (D5) | 2026-12-22, 15:07 UTC |
| Long tables scroll inside on desktop, the page scrolls on small screens (D6); rail only from 992 to 1199px, search 364px (D7) | 2026-12-22, 15:07 UTC |
| Soft blue glow in White, mirrored in Arabic (D8); audit chart closed at first, choice kept (D9) | 2026-12-22, 15:07 UTC |
| Shared design enforced by checks; component library is the reference; 2,136 blue values locked; baselines before production changes | 2026-12-22, 17:27 UTC |
| Header and rail of Haly Teal #47423E | 2026-12-22, 21:17 UTC |
| Red logo with its red box in every design; only the L on phones and tablets | 2026-12-22, 21:32 UTC |
| Full-height moving logo, back arrow, header always visible, narrower side menu with two arrows, Haly names | 2026-12-22, 21:53 to 22:19 UTC. The finished result waits in O-1 |
| Push and merge of all this work into `main` | 2026-12-23, 04:44 and 04:47 UTC. **Not an approval of design or production** |

## Owner's words on approval so far

| Time, 2026-12-22 | Words | Effect |
| --- | --- | --- |
| 12:22 UTC | "غير الخط و كمل / غير اسم الحزمة زي المقترح منك و دلوقتي تمت الموافقة ممكن تبدا ف الخطة" | P2 and the plan approved. **Superseded four minutes later.** |
| 12:26 UTC | "This decision is not approval to begin production implementation. Wait for my explicit approval." | Production on hold. No product code was written between the two messages. |
| 20:32 UTC | "كمل تمام" | Direction of Haly Teal accepted from the first picture. Not an approval of the finished theme. |

## Approval by the owner

| Decision | Owner's words | Revision named | Date and place |
| --- | --- | --- | --- |
| O-1 Haly design | | | |
| O-2 Look of Haly White | | | |
| O-3 Default theme | | | |
| O-4 Product page | | | |
| O-5 Start of production, G1 | | | |
| O-6 Design Freeze | | | |
| O-7 Release | | | |
