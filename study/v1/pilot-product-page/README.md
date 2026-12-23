# Product page pilot

One product form in two layouts, for the owner's evaluation. Not approved, not for production.

- `docs/REPORT.md`: results, limits, way back and open decisions. `docs/AUDIT.md`: the state before.
- `sh build.sh` builds `app/` from `base-app/` (the White proposal, untouched) and `src/`. Open `app/index.html` through any local web server.
- `sh tests/run.sh` runs every check. It needs Playwright, and `AXE` set to `axe.min.js`.
- `node tests/product-compare.mjs shots`, then `measure`, then `python3 compare/build.py` rebuild the comparison.
