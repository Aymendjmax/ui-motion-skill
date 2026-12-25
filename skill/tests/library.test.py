#!/usr/bin/env python3
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CLI = ROOT / "skill" / "scripts" / "library.py"
INSTALL = ROOT / "install.py"
ENTRY = "library/a-motion-explainer-on-an-ivory-card"
ASSET = "assets/diagram-page-005-01.webp"


class LibraryLoaderTests(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="ui-motion-library-test-"))
        self.cache = self.tmp / "cache"
        self.env = os.environ.copy()
        self.env["UI_MOTION_CACHE"] = str(self.cache)
        self.env["UI_MOTION_LIBRARY_ROOT"] = str(ROOT / "reference-packs" / "library")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def run_cli(self, *args, check=True):
        return subprocess.run(
            [sys.executable, str(CLI), *args], env=self.env,
            cwd=ROOT, text=True, capture_output=True, check=check
        )

    def test_search_uses_metadata_without_cache(self):
        result = self.run_cli("search", "motion explainer ivory", "--limit", "3")
        payload = json.loads(result.stdout)
        self.assertGreaterEqual(payload["count"], 1)
        self.assertEqual(payload["results"][0]["id"], ENTRY)
        self.assertFalse(self.cache.exists())

    def test_direct_excerpt_does_not_write_cache(self):
        result = self.run_cli("inspect", ENTRY, "--mode", "excerpt", "--lines", "3")
        self.assertIn("motion explainer", result.stdout.lower())
        self.assertFalse(self.cache.exists())

    def test_exact_guide_fetch_and_cache_hit(self):
        first = json.loads(self.run_cli(
            "fetch", ENTRY, "--files", "guide",
            "--reason", "Need a deterministic rendered explainer reference"
        ).stdout)
        second = json.loads(self.run_cli(
            "fetch", ENTRY, "--files", "guide",
            "--reason", "Need the same approved explainer reference again"
        ).stdout)
        self.assertEqual(first["status"], "downloaded")
        self.assertEqual(second["status"], "cache-hit")
        self.assertEqual(first["sha256"], second["sha256"])
        state = json.loads((self.cache / "cache-manifest.json").read_text())
        self.assertEqual(len(state["resources"]), 1)

    def test_asset_requires_exact_filename(self):
        result = self.run_cli(
            "fetch", ENTRY, "--files", "asset",
            "--reason", "Need one exact visual proof asset", check=False
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("exact relative filename", result.stderr + result.stdout)

    def test_exact_asset_fetch_deduplicates_object(self):
        first = json.loads(self.run_cli(
            "fetch", ENTRY, "--files", "asset", "--asset", ASSET,
            "--reason", "Need the selected preview asset for visual comparison"
        ).stdout)
        second = json.loads(self.run_cli(
            "fetch", ENTRY, "--files", "asset", "--asset", ASSET,
            "--reason", "Reuse the selected preview asset without downloading twice"
        ).stdout)
        self.assertEqual(first["status"], "downloaded")
        self.assertEqual(second["status"], "cache-hit")
        self.assertEqual(first["sha256"], second["sha256"])

    def test_checksum_mismatch_is_rejected(self):
        result = self.run_cli(
            "fetch", ENTRY, "--files", "guide",
            "--sha256", "0" * 64,
            "--reason", "Reject content when its expected digest is incorrect", check=False
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Checksum mismatch", result.stderr + result.stdout)
        self.assertFalse((self.cache / "cache-manifest.json").exists())

    def test_unmatched_id_is_rejected(self):
        result = self.run_cli(
            "fetch", "library/not-in-catalog", "--files", "guide",
            "--reason", "This should be rejected as an unknown reference", check=False
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("No catalog match", result.stderr + result.stdout)

    def test_core_install_excludes_heavy_pack(self):
        destination = self.tmp / "installed-skill"
        subprocess.run(
            [sys.executable, str(INSTALL), "--destination", str(destination)],
            cwd=ROOT, check=True, text=True, capture_output=True
        )
        self.assertTrue((destination / "SKILL.md").is_file())
        self.assertFalse((destination / "00-story-and-hooks").exists())
        self.assertLess(sum(p.stat().st_size for p in destination.rglob("*") if p.is_file()), 5_000_000)


if __name__ == "__main__":
    unittest.main()
