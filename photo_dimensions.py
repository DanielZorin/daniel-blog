"""Measure local photos and optionally annotate matching blog images offline."""
import argparse
import json
import re
import sys
from html import unescape
from pathlib import Path
from urllib.parse import unquote, urlsplit

from PIL import Image

PREFIX = "https://photos.jfaranime.workers.dev/"
DATA = Path(__file__).resolve().parent / "backend-data"
IMG = re.compile(r"""<img\b(?:[^>"']|"[^"]*"|'[^']*')*>""", re.I)
ATTRIBUTE = re.compile(r"""\s+([\w:-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)""")


def collect_sizes(folder):
    extensions = Image.registered_extensions()
    sizes = {}
    for path in folder.rglob("*"):
        if path.suffix.lower() not in extensions or not path.is_file() or path.is_symlink():
            continue
        try:
            with Image.open(path) as photo:
                width, height = photo.size
                if photo.getexif().get(274) in (5, 6, 7, 8):
                    width, height = height, width
                sizes[path.relative_to(folder).as_posix()] = {"width": width, "height": height}
        except (OSError, ValueError, SyntaxError, EOFError, Image.DecompressionBombError) as error:
            print(f"Skipping {path}: {error}", file=sys.stderr)
    return sizes


def add_dimensions(html, sizes):
    def replace(match):
        tag = match[0]
        attrs = {a[1].lower(): a[2].strip("\"'") for a in ATTRIBUTE.finditer(tag)}
        src = unescape(attrs.get("src", ""))
        if not src.startswith(PREFIX) or attrs.get("width") in ("18", "19"):
            return tag
        key = unquote(urlsplit(src).path.lstrip("/"))
        size = sizes.get(key)
        if not size:
            return tag
        tag = ATTRIBUTE.sub(lambda a: "" if a[1].lower() in ("width", "height") else a[0], tag)
        return tag[:4] + f' width="{size["width"]}" height="{size["height"]}"' + tag[4:]

    return IMG.sub(replace, html)


def update_html(sizes, data=DATA):
    changed = 0
    for folder in ("trip-en", "trip-ru", "guides"):
        for path in (data / folder).glob("*.html"):
            original = path.read_bytes().decode("utf-8")
            updated = add_dimensions(original, sizes)
            if updated != original:
                path.write_bytes(updated.encode("utf-8"))
                changed += 1
    return changed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="Root of the local photo collection")
    parser.add_argument("--output", type=Path, default=Path("photo-dimensions.json"))
    parser.add_argument("--apply", action="store_true", help="Update matching trip and guide HTML files")
    args = parser.parse_args()
    if not args.folder.is_dir():
        parser.error("Specify an existing photo folder")
    if args.output.suffix.lower() != ".json":
        parser.error("Output must be a .json file")
    sizes = collect_sizes(args.folder)
    if not sizes:
        parser.error("No readable photos found")
    args.output.write_text(json.dumps(sizes, ensure_ascii=False, sort_keys=True), encoding="utf-8")
    print(f"Measured {len(sizes)} images. Saved {args.output}")
    if args.apply:
        print(f"Updated {update_html(sizes)} HTML files")


if __name__ == "__main__":
    main()
