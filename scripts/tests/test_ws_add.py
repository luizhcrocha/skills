"""ws-add puts every workspace of a repo in <repos>/.ws/<repo>/<slug>, from the main workspace or a secondary one."""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "ws-add"
ENV = {k: v for k, v in os.environ.items() if k != "CLAUDE_CODE_SESSION_ID"} | {
    "JJ_USER": "Test", "JJ_EMAIL": "test@example.com", "JJ_CONFIG": ""}


@unittest.skipUnless(shutil.which("jj"), "jj not installed")
class WsAdd(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.repo = self.tmp / "repo"
        self.repo.mkdir()
        subprocess.run(["jj", "git", "init"], cwd=self.repo, env=ENV, check=True, capture_output=True)

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def ws_add(self, *args, cwd, env=ENV):
        r = subprocess.run([sys.executable, str(SCRIPT), *args], cwd=cwd, env=env, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        return Path(r.stdout.strip())

    def test_a_workspace_lands_under_the_hidden_folder_beside_the_repo(self):
        path = self.ws_add("lane", "-r", "@", cwd=self.repo)
        self.assertEqual(path, self.tmp.resolve() / ".ws" / "repo" / "lane")
        self.assertTrue((path / ".jj").is_dir())
        listed = subprocess.run(["jj", "workspace", "list"], cwd=self.repo, env=ENV, capture_output=True, text=True).stdout
        self.assertIn("lane:", listed)

    def test_from_a_secondary_workspace_the_repo_is_still_the_main_one(self):
        first = self.ws_add("one", cwd=self.repo)
        self.assertEqual(self.ws_add("--path", "two", cwd=first), self.tmp.resolve() / ".ws" / "repo" / "two")

    def test_path_only_creates_nothing(self):
        path = self.ws_add("--path", "later", cwd=self.repo)
        self.assertFalse(path.exists())

    def with_prepare_hook(self, body):
        hook = self.repo / ".fleet" / "ws-add"
        hook.parent.mkdir()
        hook.write_text("#!/bin/sh\n" + body)
        hook.chmod(0o755)
        subprocess.run(["jj", "commit", "-m", "hook"], cwd=self.repo, env=ENV, check=True, capture_output=True)

    def test_the_repos_own_prepare_hook_runs_in_the_new_workspace(self):
        self.with_prepare_hook('echo noise; printf "%s %s" "$1" "$2" > "$1/prepared"\n')
        r = subprocess.run([sys.executable, str(SCRIPT), "lane", "-r", "@-"], cwd=self.repo, env=ENV, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        path = Path(r.stdout.strip())
        self.assertEqual((path / "prepared").read_text(), f"{path} {self.repo.resolve()}")
        self.assertIn("noise", r.stderr)

    def test_a_failed_prepare_hook_still_yields_the_workspace_and_says_so(self):
        self.with_prepare_hook("exit 3\n")
        r = subprocess.run([sys.executable, str(SCRIPT), "lane", "-r", "@-"], cwd=self.repo, env=ENV, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertTrue((Path(r.stdout.strip()) / ".jj").is_dir())
        self.assertIn("exited 3", r.stderr)

    def test_no_prepare_skips_the_hook(self):
        self.with_prepare_hook('touch "$1/prepared"\n')
        path = self.ws_add("lane", "-r", "@-", "--no-prepare", cwd=self.repo)
        self.assertFalse((path / "prepared").exists())

    def test_inside_a_session_the_workspace_records_its_maker(self):
        path = self.ws_add("lane", cwd=self.repo, env=ENV | {"CLAUDE_CODE_SESSION_ID": "conv-1"})
        self.assertEqual(json.loads((path / ".jj" / "fleet-made-by").read_text()), {"conversation": "conv-1"})

    def test_outside_a_session_no_maker_is_recorded(self):
        path = self.ws_add("lane", cwd=self.repo)
        self.assertFalse((path / ".jj" / "fleet-made-by").exists())


if __name__ == "__main__":
    unittest.main()
