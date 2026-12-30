import json
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import datamine_scanner as ds  # noqa: E402
import fast_patch_apk as fpa  # noqa: E402


class TestFastPatchApk(unittest.TestCase):
    def test_register_plugin_empty_and_trailing_comma_and_bom(self):
        cases = [
            b"\xef\xbb\xbfvar $plugins = [];",
            b'var $plugins = [{"name":"Base","status":true,"parameters":{}},];\r\n',
            b'var $plugins = [{"name":"Base","status":true,"parameters":{}}] // end',
        ]
        for raw in cases:
            out, changed = fpa.register_plugin(raw)
            self.assertTrue(changed)
            text = out.decode("utf-8")
            self.assertIn('"name":"TerminaAdminDebug"', text)
            self.assertNotIn("[,{", text)
            self.assertNotIn(",,", text)
            # Idempotent second pass
            out2, changed2 = fpa.register_plugin(out)
            self.assertFalse(changed2)
            self.assertEqual(out, out2)

    def test_re_enables_disabled_plugin(self):
        raw = b'var $plugins = [{"name":"TerminaAdminDebug","status":false,"parameters":{}}];'
        out, changed = fpa.register_plugin(raw)
        self.assertTrue(changed)
        self.assertIn('"status":true', out.decode("utf-8"))

    def test_patch_apk_both_layouts_and_strips_meta_inf(self):
        with tempfile.TemporaryDirectory() as tmp:
            td = Path(tmp)
            plugin = td / "TerminaAdminDebug.js"
            plugin.write_text("// test plugin", encoding="utf-8")
            perf_plugin = td / "FungerMobilePerf.js"
            perf_plugin.write_text("// perf plugin", encoding="utf-8")

            for prefix in ("assets/www/", "www/"):
                in_apk = td / f"in_{prefix.replace('/', '_')}.apk"
                out_apk = td / f"out_{prefix.replace('/', '_')}.apk"
                with zipfile.ZipFile(in_apk, "w") as zf:
                    zf.writestr("META-INF/MANIFEST.MF", "old")
                    zf.writestr("META-INF/CERT.SF", "old")
                    zf.writestr("META-INF/CERT.RSA", "old")
                    zf.writestr("META-INF/services/keep.txt", "keep")
                    zf.writestr(f"{prefix}js/plugins.js", 'var $plugins = [{"name":"A","status":true,"parameters":{}}];')
                    info = zipfile.ZipInfo(f"{prefix}audio/test.ogg")
                    info.compress_type = zipfile.ZIP_STORED
                    zf.writestr(info, b"oggdata")

                fpa.patch_apk(
                    in_apk,
                    out_apk,
                    plugin,
                    extra_plugins=[(perf_plugin, "FungerMobilePerf")],
                )
                with zipfile.ZipFile(out_apk, "r") as zf:
                    names = zf.namelist()
                    self.assertNotIn("META-INF/MANIFEST.MF", names)
                    self.assertNotIn("META-INF/CERT.SF", names)
                    self.assertIn("META-INF/services/keep.txt", names)
                    self.assertIn(f"{prefix}js/plugins/TerminaAdminDebug.js", names)
                    self.assertIn(f"{prefix}js/plugins/FungerMobilePerf.js", names)
                    pjs = zf.read(f"{prefix}js/plugins.js").decode("utf-8")
                    self.assertIn('"name":"FungerMobilePerf"', pjs)
                    self.assertEqual(zf.getinfo(f"{prefix}audio/test.ogg").compress_type, zipfile.ZIP_STORED)

                with self.assertRaises(ValueError):
                    fpa.patch_apk(out_apk, out_apk, plugin)


class TestDatamineScanner(unittest.TestCase):
    def test_no_false_positives_and_detects_real_unused(self):
        items = [
            None,
            {"id": 1, "name": "Old Coin", "description": ""},
            {"id": 2, "name": "Empty Scroll", "description": ""},
            {"id": 3, "name": "Cutlass", "description": ""},
            {"id": 4, "name": "UNUSED Potion", "description": ""},
            {"id": 5, "name": "///debug sword", "description": ""},
        ]
        found = [x["name"] for x in ds.scan_db(items)]
        self.assertEqual(found, ["UNUSED Potion", "///debug sword"])

    def test_asset_regex_word_bounds(self):
        self.assertIsNone(ds.KW_ASSET.search("gold_coin.png"))
        self.assertIsNone(ds.KW_ASSET.search("temple_floor.png"))
        self.assertIsNone(ds.KW_ASSET.search("soldier_walk.png"))
        self.assertIsNotNone(ds.KW_ASSET.search("hero_old.png"))
        self.assertIsNotNone(ds.KW_ASSET.search("room_test_01.png"))

    def test_detect_game(self):
        self.assertEqual(ds.detect_game({"gameTitle": "Fear & Hunger 2: Termina"}, "auto"), "termina")
        self.assertEqual(ds.detect_game({"gameTitle": "Fear & Hunger"}, "auto"), "fh1")


if __name__ == "__main__":
    unittest.main()
