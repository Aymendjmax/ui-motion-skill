#!/usr/bin/env python3
"""Deterministic search and lazy access for the private UI Motion reference packs.

The default operation reads metadata only. Fetching requires an exact catalog id,
a valid private source, a recorded reason, and a selected resource type.
"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import os
import shutil
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Iterator

SCRIPT = Path(__file__).resolve()
SKILL_ROOT = SCRIPT.parents[1]
REPO_ROOT = SCRIPT.parents[2]
LIBRARY_ROOT = SKILL_ROOT / "library"
CATALOG_PATH = LIBRARY_ROOT / "index" / "catalog.json"
MANIFEST_PATH = LIBRARY_ROOT / "source-manifest.json"
DEFAULT_CACHE = Path(os.environ.get("UI_MOTION_CACHE", Path.home() / ".cache" / "ui-motion"))


def load_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def load_catalog() -> dict[str, Any]:
    return load_json(CATALOG_PATH)


def load_manifest() -> dict[str, Any]:
    return load_json(MANIFEST_PATH)


def entries() -> list[dict[str, Any]]:
    return load_catalog()["entries"]


def find_entry(entry_id: str) -> dict[str, Any]:
    for entry in entries():
        if entry["id"] == entry_id:
            return entry
    raise SystemExit(f"No catalog match for '{entry_id}'. Refusing unmatched access.")


def tokens(value: str) -> set[str]:
    return {x for x in __import__("re").findall(r"[a-z0-9]+", value.lower()) if len(x) > 1}


def search(args: argparse.Namespace) -> int:
    query_tokens = tokens(args.query or "")
    results = []
    for entry in entries():
        if args.category and entry["category"] != args.category:
            continue
        if args.subcategory and entry["subcategory"] != args.subcategory:
            continue
        if args.role and args.role not in entry["roles"]:
            continue
        if args.format and args.format not in entry["formats"]:
            continue
        haystack = tokens(" ".join([
            entry["id"], entry["title"], entry["category"], entry["subcategory"],
            " ".join(entry["roles"]), " ".join(entry["use_for"]),
            " ".join(entry["avoid_for"]), " ".join(entry["search_terms"]),
        ]))
        title_tokens = tokens(entry["title"])
        matched = query_tokens & haystack
        if query_tokens and not matched:
            continue
        score = 0.0
        score += 55.0 * len(matched) / max(1, len(query_tokens))
        score += 20.0 * len(query_tokens & title_tokens) / max(1, len(query_tokens))
        score += 10.0 if entry["evidence"] == "rendered-example" else 0.0
        score += 10.0 if entry["source"]["license"] != "unknown" else -30.0
        score += min(5.0, entry["asset_count"] / 20.0)
        results.append((score, entry))
    results.sort(key=lambda pair: (-pair[0], pair[1]["title"].casefold()))
    output = []
    for score, entry in results[: args.limit]:
        output.append({
            "score": round(score, 2),
            "id": entry["id"],
            "title": entry["title"],
            "category": entry["category"],
            "subcategory": entry["subcategory"],
            "roles": entry["roles"],
            "use_for": entry["use_for"],
            "avoid_for": entry["avoid_for"],
            "evidence": entry["evidence"],
            "license": entry["source"]["license"],
            "assets": entry["asset_count"],
        })
    print(json.dumps({"query": args.query or "", "count": len(output), "results": output}, indent=2))
    return 0


def source_config() -> dict[str, Any]:
    manifest = load_manifest()
    for source in manifest["sources"]:
        if source["id"] == "local-private-library" and source.get("enabled"):
            root = os.environ.get("UI_MOTION_LIBRARY_ROOT")
            source = dict(source)
            source["resolved_root"] = str(Path(root).expanduser().resolve()) if root else str((MANIFEST_PATH.parent / source["root"]).resolve())
            if Path(source["resolved_root"]).exists():
                return source
        if source["id"] == "private-http-source" and source.get("enabled"):
            base = os.environ.get("UI_MOTION_LIBRARY_URL") or source.get("base_url")
            if base:
                source = dict(source)
                source["resolved_url"] = base.rstrip("/")
                return source
    root = os.environ.get("UI_MOTION_LIBRARY_ROOT")
    if root:
        return {"id": "local-private-library", "kind": "local", "resolved_root": str(Path(root).expanduser().resolve()), "license": "private-reference"}
    url = os.environ.get("UI_MOTION_LIBRARY_URL")
    if url:
        return {"id": "private-http-source", "kind": "http", "resolved_url": url.rstrip("/"), "license": "private-reference"}
    raise SystemExit("No private library source is configured. Set UI_MOTION_LIBRARY_ROOT or UI_MOTION_LIBRARY_URL.")


def safe_relative(path: str) -> Path:
    candidate = Path(path)
    if candidate.is_absolute() or ".." in candidate.parts:
        raise SystemExit("Unsafe catalog path rejected.")
    return candidate


def guide_path(entry: dict[str, Any]) -> str:
    return entry["path"]


def asset_path(entry: dict[str, Any], asset: str | None) -> str:
    if not asset:
        raise SystemExit("Asset access requires --asset with an exact relative filename.")
    relative = safe_relative(asset)
    base = Path(entry["path"]).parent
    return str(base / relative)


def read_remote(source: dict[str, Any], relative: str, headers: dict[str, str] | None = None) -> tuple[bytes, str | None]:
    url = source["resolved_url"] + "/" + urllib.parse.quote(relative, safe="/")
    request = urllib.request.Request(url, headers=headers or {})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.read(), response.headers.get("ETag")
    except urllib.error.HTTPError as exc:
        if exc.code == 304:
            return b"", "304"
        raise SystemExit(f"Private source request failed ({exc.code}): {url}") from exc
    except urllib.error.URLError as exc:
        raise SystemExit(f"Private source is unreachable: {exc.reason}") from exc


def read_source(source: dict[str, Any], relative: str, headers: dict[str, str] | None = None) -> tuple[bytes, str | None]:
    relative_path = safe_relative(relative)
    if source["kind"] == "local":
        root = Path(source["resolved_root"]).resolve()
        path = (root / relative_path).resolve()
        if root not in path.parents:
            raise SystemExit("Resolved path escaped the configured source root.")
        if not path.is_file():
            raise SystemExit(f"Private source file not found: {relative}")
        return path.read_bytes(), None
    return read_remote(source, relative, headers)


@contextlib.contextmanager
def exclusive_lock(path: Path, timeout: float = 30.0) -> Iterator[None]:
    path.parent.mkdir(parents=True, exist_ok=True)
    deadline = time.time() + timeout
    fd = None
    while fd is None:
        try:
            fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        except FileExistsError:
            if time.time() >= deadline:
                raise SystemExit(f"Timed out waiting for cache lock: {path.name}")
            time.sleep(0.05)
    try:
        os.write(fd, f"pid={os.getpid()}\n".encode())
        os.close(fd)
        yield
    finally:
        path.unlink(missing_ok=True)


def cache_state(cache: Path) -> dict[str, Any]:
    path = cache / "cache-manifest.json"
    if not path.exists():
        return {"schema_version": "1.0.0", "resources": {}}
    return load_json(path)


def save_cache_state(cache: Path, state: dict[str, Any]) -> None:
    cache.mkdir(parents=True, exist_ok=True)
    temp = cache / "cache-manifest.json.tmp"
    temp.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    temp.replace(cache / "cache-manifest.json")


def cache_resource(args: argparse.Namespace) -> int:
    entry = find_entry(args.id)
    if not args.reason or len(args.reason.strip()) < 8:
        raise SystemExit("Fetch requires a meaningful --reason (at least 8 characters).")
    source = source_config()
    relative = guide_path(entry) if args.files == "guide" else asset_path(entry, args.asset)
    resource_id = f"{entry['id']}::{relative}"
    cache = Path(args.cache).expanduser().resolve()
    state = cache_state(cache)
    cached = state["resources"].get(resource_id)
    if cached and (cache / cached["object"]).is_file():
        if args.sha256 and cached["sha256"] != args.sha256.lower():
            raise SystemExit(f"Checksum mismatch for cached resource: expected {args.sha256}, got {cached['sha256']}")
        cached["last_used"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        save_cache_state(cache, state)
        print(json.dumps({"status": "cache-hit", "id": entry["id"], "resource": relative, "path": str(cache / cached["object"]), "sha256": cached["sha256"]}, indent=2))
        return 0

    lock_name = hashlib.sha256(resource_id.encode()).hexdigest() + ".lock"
    with exclusive_lock(cache / "locks" / lock_name):
        state = cache_state(cache)
        cached = state["resources"].get(resource_id)
        if cached and (cache / cached["object"]).is_file():
            if args.sha256 and cached["sha256"] != args.sha256.lower():
                raise SystemExit(f"Checksum mismatch for cached resource: expected {args.sha256}, got {cached['sha256']}")
            cached["last_used"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            save_cache_state(cache, state)
            print(json.dumps({"status": "cache-hit-after-lock", "id": entry["id"], "resource": relative, "path": str(cache / cached["object"]), "sha256": cached["sha256"]}, indent=2))
            return 0
        headers = {}
        if cached and cached.get("etag"):
            headers["If-None-Match"] = cached["etag"]
        body, etag = read_source(source, relative, headers)
        if etag == "304" and cached:
            if args.sha256 and cached["sha256"] != args.sha256.lower():
                raise SystemExit(f"Checksum mismatch for cached resource: expected {args.sha256}, got {cached['sha256']}")
            cached["last_used"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            save_cache_state(cache, state)
            print(json.dumps({"status": "not-modified", "id": entry["id"], "resource": relative, "path": str(cache / cached["object"]), "sha256": cached["sha256"]}, indent=2))
            return 0
        digest = hashlib.sha256(body).hexdigest()
        if args.sha256 and digest != args.sha256.lower():
            raise SystemExit(f"Checksum mismatch: expected {args.sha256}, got {digest}")
        object_rel = Path("objects") / "sha256" / digest[:2] / digest
        object_path = cache / object_rel
        object_path.parent.mkdir(parents=True, exist_ok=True)
        if not object_path.exists():
            temp = object_path.with_suffix(".tmp")
            temp.write_bytes(body)
            temp.replace(object_path)
        now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        state["resources"][resource_id] = {
            "entry_id": entry["id"], "resource": relative, "object": str(object_rel),
            "sha256": digest, "source": source["id"], "license": entry["source"]["license"],
            "reason": args.reason, "etag": etag, "downloaded_at": now, "last_used": now
        }
        save_cache_state(cache, state)
        print(json.dumps({"status": "downloaded", "id": entry["id"], "resource": relative, "path": str(object_path), "sha256": digest, "reason": args.reason}, indent=2))
    return 0


def inspect(args: argparse.Namespace) -> int:
    entry = find_entry(args.id)
    if args.mode == "metadata":
        print(json.dumps(entry, indent=2))
        return 0
    source = source_config()
    body, _ = read_source(source, guide_path(entry))
    text = body.decode("utf-8", errors="replace")
    if args.mode == "excerpt":
        text = "\n".join(text.splitlines()[: args.lines])
    print(text)
    return 0


def cache_status(args: argparse.Namespace) -> int:
    cache = Path(args.cache).expanduser().resolve()
    state = cache_state(cache)
    resources = state.get("resources", {})
    size = sum((cache / r["object"]).stat().st_size for r in resources.values() if (cache / r["object"]).is_file())
    print(json.dumps({"cache": str(cache), "resources": len(resources), "bytes": size, "manifest": str(cache / "cache-manifest.json")}, indent=2))
    return 0


def cache_clean(args: argparse.Namespace) -> int:
    cache = Path(args.cache).expanduser().resolve()
    state = cache_state(cache)
    if args.all:
        shutil.rmtree(cache, ignore_errors=True)
        print(json.dumps({"status": "purged", "cache": str(cache)}, indent=2))
        return 0
    cutoff = time.time() - args.older_than_days * 86400
    removed = 0
    for key, resource in list(state.get("resources", {}).items()):
        try:
            when = time.mktime(time.strptime(resource.get("last_used", "1970-01-01T00:00:00Z"), "%Y-%m-%dT%H:%M:%SZ"))
        except ValueError:
            when = 0
        if when < cutoff:
            (cache / resource["object"]).unlink(missing_ok=True)
            del state["resources"][key]
            removed += 1
    save_cache_state(cache, state)
    print(json.dumps({"status": "purged-old", "removed": removed, "cache": str(cache)}, indent=2))
    return 0


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Search and selectively read/fetch private UI Motion references")
    sub = p.add_subparsers(dest="command", required=True)
    s = sub.add_parser("search")
    s.add_argument("query", nargs="?", default="")
    s.add_argument("--category")
    s.add_argument("--subcategory")
    s.add_argument("--role")
    s.add_argument("--format", dest="format")
    s.add_argument("--limit", type=int, default=5)
    s.set_defaults(func=search)
    i = sub.add_parser("inspect")
    i.add_argument("id")
    i.add_argument("--mode", choices=["metadata", "excerpt", "full"], default="metadata")
    i.add_argument("--lines", type=int, default=80)
    i.set_defaults(func=inspect)
    f = sub.add_parser("fetch")
    f.add_argument("id")
    f.add_argument("--files", choices=["guide", "asset"], required=True)
    f.add_argument("--asset")
    f.add_argument("--reason", required=True)
    f.add_argument("--sha256", help="Optional expected SHA-256 digest")
    f.add_argument("--cache", default=str(DEFAULT_CACHE))
    f.set_defaults(func=cache_resource)
    c = sub.add_parser("cache-status")
    c.add_argument("--cache", default=str(DEFAULT_CACHE))
    c.set_defaults(func=cache_status)
    cl = sub.add_parser("cache-clean")
    cl.add_argument("--cache", default=str(DEFAULT_CACHE))
    cl.add_argument("--all", action="store_true")
    cl.add_argument("--older-than-days", type=int, default=90)
    cl.set_defaults(func=cache_clean)
    return p


if __name__ == "__main__":
    args = parser().parse_args()
    sys.exit(args.func(args))
