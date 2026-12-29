#!/usr/bin/env node
// Pack every official plugin package into dist/official-plugins/*.tgz.
//
// The core loads these exact tarballs (npm pack format, `package/` root) and
// installs them by integrity. Run after `pnpm build`; `prepack` in each
// package rebuilds `lib/` and `npm pack` only includes the files listed in
// each package.json `files` array (lib, assets, README.md, package.json, and
// the package-local LICENSE, which npm always includes).
//
// Usage:
//   node scripts/pack-official.mjs            # -> dist/official-plugins
//   node scripts/pack-official.mjs --out DIR  # custom destination (must be non-empty)
//   node scripts/pack-official.mjs --dry-run  # list what would be packed, write nothing
//   node scripts/pack-official.mjs --clean    # remove stale gacha-center-plugin-*.tgz first
//
// Safety: --clean never removes a directory. It deletes only regular files in
// the destination whose name matches `gacha-center-plugin-*.tgz` (our own
// tarballs); anything else — other files, subdirectories, the directory
// itself — is left untouched. After a successful pack, leftover tarballs that
// no longer correspond to a package are removed under the same
// `gacha-center-plugin-*.tgz` restriction.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGES = join(ROOT, 'packages');
const DEFAULT_OUT = join(ROOT, 'dist', 'official-plugins');

// Only files we generate may ever be deleted: npm pack output for our plugins.
const OWN_TARBALL = /^gacha-center-plugin-[a-z0-9][a-z0-9-]*-\d[^/]*\.tgz$/;

function parseArgs(argv) {
  const out = { out: DEFAULT_OUT, outExplicit: false, dryRun: false, clean: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--clean') out.clean = true;
    else if (a === '--out') {
      const value = argv[++i];
      if (value === undefined || value.trim() === '' || value.startsWith('--')) {
        console.error('error: --out requires a non-empty directory path');
        process.exit(2);
      }
      out.out = resolve(ROOT, value);
      out.outExplicit = true;
    } else {
      console.error(`unknown argument: ${a}`);
      process.exit(2);
    }
  }
  if (out.out.trim() === '') {
    console.error('error: destination directory must be non-empty');
    process.exit(2);
  }
  // Refuse obviously unsafe destinations: filesystem root or the repo root.
  const parsedRoot = resolve(out.out);
  if (parsedRoot === resolve('/') || parsedRoot === ROOT) {
    console.error(`error: refusing to use ${parsedRoot} as the output directory`);
    process.exit(2);
  }
  return out;
}

/** Delete only our own `gacha-center-plugin-*.tgz` regular files in `dir`. */
function removeOwnTarballs(dir, keep = null) {
  if (!existsSync(dir)) return 0;
  let removed = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue; // never touch directories or symlinks
    const name = entry.name;
    if (!OWN_TARBALL.test(name)) continue; // never touch unrelated files
    if (keep && keep.has(name)) continue;
    rmSync(join(dir, name), { force: true });
    removed += 1;
  }
  return removed;
}

const args = parseArgs(process.argv.slice(2));
const dirs = readdirSync(PACKAGES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const dest = args.out;
if (!args.dryRun) {
  mkdirSync(dest, { recursive: true });
  if (args.clean) {
    const removed = removeOwnTarballs(dest);
    console.log(`clean: removed ${removed} stale plugin tarball(s) in ${dest}`);
  }
}

const names = [];
for (const d of dirs) {
  const pkgDir = join(PACKAGES, d);
  const manifest = join(pkgDir, 'package.json');
  if (!existsSync(manifest)) continue;
  const pj = JSON.parse(readFileSync(manifest, 'utf8'));
  const main = join(pkgDir, pj.main ?? './lib/index.js');
  if (!existsSync(main)) {
    console.error(`${d}: missing ${pj.main ?? './lib/index.js'} (run pnpm build first)`);
    process.exit(1);
  }
  if (args.dryRun) {
    console.log(`${d}: would pack ${pj.name}@${pj.version}${args.clean ? ' (clean first)' : ''}`);
    continue;
  }
  const res = spawnSync(
    process.platform === 'win32' ? 'npm.cmd' : 'npm',
    ['pack', '--silent', '--pack-destination', dest],
    { cwd: pkgDir, encoding: 'utf8' },
  );
  if (res.status !== 0) {
    console.error(`${d}: npm pack failed\n${res.stderr}${res.stdout}`);
    process.exit(1);
  }
  const file = res.stdout.trim().split(/\r?\n/).filter(Boolean).pop();
  if (!file || !existsSync(join(dest, file))) {
    console.error(`${d}: npm pack reported success but tarball not found (${file})`);
    process.exit(1);
  }
  names.push({ dir: d, tarball: file, bytes: statSync(join(dest, file)).size });
}

if (args.dryRun) process.exit(0);

// Remove stale tarballs from earlier runs that no longer correspond to a package
// (only our own naming pattern; anything else stays).
const keep = new Set(names.map((n) => n.tarball));
const stale = removeOwnTarballs(dest, keep);
if (stale > 0) console.log(`removed ${stale} stale plugin tarball(s)`);

for (const n of names) console.log(`${n.tarball}\t${n.bytes}`);
console.log(`\npacked ${names.length} plugin tarball(s) into ${dest}`);
