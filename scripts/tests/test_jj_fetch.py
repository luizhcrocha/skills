"""jj-fetch runs `jj git fetch` holding the repo's fleet-fetch.lock, and waits while another holds it."""

import fcntl
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FETCH = ROOT / "scripts" / "jj-fetch"
ENV = {**os.environ, "JJ_USER": "Test", "JJ_EMAIL": "test@example.com", "JJ_CONFIG": ""}


@unittest.skipUnless(shutil.which("jj") and shutil.which("git"), "jj or git not installed")
class JjFetch(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp()).resolve()
        self.origin = self.tmp / "origin.git"
        subprocess.run(["git", "init", "--bare", "-q", "-b", "master", str(self.origin)], check=True)
        self.repo = self.tmp / "repo"
        subprocess.run(["jj", "git", "clone", str(self.origin), str(self.repo)], env=ENV, check=True, capture_output=True)
        self.git = Path(subprocess.run(["jj", "git", "root"], cwd=self.repo, env=ENV, check=True, capture_output=True,
                                       text=True).stdout.strip())

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def fetch(self, *args):
        return subprocess.Popen([sys.executable, str(FETCH), *args], cwd=self.repo, env=ENV,
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

    def test_it_fetches_and_leaves_the_lock_free(self):
        p = self.fetch("--remote", "origin")
        _, err = p.communicate(timeout=60)
        self.assertEqual(p.returncode, 0, err)
        with open(self.git / "fleet-fetch.lock", "w") as f:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)

    def test_it_waits_while_another_holds_the_lock(self):
        with open(self.git / "fleet-fetch.lock", "w") as f:
            fcntl.flock(f, fcntl.LOCK_EX)
            p = self.fetch("--remote", "origin")
            time.sleep(1)
            self.assertIsNone(p.poll(), "the fetch ran while the lock was held")
        _, err = p.communicate(timeout=60)
        self.assertEqual(p.returncode, 0, err)

    def test_a_failed_fetch_gives_jjs_exit(self):
        p = self.fetch("--remote", "nowhere")
        p.communicate(timeout=60)
        self.assertNotEqual(p.returncode, 0)


if __name__ == "__main__":
    unittest.main()
