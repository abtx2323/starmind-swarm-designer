# Security Policy

## Supported Versions

This is a static educational visualizer. The current main branch is supported.

## Reporting a Vulnerability

If you discover a security issue (e.g. XSS via future features, supply-chain risk from CDNs), please open a private security advisory or email the repo owner.

## Notes for this Project

- Static HTML/JS only — no backend, no secrets, no user data stored.
- Uses Content-Security-Policy to restrict script and image sources.
- No external CDNs are loaded at runtime. Three.js r128 (`vendor/three.min.js`), OrbitControls (`vendor/OrbitControls.js`) and the Earth texture (`textures/earth-blue-marble.jpg`) are committed to this repository and served from it.
- `scripts/vendor.sh` re-downloads the pinned Three.js 0.128.0 and three-globe 2.31.1 files from the npm registry and verifies their SHA-256 against `vendor/SHA256SUMS`, failing on any mismatch. It only verifies the committed `vendor/OrbitControls.js` and never overwrites it.
- `node scripts/check-assets.mjs` fails if a vendored script is a placeholder or does not parse, if a checksum does not match, if a local asset referenced by `index.html` is missing, or if the inline script's hash is not in the CSP.
- If the repository is public, do not commit any credentials, API keys, or private data.

## Recommended Settings

- Enable Dependabot alerts and security updates.
- Keep the repo private if you prefer limited visibility, or use branch protection on main.
- For GitHub Pages, the site is public by nature once enabled.
