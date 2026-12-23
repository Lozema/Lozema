# Haly themes

Haly Teal (`haly`), a color theme for the Lozema preview: brown-gray header (#47423e, chosen by the owner; the measured one is #002f36), teal actions, white cards. Sizes, corners, shadows, fonts and layout are those of Haly White, except the header and side menu changes below, which the owner asked for in every theme.

- `sh build.sh` builds `app/` from the product page pilot next door plus this theme. The pilot's own files are never edited.
- `src/haly.tokens.py` is the only place where the colors are written: primitives, semantic tokens, component tokens.
- `src/logo.svg` and `src/logo-mark.svg` are the owner's logo, traced from the picture supplied on 2026-12-22. Every theme in this preview shows it in white on its own red box, #e31f01, as tall as the header; phones and tablets, up to 1199px, show the L alone. The pilot's own files keep the placeholder.
- `src/logo-motion.png` is the owner's logo animation (`src/logo-motion.py` makes it from the GIF). It plays once when the preview opens, after signing in and when the pointer comes to the logo; small screens show the part up to the L. It never loops, and it is off for people who asked for less motion.
- The header has a back arrow before the logo. It returns to the previous page of this visit, or to the dashboard when there is none.
- The side menu is 240px wide in Arabic and 264 in English, instead of 322. Two arrows at the foot of the icon rail close it and open it again; the choice is saved. The header stays on screen while the page scrolls.
- Every theme is shown under the Haly name: Haly Teal `haly`, Haly Red `haly-red`, Haly White `lozema-white`, Haly Blue `azure-accessible`, Haly Blue Classic `azure-classic`, Haly Blue Dark `azure-dark`. Only the shown names changed, not the ids or the values.
- `src/haly-red.tokens.py` is Haly Red: a copy of Haly with the Ornev app colors given by the owner. It holds only what differs. `haly-red.tokens.json` lists every value and what is kept from Haly.
- `haly.tokens.json` holds the same tokens as data. It is written by the build.
- `AXE=axe.min.js sh tests/run.sh [rules|sizes|red|a11y|pages|product]` runs the checks. Results are in `results/`.

Haly Teal is the default here only. The product default is still Haly Blue (`azure-accessible`). A saved choice always wins.

To remove it, delete this folder. No other code in the repository refers to it, only the plan in `study/v1/results/`.

Status: waiting for the owner's review. On `main` since `fc778ee`; the merge is not an approval. Not in production.
