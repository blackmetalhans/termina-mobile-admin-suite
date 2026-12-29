#!/usr/bin/env python3
"""
Termina Mobile Admin Suite — Local Datamine & Cut-Content Scanner
Run this script against YOUR OWN legally purchased copy of Fear & Hunger 2: Termina
(either an Android .apk or a PC/mobile `www` directory). It does NOT distribute any
copyrighted assets; it generates a local JSON/Markdown report for research & modding.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import zipfile
from pathlib import Path
from typing import Any, Callable

KW_UNUSED = re.compile(
    r"^(///|UNUSED|EMPTY|TEST|DEBUG|OLD|CUT|TEMP|BETA|COPY)|test_|_test|unused|placeholder|\?\?\?",
    re.I,
)
KW_ASSET = re.compile(
    r"unused|test|debug|beta|old|temp|placeholder|backup|copy|wip|cut|prototype",
    re.I,
)
KW_STORY = re.compile(
    r"logic|telectro|ending|moonscorch|rher|gro-goroth|grogoroth|sylvian|vinushka|alll-mer|affinity|hexen|bunker|tower|hollow|termina|kaiser|perkele|sulfur",
    re.I,
)
KW_MAP = re.compile(
    r"test|debug|unused|old|copy|beta|cut|temp|hexen|bunker|logic|tower|ending|secret|dev|room|hollow|white|void",
    re.I,
)


def scan_db(arr: list[dict[str, Any] | None]) -> list[dict[str, Any]]:
    out = []
    for entry in arr:
        if not entry:
            continue
        name = (entry.get("name") or "").strip()
        if name and KW_UNUSED.search(name):
            desc = (entry.get("description") or "").replace("\n", " ").strip()
            out.append({"id": entry["id"], "name": name, "desc": desc[:140]})
    return out


def make_reader(target: Path) -> tuple[Callable[[str], Any], list[str], Callable[[], None]]:
    if target.is_file() and target.suffix.lower() in {".apk", ".zip"}:
        zf = zipfile.ZipFile(target, "r")
        names = zf.namelist()
        prefix = "assets/www/" if any(n.startswith("assets/www/data/") for n in names) else "www/"

        def read_json(rel: str) -> Any:
            with zf.open(prefix + rel) as fh:
                return json.loads(fh.read().decode("utf-8"))

        rel_assets = [n[len(prefix):] for n in names if n.startswith(prefix)]
        return read_json, rel_assets, zf.close

    if target.is_dir():
        root = target / "www" if (target / "www" / "data").is_dir() else target
        if not (root / "data" / "System.json").is_file():
            sys.exit(f"[ERR] Could not find data/System.json under: {root}")

        def read_json(rel: str) -> Any:
            return json.loads((root / rel).read_text(encoding="utf-8"))

        rel_assets = []
        for p in root.rglob("*"):
            if p.is_file():
                rel_assets.append(p.relative_to(root).as_posix())
        return read_json, rel_assets, lambda: None

    sys.exit(f"[ERR] Invalid target (expected .apk or www folder): {target}")


def main() -> None:
    ap = argparse.ArgumentParser(description="Scan your own copy of Fear & Hunger 2: Termina for unused/cut references.")
    ap.add_argument("target", type=Path, help="Path to base.apk or RPG Maker MV www/ directory")
    ap.add_argument("-o", "--output", type=Path, default=Path("datamine_report.json"), help="Output JSON report path")
    args = ap.parse_args()

    read_json, rel_assets, cleanup = make_reader(args.target)
    try:
        sysd = read_json("data/System.json")
        skills = read_json("data/Skills.json")
        items = read_json("data/Items.json")
        weapons = read_json("data/Weapons.json")
        armors = read_json("data/Armors.json")
        maps = read_json("data/MapInfos.json")
        ces = read_json("data/CommonEvents.json")
    finally:
        cleanup()

    report = {
        "counts": {
            "items_named": sum(1 for x in items if x and x.get("name")),
            "weapons_named": sum(1 for x in weapons if x and x.get("name")),
            "armors_named": sum(1 for x in armors if x and x.get("name")),
            "skills_named": sum(1 for x in skills if x and x.get("name")),
            "maps": sum(1 for x in maps if x),
            "common_events": sum(1 for x in ces if x),
            "switches_named": sum(1 for s in sysd.get("switches", []) if s),
            "variables_named": sum(1 for v in sysd.get("variables", []) if v),
        },
        "unused_items": scan_db(items),
        "unused_weapons": scan_db(weapons),
        "unused_armors": scan_db(armors),
        "unused_skills": scan_db(skills),
        "interesting_maps": [
            {"id": m["id"], "name": m.get("name", ""), "parentId": m.get("parentId", 0)}
            for m in maps
            if m and KW_MAP.search(m.get("name", ""))
        ],
        "asset_filename_hints": sorted(
            p for p in rel_assets if KW_ASSET.search(os.path.basename(p))
        ),
        "story_switches": [
            {"id": i, "name": s}
            for i, s in enumerate(sysd.get("switches", []))
            if s and KW_STORY.search(s)
        ],
        "story_variables": [
            {"id": i, "name": v}
            for i, v in enumerate(sysd.get("variables", []))
            if v and KW_STORY.search(v)
        ],
    }

    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Saved report to {args.output}")
    print("     Counts:", report["counts"])
    print(
        "     Found:",
        f"unused_items={len(report['unused_items'])}",
        f"unused_weapons={len(report['unused_weapons'])}",
        f"unused_armors={len(report['unused_armors'])}",
        f"unused_skills={len(report['unused_skills'])}",
        f"interesting_maps={len(report['interesting_maps'])}",
        f"asset_hints={len(report['asset_filename_hints'])}",
    )


if __name__ == "__main__":
    main()
