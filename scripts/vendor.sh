#!/usr/bin/env bash
set -euo pipefail
mkdir -p vendor textures
echo "Downloading Three.js r128..."
curl -fsSL -o vendor/three.min.js "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
echo "Downloading OrbitControls..."
curl -fsSL -o vendor/OrbitControls.js "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"
echo "Downloading Earth texture..."
curl -fsSL -o textures/earth-blue-marble.jpg "https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg"
echo "Done. Serve with: python3 -m http.server 8080"
