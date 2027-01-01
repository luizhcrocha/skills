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
           "research/r.md", "research/deep/r2.md", "page/design.html", "page/style.css", "page/app.js", "page/shot.png",
           "page/img/a.JPG", "page/img/b.jpeg", "page/img/c.webp", "page/d.svg", "old/o.md", "iris-lanes/notes.md",
           "lab/narrative/units/u.md", "proto/report.html", "gold/page/g.css")
REST = ("rows.csv", "case.pdf", "t.py", "voice.env", "node_modules/x/README.md", "data/client.csv", "bin/tool",
        "page/node_modules/x/README.md", "page/dist/app.js", "page/rows.json", "research/rows.json", "shots/a.png",
        "lib/app.js", "research/data/client.csv", "pieces/x.xlsx", "lab/out/o.txt", "lab/.cache/c.md", ".git/d.md",
        "build/b.o", "build/node_modules/x/README.md", "build/.cache/c.md", "target/t.bin", "lab/mxbuild/data/m.html",
        "__pycache__/p.md", "venv/lib/v.md", "lab/site-packages/s.md", "research/raw.txt")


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

    def test_a_folder_left_empty_goes(self):
        self.ended()
        for name in ("shots", "bin", "lib", "research/data"):
            self.assertFalse((self.folder / name).exists(), name)

    def test_remove_takes_a_document_or_a_folder_the_type_would_keep(self):
        out = self.ended("--remove", "lab/narrative", "--remove", "research/r.md", "--remove", "rows.csv")
        self.assertIn("remove  lab/narrative/", out)
        self.assertEqual(self.files(), {*RECORDS, "ended"} - {"lab/narrative/units/u.md", "research/r.md"})

    def test_a_dry_run_shows_what_remove_takes_and_every_file_that_would_go(self):
        out = self.ended("--dry-run", "--remove", "research/r.md")
        self.assertIn("remove  research/r.md", out)
        self.assertIn("remove  shots/a.png", out)
        self.assertEqual(self.files(), {*RECORDS, *REST})

    def add(self, *names):
        for name in names:
            path = self.folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(name)

    def refused(self, *args):
        """What a run says when it refuses, having changed nothing, with and without --dry-run."""
        before = {p: p.lstat().st_mode for p in self.folder.rglob("*")}
        dry, real = self.run_it("a-slug", "--dry-run", *args), self.run_it("a-slug", *args)
        self.assertEqual((dry.returncode, real.returncode), (1, 1), real.stdout)
        self.assertEqual(dry.stderr, real.stderr)
        self.assertEqual({p: p.lstat().st_mode for p in self.folder.rglob("*")}, before)
        return real.stderr

    def test_a_plain_named_folder_holding_a_document_is_refused_by_name(self):
        for folder, name in (("build", "architecture.md"), ("data", "deep/client.html"), ("lab/out", "o.MD"),
                             ("page/dist", "index.html"), ("target", "t.md")):
            with self.subTest(folder):
                self.add(f"{folder}/{name}")
                err = self.refused()
                self.assertIn(f"{folder}/{name}", err)
                self.assertIn(f"--keep {folder} or --remove {folder}", err)
                (self.folder / folder / name).unlink()
        self.ended()

    def test_remove_takes_a_plain_named_folder_whole_or_the_documents_in_it(self):
        self.add("build/a.md", "data/b.md", "data/c.md")
        self.assertNotIn("build/a.md", self.refused("--remove", "build"))
        self.ended("--remove", "build", "--remove", "data/b.md", "--remove", "data/c.md")
        self.assertEqual(self.files(), {*RECORDS, "ended"})

    def test_keep_keeps_a_folders_documents_and_removes_the_rest(self):
        self.add("build/a.md", "build/deep/b.html")
        self.ended("--keep", "build")
        self.assertEqual(self.files(), {*RECORDS, "ended", "build/a.md", "build/deep/b.html"})

    def test_a_data_folder_in_a_kept_one_is_named_on_its_own(self):
        self.add("build/a.md", "build/data/client.md")
        err = self.refused("--keep", "build")
        self.assertIn("build/data/client.md", err)
        self.assertNotIn("build/a.md", err)
        self.assertIn("goes whole", self.refused("--keep", "build/data"))
        self.ended("--keep", "build", "--remove", "build/data")
        self.assertEqual(self.files(), {*RECORDS, "ended", "build/a.md"})

    def test_a_bad_keep_is_refused(self):
        self.add("build/a.md")
        (self.folder / "out").symlink_to(self.folder / "build")
        for path in ("", "..", "missing", "out", "node_modules", "research", "build/a.md", "lab/mxbuild/data"):
            with self.subTest(path):
                self.assertIn("--keep", self.refused("--keep", path))
        self.assertIn("goes whole", self.refused("--keep", "build", "--remove", "build"))

    def test_a_bad_remove_is_refused_and_nothing_changes(self):
        other = self.home / "other"
        other.mkdir()
        (other / "x.md").write_text("x")
        (self.folder / "research/link").symlink_to(other)
        (self.folder / "linked.md").symlink_to(other / "x.md")
        before = self.files()
        for path in ("", ".", "..", "../b-slug", "research/../notes.md", "/etc", str(self.folder / "notes.md"),
                     "research/link", "research/link/x.md", "linked.md", "missing.md", "notes.md/x"):
            with self.subTest(path):
                r = self.run_it("a-slug", "--remove", "notes.md", "--remove", path)
                self.assertEqual(r.returncode, 1, r.stdout)
                self.assertIn("refused", r.stderr)
                self.assertEqual(self.files(), before)
        self.assertTrue((other / "x.md").exists())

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
