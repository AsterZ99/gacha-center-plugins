# Asset notes

This directory documents the artwork and licensing of the official plugin
packages. It is generated/prose only — there are **no original game images**
in this repository.

## License

The whole repository, including every generated PNG/JPEG under
`packages/*/assets/`, is released under the MIT License in the top-level
[`LICENSE`](../LICENSE) (Copyright © 2026 Gacha Center Plugins Contributors).
Each package ships a copy of that file next to its `package.json`, so the
published tarballs carry the same license notice.

## What is in `packages/*/assets/`

Every plugin package contains exactly two images:

| Path (relative to the package) | Role | Format | Size | Aspect |
| --- | --- | --- | --- | --- |
| `assets/game-icons/<name>.png` | game icon | PNG | 512 × 512 | 1:1 |
| `assets/game-themes/<name>.jpg` | theme background | JPEG | 1600 × 900 | 16:9 |

`<name>` is whatever the plugin manifest's `theme.iconUrl` /
`theme.backgroundUrl` point to (normally the plugin id; `plugin-azur-lane`
uses `hl`). Those URL paths are the contract with the core
(`/api/v1/plugin-assets/<pluginId>/<path>`), so the subdirectories and file
names are kept exactly as before.

All 102 images are **original procedural originals**: a vertical-ish
gradient, a soft rounded plate, concentric rings, two rotated rounded squares,
a dot grid and a diagonal sheen. They contain no game logos, characters,
screenshots or any other third-party artwork, and they were not downloaded
from anywhere. The generator is deterministic — the same manifest + script
version produces the same bytes — and uses only Pillow from the Python
standard toolchain (no network access, no external images or fonts).

The palette is derived from `SHA-256` of the plugin id, so icon and theme of
one plugin share a colour pair and different plugins look different. A few
plugins share a palette by hash; that is harmless for original art.

`plugin-azur-lane` declares `theme.iconUrl = .../game-icons/hl.png` and
`theme.backgroundUrl = .../game-themes/hl.jpg`, so its two files are named
`hl.png` / `hl.jpg` (not `azur-lane.*`). The generator reads those declared
paths instead of guessing from the plugin id.

## Regenerating

```bash
python3 -m pip install pillow          # once (Pillow is the only dependency)
python3 scripts/generate-assets.py     # rewrites all 102 files
python3 scripts/generate-assets.py --check-hashes assets.sha256   # compare checked-in files
python3 scripts/generate-assets.py --check                        # same-encoder byte check
python3 scripts/generate-assets.py --hashes assets.sha256         # refresh the manifest
```

`assets.sha256` records the expected digest of every image; `--check-hashes`
compares the checked-in files against it, so an accidental or manual change to
the artwork is caught without re-encoding anything. Exact bytes **do** depend
on the installed Pillow / zlib / libjpeg build: this manifest was produced on
Python 3.14 + Pillow 13.0.0 + system libjpeg 6.2. On a machine with a different
encoder `--check` (which re-renders and compares bytes) may report differences
even for identical geometry — that is expected. In that case either trust
`--check-hashes` (files unchanged) or regenerate `assets.sha256` from a machine
whose encoder matches the release, rather than hand-editing images. CI relies
on `--check-hashes` + `node scripts/verify-plugin-assets.mjs` (both
encoder-independent) instead of byte-for-byte `--check`.

The generator only ever writes the two paths declared by a plugin's own
`theme.iconUrl` / `theme.backgroundUrl`; it refuses to run if a declared URL
points outside `assets/game-icons/*.png` or `assets/game-themes/*.jpg`, or at
another plugin's directory. `node scripts/verify-plugin-assets.mjs` runs the
same path/format/size contract check without Python.

## Using your own artwork

You are free to replace the original art with your own assets, or simply
leave these files alone and override the theme URLs in your deployment.

- Keep the file paths (or update `theme.iconUrl` / `theme.backgroundUrl` in
  the plugin's `src/index.ts` to match your files) so the core can serve them.
- Keep the aspect ratio of the slot: 1:1 for `game-icons`, 16:9 for
  `game-themes`.
- Replace `assets/game-icons/<name>.png` and/or `assets/game-themes/<name>.jpg`
  after copying the package, or fork the package and point the manifest at
  your files. If you change the checked-in originals, rerun
  `python3 scripts/generate-assets.py --hashes assets.sha256` (or remove the
  entry) so CI and `--check` stay green.
- Whatever you put there is your responsibility: make sure you have the right
  to redistribute it, and keep the license of your own artwork compatible with
  MIT if you redistribute a modified package.
- Setting explicit image URLs in the core (`/api/v1/plugin-assets/...` is only
  a default) or dropping your own files into the core's override data
  directory is an equally valid way to keep a custom theme without touching
  this repository.

## Provenance

The original artwork is authored by the Gacha Center Plugins Contributors
for this repository and generated by `scripts/generate-assets.py`. It is not
derived from any game publisher's art. Game names and trademarks mentioned in
package descriptions/metadata belong to their respective owners; this project
is not affiliated with or endorsed by them.
