# Handoff

2026-12-23. For whoever continues this work.

## Where things stand

Research, previews and the plan are finished as far as they can go without the owner. **No design is approved, production is on hold, and no product code exists.** After preview P3 the owner asked for an audit and more themes, so P3 is neither approved nor rejected. The newest preview is `study/v1/haly-theme/`: six themes, the red logo, a new header and side menu, and the product page in two layouts. All of it is on GitHub `main` since `fc778ee`; the official logo files came with `a13cef1`.

## Counts

- 61 planned tasks: 44 before G1 and 17 after it. The later ones are split into 54 detailed tasks.
- 172 components: 126 core, 40 advanced, 6 deferred.
- 74 audit findings: 44 Verified, 5 Partially resolved, 5 Pending production verification, 1 Deferred, 19 Accepted difference.
- Six themes. 2,136 values of the three blue themes and high contrast are locked.

## The previews

| Folder | What it is | Change it? |
| --- | --- | --- |
| `preview/` | P3, three blue themes | No, it is the unchanged starting point |
| `white-proposal/` | Audit result, Haly White, checks, rules, baselines | No, dated record of 2026-12-22 |
| `pilot-product-page/` | Product page in two layouts, on the Haly White app | No |
| `haly-theme/` | Newest: the pilot plus Haly themes, logo and shell. `sh build.sh` builds it | Yes, for PV-18, after O-1 |

Each one builds on the one before it.

## Read in this order

1. approval-checklist.md: what the owner decides.
2. task-backlog.md: all tasks, their order and the open findings. It replaces the roadmap in `white-proposal/docs/03-implementation-roadmap.md` where they differ.
3. themes.md, then `white-proposal/docs/05-design-system-rules.md`.
4. progress-log.md: what happened and what changed.
5. architecture-proposal.md, arabic-rtl-standard.md, security-plan.md and quality-plan.md: the rules for building.
6. component-specs/README.md, with its changes after P3, and design-tokens.md: what to build.

## Next step

1. The owner decides O-1, the Haly design.
2. PV-18: final preview with the official logo files, then pictures and speed of all six themes.
3. The owner decides O-5 and names that revision. Copy the exact words into approval-checklist.md and set RV-03 to Approved.
4. Start with IM-01.1, then IM-01.5, the checks and baselines. Tokens and the server host follow.

If changes are requested, change the newest preview, give it a new revision, test again and update approval-checklist.md.

## Rules that stay

- Work directly on `main`. The owner does not want extra branches.
- No push, release, deployment or DNS change without the owner's request.
- Never add reference pictures. This repository is public; `study/v1/Haly/` is ignored by git for that reason.
- Theme ids and locked values do not change. Components never name a theme.
- The logo keeps its red box in every design.
- A merge or a passing test is not an approval, and one approval never answers another.
- The package is called Lozema.Bridge, although STRUCTURE.md still says Lozema.Serenity.
- Owner-written prompts and the files in `logo/` are not edited.
- Arabic first in every deliverable.

## Known problems

- Opening a component page directly by its address writes the script error `LZ.ownRadios is not a function`. Planned in PV-18.
- Two sample texts in the preview library name Serenity. Planned in PV-18 and checked again in QA-05.
- Only Chromium was tested. Safari, Firefox, Windows, real phones and screen readers are planned in QA-02.1.
