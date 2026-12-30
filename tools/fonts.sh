#!/bin/sh
# Cuts the web fonts in src/assets/fonts down to the characters this site uses (all under the SIL Open Font License).
#
#   python3 -m venv .venv && .venv/bin/pip install fonttools brotli
#   npm install --prefix /tmp/fonts @fontsource-variable/archivo @fontsource-variable/noto-sans-gujarati
#   PATH=$PWD/.venv/bin:$PATH sh tools/fonts.sh /tmp/fonts/node_modules
#
# archivo-core holds every character on the main page. A character that is missing from it makes the browser fetch
# archivo-latin (100 kB) and lay the whole page out again. So add it here, and in tokens.css move it from the
# unicode-range of archivo-latin to that of archivo-core. It must not stand in both: a script that asks for a font by
# name would then load both files.
set -e
from="$1"
to="$(dirname "$0")/../src/assets/fonts"
limited="$(mktemp -d)/archivo.ttf"

fonttools varLib.instancer "$from/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2" wght=300:900 -o "$limited"
pyftsubset "$limited" --flavor=woff2 --output-file="$to/archivo-core.woff2" \
  --layout-features='kern,liga,tnum,lnum,case,ccmp,locl,mark,mkmk,frac' \
  --unicodes="U+0020-007E,U+00A0,U+00A9,U+00AB,U+00B0,U+00B1,U+00B7,U+00BB,U+00C9,U+00D7,U+00E9,U+00F7,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+2190-2193,U+2197,U+2212,U+20B9"
pyftsubset "$from/@fontsource-variable/noto-sans-gujarati/files/noto-sans-gujarati-gujarati-wght-normal.woff2" --flavor=woff2 \
  --output-file="$to/gujarati-label.woff2" --layout-features='*' --text="ગુજરાતી"
ls -l "$to"
