"""work-end keeps a finished work folder's records in place and removes everything else, only inside that folder."""

import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

WORK_END = Path(__file__).resolve().parents[2] / "bin" / "work-end"
RECORDS = ("handoff.md", "coordinator.md", "notes.md", "table.md", "page.html", "pieces/a.md", "handoffs/b.md",
           "research/r.md", "research/deep/r2.md", "page/design.html", "page/style.css", "old/o.md")
REST = ("rows.csv", "case.pdf", "t.py", "voice.env", "node_modules/x/README.md", "data/client.md", "bin/tool",
        "proto/notes.md", "page/node_modules/x/README.md", "page/dist/index.html", "research/rows.json",
        "research/data/client.md", "pieces/x.xlsx")


class WorkEnd(unittest.TestCase):
    def setUp(self):
        self.home = Path(tempfile.mkdtemp()).resolve()
        self.addCleanup(shutil.rmtree, self.home)
        self.work = self.home / ".local/state/tstack/work"
        self.folder = self.work / "a-slug"
        for name in RECORDS + REST:
            path = self.folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(name)
            path.chmod(0o644)

    def run_it(self, *args):
        return subprocess.run([sys.executable, str(WORK_END), *args], env={**os.environ, "HOME": str(self.home)},
                              capture_output=True, text=True)

    def ended(self, *args):
        r = self.run_it("a-slug", *args)
        self.assertEqual(r.returncode, 0, r.stderr)
        return r.stdout

    def files(self):
        return {str(p.relative_to(self.folder)) for p in self.folder.rglob("*") if p.is_symlink() or not p.is_dir()}

    def test_records_stay_in_place_and_the_rest_goes(self):
        self.ended()
        self.assertEqual(self.files(), {*RECORDS, "ended"})
        for name in RECORDS:
            self.assertEqual((self.folder / name).read_text(), name)
        self.assertFalse((self.folder / "node_modules").exists())

    def test_only_the_user_can_read_what_stays(self):
        self.folder.chmod(0o755)
        self.ended()
        for path in (self.folder, *self.folder.rglob("*")):
            self.assertEqual(path.stat().st_mode & 0o777, 0o700 if path.is_dir() else 0o600, path)

    def test_a_dry_run_lists_and_changes_nothing(self):
        before = {p: p.stat().st_mode for p in self.folder.rglob("*")}
        out = self.ended("--dry-run")
        self.assertEqual({p: p.stat().st_mode for p in self.folder.rglob("*")}, before)
        self.assertIn("keep    handoff.md", out)
        self.assertIn("remove  rows.csv", out)
        self.assertIn("remove  node_modules/", out)

    def test_a_second_run_changes_nothing(self):
        self.ended()
        marker = (self.folder / "ended").read_text()
        before = self.files()
        self.assertIn("0 entries removed", self.ended())
        self.assertEqual(self.files(), before)
        self.assertEqual((self.folder / "ended").read_text(), marker)

    def test_a_slug_that_is_not_one_plain_name_is_refused(self):
        outside = self.home / ".local/state/tstack/keep.txt"
        outside.write_text("x")
        for slug in ("..", ".", "", "../work/a-slug", "a-slug/..", "a-slug/pieces", str(self.folder), ".hidden", "a\nb"):
            with self.subTest(slug):
                r = self.run_it(slug)
                self.assertEqual(r.returncode, 1, r.stdout)
                self.assertIn("refused", r.stderr)
        self.assertTrue(outside.exists())
        self.assertEqual(self.files(), {*RECORDS, *REST})

    def test_a_missing_folder_is_refused_and_not_made(self):
        self.assertEqual(self.run_it("nothing").returncode, 1)
        self.assertFalse((self.work / "nothing").exists())

    def test_a_folder_reached_through_a_symlink_is_refused(self):
        other = self.home / "other"
        other.mkdir()
        (other / "x.csv").write_text("x")
        (self.work / "out").symlink_to(other)
        (self.work / "alias").symlink_to(self.folder)
        for slug in ("out", "alias"):
            self.assertEqual(self.run_it(slug).returncode, 1)
        self.assertTrue((other / "x.csv").exists())
        self.assertEqual(self.files(), {*RECORDS, *REST})

    def test_a_work_root_that_is_a_symlink_is_refused(self):
        moved = self.home / "moved"
        self.work.rename(moved)
        self.work.symlink_to(moved)
        self.assertEqual(self.run_it("a-slug").returncode, 1)
        self.assertTrue((moved / "a-slug/rows.csv").exists())

    def test_a_symlink_inside_goes_and_its_target_is_untouched(self):
        other = self.home / "other"
        other.mkdir(mode=0o755)
        (other / "x.csv").write_text("x")
        (other / "doc.md").write_text("x")
        (other / "doc.md").chmod(0o644)
        (self.folder / "research/link").symlink_to(other)
        (self.folder / "linked.md").symlink_to(other / "doc.md")
        (self.folder / "ended").symlink_to(other / "marker")
        self.ended()
        self.assertEqual(self.files(), {*RECORDS, "ended"})
        self.assertFalse((self.folder / "ended").is_symlink())
        self.assertEqual(sorted(p.name for p in other.iterdir()), ["doc.md", "x.csv"])
        self.assertEqual((other / "doc.md").stat().st_mode & 0o777, 0o644)

    def test_the_handoff_link_and_other_work_stay(self):
        link = self.home / ".local/state/fleet/handoffs/a-slug.md"
        link.parent.mkdir(parents=True)
        link.symlink_to(self.folder / "handoff.md")
        (self.work / "b-slug").mkdir()
        (self.work / "b-slug/rows.csv").write_text("x")
        self.ended()
        self.assertEqual(link.read_text(), "handoff.md")
        self.assertTrue((self.work / "b-slug/rows.csv").exists())


if __name__ == "__main__":
    unittest.main()
