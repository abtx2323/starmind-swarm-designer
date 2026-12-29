# Audit log: issue #2, vendored three.js and Earth texture

- **Target issue:** abtx2323/starmind-swarm-designer #2, "main de5b7e0 likely doesn't render: placeholder three.min.js, missing texture, CSP hash mismatch"
- **Branch:** `fix/issue-2-starmind-vendor-assets`, created from main `1622bbad300cfd6b01a6f710f335194338e9f4a6`
- **Date:** 2026-12-29 (CT)
- **Base branch for the PR:** `test` (at `1622bbad300cfd6b01a6f710f335194338e9f4a6`, same as main)

## Problem

- `vendor/three.min.js` was a 147-byte placeholder, so `node --check` failed with `SyntaxError: Invalid or unexpected token`.
- `textures/earth-blue-marble.jpg`, which `index.html` loads, was missing.
- `SECURITY.md` line 15 said Three.js, OrbitControls and the Earth texture "are served from this repository", which was not true.
- `scripts/vendor.sh` downloaded files without checking them.
- The CSP hash already matched the inline script (fixed earlier by PR #3).

## Assets

| File | Version | Source committed from | Size | sha256 |
| --- | --- | --- | --- | --- |
| `vendor/three.min.js` | Three.js r128 (three@0.128.0), global/UMD `build/three.min.js` | npm registry tarball `https://registry.npmjs.org/three/-/three-0.128.0.tgz` | 603,445 bytes | `9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2` |
| `textures/earth-blue-marble.jpg` | three-globe@2.31.1 `example/img/earth-blue-marble.jpg` (4096x2048 JPEG) | npm registry tarball `https://registry.npmjs.org/three-globe/-/three-globe-2.31.1.tgz` | 1,461,877 bytes | `228deba2e4b600146bdcb6cfa359b8ead6aacc2b1c13550a29cd82824cfa1c01` |
| `vendor/OrbitControls.js` | committed copy, unchanged | already in the repo | 25,695 bytes | `992f6127a21243bc1e4ff787a74ccc86a7527bee47f2e8f97d2069d7b482994d` |

- The three.js file is byte-identical to the sources `scripts/vendor.sh` named before: `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` and `https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js` (same sha256).
- The texture is byte-identical to the source `scripts/vendor.sh` named before: `https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg` (same sha256).
- **Compatibility:** `index.html` loads classic `<script src>` tags and uses the `THREE` global, and `vendor/OrbitControls.js` is a global IIFE that reads `THREE.*` and sets `THREE.OrbitControls`. The r128 `build/three.min.js` is the global build that defines `window.THREE`, so it fits. The versions `vendor.sh` pins (r128 / 0.128.0) do not conflict, so r128 was kept. Note: the committed `vendor/OrbitControls.js` is not byte-identical to three@0.128.0's `examples/js/controls/OrbitControls.js`. It is a later global OrbitControls (pointer-events based, with `touchAction = 'none'`) that was reformatted. It uses only `THREE.EventDispatcher`, `MOUSE`, `TOUCH`, `Quaternion`, `Spherical`, `Vector2` and `Vector3`, all present in r128, and the headless render below works with r128. Because of this difference, `vendor.sh` no longer downloads OrbitControls (which would have overwritten the committed copy with the r128 file). It only verifies its checksum.
- **Licenses:** three.js is MIT. Its header is kept at the top of `vendor/three.min.js`, and the full license is in `vendor/LICENSE-three.txt`. The Earth texture comes from the three-globe package and is derived from NASA Blue Marble imagery, which is public domain. Credit: NASA. This is noted in `README.md` and `textures/README.md`.

## Phase 1: RED

`scripts/check-assets.mjs` was written first and run on the unmodified tree (main 1622bba plus only the new check script):

```
$ node scripts/check-assets.mjs
ok:   vendor/OrbitControls.js is real JavaScript and parses
FAIL: vendor/three.min.js is a placeholder (147 bytes), not the real library
FAIL: vendor/SHA256SUMS is missing
FAIL: index.html references textures/earth-blue-marble.jpg, which is missing from the repo
ok:   index.html reference vendor/OrbitControls.js exists
ok:   index.html reference vendor/three.min.js exists
ok:   inline script #1 hash sha256-hosOUpOsYSTfMvS9pDIGKUmBsPWLrgWUhWk1V0kwa3I= is allowed by the CSP

4 passed, 3 failed
AssertionError: asset check failed with 3 problem(s)
exit=1
```

The check failed (exit 1) on the placeholder `vendor/three.min.js` and the missing `textures/earth-blue-marble.jpg`, and also reported the missing checksums file.

## Phase 2: GREEN

After vendoring the real files, adding `vendor/SHA256SUMS`, and updating `scripts/vendor.sh`, `SECURITY.md` and `README.md`:

```
$ node scripts/check-assets.mjs
ok:   vendor/OrbitControls.js is real JavaScript and parses
ok:   vendor/three.min.js is real JavaScript and parses
ok:   vendor/three.min.js sha256 matches vendor/SHA256SUMS
ok:   vendor/OrbitControls.js sha256 matches vendor/SHA256SUMS
ok:   textures/earth-blue-marble.jpg sha256 matches vendor/SHA256SUMS
ok:   index.html reference textures/earth-blue-marble.jpg exists
ok:   index.html reference vendor/OrbitControls.js exists
ok:   index.html reference vendor/three.min.js exists
ok:   inline script #1 hash sha256-hosOUpOsYSTfMvS9pDIGKUmBsPWLrgWUhWk1V0kwa3I= is allowed by the CSP

9 passed, 0 failed
All asset checks passed.
exit=0
```

- `node --check vendor/three.min.js`: OK (exit 0).
- Inline script hash: `sha256-hosOUpOsYSTfMvS9pDIGKUmBsPWLrgWUhWk1V0kwa3I=`. The CSP `script-src` lists `sha256-hosOUpOsYSTfMvS9pDIGKUmBsPWLrgWUhWk1V0kwa3I=`. They match. `index.html` was not changed.
- Local serve (`python3 -m http.server`) with curl:

```
/ 200 28328 text/html
/index.html 200 28328 text/html
/vendor/three.min.js 200 603445 text/javascript
/vendor/OrbitControls.js 200 25695 text/javascript
/textures/earth-blue-marble.jpg 200 1461877 image/jpeg
```

- Headless Chrome render of the fixed tree: the 3D scene renders (textured Earth, atmosphere, starfield, satellites and laser mesh). The browser requested `vendor/three.min.js`, `vendor/OrbitControls.js` and `textures/earth-blue-marble.jpg`, all 200, with no CSP violations. The same render of base 1622bba shows the UI but a blank canvas. (The only 404 is `/favicon.ico`, which the page does not reference.)

Negative checks on throwaway copies (not committed):

- Placeholder put back in `vendor/three.min.js`: `FAIL: vendor/three.min.js is a placeholder (18 bytes), not the real library`, exit 1.
- One byte appended to the texture: `FAIL: textures/earth-blue-marble.jpg sha256 mismatch`, exit 1.
- CSP hash altered: `FAIL: inline script #1 hash sha256-hosOUpOsYSTfMvS9pDIGKUmBsPWLrgWUhWk1V0kwa3I= is not in the CSP`, exit 1.
- `scripts/vendor.sh` with a wrong expected checksum: `ERROR: vendor/three.min.js sha256 mismatch`, exit 1, and the committed file was left unchanged.

## Phase 3: full suite

The repo has no package.json, no test suite and no CI workflows. Every available check was run:

```
$ node scripts/check-assets.mjs
ok:   vendor/OrbitControls.js is real JavaScript and parses
ok:   vendor/three.min.js is real JavaScript and parses
ok:   vendor/three.min.js sha256 matches vendor/SHA256SUMS
ok:   vendor/OrbitControls.js sha256 matches vendor/SHA256SUMS
ok:   textures/earth-blue-marble.jpg sha256 matches vendor/SHA256SUMS
ok:   index.html reference textures/earth-blue-marble.jpg exists
ok:   index.html reference vendor/OrbitControls.js exists
ok:   index.html reference vendor/three.min.js exists
ok:   inline script #1 hash sha256-hosOUpOsYSTfMvS9pDIGKUmBsPWLrgWUhWk1V0kwa3I= is allowed by the CSP

9 passed, 0 failed
All asset checks passed.
exit=0
node --check vendor/three.min.js: OK
node --check vendor/OrbitControls.js: OK
node --check scripts/check-assets.mjs: OK
$ bash -n scripts/vendor.sh
bash -n scripts/vendor.sh: OK
$ bash scripts/vendor.sh
Downloading Three.js 0.128.0 (r128) from the npm registry...
OK: vendor/three.min.js sha256 9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2
Downloading Earth texture (three-globe 2.31.1) from the npm registry...
OK: textures/earth-blue-marble.jpg sha256 228deba2e4b600146bdcb6cfa359b8ead6aacc2b1c13550a29cd82824cfa1c01
Verifying committed OrbitControls...
OK: vendor/OrbitControls.js sha256 992f6127a21243bc1e4ff787a74ccc86a7527bee47f2e8f97d2069d7b482994d
Done. Serve with: python3 -m http.server 8080
exit=0
$ sha256sum -c (from repo root)
vendor/three.min.js: OK
vendor/OrbitControls.js: OK
textures/earth-blue-marble.jpg: OK
```

Result: all checks pass. No linter is configured.

## Changes

- `vendor/three.min.js`: real Three.js r128 global build (replaces the placeholder).
- `textures/earth-blue-marble.jpg`: added. `textures/README.md`: added (source and NASA attribution).
- `vendor/SHA256SUMS`: added.
- `vendor/LICENSE-three.txt`: added (three.js MIT license).
- `scripts/vendor.sh`: downloads the same pinned versions from the npm registry tarballs, verifies sha256 against `vendor/SHA256SUMS` and fails on mismatch before copying anything into place. It verifies `vendor/OrbitControls.js` instead of re-downloading it.
- `scripts/check-assets.mjs`: new check, run with `node scripts/check-assets.mjs`.
- `SECURITY.md`: line 15 now says the three assets are committed and served from the repo, and describes the checksum verification and the check script.
- `README.md`: Vendored Assets section lists versions, license and attribution, and documents `./scripts/vendor.sh` and `node scripts/check-assets.mjs`.
- `index.html`: unchanged, so the CSP hash is unchanged.

No package.json was added. No CI/CD, workflow or root config files exist or were touched. Wiring `node scripts/check-assets.mjs` into CI is left for Anthony to decide.

## Delivery

- Commit message: `fix: resolve issue #2 with audit log`
- Pushed only to `origin/fix/issue-2-starmind-vendor-assets`.
- One draft PR into `test`, titled `[Fix] #2: Vendor real three.js and Earth texture with checksum check`, with `Resolves #2` in the body. It is left as a draft; nothing is merged or marked ready.
