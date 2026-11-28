#!/usr/bin/env bash
# Rebuilds the self-hosted fonts in src/assets/fonts/.
#
# Type system (all SIL OFL 1.1):
#   · Manrope  — headings/display. Variable 200–800, subset to the site's characters.
#   · Inter    — body, UI, labels. Variable 100–900 (optical size fixed at 14),
#                subset to the site's characters incl. ✓ ★ ◆ ❖ ⚠.
#   · IBM Plex Mono — figures & technical metrics. IBM's official split files are
#                copied UNMODIFIED, because "Plex" is a Reserved Font Name.
# Subsets keep kerning, ligatures, tabular figures, case forms, fractions and
# sub/superscripts.
#
# Requirements: python3 -m pip install fonttools brotli ; npm ; curl
# Usage: scripts/subset-fonts.sh
set -euo pipefail
OUT="$(cd "$(dirname "$0")/.." && pwd)/src/assets/fonts"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"

npm pack inter-ui@4.1.1 @ibm/plex-mono@2.5.0 --silent >/dev/null
for t in *.tgz; do mkdir -p "${t%.tgz}" && tar xzf "$t" -C "${t%.tgz}"; done
curl -fsSL -o Manrope.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/Manrope%5Bwght%5D.ttf"

U="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2002-200B,U+2010-2027,U+2030,U+2032-2033,U+2039-203A,U+2044,U+2070-2079,U+2080-2089,U+20AC,U+20B9,U+2122,U+2190-2195,U+2212,U+2215,U+2248,U+2260,U+2264-2265,U+25B2,U+25CF,U+25C6,U+2605,U+2713,U+2756,U+26A0"
F="kern,liga,clig,calt,ccmp,locl,mark,mkmk,tnum,pnum,lnum,case,frac,numr,dnom,sups,subs,sinf,zero"

python3 -c "
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
f = TTFont('inter-ui-4.1.1/package/variable/InterVariable.woff2', recalcTimestamp=False)
i = instancer.instantiateVariableFont(f, {'opsz': 14}); i.flavor = None
i.recalcTimestamp = False; i.save('Inter-opsz14.ttf')  # keep upstream timestamp → reproducible"

pyftsubset Inter-opsz14.ttf --unicodes="$U" --layout-features="$F" --name-IDs='*' --flavor=woff2 --output-file="$OUT/inter-variable.woff2"
pyftsubset Manrope.ttf      --unicodes="$U" --layout-features="$F" --name-IDs='*' --flavor=woff2 --output-file="$OUT/manrope-variable.woff2"

P="ibm-plex-mono-2.5.0/package/fonts/split/woff2"
for w in Regular SemiBold; do for part in Latin1 Latin2 Pi; do
  cp "$P/IBMPlexMono-$w-$part.woff2" "$OUT/"
done; done
ls -la "$OUT"
