# Starmind Swarm Designer

Interactive 3D designer for orbital AI compute constellations, inspired by SpaceX's Starmind concept.

Design satellite swarms that operate in tight clusters linked by high-bandwidth laser interconnects for coherent in-orbit compute.

## Live Demo

Open `index.html` directly in any modern browser, or enable GitHub Pages (Settings → Pages → Deploy from branch `main` / root).

## Features

- Full 3D Earth with atmosphere and starfield (local Blue Marble texture)
- Configurable orbital planes, satellites per plane, cluster size, altitude, and inclination
- Dynamic laser mesh visualization with animated data packets (star topology + ring + sparse inter-cluster links)
- Live metrics (total satellites, clusters, estimated PFLOPS)
- Starmind Mode preset, Randomize, and Export Config (JSON)
- Orbit controls (drag to rotate, scroll to zoom)
- **Zero external CDN dependencies** — Three.js and OrbitControls are vendored in `/vendor/`

## Security

This is a pure client-side static page with no backend or user data.

- Content Security Policy (CSP) meta tag restricts script and image sources to `'self'` + exact SHA-256 hash of the inline script
- No external script or image CDNs
- No secrets, no dynamic code execution, no external API calls that transmit data

**After editing the inline `<script>` in `index.html`**, update its hash in the CSP `script-src`, or the browser will block it and the page will load blank. This prints the new value:

```sh
node -e "const s=require('fs').readFileSync('index.html','utf8').match(/<script>([\\s\\S]*?)<\\/script>/)[1];console.log(\"'sha256-\"+require('crypto').createHash('sha256').update(s).digest('base64')+\"'\")"
```

## Background

SpaceX has described Starmind as clusters of approximately 10 satellites linked by ~10 Tbps lasers so they can act as coherent compute units in orbit. This tool makes that idea tangible and editable.

## How to Run

```bash
open index.html
```

Or serve locally:

```bash
python3 -m http.server 8080
```

## Vendored Assets

- `vendor/three.min.js` — Three.js r128 (three@0.128.0 `build/three.min.js`, global build, MIT; license in `vendor/LICENSE-three.txt`)
- `vendor/OrbitControls.js` — OrbitControls, global build that attaches `THREE.OrbitControls`
- `textures/earth-blue-marble.jpg` — Earth texture from the three-globe 2.31.1 package (`example/img/earth-blue-marble.jpg`), derived from NASA Blue Marble imagery, which is public domain. Credit: NASA.
- `vendor/SHA256SUMS` — SHA-256 checksums of the three files above

To re-download the pinned Three.js and Earth texture and verify their checksums:

```bash
./scripts/vendor.sh
```

To check that every vendored file and referenced asset is present, real, and matches its checksum, and that the CSP hash matches the inline script:

```bash
node scripts/check-assets.mjs
```

## Extending It

Single self-contained HTML file using Three.js. Natural next improvements:

- Proper day/night terminator and city lights
- Real TLE propagation (SGP4)
- Ground coverage beams
- Named presets / load configs
- Higher-fidelity cluster topologies and performance scaling

## Related Projects

Other satellite visualization tools:

- [starlink-viz](https://github.com/juliensimon/starlink-viz) — real-time Starlink tracker
- [starmind-atlas](https://github.com/tz0127302-cell/starmind-atlas) — educational atlas of proposed Starmind shells

This project focuses on designing cluster topology and compute mesh rather than tracking real satellites.

---

Fork it, improve it, launch it.
