#!/bin/sh
# Builds app/ from the untouched P3 copy in source-p3/. Needs only Python 3.
set -e; cd "$(dirname "$0")"
mkdir -p ../app; cp -R ../source-p3/. ../app/
python3 css.py; python3 js.py; python3 harden.py; python3 accept.py; python3 library.py
