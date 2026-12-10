"""The ledgers in upstream/<name>.md: their shape, and that each matches its upstream's `reviewed`.

A source upstream (entries of mode `ours`) records what each review did with upstream's
commits in upstream/<name>.md; `sync_upstream.py --advance` reads its commit column. This
checks every ledger the repo has, offline, and the checker itself on a fixture ledger.
An upstream with no ledger yet is skipped.
"""

import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FIXTURE = Path(__file__).resolve().parent / "fixtures" / "upstream" / "demo.md"
sys.path.insert(0, str(ROOT / "scripts"))
import sync_upstream as su  # noqa: E402

NAMES = {"handoff", "to-issues"}


class RepoLedgersTest(unittest.TestCase):
    def test_every_source_upstream_ledger(self):
        for u in su.load_manifest(ROOT / "upstreams.toml"):
            if not u.source:
                continue
            with self.subTest(upstream=u.name):
                path = ROOT / "upstream" / f"{u.name}.md"
                if not path.is_file():
                    self.skipTest(f"no ledger yet: {path.relative_to(ROOT)}")
                self.assertEqual(su.ledger_problems(path, u.reviewed, su.our_names(ROOT)), [])


class LedgerCheckTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.path = Path(self._tmp.name) / "demo.md"
        shutil.copy(FIXTURE, self.path)

    def tearDown(self):
        self._tmp.cleanup()

    def problems(self, reviewed="1fffdf0c54d934d4cde43044cdf7477ec5284dfd"):
        return su.ledger_problems(self.path, reviewed, NAMES)

    def edit(self, old, new):
        text = self.path.read_text()
        self.assertIn(old, text)
        self.path.write_text(text.replace(old, new, 1))

    def test_fixture_is_well_formed(self):
        self.assertEqual(self.problems(), [])

    def test_parse_reads_reviews_and_rows(self):
        ledger = su.parse_ledger(self.path.read_text())
        self.assertEqual(ledger.seed, "abeeaf9")
        (review,) = ledger.reviews
        self.assertEqual((review.date, review.start, review.end, review.change), ("2026-12-10", "abeeaf9", "1fffdf0", "qtsvrkwq"))
        self.assertEqual([r.commit for r in review.rows], ["4536c43", "9223538", "9d775f4", "a1b2c3d"])
        self.assertEqual(review.rows[1].verdict, "taken")
        self.assertEqual(review.rows[3].ours, ("handoff", "to-issues"))

    def test_bad_verdict_names_its_line(self):
        self.edit("| taken |", "| kept |")
        (problem,) = self.problems()
        self.assertRegex(problem, r"demo\.md:\d+: .*verdict 'kept'")

    def test_ours_must_be_a_skill_of_ours(self):
        self.edit("| to-issues | taken", "| to-tickets | taken")
        (problem,) = self.problems()
        self.assertIn("to-tickets", problem)

    def test_reviewed_must_be_the_last_review_end(self):
        (problem,) = self.problems(reviewed="abeeaf95660ba9e8b7c753eb38f441ca707a8823")
        self.assertIn("reviewed", problem)

    def test_with_no_review_reviewed_is_the_seed(self):
        text = self.path.read_text()
        self.path.write_text(text[: text.index("## Review")])
        self.assertEqual(self.problems(reviewed="abeeaf95660ba9e8b7c753eb38f441ca707a8823"), [])
        self.assertEqual(len(self.problems()), 1)

    def test_a_row_with_missing_cells_fails(self):
        self.edit("| 9223538 | to-tickets: name the parent issue's title |", "| 9223538 |")
        self.assertEqual(len(self.problems()), 1)

    def test_a_malformed_review_heading_fails(self):
        self.edit("## Review 2026-12-10 · abeeaf9..1fffdf0 · change qtsvrkwq", "## Review 2026-12-10 abeeaf9")
        self.assertTrue(any("heading" in p for p in self.problems()))


if __name__ == "__main__":
    unittest.main()
