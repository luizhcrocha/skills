"""What specular-reading puts in its box: only what the repo's list lets in, and nothing when the list is missing or stale."""

import subprocess
import tempfile
import unittest
from pathlib import Path

STAGE = Path(__file__).resolve().parents[2] / "skills/engineering/specular-reading/box/stage-repo.sh"
FILES = ("src/a.ts", "pkg/one/src/b.ts", "pkg/one/fixtures/client.pdf", "docs/client.md")


class Stage(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.top = Path(folder.name)
        self.repo = self.top / "repo"
        for name in FILES:
            (self.repo / name).parent.mkdir(parents=True, exist_ok=True)
            (self.repo / name).write_text(name)
        for args in (["init", "-q"], ["add", "-A"], ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "x"]):
            subprocess.run(["git", "-C", self.repo, *args], check=True)

    def stage(self, paths: str | None) -> tuple[int, str, set[str]]:
        listed, out = self.top / "paths", self.top / "out"
        if paths is not None:
            listed.write_text(paths)
        done = subprocess.run(["bash", STAGE, listed, "HEAD", self.repo, out], capture_output=True, text=True, check=False)
        held = {p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file() and ".git" not in p.parts}
        return done.returncode, done.stderr, held

    def test_only_what_the_list_lets_in(self):
        code, err, held = self.stage("# the code\nsrc\npkg\n!pkg/*/fixtures/**")
        self.assertEqual((code, err, held), (0, "", {"src/a.ts", "pkg/one/src/b.ts"}))

    def test_no_list_stages_nothing(self):
        code, err, held = self.stage(None)
        self.assertEqual((code, held), (1, set()))
        self.assertIn("no list", err)

    def test_a_line_that_names_no_file_stages_nothing(self):
        for stale in ("!pkg/one/recordings", "!pkg/*/fixtures", "lib"):
            with self.subTest(stale):
                code, err, held = self.stage(f"src\npkg\n{stale}\n")
                self.assertEqual((code, held), (1, set()))
                self.assertIn(f'"{stale}" names no file', err)

    def test_a_list_of_exclusions_alone_stages_nothing(self):
        code, _, held = self.stage("!docs\n")
        self.assertEqual((code, held), (1, set()))


if __name__ == "__main__":
    unittest.main()
