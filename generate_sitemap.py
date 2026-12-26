from pathlib import Path
import json
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "backend-data"
SITE = "https://danielzorin.mywire.org"


def generate_sitemap():
    # Match prepare.py: each trip file is a post; guides also need a metadata entry.
    guides = json.loads((DATA / "all_posts.json").read_text(encoding="utf-8"))
    urls = []
    for lang in ("en", "ru"):
        base = f"{SITE}/{lang}"
        urls.extend(base + path for path in ("", "/history", "/list", "/guides", "/stats"))
        ids = {path.stem for path in (DATA / f"trip-{lang}").glob("*.html") if path.stat().st_size}
        for key, guide in guides.items():
            if guide["language"] == lang and key.startswith(lang + "-") and (DATA / "guides" / f"{key}.html").is_file():
                ids.add(key[3:])
        urls.extend(f"{base}/post/{quote(slug, safe='')}" for slug in sorted(ids))
    (ROOT / "public" / "sitemap.txt").write_bytes(("\n".join(urls) + "\n").encode("utf-8"))


if __name__ == "__main__":
    generate_sitemap()
