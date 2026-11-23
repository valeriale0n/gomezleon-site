"""Regenerate optimized WebP images from the WordPress uploads folder.

Usage:
    python3 scripts/optimize_images.py /path/to/wp-content/uploads

Reads content/images.json and writes src/assets/img/<slug>-<width>.webp.
Requires Pillow (pip install Pillow). Only needed when images change.
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main(uploads):
    manifest = json.load(open(os.path.join(ROOT, "content", "images.json")))["images"]
    out_dir = os.path.join(ROOT, "src", "assets", "img")
    os.makedirs(out_dir, exist_ok=True)
    sizes = {}
    for slug, spec in manifest.items():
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
    json.dump(sizes, open(os.path.join(ROOT, "content", "image-sizes.json"), "w"), indent=2)
    print(f"{len(manifest)} images written to {out_dir}")


if __name__ == "__main__":
    main(sys.argv[1])
