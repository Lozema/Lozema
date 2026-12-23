# Lozema White, final preparation package

Status on 22 December 2026. Nothing is approved: not the visual proposal, not production, not the Design Freeze, not White as the default. Nothing was changed in the repository, in preview P3 or in production.

Start with `docs/06-readiness-report.md`.

**In this repository** the private comparison (`side-by-side.html`, `private-side-by-side/`), the 796 baseline pictures, the logs and `MANIFEST.json` are left out. The private images show a commercial product and must never be added. The documents still name these files. The White theme is now shown as Haly White; its id stays `lozema-white`.

| Path | What it is |
|---|---|
| `docs/01-findings-matrix.md`, `.csv`, `.json` | All 74 findings with their status, checks and roadmap step |
| `docs/02-token-specification.md`, `02-tokens-lozema-white.json` | Values of Lozema White |
| `docs/03-implementation-roadmap.md` | Steps, parallel work, file owners, four approvals |
| `docs/04-testing-strategy.md` | Tests, visual baseline, speed before and after |
| `docs/05-design-system-rules.md` | Rules for every page, and what is still open |
| `docs/06-readiness-report.md` | The final report |
| `docs/07-font-verification.md` | Fonts that are really drawn |
| `app/` | The interactive proposal, made by `sh generators/build.sh`. The same files are in `../pilot-product-page/base-app/`. Run `python3 -m http.server` inside it, then open the address it prints |
| `source-p3/` | Link to `../pilot-product-page/source-p3/`, an untouched copy of preview P3, the “before” of every comparison |
| `generators/` | `sh generators/build.sh` builds `app/`. `matrix.py`, `docs.py` and `side-by-side.py` write the documents |
| `tests/` | All test scripts, the frozen Azure list, the style allowance and the speed limits |
| `results/` | Raw results, one summary and the log of each run |
| `plan/` | Roadmap, build tasks and the four approvals as data |
| `ci/` | Template for automatic checks on every change. Not installed |

