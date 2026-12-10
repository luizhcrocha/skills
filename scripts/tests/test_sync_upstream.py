"""Tests for scripts/sync_upstream.py against throwaway git repos.

Run: just test-scripts  (or python3 -m unittest discover -s scripts/tests)
"""

import subprocess
import sys
import tempfile
import tomllib
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parent.parent / "sync_upstream.py"

BASE_SKILL = "line 1\nline 2\nline 3\nline 4\nline 5\n"


def git(cwd, *args):
    return subprocess.run(
        ["git", "-c", "user.name=t", "-c", "user.email=t@t", *args],
        cwd=cwd, check=True, capture_output=True, text=True,
    ).stdout.strip()


class SyncUpstreamTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmp.name)
        self.up = self.tmp / "upstream"
        self.local = self.tmp / "local"
        self.up.mkdir()
        self.local.mkdir()
        git(self.up, "init", "-q", "-b", "main")
        # Upstream keeps its plugin under pkg/, like cursor/plugins keeps pstack/.
        self.write_up("pkg/skills/tdd/SKILL.md", BASE_SKILL)
        self.write_up("pkg/skills/tdd/notes.md", "notes\n")
        self.write_up("pkg/skills/principle-a/SKILL.md", "principle a\n")
        self.write_up("pkg/skills/principle-b/SKILL.md", "principle b\n")
        self.write_up("pkg/skills/old/SKILL.md", "old\n")
        self.write_up("pkg/README.md", "readme\n")
        self.write_up("outside.md", "not in subdir\n")
        self.base = self.commit_up("base")

        # Local copy as merged from base: tdd renamed, principles bucketed.
        self.write_local("skills/eng/test-strategy/SKILL.md", BASE_SKILL)
        self.write_local("skills/eng/test-strategy/notes.md", "notes\n")
        self.write_local("skills/eng/principles/a.md", "principle a\n")
        self.write_local("skills/eng/principles/b.md", "principle b\n")
        self.manifest = self.local / "upstreams.toml"
        self.manifest.write_text(f"""\
[upstream.other]
url = "{self.up}"
base = "{self.base}"
map = []

[upstream.demo]  # the one under test
url = "{self.up}"
subdir = "pkg"
base = "{self.base}"
units = ["skills/*"]
ignore = ["README.md"]
map = [
  {{ from = "skills/tdd", to = "skills/eng/test-strategy" }},
  {{ from = "skills/principle-*/SKILL.md", to = "skills/eng/principles/{{1}}.md" }},
]
""")

    def tearDown(self):
        self._tmp.cleanup()

    def write_up(self, path, text):
        p = self.up / path
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text)

    def write_local(self, path, text):
        p = self.local / path
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text)

    def read_local(self, path):
        return (self.local / path).read_text()

    def commit_up(self, msg):
        git(self.up, "add", "-A")
        git(self.up, "commit", "-q", "-m", msg)
        return git(self.up, "rev-parse", "HEAD")

    def run_sync(self, *args, code=0):
        p = subprocess.run(
            [sys.executable, str(SCRIPT), "--root", str(self.local), "--upstream", "demo", *args],
            capture_output=True, text=True,
        )
        self.assertEqual(p.returncode, code, p.stderr)
        return p.stdout

    def recorded_base(self, name="demo"):
        return tomllib.loads(self.manifest.read_text())["upstream"][name]["base"]

    def test_in_sync_changes_nothing(self):
        out = self.run_sync()
        self.assertIn("added 0, updated 0, merged 0, conflicted 0, skipped 0", out)

    def test_add_new_file_in_mapped_dir(self):
        self.write_up("pkg/skills/tdd/extra.md", "extra\n")
        self.write_up("pkg/skills/principle-c/SKILL.md", "principle c\n")
        head = self.commit_up("add")
        out = self.run_sync()
        self.assertEqual(self.read_local("skills/eng/test-strategy/extra.md"), "extra\n")
        self.assertEqual(self.read_local("skills/eng/principles/c.md"), "principle c\n")
        self.assertIn("added 2,", out)
        self.assertEqual(self.recorded_base(), head)
        self.assertEqual(self.recorded_base("other"), self.base)  # other upstreams untouched

    def test_clean_update_when_local_untouched(self):
        self.write_up("pkg/skills/principle-a/SKILL.md", "principle a v2\n")
        self.commit_up("update")
        out = self.run_sync()
        self.assertEqual(self.read_local("skills/eng/principles/a.md"), "principle a v2\n")
        self.assertIn("Updated", out)

    def test_three_way_merge_keeps_local_edit(self):
        self.write_local("skills/eng/test-strategy/SKILL.md", BASE_SKILL.replace("line 1", "local 1"))
        self.write_up("pkg/skills/tdd/SKILL.md", BASE_SKILL.replace("line 5", "upstream 5"))
        head = self.commit_up("update")
        out = self.run_sync()
        merged = self.read_local("skills/eng/test-strategy/SKILL.md")
        self.assertIn("local 1", merged)
        self.assertIn("upstream 5", merged)
        self.assertNotIn("<<<<<<<", merged)
        self.assertIn("merged 1,", out)
        self.assertEqual(self.recorded_base(), head)

    def test_local_only_diff_is_kept(self):
        self.write_local("skills/eng/principles/b.md", "ours\n")
        self.write_up("pkg/skills/tdd/notes.md", "notes v2\n")  # something else moves
        self.commit_up("update")
        self.run_sync()
        self.assertEqual(self.read_local("skills/eng/principles/b.md"), "ours\n")

    def test_conflict_writes_markers_and_keeps_base(self):
        self.write_local("skills/eng/test-strategy/SKILL.md", BASE_SKILL.replace("line 3", "local 3"))
        self.write_up("pkg/skills/tdd/SKILL.md", BASE_SKILL.replace("line 3", "upstream 3"))
        self.commit_up("update")
        out = self.run_sync("--job", code=1)  # a scheduled run must not land the markers
        text = self.read_local("skills/eng/test-strategy/SKILL.md")
        self.assertIn("<<<<<<< local", text)
        self.assertIn(">>>>>>> upstream", text)
        self.assertIn("CONFLICTED", out)
        self.assertEqual(self.recorded_base(), self.base)
        self.assertRegex(out.splitlines()[-1], r"^fleet:job note demo \w{7}\.\.\w{7}: 1 conflicted \(skills/eng/test-strategy/SKILL.md\)$")

    def test_job_line_ok_when_nothing_needs_a_decision(self):
        self.write_up("pkg/skills/principle-a/SKILL.md", "principle a v2\n")
        self.commit_up("update")
        last = self.run_sync("--job").splitlines()[-1]
        self.assertRegex(last, r"^fleet:job ok demo \w{7}\.\.\w{7}: updated 1, mirrored \d+$")
        self.assertEqual(self.run_sync("--job").splitlines()[-1], f"fleet:job ok demo {self.recorded_base()[:7]}: unchanged")

    def test_job_line_notes_new_upstream_content(self):
        self.write_up("pkg/skills/brand-new/SKILL.md", "new\n")
        self.write_up("pkg/skills/principle-c/SKILL.md", "principle c\n")
        self.commit_up("new")
        last = self.run_sync("--job").splitlines()[-1]
        self.assertTrue(last.startswith("fleet:job note demo "), last)
        self.assertIn("1 new unmapped (skills/brand-new)", last)
        self.assertIn("1 added (skills/eng/principles/c.md)", last)

    def test_no_base_skips_differing_file(self):
        text = self.manifest.read_text().replace(f'subdir = "pkg"\nbase = "{self.base}"', 'subdir = "pkg"\nbase = ""')
        self.manifest.write_text(text)
        self.write_local("skills/eng/principles/a.md", "ours\n")
        out = self.run_sync()
        self.assertEqual(self.read_local("skills/eng/principles/a.md"), "ours\n")
        self.assertIn("skipped 1", out)

    def test_never_deletes_and_reports_removed_upstream(self):
        (self.up / "pkg/skills/tdd/notes.md").unlink()
        self.commit_up("remove")
        out = self.run_sync()
        self.assertTrue((self.local / "skills/eng/test-strategy/notes.md").exists())
        self.assertIn("Removed upstream (kept locally):\n    skills/eng/test-strategy/notes.md", out)

    def test_unmapped_report(self):
        self.write_up("pkg/skills/brand-new/SKILL.md", "new\n")
        self.commit_up("new skill")
        listed = self.run_sync("--list-unmapped")
        self.assertIn("    skills/brand-new *\n", listed)
        self.assertIn("    skills/old\n", listed)
        self.assertNotIn("principle-a", listed)
        out = self.run_sync()
        # Only new unmapped units in the sync report, by name; ignored and
        # out-of-subdir content never shows.
        self.assertIn("New upstream, unmapped", out)
        self.assertIn("    skills/brand-new\n", out)
        self.assertNotIn("skills/old", out)
        self.assertNotIn("README.md", out)
        self.assertNotIn("outside.md", out)
        self.assertFalse((self.local / "skills/brand-new").exists())
        # After the sync moved the base, it is no longer new.
        self.assertIn("    skills/brand-new\n", self.run_sync("--list-unmapped"))

    def test_dry_run_changes_nothing(self):
        self.write_local("skills/eng/test-strategy/SKILL.md", BASE_SKILL.replace("line 3", "local 3"))
        self.write_up("pkg/skills/tdd/SKILL.md", BASE_SKILL.replace("line 3", "upstream 3"))
        self.write_up("pkg/skills/tdd/extra.md", "extra\n")
        self.write_up("pkg/skills/principle-a/SKILL.md", "principle a v2\n")
        self.commit_up("update")
        manifest_before = self.manifest.read_text()
        out = self.run_sync("--dry-run")  # exit 0: a dry run writes no markers
        self.assertIn("added 1, updated 1, merged 0, conflicted 1", out)
        self.assertNotIn("<<<<<<<", self.read_local("skills/eng/test-strategy/SKILL.md"))
        self.assertFalse((self.local / "skills/eng/test-strategy/extra.md").exists())
        self.assertEqual(self.read_local("skills/eng/principles/a.md"), "principle a\n")
        self.assertEqual(self.manifest.read_text(), manifest_before)

    def test_stale_mapping_reported(self):
        text = self.manifest.read_text().replace(
            "map = [\n", 'map = [\n  { from = "skills/gone", to = "skills/eng/gone" },\n'
        )
        self.manifest.write_text(text)
        out = self.run_sync()
        self.assertIn("Stale mappings (match nothing upstream):\n    skills/gone", out)

    # --- mirror, and modes ---

    TDD_MAP = '{ from = "skills/tdd", to = "skills/eng/test-strategy" }'

    def set_mode(self, mode):
        text = self.manifest.read_text().replace(self.TDD_MAP, self.TDD_MAP[:-2] + f', mode = "{mode}" }}')
        self.manifest.write_text(text)

    def test_mirror_written_and_pruned(self):
        self.run_sync()
        self.assertEqual(self.read_local("upstream/demo/skills/tdd/SKILL.md"), BASE_SKILL)
        self.assertEqual(self.read_local("upstream/demo/skills/principle-a/SKILL.md"), "principle a\n")
        self.assertFalse((self.local / "upstream/demo/README.md").exists())  # unmapped: not mirrored
        self.assertFalse((self.local / "upstream/demo/skills/old").exists())
        (self.up / "pkg/skills/tdd/notes.md").unlink()
        self.commit_up("remove")
        self.run_sync()
        self.assertFalse((self.local / "upstream/demo/skills/tdd/notes.md").exists())
        self.assertTrue((self.local / "skills/eng/test-strategy/notes.md").exists())  # merge mode keeps it

    def refused(self):
        p = subprocess.run(
            [sys.executable, str(SCRIPT), "--root", str(self.local), "--upstream", "demo"],
            capture_output=True, text=True,
        )
        self.assertNotEqual(p.returncode, 0)
        return p.stderr

    def test_unknown_and_removed_modes_are_refused(self):
        text = self.manifest.read_text()
        for mode in ("bogus", "overlay", "mirror"):
            with self.subTest(mode=mode):
                self.manifest.write_text(text)
                self.set_mode(mode)
                self.assertIn("mode", self.refused())

    def test_a_fork_takes_no_ours_entry(self):
        self.set_mode("ours")
        self.assertIn("ours", self.refused())

    def test_unknown_key_is_refused(self):
        self.manifest.write_text(self.manifest.read_text().replace('units = ["skills/*"]', 'units = ["skills/*"]\nstrip = ["x"]'))
        self.assertIn("strip", self.refused())


LEDGER_HEAD = """\
# src

Seed: {seed}

## Standing rules

| rule | since | why |
|---|---|---|
| GLOSSARY.md stays CONTEXT.md | 2026-09-30 | our skills say CONTEXT.md |

## Names

| upstream | ours |
|---|---|
| to-tickets | to-issues |
"""


class SourceUpstreamTest(unittest.TestCase):
    """An upstream whose entries are `ours`: read through a packet, advanced through a ledger."""

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmp.name)
        self.up = self.tmp / "upstream"
        self.local = self.tmp / "local"
        self.up.mkdir()
        self.local.mkdir()
        git(self.up, "init", "-q", "-b", "main")
        self.write(self.up, "pkg/skills/tdd/SKILL.md", BASE_SKILL)
        self.write(self.up, "pkg/skills/to-tickets/SKILL.md", "tickets\n")
        self.write(self.up, "pkg/skills/old/SKILL.md", "old\n")
        self.write(self.up, "pkg/README.md", "readme\n")
        self.base = self.commit("base")
        self.write(self.local, "skills/eng/test-strategy/SKILL.md", "ours, rewritten\n")
        self.write(self.local, "skills/eng/to-issues/SKILL.md", "issues, ours\n")
        self.manifest = self.local / "upstreams.toml"
        self.manifest.write_text(f"""\
[upstream.src]
url = "{self.up}"
subdir = "pkg"
reviewed = "{self.base}"
units = ["skills/*"]
ignore = ["README.md", "skills/old"]
map = [
  {{ from = "skills/tdd", to = "skills/eng/test-strategy", mode = "ours" }},
  {{ from = "skills/to-tickets", to = "skills/eng/to-issues", mode = "ours" }},
]
""")
        self.write(self.up, "pkg/skills/tdd/SKILL.md", BASE_SKILL.replace("line 2", "tdd two"))
        self.c_tdd = self.commit("tdd: second line")
        self.write(self.up, "pkg/skills/to-tickets/SKILL.md", "tickets with a parent\n")
        self.c_tickets = self.commit("to-tickets: parent title")
        self.write(self.up, "pkg/skills/brand-new/SKILL.md", "new\n")
        self.c_new = self.commit("brand-new skill")
        self.write(self.up, "pkg/README.md", "readme v2\n")
        self.c_readme = self.commit("readme")

    def tearDown(self):
        self._tmp.cleanup()

    def write(self, root, path, text):
        p = root / path
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text)

    def commit(self, msg):
        git(self.up, "add", "-A")
        git(self.up, "commit", "-q", "-m", msg)
        return git(self.up, "rev-parse", "HEAD")

    def call(self, *args, code=0):
        p = subprocess.run(
            [sys.executable, str(SCRIPT), "--root", str(self.local), "--upstream", "src", *args],
            capture_output=True, text=True,
        )
        self.assertEqual(p.returncode, code, p.stdout + p.stderr)
        return p

    def tree(self):
        return {p.relative_to(self.local).as_posix(): p.read_bytes() for p in self.local.rglob("*") if p.is_file()}

    def reviewed(self):
        return tomllib.loads(self.manifest.read_text())["upstream"]["src"]["reviewed"]

    def ledger(self, *commits):
        rows = "".join(f"| {c[:7]} | x | test-strategy | taken | SKILL.md |\n" for c in commits)
        self.write(self.local, "upstream/src.md", LEDGER_HEAD.format(seed=self.base[:7]) + f"""
## Review 2026-12-10 · {self.base[:7]}..{commits[-1][:7]} · change abc

| commit | upstream change | ours | verdict | where or why |
|---|---|---|---|---|
{rows}""")

    def test_packet_sorts_commits_by_skill_of_ours_then_undecided_then_skipped(self):
        before = self.tree()
        out = self.call("--packet").stdout
        self.assertEqual(self.tree(), before)
        self.assertEqual(self.reviewed(), self.base)
        ours, undecided, skipped = (out.index(h) for h in ("## Skills of ours", "## Undecided units", "## Skipped"))
        self.assertLess(ours, undecided)
        self.assertLess(undecided, skipped)
        tdd, issues = out.index("### test-strategy"), out.index("### to-issues")
        self.assertIn(self.c_tdd[:7], out[tdd:undecided])
        self.assertIn("+tdd two", out[tdd:undecided])
        self.assertIn(self.c_tickets[:7], out[issues:undecided])
        self.assertIn("skills/to-tickets", out[issues:undecided])
        self.assertIn("### skills/brand-new", out[undecided:skipped])
        self.assertIn(self.c_new[:7], out[undecided:skipped])
        self.assertNotIn(f"#### {self.c_readme[:7]}", out)
        self.assertIn("1 commit touches only ignored paths", out[skipped:])
        self.assertIn(self.call("--packet").stdout.split("\n")[0], out)  # stable header
        self.assertIn(self.c_readme, out.split("\n", 3)[2])  # the head to advance to

    def test_plain_sync_leaves_a_source_alone(self):
        before = self.tree()
        out = self.call().stdout
        self.assertEqual(self.tree(), before)
        self.assertEqual(self.reviewed(), self.base)
        self.assertIn("upstream-review src", out)

    def test_advance_refuses_while_a_commit_has_no_row(self):
        self.ledger(self.c_tdd)
        before = self.tree()
        p = self.call("--advance", self.c_readme, code=1)
        self.assertEqual(self.tree(), before)
        self.assertEqual(self.reviewed(), self.base)
        self.assertIn(self.c_tickets[:7], p.stderr)
        self.assertIn(self.c_new[:7], p.stderr)
        self.assertNotIn(self.c_tdd[:7], p.stderr)
        self.assertNotIn(f"  {self.c_readme[:7]}", p.stderr)  # ignored only: needs no row

    def test_advance_with_every_row_refreshes_the_mirror_and_moves_reviewed(self):
        self.ledger(self.c_tdd, self.c_tickets, self.c_new)
        self.call("--advance", self.c_readme[:9])
        self.assertEqual(self.reviewed(), self.c_readme)
        mirror = self.local / "upstream/src/skills"
        self.assertEqual((mirror / "tdd/SKILL.md").read_text(), BASE_SKILL.replace("line 2", "tdd two"))
        self.assertEqual((mirror / "to-tickets/SKILL.md").read_text(), "tickets with a parent\n")
        self.assertFalse((mirror / "brand-new").exists())  # undecided: not mirrored
        self.assertEqual((self.local / "skills/eng/test-strategy/SKILL.md").read_text(), "ours, rewritten\n")

    def test_advance_part_way_needs_rows_only_up_to_there(self):
        self.ledger(self.c_tdd)
        self.call("--advance", self.c_tdd)
        self.assertEqual(self.reviewed(), self.c_tdd)
        self.assertEqual((self.local / "upstream/src/skills/tdd/SKILL.md").read_text(), BASE_SKILL.replace("line 2", "tdd two"))
        self.assertEqual((self.local / "upstream/src/skills/to-tickets/SKILL.md").read_text(), "tickets\n")

    def test_advance_refuses_a_commit_not_after_reviewed(self):
        self.manifest.write_text(self.manifest.read_text().replace(self.base, self.c_tickets))
        p = self.call("--advance", self.c_tdd, code=1)
        self.assertIn("not after", p.stderr)
        self.assertEqual(self.reviewed(), self.c_tickets)

    def test_no_mirror_source_advances_without_writing_one(self):
        text = self.manifest.read_text()
        text = text[: text.index("map = [")] + "mirror = false\n"
        self.manifest.write_text(text)
        out = self.call("--packet").stdout
        self.assertIn("### skills/tdd", out)  # no map: every unit is undecided
        self.ledger(self.c_tdd, self.c_tickets, self.c_new)
        self.call("--advance", self.c_readme)
        self.assertFalse((self.local / "upstream/src").exists())
        self.assertEqual(self.reviewed(), self.c_readme)

    def test_a_source_takes_no_merge_entry_and_no_base(self):
        text = self.manifest.read_text()
        self.manifest.write_text(text.replace('to = "skills/eng/to-issues", mode = "ours"', 'to = "skills/eng/to-issues"'))
        self.assertIn("merge", self.call("--packet", code=1).stderr)
        self.manifest.write_text(text.replace("reviewed =", "base =", 1))
        self.assertIn("ours", self.call("--packet", code=1).stderr)


if __name__ == "__main__":
    unittest.main()
