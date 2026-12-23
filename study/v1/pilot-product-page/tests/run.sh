#!/bin/sh
# All checks of the product page pilot, in groups. Needs Playwright, and AXE set to axe.min.js.   sh tests/run.sh [group]
cd "$(dirname "$0")/.." || exit 1; mkdir -p results/logs; L=results/logs; bad=0
go() { n=$1; shift; node "$@" > "$L/$n.txt" 2>&1 & pids="$pids $!"; }
done_() { for p in $pids; do wait "$p" || bad=1; done; pids=""; }
g=${1:-all}; is() { [ "$g" = all ] || [ "$g" = "$1" ]; }
is rules && { go design-lint tests/design-lint.mjs --self-test; go azure-lock tests/azure-lock.mjs; go files tests/product-protection.mjs files; go classic tests/product-protection.mjs classic; go rollback tests/product-protection.mjs rollback; done_; }
is scenarios && { for l in classic tabbed; do go scenarios-$l-ar tests/product-scenarios.mjs $l ar; go scenarios-$l-en tests/product-scenarios.mjs $l en; done_; done; go selftest tests/product-selftest.mjs; done_; }
is sizes && { for l in classic tabbed; do for g2 in ar en; do go sizes-$l-$g2 tests/product-responsive.mjs $l $g2; done; done; done_; }
is a11y && { for l in classic tabbed; do for g2 in ar en; do go a11y-$l-$g2 tests/product-a11y.mjs $l $g2; done; done; done_; }
is pages1 && { go pages-white tests/product-protection.mjs pages lozema-white; go pages-classic tests/product-protection.mjs pages azure-classic; done_; }
is pages2 && { go pages-accessible tests/product-protection.mjs pages azure-accessible; go pages-dark tests/product-protection.mjs pages azure-dark; done_; }
grep -h "^FAIL" $L/*.txt | cut -c1-300; tail -qn1 $L/*.txt; exit $bad
