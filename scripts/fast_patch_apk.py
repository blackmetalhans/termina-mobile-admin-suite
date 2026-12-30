#!/usr/bin/env python3
"""
fast_patch_apk.py — Fast ZIP-level APK patcher for Fear & Hunger 1 & 2: Termina (Android)

Patches your own legally obtained APK (supports both `assets/www/` and `www/` layouts)
without unpacking 1.4 GB with apktool:
  1. Auto-detects RPG Maker MV root prefix (`assets/www/` or `www/`).
  2. Streams every entry preserving original compression (ZIP_STORED / ZIP_DEFLATED).
  3. Strips old META-INF signature files (MANIFEST.MF, *.SF, *.RSA, *.DSA, *.EC, STAMP-CERT-SHA256).
  4. Injects plugins/TerminaAdminDebug.js into <prefix>js/plugins/.
  5. Registers (or re-enables) TerminaAdminDebug in <prefix>js/plugins.js safely
     (handles UTF-8 BOM, CRLF, empty arrays, trailing commas, and missing semicolons).

After running this script, align and sign the output APK:
  java -jar uber-apk-signer.jar -a <output_unsigned.apk>
  (If using apksigner directly, run `zipalign -p -f 4` FIRST.)

Zero copyrighted assets are included or downloaded by this script.
"""

from __future__ import annotations

import argparse
import re
import sys
import zipfile
from pathlib import Path

SIG_EXTS = (".sf", ".rsa", ".dsa", ".ec")
DEFAULT_PLUGIN_NAME = "TerminaAdminDebug"
PLUGIN_ENTRY_TEMPLATE = (
    '{{"name":"{name}","status":true,'
    '"description":"Dual-game touch-friendly Android Admin & Debug Suite (community mod).","parameters":{{}}}}'
)


def is_old_signature(name: str) -> bool:
    low = name.lower()
    if not low.startswith("meta-inf/"):
        return False
    base = low.split("/", 1)[1]
    return (
        base == "manifest.mf"
        or base == "stamp-cert-sha256"
        or base.startswith("sig-")
        or any(base.endswith(ext) for ext in SIG_EXTS)
    )


def detect_www_prefix(names: list[str]) -> str:
    candidates = []
    if any(n == "assets/www/js/plugins.js" for n in names):
        candidates.append("assets/www/")
    if any(n == "www/js/plugins.js" for n in names):
        candidates.append("www/")
    if len(candidates) == 1:
        return candidates[0]
    found = [n for n in names if n.lower().endswith("js/plugins.js")]
    if len(candidates) > 1:
        raise RuntimeError(f"Ambiguous RPG Maker MV layout (found multiple plugins.js): {found}")
    raise RuntimeError(f"Could not find assets/www/js/plugins.js or www/js/plugins.js in APK. Matches: {found}")


def register_plugin(plugins_js_bytes: bytes, plugin_name: str = DEFAULT_PLUGIN_NAME) -> tuple[bytes, bool]:
    text = plugins_js_bytes.decode("utf-8-sig")
    if "$plugins" not in text:
        raise RuntimeError("plugins.js does not contain a `$plugins` declaration.")

    entry = PLUGIN_ENTRY_TEMPLATE.format(name=plugin_name)
    existing_rx = re.compile(
        rf'("name"\s*:\s*"{re.escape(plugin_name)}"\s*,\s*"status"\s*:\s*)(false|true)'
    )
    m = existing_rx.search(text)
    if m:
        if m.group(2) == "false":
            updated = text[:m.start(2)] + "true" + text[m.end(2):]
            return updated.encode("utf-8"), True
        return text.encode("utf-8"), False

    newline = "\r\n" if "\r\n" in text else "\n"
    arr_rx = re.compile(r"(\[\s*)(.*?)(\s*\])(\s*;?\s*(?://[^\r\n]*)?\s*)$", re.S)
    match = arr_rx.search(text)
    if not match:
        raise RuntimeError("Could not locate closing `]` of `$plugins` array in plugins.js")

    inner = match.group(2).rstrip()
    if inner.endswith(","):
        inner = inner[:-1].rstrip()
    if inner:
        new_inner = f"{inner},{newline}{entry}"
    else:
        new_inner = f"{newline}{entry}"

    suffix = match.group(4)
    if ";" not in suffix:
        suffix = ";" + newline
    updated = text[:match.start()] + match.group(1) + new_inner + newline + match.group(3) + suffix
    return updated.encode("utf-8"), True


def patch_apk(
    in_apk: Path,
    out_apk: Path,
    plugin_src: Path,
    plugin_name: str = DEFAULT_PLUGIN_NAME,
    extra_plugins: list[tuple[Path, str]] | None = None,
) -> None:
    if not in_apk.is_file():
        raise FileNotFoundError(f"Input APK not found: {in_apk}")
    if not plugin_src.is_file():
        raise FileNotFoundError(f"Plugin file not found: {plugin_src}")
    if in_apk.resolve() == out_apk.resolve():
        raise ValueError("Output APK path must be different from input APK path.")

    plugins_to_inject: list[tuple[Path, str]] = [(plugin_src, plugin_name)]
    for ep_path, ep_name in (extra_plugins or []):
        if not ep_path.is_file():
            raise FileNotFoundError(f"Extra plugin file not found: {ep_path}")
        plugins_to_inject.append((ep_path, ep_name))

    out_apk.parent.mkdir(parents=True, exist_ok=True)

    copied = 0
    stripped = 0
    registered_names: list[str] = []
    replaced_plugins: list[str] = []
    found_plugins_js = False

    with zipfile.ZipFile(in_apk, "r") as zin:
        prefix = detect_www_prefix(zin.namelist())
        rel_targets = {f"{prefix}js/plugins/{pname}.js": (psrc, pname) for psrc, pname in plugins_to_inject}
        plugins_js_path = f"{prefix}js/plugins.js"

        with zipfile.ZipFile(out_apk, "w", allowZip64=True) as zout:
            for info in zin.infolist():
                if is_old_signature(info.filename):
                    stripped += 1
                    continue
                if info.filename in rel_targets:
                    replaced_plugins.append(rel_targets[info.filename][1])
                    continue
                data = zin.read(info.filename)
                if info.filename == plugins_js_path:
                    found_plugins_js = True
                    for _, pname in plugins_to_inject:
                        data, did = register_plugin(data, plugin_name=pname)
                        if did:
                            registered_names.append(pname)
                new_info = zipfile.ZipInfo(info.filename, date_time=info.date_time)
                new_info.compress_type = info.compress_type
                new_info.external_attr = info.external_attr
                new_info.create_system = info.create_system
                zout.writestr(new_info, data)
                copied += 1

            if not found_plugins_js:
                raise RuntimeError(f"Expected {plugins_js_path} was not processed.")

            for rel_path, (psrc, _) in rel_targets.items():
                plugin_info = zipfile.ZipInfo(rel_path)
                plugin_info.compress_type = zipfile.ZIP_DEFLATED
                plugin_info.external_attr = 0o644 << 16
                zout.writestr(plugin_info, psrc.read_bytes())

    print(f"[OK] Patched APK written to: {out_apk}")
    print(f"     Layout detected: {prefix} | Entries copied: {copied} | META-INF stripped: {stripped}")
    print(f"     plugins.js registered: {registered_names} | overwritten: {replaced_plugins}")
    print(f"     Next step: java -jar uber-apk-signer.jar -a \"{out_apk}\"")
    print("     (If using apksigner directly, run `zipalign -p -f 4` BEFORE signing.)")


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(
        description="Fast ZIP-level APK patcher for F&H1 & Termina (no apktool required)."
    )
    parser.add_argument("input_apk", type=Path, help="Path to your own legally obtained F&H1 or Termina APK")
    parser.add_argument("output_apk", type=Path, help="Output path for the unsigned patched APK")
    parser.add_argument(
        "--plugin",
        type=Path,
        default=repo_root / "plugins" / "TerminaAdminDebug.js",
        help="Path to primary plugin (defaults to repo plugins/TerminaAdminDebug.js)",
    )
    parser.add_argument(
        "--plugin-name",
        default=DEFAULT_PLUGIN_NAME,
        help="Plugin name to register in plugins.js (default: TerminaAdminDebug)",
    )
    parser.add_argument(
        "--extra-plugin",
        type=Path,
        action="append",
        default=[],
        help="Additional thin JS plugin path to inject (uses file stem as plugin name). Can be repeated.",
    )
    parser.add_argument(
        "--with-perf",
        action="store_true",
        help="Automatically include repo plugins/FungerMobilePerf.js alongside the primary plugin.",
    )
    args = parser.parse_args()
    extras: list[tuple[Path, str]] = [(p, p.stem) for p in args.extra_plugin]
    if args.with_perf:
        extras.append((repo_root / "plugins" / "FungerMobilePerf.js", "FungerMobilePerf"))
    patch_apk(args.input_apk, args.output_apk, args.plugin, plugin_name=args.plugin_name, extra_plugins=extras)
    return 0


if __name__ == "__main__":
    sys.exit(main())
