#!/usr/bin/env node
// Cross-check plugin theme assets against the core contract.
//
// For every workspace plugin package this verifies:
//   * package.json has gachaCenter.pluginId and a `theme` object in src/index.ts;
//   * theme.iconUrl / theme.backgroundUrl address
//       /api/v1/plugin-assets/<pluginId>/<path>
//     with `/`-based paths (no `..`, absolute or backslash);
//   * the referenced PNG/JPEG files exist under assets/ and their magic bytes /
//     dimensions match the documented slot (512x512 PNG icon, 1600x900 JPEG
//     background) — the aspect ratios are part of the plugin contract;
//   * the package's own LICENSE and README exist, and no unreferenced image
//     files are left inside assets/.
//
// It never uses an image decoder: PNG/JPEG headers are parsed by hand.
//
// Usage: node scripts/verify-plugin-assets.mjs

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGES = join(ROOT, 'packages');

const ICON_SIZE = 512;
const THEME_SIZE = { width: 1600, height: 900 };

const problems = [];
const fail = (dir, msg) => problems.push(`${dir}: ${msg}`);

function readPngSize(buf) {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length < 24 || sig.some((b, i) => buf[i] !== b)) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function readJpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

const dirs = readdirSync(PACKAGES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

if (dirs.length !== 51) fail('packages', `expected 51 plugin packages, found ${dirs.length}`);

for (const dir of dirs) {
  const pkgDir = join(PACKAGES, dir);
  const pkgPath = join(pkgDir, 'package.json');
  if (!existsSync(pkgPath)) {
    fail(dir, 'missing package.json');
    continue;
  }
  const pj = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const pluginId = pj.gachaCenter?.pluginId;
  if (typeof pluginId !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(pluginId)) {
    fail(dir, `invalid gachaCenter.pluginId: ${pluginId}`);
    continue;
  }
  if (pj.license !== 'MIT') fail(dir, `package.json license must be MIT, got ${pj.license}`);
  for (const required of ['LICENSE', 'README.md', 'src/index.ts', 'test/plugin.test.mjs']) {
    if (!existsSync(join(pkgDir, required))) fail(dir, `missing ${required}`);
  }
  if (!Array.isArray(pj.files) || !pj.files.includes('assets')) {
    fail(dir, 'package.json files[] must include "assets"');
  }

  const srcPath = join(pkgDir, 'src', 'index.ts');
  if (!existsSync(srcPath)) continue;
  const src = readFileSync(srcPath, 'utf8');

  const references = [];
  for (const [field, kind] of [
    ['iconUrl', 'icon'],
    ['backgroundUrl', 'theme'],
  ]) {
    const at = src.indexOf(field);
    if (at < 0) {
      fail(dir, `theme.${field} not found in src/index.ts`);
      continue;
    }
    const marker = `/api/v1/plugin-assets/${pluginId}/`;
    const start = src.indexOf(marker, at);
    if (start < 0) {
      fail(dir, `theme.${field} does not address /api/v1/plugin-assets/${pluginId}/`);
      continue;
    }
    let end = start;
    while (end < src.length && src[end] !== '"' && src[end] !== "'") end++;
    const rel = src.slice(start + marker.length, end);
    if (!rel || rel.includes('..') || rel.includes('\\') || rel.startsWith('/')) {
      fail(dir, `theme.${field} has unsafe relative path: ${rel}`);
      continue;
    }
    const expectedDir = kind === 'icon' ? 'game-icons/' : 'game-themes/';
    const expectedExt = kind === 'icon' ? '.png' : '.jpg';
    if (!rel.startsWith(expectedDir) || !rel.endsWith(expectedExt)) {
      fail(dir, `theme.${field} must be ${expectedDir}*.${expectedExt.slice(1)}, got ${rel}`);
      continue;
    }
    const abs = join(pkgDir, 'assets', rel);
    if (!existsSync(abs)) {
      fail(dir, `theme.${field} target missing: assets/${rel}`);
      continue;
    }
    const buf = readFileSync(abs);
    const size = kind === 'icon' ? readPngSize(buf) : readJpegSize(buf);
    if (!size) {
      fail(dir, `assets/${rel} is not a valid ${kind === 'icon' ? 'PNG' : 'JPEG'}`);
      continue;
    }
    if (kind === 'icon' && (size.width !== ICON_SIZE || size.height !== ICON_SIZE)) {
      fail(dir, `assets/${rel} must be ${ICON_SIZE}x${ICON_SIZE}, got ${size.width}x${size.height}`);
    }
    if (kind === 'theme' && (size.width !== THEME_SIZE.width || size.height !== THEME_SIZE.height)) {
      fail(dir, `assets/${rel} must be ${THEME_SIZE.width}x${THEME_SIZE.height}, got ${size.width}x${size.height}`);
    }
    references.push(abs);
  }

  const assetsDir = join(pkgDir, 'assets');
  if (existsSync(assetsDir)) {
    const walk = (d) => {
      for (const entry of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, entry.name);
        if (entry.isDirectory()) walk(p);
        else if (!references.includes(p)) fail(dir, `unreferenced asset file: ${relative(ROOT, p)}`);
      }
    };
    walk(assetsDir);
  }
}

if (problems.length > 0) {
  for (const p of problems) console.error(`asset check failed: ${p}`);
  process.exit(1);
}
console.log(`asset contract ok: ${dirs.length} packages, 2 referenced images each, no extras`);
