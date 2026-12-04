# Starmind Swarm Designer

Interactive 3D designer for orbital AI compute constellations, inspired by SpaceX's **Starmind** concept.

Design satellite swarms that operate in tight clusters linked by high-bandwidth laser interconnects for coherent in-orbit compute.

## Live Demo

Open `index.html` directly in any modern browser, or enable GitHub Pages on this repo to host it (Settings → Pages → Deploy from branch `main` / root).

## Features

- Full 3D Earth + atmosphere + starfield
- Configurable orbital planes, satellites per plane, cluster size, altitude, and inclination
- Dynamic laser mesh visualization between satellites in each compute cluster
- Live metrics (total sats, clusters, estimated PFLOPS)
- **Starmind Mode** preset and Randomize button
- Orbit controls (drag to rotate, scroll to zoom)

## Why This Exists

SpaceX has described Starmind as clusters of ~10 satellites linked by ~10 Tbps lasers so they can act as coherent compute units in orbit. This tool makes that idea tangible and editable for engineers, builders, and anyone curious about orbital AI.

## How to Run Locally

```bash
# Just open the file
open index.html
```

Or serve it:

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```

## Extending It

The code is a single self-contained HTML file using Three.js. Easy places to improve:

- Replace the simple Earth material with a proper day/night texture
- Add real TLE propagation (SGP4)
- Improve cluster topology (star vs mesh vs ring)
- Add ground station coverage beams
- Export constellation configs
- Scale to larger numbers with better instancing / LOD

## Related Projects

There are several excellent satellite visualizers out there:

- **[starlink-viz](https://github.com/juliensimon/starlink-viz)** — real-time Starlink tracker with SGP4, dish telemetry, and ISL routing
- **[starmind-atlas](https://github.com/tz0127302-cell/starmind-atlas)** — educational atlas of the FCC-authorized Starmind shells (up to 1M points)
- **[Perigee](https://perigee.info/)** / **earthOS** / **SatDeck** — high-performance real-time viewers of actual catalogued objects

This project is intentionally simpler and focused on **designing** the cluster topology and compute mesh rather than tracking real satellites.

## Benefits of Putting This on GitHub

- Version history for every change
- Easy collaboration and pull requests
- GitHub Pages for free public hosting
- Discoverability by other builders and SpaceX-interested engineers
- Clean place to grow it into a more serious tool (SGP4, real textures, export, etc.)

---

Built for builders and orbital engineers. Fork it, improve it, launch it.
