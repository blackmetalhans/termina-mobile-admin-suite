#!/usr/bin/env python3
"""
fast_patch_apk.py — Fast ZIP-level APK patcher for Fear & Hunger 2: Termina (Android)

Patches your own legally obtained APK (e.g. from Chokage's Android port) without
unpacking 1.4 GB with apktool:
  1. Streams every entry preserving original compression (ZIP_STORED / ZIP_DEFLATED).
  2. Strips old META-INF signature files (*.SF, *.RSA, *.DSA, *.EC, MANIFEST.MF).
  3. Injects plugins/TerminaAdminDebug.js into assets/www/js/plugins/.
  4. Registers TerminaAdminDebug in assets/www/js/plugins.js (idempotent).

After running this script, sign the output APK with uber-apk-signer or apksigner:
  java -jar uber-apk-signer.jar -a <output_unsigned.apk>

Zero copyrighted assets are included or downloaded by this script.
"""

from __future__ import annotations

import argparse
import re
import sys
import zipfile
from pathlib import Path

SIG_EXTS = (".sf", ".rsa", ".dsa", ".ec")
PLUGIN_REL_PATH = "assets/www/js/plugins/TerminaAdminDebug.js"
PLUGINS_JS_PATH = "assets/www/js/plugins.js"
PLUGIN_ENTRY = (
    ',{"name":"TerminaAdminDebug","status":true,'
    '"description":"Touch-friendly Android Admin & Debug Suite (community mod).","parameters":{}}'
)


def is_old_signature(name: str) -> bool:
    low = name.lower()
    if not low.startswith("meta-inf/"):
        return False
    return low.endswith("manifest.mf") or any(low.endswith(ext) for ext in SIG_EXTS)


def register_plugin(plugins_js_bytes: bytes) -> tuple[bytes, bool]:
    text = plugins_js_bytes.decode("utf-8")
    if re.search(r'"name"\s*:\s*"TerminaAdminDebug"', text):
        return plugins_js_bytes, False
    updated, count = re.subn(r"(\s*\];\s*)$", f"{PLUGIN_ENTRY}\n];\n", text, count=1)
    if count != 1:
        raise RuntimeError("Could not locate closing `];` in assets/www/js/plugins.js")
    return updated.encode("utf-8"), True


def patch_apk(in_apk: Path, out_apk: Path, plugin_src: Path) -> None:
    if not in_apk.is_file():
        raise FileNotFoundError(f"Input APK not found: {in_apk}")
    if not plugin_src.is_file():
        raise FileNotFoundError(f"Plugin file not found: {plugin_src}")

    plugin_bytes = plugin_src.read_bytes()
    out_apk.parent.mkdir(parents=True, exist_ok=True)

    copied = 0
    stripped = 0
    registered = False
    replaced_plugin = False

    with zipfile.ZipFile(in_apk, "r") as zin, zipfile.ZipFile(out_apk, "w", allowZip64=True) as zout:
        for info in zin.infolist():
            if is_old_signature(info.filename):
                stripped += 1
                continue
            if info.filename == PLUGIN_REL_PATH:
                # Replaced below with fresh plugin bytes
                replaced_plugin = True
                continue
            data = zin.read(info.filename)
            if info.filename == PLUGINS_JS_PATH:
                data, registered = register_plugin(data)
            new_info = zipfile.ZipInfo(info.filename, date_time=info.date_time)
            new_info.compress_type = info.compress_type
            new_info.external_attr = info.external_attr
            new_info.create_system = info.create_system
            zout.writestr(new_info, data)
            copied += 1

        plugin_info = zipfile.ZipInfo(PLUGIN_REL_PATH)
        plugin_info.compress_type = zipfile.ZIP_DEFLATED
        zout.writestr(plugin_info, plugin_bytes)

    print(f"[OK] Patched APK written to: {out_apk}")
    print(f"     Entries copied: {copied} | META-INF stripped: {stripped}")
    print(f"     plugins.js updated: {registered} | plugin overwritten: {replaced_plugin}")
    print(f"     Next step: java -jar uber-apk-signer.jar -a \"{out_apk}\"")


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(
        description="Fast ZIP-level APK patcher for TerminaAdminDebug.js (no apktool required)."
    )
    parser.add_argument("input_apk", type=Path, help="Path to your own legally obtained Termina APK")
    parser.add_argument("output_apk", type=Path, help="Output path for the unsigned patched APK")
    parser.add_argument(
        "--plugin",
        type=Path,
        default=repo_root / "plugins" / "TerminaAdminDebug.js",
        help="Path to TerminaAdminDebug.js (defaults to repo plugins/TerminaAdminDebug.js)",
    )
    args = parser.parse_args()
    patch_apk(args.input_apk, args.output_apk, args.plugin)
    return 0


if __name__ == "__main__":
    sys.exit(main())
