"""Incremental version of prepare.py.

Builds the same Firebase data as prepare.py, but only uploads entries that are
new or have changed since the last successful upload. Entries that no longer
exist locally are removed, matching the result of a full prepare.py run.

Usage:
    python prepare_v2.py              Upload only what changed
    python prepare_v2.py --dry-run    Show what would be uploaded
    python prepare_v2.py --refresh    Re-read Firebase instead of trusting the local cache

The hashes of uploaded data are cached in .prepare-state.json. When that file
is missing, the current Firebase contents are downloaded once to build it.
"""

import argparse
import datetime
import functools
import hashlib
import json
import os
from pathlib import Path

import firebase_admin
import pyuca
import tqdm
from firebase_admin import credentials, db

from generate_sitemap import generate_sitemap
from prepare import get_final_date, prepare_all

ROOT = Path(__file__).resolve().parent
STATE_FILE = ROOT / ".prepare-state.json"
DATABASE_URL = "https://homepage-d40ae.firebaseio.com/"
LANGUAGES = ("en", "ru")
PAGES = ("guides",)
META_KEYS = ("guides", "contents", "country_list", "cities", "plans", "post-count")
BATCH_BYTES = 8 * 1024 * 1024


def load_json(path, encoding="utf-8"):
    with open(path, "r", encoding=encoding) as f:
        return json.load(f)


def build_posts(trips):
    posts = {}
    for trip, post in trips["ru"].items():
        post = dict(post)
        post["id"] = trip
        post["language"] = "ru"
        post["date"] = get_final_date(post["dates"]).isoformat()
        posts["ru-" + trip] = post
    for trip, post in trips["en"].items():
        post = dict(post)
        post["id"] = trip
        post["language"] = "en"
        post["date"] = posts["ru-" + trip]["date"]
        posts["en-" + trip] = post

    guides = load_json("backend-data/all_posts.json")
    for guide, post in guides.items():
        post["id"] = post["name"]
        post["post_type"] = "other"
        post["date"] = datetime.datetime.strptime(post["date"], "%m/%d/%Y").date().isoformat()
        try:
            f = open("backend-data/guides/" + guide + ".html", "r", encoding="utf-8")
        except OSError:
            continue
        with f:
            post["content"] = f.read()
        i = post["content"].find("<img")
        i2 = post["content"][i + 1:].find(">")
        post["preview"] = post["content"][:i + i2 + 3]
        posts[guide] = post
    return posts


def build_entries():
    """Return {firebase_path: value} for everything prepare.py publishes."""
    # prepare_list builds a new Collator for every country, which is slow.
    if not hasattr(pyuca.Collator, "cache_info"):
        pyuca.Collator = functools.lru_cache(pyuca.Collator)

    entries = {}
    for page in PAGES:
        for lang in LANGUAGES:
            entries[f"{lang}/{page}"] = load_json(f"backend-data/pages/{page}-{lang}.json")

    trips = {}
    for lang in ("ru", "en"):
        data = prepare_all(lang)
        trips[lang] = data.pop("trips")
        for key, value in data.items():
            entries[f"{lang}/{key}"] = value
    entries["ru/plans"] = load_json("backend-data/plans-ru.json")
    # prepare.py opens this file with the default encoding.
    entries["en/plans"] = load_json("backend-data/plans-en.json", encoding=None)

    posts = build_posts(trips)
    for lang in LANGUAGES:
        entries[f"{lang}/post-count"] = len(posts) / 2
    for key, post in posts.items():
        entries[f"{post['language']}/posts/{key}"] = post
    return entries


def normalize(value):
    """Convert a value into the shape Firebase returns when reading it back."""
    if isinstance(value, dict):
        items = {}
        for k, v in value.items():
            v = normalize(v)
            if v is not None:
                items[str(k)] = v
        if not items:
            return None
        # Firebase may return sparse arrays as objects keyed by index.
        if all(k.isdigit() and str(int(k)) == k for k in items):
            size = max(int(k) for k in items) + 1
            if size <= 2 * len(items):
                return [items.get(str(i)) for i in range(size)]
        return items
    if isinstance(value, (list, tuple)):
        items = [normalize(v) for v in value]
        if all(v is None for v in items):
            return None
        present = sum(v is not None for v in items)
        while items and items[-1] is None:
            items.pop()
        if len(items) > 2 * present:
            return {str(i): v for i, v in enumerate(items) if v is not None}
        return items
    if isinstance(value, float) and value.is_integer():
        return int(value)
    return value


def fingerprint(value):
    payload = json.dumps(normalize(value), sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


EMPTY_HASH = fingerprint(None)


def load_state():
    try:
        state = load_json(STATE_FILE)
    except (OSError, ValueError):
        return None
    if state.get("database") != DATABASE_URL:
        return None
    return state.get("entries")


def save_state(state):
    tmp = STATE_FILE.with_suffix(".tmp")
    tmp.write_text(
        json.dumps({"database": DATABASE_URL, "entries": state}, indent=0, sort_keys=True),
        encoding="utf-8",
    )
    os.replace(tmp, STATE_FILE)


def read_remote_state(ref):
    state = {}
    for lang in LANGUAGES:
        print(f"Reading current Firebase data for {lang}")
        remote = ref.child(lang).get() or {}
        for key in META_KEYS:
            if key in remote:
                state[f"{lang}/{key}"] = fingerprint(remote[key])
        for key, post in (remote.get("posts") or {}).items():
            state[f"{lang}/posts/{key}"] = fingerprint(post)
    return state


def reconcile_remote_keys(ref, state):
    """Cheaply align the cache with the post keys that actually exist remotely."""
    state = dict(state)
    for lang in LANGUAGES:
        prefix = f"{lang}/posts/"
        remote_keys = set((ref.child(f"{lang}/posts").get(shallow=True) or {}).keys())
        cached_keys = {path[len(prefix):] for path in state if path.startswith(prefix)}
        for key in cached_keys - remote_keys:
            del state[prefix + key]
        for key in remote_keys - cached_keys:
            state[prefix + key] = None
    return state


def diff_entries(entries, state):
    hashes = {path: fingerprint(value) for path, value in entries.items()}
    new = sorted(p for p in hashes if p not in state and hashes[p] != EMPTY_HASH)
    changed = sorted(p for p in hashes if p in state and state[p] != hashes[p])
    removed = sorted(p for p in state if p not in hashes and "/posts/" in p)
    return hashes, new, changed, removed


def batches(paths, entries):
    batch, size = [], 0
    for path in paths:
        length = len(json.dumps(entries.get(path), ensure_ascii=False).encode("utf-8"))
        if batch and size + length > BATCH_BYTES:
            yield batch
            batch, size = [], 0
        batch.append(path)
        size += length
    if batch:
        yield batch


def upload(ref, entries, hashes, paths, removed, state):
    # Deletions go last so an interrupted run never leaves the site missing posts.
    pending = paths + removed
    with tqdm.tqdm(total=len(pending), desc="Uploading") as bar:
        for batch in batches(pending, entries):
            ref.update({path: entries.get(path) for path in batch})
            for path in batch:
                if path in hashes:
                    state[path] = hashes[path]
                else:
                    state.pop(path, None)
            save_state(state)
            bar.update(len(batch))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dry-run", action="store_true", help="show changes without uploading")
    parser.add_argument("--refresh", action="store_true", help="ignore the local cache and re-read Firebase")
    args = parser.parse_args()

    os.chdir(ROOT)
    entries = build_entries()

    cred = credentials.Certificate(str(ROOT / "google-key.json"))
    firebase_admin.initialize_app(cred, {"databaseURL": DATABASE_URL})
    ref = db.reference("/")

    state = None if args.refresh else load_state()
    if state is None:
        state = read_remote_state(ref)
    else:
        state = reconcile_remote_keys(ref, state)

    hashes, new, changed, removed = diff_entries(entries, state)
    for label, paths in (("New", new), ("Changed", changed), ("Removed", removed)):
        print(f"{label}: {len(paths)}")
        for path in paths:
            print(f"  {path}")

    if args.dry_run:
        print("Dry run, nothing uploaded.")
        return

    save_state(state)
    if new or changed or removed:
        upload(ref, entries, hashes, new + changed, removed, state)
    else:
        print("Everything is up to date.")

    generate_sitemap()


if __name__ == "__main__":
    main()
