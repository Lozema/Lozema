#!/bin/sh
# All checks of the Haly theme. Needs Playwright, and AXE set to axe.min.js.   sh tests/run.sh [rules|sizes|red|a11y|pages|product]
cd "$(dirname "$0")/.." || exit 1; mkdir -p results/logs; L=results/logs; bad=0
go() { n=$1; shift; node "$@" > "$L/$n.txt" 2>&1 & pids="$pids $!"; }
done_() { for p in $pids; do wait "$p" || bad=1; done; pids=""; }
g=${1:-all}; is() { [ "$g" = all ] || [ "$g" = "$1" ]; }
is rules && { go azure-lock tests/azure-lock.mjs; go contrast tests/haly.mjs contrast; go contrast-red tests/haly.mjs contrast haly-red; go choice tests/haly.mjs choice; go leak tests/haly.mjs leak; go back tests/back.mjs; go nav tests/nav.mjs; go logo tests/logo.mjs; done_; go pixels-ar tests/pixels.mjs ar; go pixels-en tests/pixels.mjs en; done_; }
is sizes && { go geometry-ar tests/geometry.mjs ar; go geometry-en tests/geometry.mjs en; go geometry-selftest tests/geometry.mjs ar selftest; done_; go layers-ar tests/geometry.mjs ar layers; go layers-en tests/geometry.mjs en layers; done_; }
is red && { export THEME=haly-red; for l in ar en; do go red-geometry-$l tests/geometry.mjs $l; go red-a11y-$l-1440 tests/a11y.mjs haly-red $l 1440; done; done_; for l in ar en; do go red-layers-$l tests/geometry.mjs $l layers; go red-a11y-$l-small tests/a11y.mjs haly-red $l 390; done; done_; for l in ar en; do go red-a11y-$l-1024 tests/a11y.mjs haly-red $l 1024; go red-responsive-$l tests/responsive.mjs haly-red $l; done; done_; unset THEME; }
is a11y && { for l in ar en; do go a11y-$l-1440 tests/a11y.mjs haly $l 1440; go a11y-$l-small tests/a11y.mjs haly $l 390; done; done_; for l in ar en; do go a11y-$l-1024 tests/a11y.mjs haly $l 1024; done; done_; }
is pages && { for l in ar en; do go responsive-$l tests/responsive.mjs haly $l; done; done_; }
is product && { for y in classic tabbed; do for l in ar en; do go scenarios-$y-$l tests/product-scenarios.mjs $y $l; done; done; done_; for y in classic tabbed; do for l in ar en; do go product-a11y-$y-$l tests/product-a11y.mjs $y $l; done; done; done_; }
grep -h "^FAIL" $L/*.txt | cut -c1-300; tail -qn1 $L/*.txt; exit $bad
