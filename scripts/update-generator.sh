#!/usr/bin/env bash
# Aktualizuje vendorowany generator MF: klonuje upstream, buduje go i kopiuje
# świeży dist do vendor/generator/. Dzięki temu nasze dodatki (API + web component)
# pozostają CIENKĄ warstwą nad NIETKNIĘTYM upstreamem — aktualizacja to jedno polecenie.
#
# Użycie:  npm run update:generator [ref]
#   ref — tag/branch/commit upstreamu (domyślnie domyślna gałąź).
set -euo pipefail

REPO="https://github.com/CIRFMF/ksef-pdf-generator.git"
REF="${1:-}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "→ Klonowanie $REPO ${REF:+($REF)}"
git clone --depth 1 ${REF:+--branch "$REF"} "$REPO" "$TMP/src"

echo "→ Build upstreamu"
( cd "$TMP/src" && npm install --no-audit --no-fund && npm run build )

UPSTREAM_VERSION="$(node -p "require('$TMP/src/package.json').version")"

echo "→ Kopiowanie dist → vendor/generator"
rm -rf "$ROOT/vendor/generator"
mkdir -p "$ROOT/vendor/generator"
cp -R "$TMP/src/dist/." "$ROOT/vendor/generator/"

# Odtwórz package.json vendoringu (cp dist go nie zawiera).
cat > "$ROOT/vendor/generator/package.json" <<EOF
{
  "name": "@akmf/ksef-fe-invoice-converter",
  "version": "$UPSTREAM_VERSION",
  "description": "Vendored build of CIRFMF/ksef-pdf-generator. Do not edit — regenerate via scripts/update-generator.sh.",
  "license": "MIT",
  "type": "module",
  "main": "./ksef-fe-invoice-converter.umd.cjs",
  "module": "./ksef-fe-invoice-converter.js",
  "types": "./index.d.ts",
  "exports": {
    ".": {
      "types": "./index.d.ts",
      "import": "./ksef-fe-invoice-converter.js",
      "require": "./ksef-fe-invoice-converter.umd.cjs"
    }
  }
}
EOF

echo "✓ Zaktualizowano vendor/generator do wersji $UPSTREAM_VERSION"
echo "  Pamiętaj o przebudowaniu biblioteki:  npm run build"
