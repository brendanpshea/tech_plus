"""Copy a course image into LotRD as a question picture, with its credit file.

    python tools/export_figure.py images/photos/P17-display-ports.webp graphics-card-ports
    python tools/export_figure.py images/diagrams/connectors-usb.webp usb-ports --own

Writes figures/techplus/<name>.webp in the LotRD clone (resized to at most 1200 px on
the long side and kept under LotRD's 200 KB limit), and figures/techplus/<name>.json
beside it. A photo's credit comes from its .yml in images/photos/: who made it, the
license, where it came from, and what this course changed (cropped, resized). Images
this course made (diagrams, generated art) take --own: no credit is shown, under the
course's license.

Then use it in a question: "figure": {"src": "techplus/<name>.webp", "alt": "..."}.
LotRD's writing guide has the rules (alt text describes; it never answers).
"""
import argparse
import io
import json
import re
from pathlib import Path

import yaml
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LONG_SIDE = 1200
MAX_BYTES = 200 * 1024
COURSE_LICENSE = "CC BY-NC 4.0"


def credit_from_yml(meta):
    """'Photo: <creator>, <license>, via Wikimedia Commons (cropped and resized)'."""
    creator = re.split(r"\s+\(", str(meta["creator"]))[0]
    parts = [f"Photo: {creator}", meta["license"]]
    if "wikimedia" in str(meta.get("source", "")).lower():
        parts.append("via Wikimedia Commons")
    attribution = str(meta.get("attribution", "")).lower()
    edits = [e for e in ("cropped", "resized") if e in attribution] or ["resized"]
    return ", ".join(parts) + f" ({' and '.join(edits)})"


def webp_under_limit(image):
    """The image as WebP, shrunk until it fits LotRD's size limit."""
    image = image.convert("RGBA" if image.mode in ("RGBA", "LA", "P") else "RGB")
    image.thumbnail((LONG_SIDE, LONG_SIDE), Image.LANCZOS)
    for quality in (82, 75, 68, 60, 52):
        buf = io.BytesIO()
        image.save(buf, "WEBP", quality=quality, method=6)
        if buf.tell() <= MAX_BYTES:
            return buf.getvalue(), image.size, quality
        if quality == 52:
            image.thumbnail((image.width * 3 // 4, image.height * 3 // 4), Image.LANCZOS)
    raise SystemExit("could not get the picture under 200 KB")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("image", type=Path, help="the course image, e.g. images/photos/P17-display-ports.webp")
    parser.add_argument("name", help="the file name in LotRD, without extension, e.g. graphics-card-ports")
    parser.add_argument("--own", action="store_true", help="made by this course: no credit shown")
    parser.add_argument("--lotrd", type=Path, default=Path("C:/Github/LotRD-1"), help="the LotRD clone")
    args = parser.parse_args()

    source = (ROOT / args.image) if not args.image.is_absolute() else args.image
    if args.own:
        sidecar = {"own": True, "license": COURSE_LICENSE, "source": f"Computing Concepts (Tech+) course, {args.image.as_posix()}"}
    else:
        meta_path = source.with_suffix(".yml")
        if not meta_path.exists():
            raise SystemExit(f"{meta_path} not found: a photo needs its metadata, or pass --own for the course's own image")
        meta = yaml.safe_load(meta_path.read_text(encoding="utf-8"))
        sidecar = {"credit": credit_from_yml(meta), "license": meta["license"],
                   "license_url": meta.get("license_url", ""), "source": meta.get("source", "")}

    data, size, quality = webp_under_limit(Image.open(source))
    out_dir = args.lotrd / "figures" / "techplus"
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / f"{args.name}.webp").write_bytes(data)
    (out_dir / f"{args.name}.json").write_text(json.dumps(sidecar, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"figures/techplus/{args.name}.webp  {size[0]}x{size[1]}, {len(data) // 1024} KB (WebP quality {quality})")
    print(f"figures/techplus/{args.name}.json  {sidecar.get('credit', 'own work: no credit shown')}")


if __name__ == "__main__":
    main()
