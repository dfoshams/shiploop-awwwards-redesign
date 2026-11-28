#!/usr/bin/env bash
# Rebuilds the self-hosted font subsets in src/assets/fonts/.
#
# The site uses Geist (text, headings) and Geist Mono (data, labels), both
# SIL OFL 1.1, subset to exactly the characters SHIPLOOP displays — Latin,
# punctuation, ₹ € £, sub/superscripts (CO₂), arrows and math symbols —
# keeping the full 100–900 weight axis and all OpenType features (tabular
# figures, fractions, case-sensitive forms). A 5-glyph symbol fallback
# (✓ ★ ◆ ❖ ⚠) is taken from Inter (also OFL 1.1).
#
# Requirements: python3 -m pip install fonttools brotli ; npm
# Usage: scripts/subset-fonts.sh
set -euo pipefail
OUT="$(cd "$(dirname "$0")/.." && pwd)/src/assets/fonts"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
npm pack geist@1.9.2 inter-ui@4.1.1 --silent >/dev/null
for t in *.tgz; do mkdir -p "${t%.tgz}" && tar xzf "$t" -C "${t%.tgz}"; done
G="$WORK/geist-1.9.2/package/dist/fonts"
I="$WORK/inter-ui-4.1.1/package/variable/InterVariable.woff2"
U="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2070-209F,U+20A0-20C0,U+2100-214F,U+2190-21FF,U+2200-22FF,U+25A0-25FF"
common=(--unicodes="$U" --layout-features='*' --name-IDs='*' --flavor=woff2)
pyftsubset "$G/geist-sans/Geist-Variable.ttf"          "${common[@]}" --output-file="$OUT/geist-variable.woff2"
pyftsubset "$G/geist-mono/GeistMono-Variable.ttf"      "${common[@]}" --output-file="$OUT/geist-mono-variable.woff2"
pyftsubset "$I" --unicodes="U+2713,U+2605,U+25C6,U+2756,U+26A0" --layout-features='' \
  --name-IDs='*' --flavor=woff2 --no-hinting --output-file="$OUT/inter-symbols.woff2"
ls -la "$OUT"
