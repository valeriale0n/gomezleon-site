"""Regenerate optimized WebP images from the WordPress uploads folder.

Usage:
    python3 scripts/optimize_images.py /path/to/wp-content/uploads
    python3 scripts/optimize_images.py /path/to/originals --only slug-a,slug-b

With --only, just those slugs are regenerated and the rest of
content/image-sizes.json is kept as it is (use it when adding new images
without having every original on hand).

Reads content/images.json and writes src/assets/img/<slug>-<width>.webp.
Requires Pillow (pip install Pillow). Only needed when images change.
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main(uploads, only=None):
    manifest = json.load(open(os.path.join(ROOT, "content", "images.json")))["images"]
    out_dir = os.path.join(ROOT, "src", "assets", "img")
    os.makedirs(out_dir, exist_ok=True)
    sizes_path = os.path.join(ROOT, "content", "image-sizes.json")
    sizes = json.load(open(sizes_path)) if only else {}
    for slug, spec in manifest.items():
        if only and slug not in only:
            continue
        src = os.path.join(uploads, spec["source"])
        im = Image.open(src)
        im = im.convert("RGB")
        sizes[slug] = {"w": im.width, "h": im.height}
        for w in spec["widths"]:
            w = min(w, im.width)
            h = round(im.height * w / im.width)
            im.resize((w, h), Image.LANCZOS).save(
                os.path.join(out_dir, f"{slug}-{w}.webp"), "WEBP", quality=80, method=6
            )
    json.dump(sizes, open(sizes_path, "w"), indent=2)
    count = len(only) if only else len(manifest)
    print(f"{count} images written to {out_dir}")


if __name__ == "__main__":
    args = sys.argv[1:]
    only = None
    if "--only" in args:
        i = args.index("--only")
        only = set(args[i + 1].split(","))
        del args[i : i + 2]
    main(args[0], only)
