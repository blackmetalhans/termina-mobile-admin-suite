#!/usr/bin/env python3
"""
Dual-Game Mobile Admin Suite — Local Datamine & Cut-Content Scanner
Run this script against YOUR OWN legally purchased copy of Fear & Hunger 1 or 2: Termina
(either an Android .apk or a PC/mobile `www` directory). It does NOT distribute any
copyrighted assets; it generates a local JSON report for research & modding.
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

# Word-bounded patterns to avoid false positives on Old Coin, Cutlass, Empty Scroll, Gold, Temple, etc.
KW_UNUSED = re.compile(
    r"^(?:/{3,}|UNUSED\b|TEST\b|DEBUG\b|CUT\b|TEMP\b|BETA\b|COPY\b)"
    r"|(?:^|[_\-\s])(?:test|debug|unused|placeholder|wip|prototype)(?:$|[_\-\s\.])"
    r"|\?\?\?",
    re.I,
)
KW_ASSET = re.compile(
    r"(?:^|[_\-\s\.])(?:unused|test|debug|beta|old|temp|placeholder|backup|copy|wip|cut|prototype)(?:$|[_\-\s\.])",
    re.I,
)
KW_STORY_TERMINA = re.compile(
    r"\b(?:logic|telectro|ending|moonscorch\w*|rher|gro-?goroth|sylvian|vinushka|alll?-?mer|affinity|hexen|bunker|tower|termina|kaiser|perkele|sulfur)\b",
    re.I,
)
KW_STORY_FH1 = re.compile(
    r"\b(?:mahabre|ma['’]habre|le['’]?garde|nas['’]?hrah|d['’]?arce|enki|cahara|ragnvaldr|depths|gro-?goroth|sylvian|alll?-?mer|affinity|hexen|crow\s+mauler|pocketcat|penance|francis|chambara|valteil|nilvan|skin\s+bible|ending\s+[a-e])\b",
    re.I,
)
KW_MAP = re.compile(
    r"(?:^|[_\-\s])(?:test|debug|unused|copy|beta|cut|temp|hexen|backroom\w*|dev|void|person)(?:$|[_\-\s])",
    re.I,
)


def detect_game(sysd: dict[str, Any], requested: str) -> str:
    if requested != "auto":
        return requested
    title = str(sysd.get("gameTitle") or "").lower()
    if "termina" in title:
        return "termina"
    if ("fear & hunger" in title or "fear and hunger" in title) and "2" not in title:
        return "fh1"
    switches = sysd.get("switches") if isinstance(sysd.get("switches"), list) else []
    if len(switches) > 3500:
        return "termina"
    return "fh1"


def scan_db(arr: Any) -> list[dict[str, Any]]:
    if not isinstance(arr, list):
        return []
    out = []
    for entry in arr:
        if not isinstance(entry, dict):
            continue
        name = str(entry.get("name") or "").strip()
        if name and KW_UNUSED.search(name):
            desc = str(entry.get("description") or "").replace("\n", " ").strip()
            out.append({"id": entry.get("id"), "name": name, "desc": desc[:140]})
    return out


def safe_json_loads(raw: bytes, label: str) -> Any:
    try:
        return json.loads(raw.decode("utf-8-sig"))
    except UnicodeDecodeError:
        return json.loads(raw.decode("utf-8", errors="replace"))
    except json.JSONDecodeError as exc:
        print(f"[WARN] Failed to parse {label}: {exc}", file=sys.stderr)
        return []


def make_reader(target: Path) -> tuple[Callable[[str], Any], list[str], Callable[[], None]]:
    if target.is_file() and target.suffix.lower() in {".apk", ".zip"}:
        zf = zipfile.ZipFile(target, "r")
        names = zf.namelist()
        if any(n.startswith("assets/www/data/") for n in names):
            prefix = "assets/www/"
        elif any(n.startswith("www/data/") for n in names):
            prefix = "www/"
        else:
            zf.close()
            sys.exit(f"[ERR] Could not find assets/www/data/ or www/data/ inside: {target}")

        def read_json(rel: str) -> Any:
            full = prefix + rel
            if full not in zf.namelist():
                print(f"[WARN] Missing {full} in archive", file=sys.stderr)
                return {} if rel.endswith("System.json") else []
            with zf.open(full) as fh:
                return safe_json_loads(fh.read(), full)

        rel_assets = [n[len(prefix):] for n in names if n.startswith(prefix)]
        return read_json, rel_assets, zf.close

    if target.is_dir():
        root = target / "www" if (target / "www" / "data").is_dir() else target
        if not (root / "data" / "System.json").is_file():
            sys.exit(f"[ERR] Could not find data/System.json under: {root}")

        def read_json(rel: str) -> Any:
            path = root / rel
            if not path.is_file():
                print(f"[WARN] Missing {path}", file=sys.stderr)
                return {} if rel.endswith("System.json") else []
            return safe_json_loads(path.read_bytes(), str(path))

        rel_assets = [p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()]
        return read_json, rel_assets, lambda: None

    sys.exit(f"[ERR] Invalid target (expected .apk or www folder): {target}")


def main() -> None:
    ap = argparse.ArgumentParser(description="Scan your own copy of Fear & Hunger 1 or 2: Termina for unused/cut references.")
    ap.add_argument("target", type=Path, help="Path to base.apk or RPG Maker MV www/ directory")
    ap.add_argument("-o", "--output", type=Path, default=Path("datamine_report.json"), help="Output JSON report path")
    ap.add_argument("--game", choices=["auto", "fh1", "termina"], default="auto", help="Game profile (default: auto)")
    args = ap.parse_args()

    read_json, rel_assets, cleanup = make_reader(args.target)
    try:
        sysd = read_json("data/System.json") or {}
        if not isinstance(sysd, dict):
            sysd = {}
        skills = read_json("data/Skills.json")
        items = read_json("data/Items.json")
        weapons = read_json("data/Weapons.json")
        armors = read_json("data/Armors.json")
        maps = read_json("data/MapInfos.json")
        ces = read_json("data/CommonEvents.json")
    finally:
        cleanup()

    game = detect_game(sysd, args.game)
    kw_story = KW_STORY_TERMINA if game == "termina" else KW_STORY_FH1
    switches = sysd.get("switches") if isinstance(sysd.get("switches"), list) else []
    variables = sysd.get("variables") if isinstance(sysd.get("variables"), list) else []

    report = {
        "game_detected": game,
        "game_title": sysd.get("gameTitle", ""),
        "counts": {
            "items_named": sum(1 for x in items if isinstance(x, dict) and x.get("name")),
            "weapons_named": sum(1 for x in weapons if isinstance(x, dict) and x.get("name")),
            "armors_named": sum(1 for x in armors if isinstance(x, dict) and x.get("name")),
            "skills_named": sum(1 for x in skills if isinstance(x, dict) and x.get("name")),
            "maps": sum(1 for x in maps if isinstance(x, dict)),
            "common_events": sum(1 for x in ces if isinstance(x, dict)),
            "switches_named": sum(1 for s in switches if s),
            "variables_named": sum(1 for v in variables if v),
        },
        "unused_items": scan_db(items),
        "unused_weapons": scan_db(weapons),
        "unused_armors": scan_db(armors),
        "unused_skills": scan_db(skills),
        "interesting_maps": [
            {"id": m.get("id"), "name": m.get("name", ""), "parentId": m.get("parentId", 0)}
            for m in maps
            if isinstance(m, dict) and KW_MAP.search(str(m.get("name", "")))
        ],
        "asset_filename_hints": sorted(
            p for p in rel_assets if KW_ASSET.search(os.path.basename(p))
        ),
        "story_switches": [
            {"id": i, "name": s}
            for i, s in enumerate(switches)
            if s and kw_story.search(str(s))
        ],
        "story_variables": [
            {"id": i, "name": v}
            for i, v in enumerate(variables)
            if v and kw_story.search(str(v))
        ],
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Saved {game} report to {args.output}")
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
