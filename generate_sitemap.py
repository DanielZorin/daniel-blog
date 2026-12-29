from pathlib import Path
import json
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "backend-data"
SITE = "https://danielzorin.mywire.org"
LANGUAGES = ("en", "ru", "es")


def generate_sitemap():
    # Match prepare.py: each trip file is a post; guides also need a metadata entry.
    urls = []
    for lang in LANGUAGES:
        folder = DATA / lang
        base = f"{SITE}/{lang}"
        urls.extend(base + path for path in ("", "/history", "/list", "/guides", "/stats"))
        ids = {path.stem for path in (folder / "trips").glob("*.html") if path.stat().st_size}
        guides = json.loads((folder / "guides.json").read_text(encoding="utf-8"))
        for slug in guides:
            if (folder / "guides" / f"{slug}.html").is_file():
                ids.add(slug)
        urls.extend(f"{base}/post/{quote(slug, safe='')}" for slug in sorted(ids))
    (ROOT / "public" / "sitemap.txt").write_bytes(("\n".join(urls) + "\n").encode("utf-8"))


if __name__ == "__main__":
    generate_sitemap()
