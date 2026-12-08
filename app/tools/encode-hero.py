"""Encode a curated hero image and report its dimensions and fidelity."""
import argparse
import json
from math import log10
from pathlib import Path

from PIL import Image, ImageChops, ImageOps, ImageStat


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--size", type=int, nargs=2, required=True, metavar=("WIDTH", "HEIGHT"))
    parser.add_argument("--quality", type=int, default=94)
    args = parser.parse_args()
    if args.output.suffix.lower() != ".webp" or min(args.size) < 1 or not 1 <= args.quality <= 100:
        parser.error("Use a .webp output, positive dimensions, and quality between 1 and 100.")
    with Image.open(args.source) as source:
        original = ImageOps.exif_transpose(source).convert("RGB")
    original.thumbnail(tuple(args.size), Image.Resampling.LANCZOS)
    original.save(args.output, format="WEBP", quality=args.quality, method=6)
    with Image.open(args.output) as encoded:
        difference = ImageChops.difference(original, encoded.convert("RGB"))
        mse = sum(ImageStat.Stat(difference).sum2) / (original.width * original.height * 3)
    print(json.dumps({
        "file": args.output.name, "width": original.width, "height": original.height,
        "bytes": args.output.stat().st_size,
        "psnrDb": round(10 * log10(255**2 / mse), 2) if mse else None,
    }))


if __name__ == "__main__":
    main()
