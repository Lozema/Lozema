#!/bin/sh
# Builds app/ = the product page pilot, unchanged, plus the Haly theme. No file outside this folder is written, except the pilot's own ignored app/ folder.
set -e; cd "$(dirname "$0")"
(cd ../pilot-product-page && sh build.sh >/dev/null)
rm -rf app; cp -R ../pilot-product-page/app app
python3 src/build.py
