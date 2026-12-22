# Handoff

2026-12-22. For whoever continues this work.

## Where things stand

Research, specifications, the HTML preview and the build plan are finished by Claude and wait for Husam's review. Work stops at gate G1. No product code exists. The study results and the preview were committed and pushed to the branch `study/v1-research-and-preview` at the owner's request. `main` is unchanged.

## Counts

- 45 planned tasks: 30 before G1 and 15 after it. The later ones are split into 42 detailed tasks.
- 172 components: 126 core, 40 advanced, 6 deferred.
- Decisions on source: 103 build, 64 adapt, 5 reuse.
- Preview: 150 components interactive, 9 shown in a page, 13 specification only.

## Read in this order

1. approval-checklist.md: what the owner decides.
2. progress-log.md: what happened and what changed.
3. task-backlog.md: all tasks.
4. architecture-proposal.md, arabic-rtl-standard.md and security-plan.md: the rules for building.
5. component-specs/README.md and design-tokens.md: what to build.

## Next step

- **If changes are requested:** change the preview, give it a new revision, test again and update approval-checklist.md.
- **If approved in writing:** copy the exact words into approval-checklist.md, set RV-03 to Approved, and start with IM-01.1 and AD-01.1.

## Rules that stay

- No push, release, deployment or DNS change without the owner's request.
- Private reference pictures stay outside this repository.
- Owner-written prompts are not edited.
- Arabic first in every deliverable.
