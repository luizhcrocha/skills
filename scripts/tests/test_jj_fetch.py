"""jj-fetch runs `jj git fetch` holding the repo's fleet-fetch.lock, waits while another holds it, and leaves git's
remote refs no older than jj's."""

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


@unittest.skipUnless(shutil.which("jj") and shutil.which("git"), "jj or git not installed")
class GitsRefKeepsUp(unittest.TestCase):
    """A colocated main checkout and a second workspace that is not: a jj fetch from the second leaves git's refs alone."""

    REF = "refs/remotes/origin/master"

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp()).resolve()
        self.addCleanup(shutil.rmtree, self.tmp)
        self.pub, self.repo, self.two = self.tmp / "pub", self.tmp / "repo", self.tmp / "two"
        self.run_("git", "init", "--bare", "-q", "-b", "master", str(self.tmp / "origin.git"), cwd=self.tmp)
        self.run_("git", "clone", "-q", str(self.tmp / "origin.git"), str(self.pub), cwd=self.tmp)
        self.publish("one")
        self.run_("jj", "git", "clone", "--colocate", str(self.tmp / "origin.git"), str(self.repo), cwd=self.tmp)
        self.run_("jj", "workspace", "add", "--no-colocate", str(self.two), cwd=self.repo)

    def run_(self, *cmd, cwd):
        r = subprocess.run(cmd, cwd=cwd, env=ENV, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, f"{cmd}: {r.stderr}")
        return r.stdout.strip()

    def publish(self, name, *flags):
        self.run_("git", "-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", name,
                  cwd=self.pub)
        self.run_("git", "push", "-q", *flags, "origin", "HEAD:master", cwd=self.pub)
        return self.run_("git", "rev-parse", "HEAD", cwd=self.pub)

    def fetch(self, *args, cwd=None):
        r = subprocess.run([sys.executable, str(FETCH), *args], cwd=cwd or self.two, env=ENV, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        return r.stderr

    def git_has(self, ref=REF):
        return self.run_("git", "rev-parse", ref, cwd=self.repo)

    def jj_has(self, cwd):
        return self.run_("jj", "log", "-r", "master@origin", "--no-graph", "-T", "commit_id", cwd=cwd)

    def test_a_jj_command_in_the_main_checkout_does_not_take_master_back(self):
        self.publish("two")
        self.run_("git", "fetch", "-q", cwd=self.repo)
        newest = self.publish("three")
        self.fetch()
        self.assertEqual(self.jj_has(self.repo), newest)
        self.assertEqual(self.jj_has(self.two), newest)
        self.assertEqual(self.git_has(), newest)

    def test_the_repo_named_by_R_is_the_one_whose_ref_moves(self):
        newest = self.publish("two")
        for spelled in (["-R", str(self.two)], [f"-R{self.two}"], [f"--repository={self.two}"]):
            self.fetch(*spelled, cwd=self.tmp)
            self.assertEqual(self.git_has(), newest, spelled)
            self.run_("git", "update-ref", self.REF, f"{newest}~1", cwd=self.repo)

    def test_a_ref_that_is_no_ancestor_is_left_alone(self):
        self.publish("two")
        self.run_("git", "fetch", "-q", cwd=self.repo)
        old = self.git_has()
        self.run_("git", "reset", "-q", "--hard", "HEAD~1", cwd=self.pub)
        self.publish("another two", "--force")
        self.fetch()
        self.assertEqual(self.git_has(), old)

    def test_only_the_tracked_remote_refs_move(self):
        self.publish("two")
        self.run_("git", "push", "-q", "origin", "HEAD:side", cwd=self.pub)
        self.run_("git", "fetch", "-q", cwd=self.repo)
        side, local = self.git_has("refs/remotes/origin/side"), self.git_has("refs/heads/master")
        newest = self.publish("three")
        self.run_("git", "push", "-q", "origin", "HEAD:side", cwd=self.pub)
        self.fetch()
        self.assertEqual(self.git_has(), newest)
        self.assertEqual(self.git_has("refs/remotes/origin/side"), side)
        self.assertEqual(self.git_has("refs/heads/master"), local)

    def test_a_ref_that_cannot_move_is_one_line_and_the_fetch_stands(self):
        old = self.git_has()
        newest = self.publish("two")
        lock = self.repo / ".git" / f"{self.REF}.lock"
        lock.parent.mkdir(parents=True, exist_ok=True)
        lock.touch()
        said = [line for line in self.fetch().splitlines() if line.startswith("jj-fetch:")]
        self.assertEqual(len(said), 1, said)
        self.assertIn("master@origin", said[0])
        self.assertEqual(self.git_has(), old)
        lock.unlink()
        self.assertEqual(self.jj_has(self.two), newest)


if __name__ == "__main__":
    unittest.main()
