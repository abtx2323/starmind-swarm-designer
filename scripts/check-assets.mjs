#!/usr/bin/env node
// scripts/check-assets.mjs — verifies the vendored/static assets of the Starmind Swarm Designer.
// Run: node scripts/check-assets.mjs   (no dependencies, Node >= 16)
//
// Fails (exit 1) when:
//   1. a vendored JS file in vendor/ is a placeholder or does not parse (node --check);
//   2. vendor/SHA256SUMS is missing, or a listed file is missing or its sha256 differs;
//   3. a local asset referenced by index.html (src/href attributes, or quoted asset
//      paths such as textures/... inside the inline script) is missing;
//   4. the inline <script> in index.html has no sha256 hash listed in the CSP script-src.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const passes = [];
const fail = (msg) => { failures.push(msg); console.log('FAIL: ' + msg); };
const pass = (msg) => { passes.push(msg); console.log('ok:   ' + msg); };
const rel = (p) => path.relative(root, p);
const sha256hex = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

// 1. Vendored JS files must be real, parseable JavaScript.
const vendorDir = path.join(root, 'vendor');
const vendoredJs = fs.existsSync(vendorDir)
  ? fs.readdirSync(vendorDir).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(vendorDir, f))
  : [];
if (vendoredJs.length === 0) fail('no vendored JS files found in vendor/');
for (const file of vendoredJs) {
  const text = fs.readFileSync(file, 'utf8');
  if (/PLACEHOLDER/i.test(text) || text.trim().length < 1024) {
    fail(`${rel(file)} is a placeholder (${fs.statSync(file).size} bytes), not the real library`);
    continue;
  }
  const chk = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (chk.status !== 0) {
    const err = (chk.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'parse error';
    fail(`${rel(file)} does not parse: ${err.trim()}`);
  } else {
    pass(`${rel(file)} is real JavaScript and parses`);
  }
}

// 2. Checksums.
const sumsFile = path.join(vendorDir, 'SHA256SUMS');
if (!fs.existsSync(sumsFile)) {
  fail('vendor/SHA256SUMS is missing');
} else {
  const lines = fs.readFileSync(sumsFile, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  if (lines.length === 0) fail('vendor/SHA256SUMS lists no files');
  for (const line of lines) {
    const m = line.match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
    if (!m) { fail(`vendor/SHA256SUMS has an unreadable line: ${line}`); continue; }
    const [, expected, name] = m;
    const target = path.join(root, name);
    if (!fs.existsSync(target)) { fail(`${name} is listed in vendor/SHA256SUMS but missing`); continue; }
    const actual = sha256hex(fs.readFileSync(target));
    if (actual !== expected.toLowerCase()) fail(`${name} sha256 mismatch: expected ${expected.toLowerCase()}, got ${actual}`);
    else pass(`${name} sha256 matches vendor/SHA256SUMS`);
  }
}

// 3. Local assets referenced by index.html must exist.
const indexPath = path.join(root, 'index.html');
const html = fs.readFileSync(indexPath, 'utf8');
const refs = new Set();
for (const m of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) refs.add(m[1]);
const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
for (const script of inlineScripts) {
  // Only path-like references (containing '/'), so download filenames such as
  // a.download = 'starmind-swarm.png' are not mistaken for repo assets.
  for (const m of script.matchAll(/["'`]([^"'`\s]*\/[^"'`\s]*\.(?:jpe?g|png|webp|gif|svg|json|glb|gltf|bin|hdr|js|css|wasm))["'`]/gi)) refs.add(m[1]);
}
const isRemote = (u) => /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u);
let localRefs = 0;
for (const ref of [...refs].sort()) {
  if (isRemote(ref) || ref.startsWith('data:') || ref.startsWith('blob:')) continue;
  localRefs++;
  const clean = ref.split(/[?#]/)[0].replace(/^\//, '');
  if (!fs.existsSync(path.join(root, clean))) fail(`index.html references ${ref}, which is missing from the repo`);
  else pass(`index.html reference ${ref} exists`);
}
if (localRefs === 0) fail('no local asset references found in index.html (parser problem?)');

// 4. CSP must allow the inline script by hash.
const cspMatch = html.match(/<meta[^>]+http-equiv=["']Content-Security-Policy["'][^>]*content="([^"]*)"/i);
if (!cspMatch) {
  fail('index.html has no Content-Security-Policy meta tag');
} else if (inlineScripts.length === 0) {
  pass('no inline scripts to check against the CSP');
} else {
  const csp = cspMatch[1];
  const scriptSrc = (csp.split(';').map((d) => d.trim()).find((d) => /^script-src\b/i.test(d))
    ?? csp.split(';').map((d) => d.trim()).find((d) => /^default-src\b/i.test(d)) ?? '');
  inlineScripts.forEach((script, i) => {
    const hash = 'sha256-' + crypto.createHash('sha256').update(script, 'utf8').digest('base64');
    if (scriptSrc.includes(`'${hash}'`)) pass(`inline script #${i + 1} hash ${hash} is allowed by the CSP`);
    else fail(`inline script #${i + 1} hash ${hash} is not in the CSP (${scriptSrc || 'no script-src'})`);
  });
}

console.log(`\n${passes.length} passed, ${failures.length} failed`);
if (failures.length) {
  console.log('AssertionError: asset check failed with ' + failures.length + ' problem(s)');
  process.exit(1);
}
console.log('All asset checks passed.');
