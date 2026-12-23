# Handoff

2026-12-22. For whoever continues this work.

## Where things stand

The owner approved P2 at 12:22 UTC, then put production on hold at 12:26 UTC and asked for three themes. Revision P3 has them: Lozema Azure Classic, Accessible (default) and Dark. P3 and the start of production wait for Husam's written approval. Work stops at gate G1. No product code exists. P1 is on GitHub `main`. P3 is saved in the local repository and is not pushed, because the owner has not asked for it.

## Counts

- 50 planned tasks: 34 before G1 and 16 after it. The later ones are split into 43 detailed tasks.
- 172 components: 126 core, 40 advanced, 6 deferred.
- Decisions on source: 103 build, 64 adapt, 5 reuse.
- Preview: 150 components interactive, 9 shown in a page, 13 specification only.

## Read in this order

1. approval-checklist.md: what the owner decides.
2. themes.md: the three themes and every color change. color-inventory.md has the reference values.
3. progress-log.md: what happened and what changed.
4. task-backlog.md: all tasks and the branding policy.
5. architecture-proposal.md, arabic-rtl-standard.md and security-plan.md: the rules for building.
6. component-specs/README.md and design-tokens.md: what to build.

## Next step

- **If changes are requested:** change the preview, give it a new revision, test again and update approval-checklist.md.
- **If approved in writing:** copy the exact words into approval-checklist.md, set RV-03 to Approved, and start with IM-01.1 and AD-01.1.

## Rules that stay

- Work directly on `main`. The owner does not want extra branches.
- No push, release, deployment or DNS change without the owner's request.
- No own brand colors before the preview is approved.
- Components never name a theme; themes change token values only.
- The package is called Lozema.Bridge, although STRUCTURE.md still says Lozema.Serenity.
- Private reference pictures stay outside this repository.
- Owner-written prompts are not edited.
- Arabic first in every deliverable.
