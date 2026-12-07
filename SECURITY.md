# Security Policy

## Supported Versions

This is a static educational visualizer. The current main branch is supported.

## Reporting a Vulnerability

If you discover a security issue (e.g. XSS via future features, supply-chain risk from CDNs), please open a private security advisory or email the repo owner.

## Notes for this Project

- Static HTML/JS only — no backend, no secrets, no user data stored.
- Uses Content-Security-Policy to restrict script and image sources.
- External CDNs (cdnjs, jsdelivr, unpkg) are used for Three.js and textures. Pin versions and review if needed.
- For higher security, host the Three.js files yourself and serve everything from the same origin.
- If the repository is public, do not commit any credentials, API keys, or private data.

## Recommended Settings

- Enable Dependabot alerts and security updates.
- Keep the repo private if you prefer limited visibility, or use branch protection on main.
- For GitHub Pages, the site is public by nature once enabled.
