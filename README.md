# Starmind Swarm Designer

Interactive 3D designer for orbital AI compute constellations, inspired by SpaceX's Starmind concept.

Design satellite swarms that operate in tight clusters linked by high-bandwidth laser interconnects for coherent in-orbit compute.

## Live Demo

Open `index.html` directly in any modern browser, or enable GitHub Pages (Settings → Pages → Deploy from branch `main` / root).

## Features

- Full 3D Earth with atmosphere and starfield
- Configurable orbital planes, satellites per plane, cluster size, altitude, and inclination
- Dynamic laser mesh visualization with animated data packets between satellites in each cluster
- Live metrics (total satellites, clusters, estimated PFLOPS)
- Starmind Mode preset, Randomize, and Export Config (JSON)
- Orbit controls (drag to rotate, scroll to zoom)

## Security

This is a pure client-side static page with no backend or user data.

- Content Security Policy (CSP) meta tag restricts script and image sources
- Subresource Integrity (SRI) hashes on all CDN scripts (Three.js + OrbitControls)
- No secrets, no dynamic code execution, no external API calls that transmit data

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
