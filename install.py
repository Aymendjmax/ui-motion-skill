#!/usr/bin/env python3
"""Install the lightweight Core skill, optionally copying selected private packs."""
from __future__ import annotations

import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PACK_ALIASES = {
    "story-and-hooks": "00-story-and-hooks",
    "editing-workflow": "01-editing-workflow",
    "motion-in-code": "02-motion-in-code",
    "transitions-and-rhythm": "03-transitions-and-rhythm",
    "scenes-and-layouts": "04-scenes-and-layouts",
    "elements-and-3d": "05-elements-and-3d",
    "text-and-captions": "07-text-and-captions",
    "brand-and-app-ads": "brand-and-app-ads",
    "lifestyle-and-learning": "lifestyle-and-learning",
}


def main() -> int:
    parser = argparse.ArgumentParser(description="Install UI Motion Core without the heavy library")
    parser.add_argument("--destination", required=True, help="Target directory for the Core skill")
    parser.add_argument("--pack", action="append", default=[], help="Optional library pack directory name; repeatable")
    parser.add_argument("--pack-destination", default=None, help="Private destination for selected packs")
    args = parser.parse_args()

    destination = Path(args.destination).expanduser().resolve()
    if destination == ROOT or ROOT in destination.parents:
        raise SystemExit("Refusing to install inside the repository root.")
    if destination.exists():
        shutil.rmtree(destination)
    shutil.copytree(ROOT / "skill", destination)

    if args.pack:
        if not args.pack_destination:
            raise SystemExit("--pack-destination is required when --pack is used.")
        pack_dest = Path(args.pack_destination).expanduser().resolve()
        source_root = ROOT / "reference-packs" / "library"
        for pack in args.pack:
            source_name = PACK_ALIASES.get(pack, pack)
            source = (source_root / source_name).resolve()
            if source_root.resolve() not in source.parents or not source.is_dir():
                raise SystemExit(f"Unknown or unsafe pack: {pack}")
            target = pack_dest / source.name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copytree(source, target, dirs_exist_ok=True)
    print(f"Installed Core skill to {destination}")
    if args.pack:
        print(f"Copied selected private packs to {Path(args.pack_destination).expanduser().resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
