#!/usr/bin/env bash
# Re-downloads the pinned vendored assets and verifies their sha256 against vendor/SHA256SUMS.
# Any mismatch (or download error) aborts with a non-zero exit and leaves the committed file untouched.
#
#   vendor/three.min.js              three@0.128.0 (r128), build/three.min.js from the npm registry tarball.
#                                    Byte-identical to the cdnjs/jsdelivr r128 builds this script used before.
#   textures/earth-blue-marble.jpg   three-globe@2.31.1, example/img/earth-blue-marble.jpg from the npm registry tarball.
#                                    Byte-identical to the unpkg URL this script used before.
#   vendor/OrbitControls.js          NOT downloaded. The committed copy is a global (non-module) OrbitControls
#                                    that differs from the three@0.128.0 examples/js file, so it is only verified.
set -euo pipefail
cd "$(dirname "$0")/.."

THREE_VERSION="0.128.0"
GLOBE_VERSION="2.31.1"
THREE_TARBALL="https://registry.npmjs.org/three/-/three-${THREE_VERSION}.tgz"
GLOBE_TARBALL="https://registry.npmjs.org/three-globe/-/three-globe-${GLOBE_VERSION}.tgz"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

expected_sha() {
  awk -v f="$1" '$1 !~ /^#/ && $2 == f { print tolower($1) }' vendor/SHA256SUMS
}

verify() { # verify <file> <repo-relative-name>
  local file="$1" name="$2" want got
  want="$(expected_sha "$name")"
  got="$(sha256sum "$file" | awk '{print $1}')"
  if [ -z "$want" ]; then
    echo "ERROR: $name has no entry in vendor/SHA256SUMS" >&2
    return 1
  fi
  if [ "$want" != "$got" ]; then
    echo "ERROR: $name sha256 mismatch: expected $want, got $got" >&2
    return 1
  fi
  echo "OK: $name sha256 $got"
}

install_verified() { # install_verified <downloaded-file> <repo-relative-destination>
  verify "$1" "$2"
  mkdir -p "$(dirname "$2")"
  cp "$1" "$2"
}

echo "Downloading Three.js ${THREE_VERSION} (r128) from the npm registry..."
curl -fsSL -o "$tmp/three.tgz" "$THREE_TARBALL"
tar -xzf "$tmp/three.tgz" -C "$tmp" package/build/three.min.js
install_verified "$tmp/package/build/three.min.js" vendor/three.min.js
rm -rf "$tmp/package"

echo "Downloading Earth texture (three-globe ${GLOBE_VERSION}) from the npm registry..."
curl -fsSL -o "$tmp/globe.tgz" "$GLOBE_TARBALL"
tar -xzf "$tmp/globe.tgz" -C "$tmp" package/example/img/earth-blue-marble.jpg
install_verified "$tmp/package/example/img/earth-blue-marble.jpg" textures/earth-blue-marble.jpg

echo "Verifying committed OrbitControls..."
verify vendor/OrbitControls.js vendor/OrbitControls.js

echo "Done. Serve with: python3 -m http.server 8080"
