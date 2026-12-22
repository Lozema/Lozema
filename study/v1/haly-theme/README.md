# Haly theme

A color theme for the Lozema preview: dark teal header, teal actions, white cards. Colors only. Sizes, corners, shadows, fonts and layout are those of Lozema White.

- `sh build.sh` builds `app/` from the product page pilot next door plus this theme. The pilot's own files are never edited.
- `src/haly.tokens.py` is the only place where the colors are written: primitives, semantic tokens, component tokens.
- `haly.tokens.json` holds the same tokens as data. It is written by the build.
- `AXE=axe.min.js sh tests/run.sh [rules|sizes|a11y|pages|product]` runs the checks. Results are in `results/`.

Haly is the default here only. The product default is still Lozema Azure Accessible. A saved choice always wins.

To remove it, delete this folder. Nothing else in the repository refers to it.

Status: waiting for the owner's review. Not merged, not in production.
