# Haly theme

A color theme for the Lozema preview: brown-gray header (#47423e, chosen by the owner; the measured one is #002f36), teal actions, white cards. Colors and the logo only. Sizes, corners, shadows, fonts and layout are those of Lozema White.

- `sh build.sh` builds `app/` from the product page pilot next door plus this theme. The pilot's own files are never edited.
- `src/haly.tokens.py` is the only place where the colors are written: primitives, semantic tokens, component tokens.
- `src/logo.svg` and `src/logo-mark.svg` are the owner's logo, traced from the picture supplied on 2026-12-22. Every theme in this preview shows it in white on its own red box, #e31f01, as tall as the header; phones and tablets, up to 1199px, show the L alone. The pilot's own files keep the placeholder.
- The header has a back arrow before the logo. It returns to the previous page of this visit, or to the dashboard when there is none.
- `src/haly-red.tokens.py` is Haly Red: a copy of Haly with the Ornev app colors given by the owner. It holds only what differs. `haly-red.tokens.json` lists every value and what is kept from Haly.
- `haly.tokens.json` holds the same tokens as data. It is written by the build.
- `AXE=axe.min.js sh tests/run.sh [rules|sizes|red|a11y|pages|product]` runs the checks. Results are in `results/`.

Haly is the default here only. The product default is still Lozema Azure Accessible. A saved choice always wins.

To remove it, delete this folder. Nothing else in the repository refers to it.

Status: waiting for the owner's review. Not merged, not in production.
