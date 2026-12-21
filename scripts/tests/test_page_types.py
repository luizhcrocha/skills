"""Each page type keeps the contract `fleet page` reads it by: its front matter, its schema, its example, its shell."""

import copy
import json
import re
import unittest
from pathlib import Path

import jsonschema

ROOT = Path(__file__).resolve().parents[2]
TYPES = {path.parent.name: path.parent for path in sorted((ROOT / "skills").glob("*/*/types/*/TYPE.md"))}
KEYS = {
    "type": None, "summary": None, "kind": {"written", "live"}, "until": {"step", "decision", "land", "crew"},
    "scope": {"lane", "crew"}, "act": {"pick", "read", "approve", "mark", "watch"}, "content": {"json", "html"},
}
OUTSIDE = re.compile(r"""(?:\bsrc|\bhref)\s*=\s*["']?(?:https?:)?//|@import|url\(\s*["']?(?!data:|#)|\bimport\s*\(""")


def front_matter(folder: Path) -> dict[str, str]:
    block = (folder / "TYPE.md").read_text().split("---\n")[1]
    return {key: value.strip().strip('"') for key, value in (line.split(":", 1) for line in block.splitlines())}


def in_shell(folder: Path, name: str):
    return json.loads(re.search(rf'<script type="[^"]+" id="{name}">(.*?)</script>', (folder / "shell.html").read_text(), re.S)[1])


def with_shell() -> list[tuple[str, Path]]:
    return [(name, folder) for name, folder in TYPES.items() if front_matter(folder)["content"] == "json"]


class PageTypes(unittest.TestCase):
    def test_the_types_there_are(self):
        self.assertEqual(set(TYPES), {"brief", "crew-board", "decision", "prototype", "review"})

    def test_front_matter_has_the_contracts_keys_and_values(self):
        for name, folder in TYPES.items():
            with self.subTest(name):
                fields = front_matter(folder)
                self.assertEqual(set(fields), set(KEYS))
                self.assertEqual(fields["type"], name)
                for key, allowed in KEYS.items():
                    self.assertTrue(fields[key] in allowed if allowed else fields[key], f"{key}: {fields[key]!r}")

    def test_a_type_has_a_shell_exactly_when_its_content_is_json(self):
        for name, folder in TYPES.items():
            with self.subTest(name):
                self.assertEqual((folder / "shell.html").is_file(), front_matter(folder)["content"] == "json")

    def test_the_schema_passes_its_example_and_refuses_a_field_it_does_not_know(self):
        for name, folder in with_shell():
            with self.subTest(name):
                schema, example = in_shell(folder, "schema"), in_shell(folder, "content")
                jsonschema.Draft202012Validator.check_schema(schema)
                check = jsonschema.Draft202012Validator(schema)
                self.assertEqual([error.message for error in check.iter_errors(example)], [])
                self.assertFalse(check.is_valid(example | {"surprise": 1}))
                self.assertFalse(check.is_valid(example | {"page": {}}), "page is fleet's own key")
                for field in schema["required"]:
                    short = copy.deepcopy(example)
                    del short[field]
                    self.assertFalse(check.is_valid(short), f"passes without {field}")

    def test_a_settled_decision_needs_its_pick_and_an_open_one_refuses_it(self):
        folder = TYPES["decision"]
        check = jsonschema.Draft202012Validator(in_shell(folder, "schema"))
        for kind, picks in (("settled", {True: True, False: False}), ("yours", {True: False, False: True})):
            for has_pick, passes in picks.items():
                content = in_shell(folder, "content")
                decision = content["decisions"][0]
                decision.pop("pick", None)
                decision |= {"kind": kind} | ({"pick": 0} if has_pick else {})
                with self.subTest(kind=kind, has_pick=has_pick):
                    self.assertEqual(check.is_valid(content), passes)

    def test_a_shell_loads_nothing_and_takes_the_policy_first(self):
        for name, folder in with_shell():
            with self.subTest(name):
                shell = (folder / "shell.html").read_text()
                self.assertEqual(OUTSIDE.findall(shell), [])
                before = re.sub(r"<!--.*?-->", "", shell.split('<meta charset="utf-8">')[0], flags=re.S)
                self.assertRegex(before, r'^<!DOCTYPE html>\s*<html lang="en">\s*<head>\s*$')

    def test_no_text_in_a_shells_json_can_close_its_script(self):
        for name, folder in with_shell():
            for block in re.findall(r'<script type="application/[^"]+" id="\w+">(.*?)</script>', (folder / "shell.html").read_text(), re.S):
                with self.subTest(name):
                    self.assertNotIn("<", block)


if __name__ == "__main__":
    unittest.main()
