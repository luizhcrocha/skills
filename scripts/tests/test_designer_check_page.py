import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
DESIGNER = ROOT / "skills" / "engineering" / "designer"
SCRIPT = DESIGNER / "scripts" / "check-page.mjs"
SHELL = (DESIGNER / "references" / "page-shell.html").read_text()
NODE = shutil.which("node")

PAGE = {
    "slug": "door",
    "version": 1,
    "date": "2026-12-05",
    "title": "One door picks the store for every read",
    "ask": "I need a yes on one pick.",
    "changed": [],
    "seams": [
        {
            "id": "seam-store",
            "question": "What picks the store",
            "pick": "A checked-in table",
            "why": "A change goes through review.",
            "risk": "A wrong row ships.",
        }
    ],
}
SVG = (
    '<svg class="pele"><g class="pele-node pele-state" data-id="A"></g><g class="pele-node pele-state" data-id="B"></g>'
    '<g class="pele-edge pele-transition" data-id="edge1"></g></svg>'
)
MACHINE = {
    "start": "A",
    "say": {"A": "first", "B": "second"},
    "events": [{"label": "go", "from": "A", "to": "B", "edge": "edge1"}, {"label": "back", "from": "B", "to": "A"}],
    "replays": [{"label": "Replay", "events": ["go", "back"]}],
}
OPTIONS = '<div class="options"><div data-option="One" data-pick>a</div><div data-option="Two">b</div></div>'


def filled(page=PAGE, machine=MACHINE, options=OPTIONS, caption="Today: one sentence."):
    html = re.sub(r"<!--\nDesign page shell.*?-->\n", "", SHELL, flags=re.S)
    html = re.sub(
        r'(<script type="application/json" id="page">).*?(</script>)',
        lambda m: m[1] + json.dumps(page) + m[2],
        html,
        flags=re.S,
    )
    html = re.sub(r'data-caption="Today[^"]*"><!-- Pele SVG -->', f'data-caption="{caption}">{SVG}', html)
    html = html.replace("<!-- Pele SVG -->", SVG)
    parts = (
        '<details id="seam-store"><summary>store</summary></details>'
        f'<figure class="machine"><div class="chart">{SVG}</div>'
        f'<script type="application/json">{json.dumps(machine)}</script></figure>'
        f"{options}"
    )
    return html.replace("</main>", parts + "</main>", 1)


@unittest.skipUnless(NODE, "node is not on PATH")
class CheckPage(unittest.TestCase):
    def check(self, html):
        with tempfile.NamedTemporaryFile("w", suffix=".html") as f:
            f.write(html)
            f.flush()
            r = subprocess.run([NODE, str(SCRIPT), f.name], capture_output=True, text=True, timeout=30, check=False)
        return r.returncode, r.stdout

    def refused(self, html, *lines):
        code, out = self.check(html)
        self.assertEqual(code, 1, out)
        for line in lines:
            self.assertIn(line, out)

    def test_bare_shell_is_refused(self):
        self.refused(
            SHELL, "head comment is still there", "placeholder SLUG", "placeholder seam-NAME", "frame 1: no inline SVG"
        )

    def test_filled_shell_passes(self):
        self.assertEqual(self.check(filled()), (0, "ok\n"))

    def test_caps(self):
        long = dict(
            PAGE,
            title="word " * 13,
            ask="One sentence. Then another.",
            seams=[dict(PAGE["seams"][0], pick="w " * 11)],
        )
        self.refused(filled(long), "title: 13 words, cap 12", "ask: 2 sentences, cap 1", "pick: 11 words, cap 10")

    def test_seam_needs_a_target(self):
        gone = dict(PAGE, seams=[dict(PAGE["seams"][0], id="seam-gone")])
        self.refused(filled(gone), 'no element has id="seam-gone"')

    def test_frame_caption(self):
        self.refused(filled(caption="w " * 26), "frame 1: caption 26 words, cap 25")

    def test_machine_states_and_replays(self):
        bad = dict(
            MACHINE,
            events=[*MACHINE["events"], {"label": "jump", "from": "A", "to": "Z", "edge": "edge9"}],
            replays=[{"label": "Replay", "events": ["back"]}],
        )
        self.refused(
            filled(machine=bad),
            'to "Z" is not a state',
            'edge "edge9" is not in the chart',
            '"back" cannot happen in A',
        )

    def test_machine_says_every_state(self):
        self.refused(filled(machine=dict(MACHINE, say={"A": "first"})), 'state "B" has no "say" line')

    def test_options_need_one_pick(self):
        two = '<div class="options"><div data-option="One" data-pick>a</div><div data-option="Two" data-pick>b</div></div>'
        self.refused(filled(options=two), "2 marked data-pick, needs exactly 1")

    def test_page_loads_no_library(self):
        page = filled().replace("</head>", '<script src="https://cdn.example/x.js"></script></head>')
        self.refused(page, "loads a file")


if __name__ == "__main__":
    unittest.main()
