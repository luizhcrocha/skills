"""tstack ships what its folders hold, and names no skill or agent it does not have.

- each skill folder has an entry in plugin.json and a linked line in both READMEs, and each entry has a folder;
- each `tstack:<name>` in the skills, agents, docs and hooks is a skill or an agent of this repo.
"""

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NAMED = re.compile(r"\btstack:([a-z][a-z-]*[a-z])\b")


def skill_folders() -> set[str]:
    return {md.parent.relative_to(ROOT).as_posix() for md in (ROOT / "skills").glob("*/*/SKILL.md")}


def readers() -> list[Path]:
    """The files an agent reads: every markdown under skills/, agents/ and docs/models.md, and the hook."""
    files = [ROOT / "docs" / "models.md", ROOT / "hooks" / "tstack-hook.py"]
    for top in ("skills", "agents"):
        files += sorted((ROOT / top).rglob("*.md"))
    return files


class Shipped(unittest.TestCase):
    def test_plugin_json_lists_each_skill_folder(self):
        listed = json.loads((ROOT / ".claude-plugin" / "plugin.json").read_text())["skills"]
        self.assertEqual({path.removeprefix("./") for path in listed}, skill_folders())

    def test_both_readmes_link_each_skill(self):
        top = (ROOT / "README.md").read_text()
        missing = []
        for folder in sorted(skill_folders()):
            name, bucket = Path(folder).name, Path(folder).parent
            if f"[{name}](./{folder}/SKILL.md)" not in top:
                missing.append(f"README.md: {name}")
            if f"[{name}](./{name}/SKILL.md)" not in (ROOT / bucket / "README.md").read_text():
                missing.append(f"{bucket}/README.md: {name}")
        self.assertEqual(missing, [])

    def test_no_file_names_a_skill_tstack_does_not_have(self):
        known = {Path(folder).name for folder in skill_folders()} | {md.stem for md in (ROOT / "agents").glob("*.md")}
        dead = [f"{path.relative_to(ROOT)}:{n}: tstack:{name}"
                for path in readers()
                for n, line in enumerate(path.read_text().splitlines(), start=1)
                for name in NAMED.findall(line)
                if name not in known]
        self.assertEqual(dead, [], "\n".join(dead))


if __name__ == "__main__":
    unittest.main()
