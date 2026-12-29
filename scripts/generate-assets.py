#!/usr/bin/env python3
"""Deterministic original artwork generator for Gacha Center official plugins.

Every image written here is 100% original procedural geometry (gradients, soft
rings, rotated rounded squares, dot grid, diagonal sheen). It contains:

  * no game logos, characters, screenshots or other third-party artwork;
  * no external images, fonts or network access;
  * no randomness: the same manifest + script version always produces the same
    files byte for byte (given the same Pillow / zlib / libjpeg versions).

Artifacts written (for each of the 51 plugin packages), at the two paths the
plugin itself declares in `theme.iconUrl` / `theme.backgroundUrl`:

  packages/plugin-<dir>/assets/game-icons/<name>.png
      square game icon, lossless PNG, 512x512, RGB, opaque
  packages/plugin-<dir>/assets/game-themes/<name>.jpg
      landscape theme background, JPEG, 1600x900, RGB, opaque

`<name>` is taken from the declared URL, not invented from the plugin id:
`plugin-azur-lane` uses `hl.png` / `hl.jpg`. Those subpaths and file names are
the plugin contract consumed by the core (`/api/v1/plugin-assets/<pluginId>/<path>`),
so they must not change.

Design seed: the canonical plugin id (not the marketing title, so translated
titles never change output) hashed with SHA-256 to pick a two-colour palette
from a curated table. The palette drives both the icon and the theme so the
pair looks like a set. A couple of palettes are shared by more than one game;
that is intentional and harmless for original art.

Usage:
    python3 scripts/generate-assets.py                       # regenerate every asset
    python3 scripts/generate-assets.py --check               # verify disk, write nothing
    python3 scripts/generate-assets.py --only genshin        # one or more plugin ids
    python3 scripts/generate-assets.py --hashes assets.sha256
    python3 scripts/generate-assets.py --check-hashes assets.sha256

Requires Pillow (pip install pillow). Exit code 0 on success, 1 on mismatch or
error. CI runs `--check --check-hashes assets.sha256` to prove reproducibility.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError:  # pragma: no cover - dependency hint
    sys.stderr.write("error: Pillow is required (pip install pillow)\n")
    raise SystemExit(2)

ROOT = Path(__file__).resolve().parent.parent
PACKAGES_DIR = ROOT / "packages"

ICON_SIZE = 512
THEME_SIZE = (1600, 900)
JPEG_QUALITY = 88
GENERATOR_VERSION = "1"

# Curated two-tone palettes: (top-left, bottom-right, accent). The accent is a
# lightened or hue-shifted tone used for the geometric ornaments.
PALETTES: list[tuple[str, str, str]] = [
    ("#152238", "#3E6FB0", "#A9C8F0"),
    ("#1C2B20", "#3F7F4A", "#B7D9A8"),
    ("#2C1F2B", "#A84A7C", "#F0B4CE"),
    ("#2B1D14", "#A86A32", "#F0C48A"),
    ("#271A1F", "#7A3F7A", "#D6A8E0"),
    ("#14242B", "#4B7F8F", "#A8D6E0"),
    ("#1F1A2E", "#6D4FA8", "#C8B4F0"),
    ("#2A1E1E", "#A84646", "#F0A8A8"),
    ("#1A2530", "#5A5FA8", "#B4B8F0"),
    ("#1E2418", "#5C6E2E", "#C6D896"),
    ("#231B16", "#8A5640", "#E0B49A"),
    ("#102A2A", "#2E7F76", "#9CD6CC"),
    ("#1B2130", "#3A8A5C", "#A4E0BC"),
    ("#2A2020", "#8A7A2E", "#E6D896"),
    ("#241A2C", "#7A4A5A", "#DCA8B8"),
    ("#16243A", "#3B82F6", "#A8C8FA"),
    ("#0F2430", "#0E7FC0", "#94D0F0"),
    ("#1E2626", "#4A5A6A", "#B8C6D4"),
]


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def rgb(hex_color: str) -> tuple[int, int, int]:
    value = hex_color.lstrip("#")
    return int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16)


def mix(a: tuple[int, int, int], b: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return (
        round(a[0] + (b[0] - a[0]) * t),
        round(a[1] + (b[1] - a[1]) * t),
        round(a[2] + (b[2] - a[2]) * t),
    )


def palette_for(plugin_id: str, salt: str = "") -> tuple[tuple[int, int, int], tuple[int, int, int], tuple[int, int, int]]:
    digest = sha256_hex(f"gc-original-assets:{GENERATOR_VERSION}:{plugin_id}:{salt}".encode())
    index = int(digest[:8], 16) % len(PALETTES)
    top, bottom, accent = PALETTES[index]
    return rgb(top), rgb(bottom), rgb(accent)


def gradient_grid(size: tuple[int, int], c0: tuple[int, int, int], c1: tuple[int, int, int], angle_deg: float) -> Image.Image:
    """Vertical-ish linear gradient rendered via a tiny 1-D ramp then rotated.

    The ramp is laid out along one axis and the image is resized, which keeps
    per-pixel colour math to a simple lerp and is fast for 1600x900.
    """
    width, height = size
    steps = max(width, height) * 2
    ramp = Image.new("RGB", (1, steps))
    pixels = ramp.load()
    for i in range(steps):
        pixels[0, i] = mix(c0, c1, i / (steps - 1))
    # Resize the vertical ramp to the target, then rotate and crop if needed.
    base = ramp.resize((width, height), Image.Resampling.BILINEAR)
    if angle_deg % 180 == 0:
        return base
    # Rotate around the centre, oversizing first so no transparent corners remain.
    diag = int((width**2 + height**2) ** 0.5) + 2
    large = base.resize((diag, diag), Image.Resampling.BILINEAR)
    rotated = large.rotate(angle_deg, resample=Image.Resampling.BICUBIC, expand=False)
    left = (diag - width) // 2
    top = (diag - height) // 2
    return rotated.crop((left, top, left + width, top + height))


def soft_panel(img: Image.Image, box: tuple[float, float, float, float], color: tuple[int, int, int], alpha: float) -> None:
    """Paste a rounded translucent rectangle (alpha composited manually)."""
    x0, y0, x1, y1 = (int(v) for v in box)
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    radius = max(1, int(min(w, h) * 0.08))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), radius=radius, fill=round(255 * alpha))
    overlay = Image.new("RGB", (w, h), color)
    img.paste(overlay, (x0, y0), mask)


def draw_ring_layer(img: Image.Image, center: tuple[float, float], radii: list[float], color: tuple[int, int, int], alpha: float, width: int) -> None:
    """Concentric rings via an RGBA overlay mask, composited in one pass."""
    w, h = img.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    cx, cy = center
    a = round(255 * alpha)
    for r in radii:
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=color + (a,), width=width)
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"), (0, 0))


def draw_dot_grid(img: Image.Image, color: tuple[int, int, int], alpha: float, step: int, radius: int, offset: tuple[int, int]) -> None:
    w, h = img.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    a = round(255 * alpha)
    ox, oy = offset
    x = ox % step
    while x < w:
        y = oy % step
        while y < h:
            # Dots fade out toward the bottom-right so the composition has a focal point.
            fade = 0.35 + 0.65 * (1 - ((x / w) * 0.5 + (y / h) * 0.5))
            draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=color + (round(a * fade),))
            y += step
        x += step
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"), (0, 0))


def draw_rotated_square(img: Image.Image, center: tuple[float, float], side: int, angle: float, color: tuple[int, int, int], alpha: float) -> None:
    size = side + 8
    tile = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(tile)
    inset = 4
    radius = max(2, side // 7)
    draw.rounded_rectangle((inset, inset, size - inset, size - inset), radius=radius, fill=color + (round(255 * alpha),))
    rotated = tile.rotate(angle, resample=Image.Resampling.BICUBIC, expand=False)
    x0 = int(center[0] - size / 2)
    y0 = int(center[1] - size / 2)
    img.paste(rotated, (x0, y0), rotated)


def diagonal_sheen(img: Image.Image, color: tuple[int, int, int], alpha: float) -> None:
    """A soft diagonal highlight band across the canvas."""
    w, h = img.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    band = int(min(w, h) * 0.42)
    x0 = int(w * 0.12)
    draw.polygon(
        [(x0, 0), (x0 + band, 0), (x0 + band - int(h * 0.55), h), (x0 - int(h * 0.55), h)],
        fill=color + (round(255 * alpha),),
    )
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"), (0, 0))


def render_icon(plugin_id: str) -> Image.Image:
    c0, c1, accent = palette_for(plugin_id, "icon")
    angle = -25 + (int(sha256_hex(f"icon-angle:{plugin_id}".encode())[:4], 16) % 50)
    img = gradient_grid((ICON_SIZE, ICON_SIZE), c0, c1, angle)
    s = ICON_SIZE

    # Large translucent rounded tile as the icon "plate".
    soft_panel(img, (s * 0.14, s * 0.14, s * 0.86, s * 0.86), (255, 255, 255), 0.07)
    draw_ring_layer(img, (s * 0.66, s * 0.34), [s * 0.30, s * 0.20, s * 0.10], accent, 0.42, max(2, s // 44))
    draw_rotated_square(img, (s * 0.46, s * 0.54), int(s * 0.30), 18, accent, 0.78)
    draw_rotated_square(img, (s * 0.46, s * 0.54), int(s * 0.15), -22, mix(accent, (255, 255, 255), 0.55), 0.9)
    draw_dot_grid(img, accent, 0.5, max(10, s // 14), max(1, s // 150), (int(s * 0.08), int(s * 0.06)))
    diagonal_sheen(img, (255, 255, 255), 0.06)
    return img


def render_theme(plugin_id: str) -> Image.Image:
    c0, c1, accent = palette_for(plugin_id, "theme")
    w, h = THEME_SIZE
    angle = -18 + (int(sha256_hex(f"theme-angle:{plugin_id}".encode())[:4], 16) % 36)
    img = gradient_grid(THEME_SIZE, c0, c1, angle)

    # Focal stack of rings on the right, offset band on the left.
    cx, cy = (w * 0.76, h * 0.46)
    draw_ring_layer(img, (cx, cy), [h * 0.52, h * 0.38, h * 0.24, h * 0.10], accent, 0.34, max(2, h // 80))
    soft_panel(img, (w * 0.06, h * 0.20, w * 0.44, h * 0.80), (255, 255, 255), 0.05)
    draw_rotated_square(img, (w * 0.24, h * 0.50), int(h * 0.38), 14, accent, 0.42)
    draw_rotated_square(img, (w * 0.24, h * 0.50), int(h * 0.18), -18, mix(accent, (255, 255, 255), 0.5), 0.72)
    draw_dot_grid(img, accent, 0.42, max(18, h // 16), max(1, h // 240), (w // 28, h // 18))
    diagonal_sheen(img, (255, 255, 255), 0.05)
    return img


def plugin_specs() -> list[tuple[str, str, str, str, str]]:
    """Return (dirName, pluginId, gameId, iconRel, themeRel) for every package.

    Asset file names are part of the core contract: read them from the
    plugin's own `theme.iconUrl` / `theme.backgroundUrl` instead of guessing
    from the plugin id (`plugin-azur-lane` serves `hl.png`, for instance).
    """
    import re

    url_re = re.compile(r"^/api/v1/plugin-assets/([^/]+)/(.+)$")
    specs = []
    for dir_name in sorted(os.listdir(PACKAGES_DIR)):
        manifest_path = PACKAGES_DIR / dir_name / "package.json"
        if not manifest_path.is_file():
            continue
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        plugin_id = (data.get("gachaCenter") or {}).get("pluginId")
        if not isinstance(plugin_id, str) or not plugin_id:
            raise SystemExit(f"error: {manifest_path} has no gachaCenter.pluginId")
        src = (PACKAGES_DIR / dir_name / "src" / "index.ts").read_text(encoding="utf-8")
        icon_rel = theme_rel = None
        for field, rel_attr in (("iconUrl", "icon"), ("backgroundUrl", "theme")):
            marker = f"/api/v1/plugin-assets/{plugin_id}/"
            at = src.find(field)
            if at < 0:
                raise SystemExit(f"error: {manifest_path} has no theme.{field}")
            start = src.find(marker, at)
            if start < 0:
                raise SystemExit(f"error: {field} in {manifest_path} does not address plugin {plugin_id!r}")
            end = start
            while end < len(src) and src[end] not in "\"'":
                end += 1
            url = src[start:end]
            hit = url_re.match(url)
            if not hit or hit.group(1) != plugin_id:
                raise SystemExit(f"error: {field} in {manifest_path} does not address plugin {plugin_id!r}")
            if rel_attr == "icon":
                icon_rel = hit.group(2)
            else:
                theme_rel = hit.group(2)
        if not icon_rel.startswith("game-icons/") or not icon_rel.endswith(".png"):
            raise SystemExit(f"error: {manifest_path} iconUrl must be game-icons/*.png, got {icon_rel}")
        if not theme_rel.startswith("game-themes/") or not theme_rel.endswith(".jpg"):
            raise SystemExit(f"error: {manifest_path} backgroundUrl must be game-themes/*.jpg, got {theme_rel}")
        specs.append((dir_name, plugin_id, "", icon_rel, theme_rel))
    return specs


def encode_png(img: Image.Image) -> bytes:
    from io import BytesIO

    buf = BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def encode_jpeg(img: Image.Image) -> bytes:
    from io import BytesIO

    buf = BytesIO()
    img.save(buf, format="JPEG", quality=JPEG_QUALITY, subsampling=2, optimize=True)
    return buf.getvalue()


def build(plugin_id: str) -> tuple[bytes, bytes]:
    return encode_png(render_icon(plugin_id)), encode_jpeg(render_theme(plugin_id))


def _current_digests() -> dict[str, str]:
    """sha256 of every listed asset as it exists on disk right now."""
    out: dict[str, str] = {}
    for dir_name, _plugin_id, _game_id, icon_rel, theme_rel in plugin_specs():
        for rel in (icon_rel, theme_rel):
            path = PACKAGES_DIR / dir_name / "assets" / rel
            if path.is_file():
                out[path.relative_to(ROOT).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
    return out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true", help="verify files on disk match the generator; write nothing")
    parser.add_argument("--hashes", metavar="FILE", help="also write sha256 per asset to FILE (use - for stdout)")
    parser.add_argument("--check-hashes", metavar="FILE", help="verify assets match the recorded sha256 list")
    parser.add_argument("--only", nargs="+", metavar="PLUGIN_ID", help="limit to the given plugin ids")
    args = parser.parse_args(argv)

    specs = plugin_specs()
    if args.only:
        known = [spec[1] for spec in specs]
        missing = [i for i in args.only if i not in known]
        if missing:
            raise SystemExit(f"error: unknown plugin id(s): {', '.join(missing)}")
        specs = [spec for spec in specs if spec[1] in set(args.only)]

    write_mode = not (args.check or args.check_hashes or args.hashes)

    mismatches: list[str] = []
    written = 0
    for dir_name, plugin_id, _game_id, icon_rel, theme_rel in specs:
        png, jpg = build(plugin_id)
        asset_root = PACKAGES_DIR / dir_name / "assets"
        for path, payload in ((asset_root / icon_rel, png), (asset_root / theme_rel, jpg)):
            rel = path.relative_to(ROOT).as_posix()
            if write_mode:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(payload)
                written += 1
            elif args.check:
                if not path.is_file():
                    mismatches.append(f"missing: {rel}")
                elif path.read_bytes() != payload:
                    mismatches.append(f"out of date: {rel}")

    if args.hashes:
        # Record the bytes currently on disk (the files that will be committed),
        # not the freshly rendered payloads: an encoder may differ from the one
        # used to render in memory.
        rows = sorted(_current_digests().items(), key=lambda r: r[1])
        text = "".join(f"{digest}  {rel}\n" for rel, digest in rows)
        if args.hashes == "-":
            sys.stdout.write(text)
        else:
            Path(args.hashes).write_text(text, encoding="utf-8")
            print(f"wrote hashes: {args.hashes} ({len(rows)} entries)")

    if args.check_hashes:
        expected: dict[str, str] = {}
        for line in Path(args.check_hashes).read_text(encoding="utf-8").splitlines():
            if line.strip():
                digest, rel = line.split(None, 1)
                expected[rel.strip()] = digest
        on_disk = _current_digests()
        missing = sorted(set(expected) - set(on_disk))
        extra = sorted(set(on_disk) - set(expected))
        differs = sorted(rel for rel in set(expected) & set(on_disk) if expected[rel] != on_disk[rel])
        if missing or extra or differs:
            for rel in missing:
                sys.stderr.write(f"asset missing from hash list: {rel}\n")
            for rel in extra:
                sys.stderr.write(f"asset not in hash list: {rel}\n")
            for rel in differs:
                sys.stderr.write(f"asset hash differs: {rel}\n")
            return 1
        print(f"asset hashes match: {len(on_disk)} files on disk")

    if args.check:
        if mismatches:
            for line in mismatches:
                sys.stderr.write(f"asset mismatch: {line}\n")
            sys.stderr.write("run `python3 scripts/generate-assets.py` to regenerate\n")
            return 1
        print(f"assets up to date: {len(specs) * 2} files verified")

    if write_mode:
        print(f"wrote {written} files for {len(specs)} plugin(s) (generator v{GENERATOR_VERSION})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
