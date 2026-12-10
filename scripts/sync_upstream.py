#!/usr/bin/env python3
"""Sync the code forks in upstreams.toml, and review the upstreams whose skills are ours.

An upstream is one of two kinds, by the key it records:

- A fork (`base`): code we keep close to upstream (lint rules, a mod). Its map
  entries are mode "merge" (the default). A run 3-way merges upstream's changes
  since `base` into our files:
  - a file missing locally is copied in; one changed upstream since `base` is
    3-way merged (`git merge-file`) into the local file, so local edits
    survive, and real conflicts get conflict markers. A file that differs
    locally with no merge base is skipped. Nothing is deleted: files gone
    upstream are reported.
  - every mapped file is mirrored verbatim to `upstream/<name>/<from path>`;
    mirrored files no longer mapped or gone upstream are deleted.
  - after a real (not --dry-run) run with no conflicts, `base` moves to the
    upstream commit just synced. A real run that left conflict markers exits 1,
    so a scheduled run never lands them.
  - `--job` ends the output with one fleet job line (fleet:pool-land, "Declare
    a job"): `fleet:job note ...` when an upstream brought something to decide
    (new unmapped units, files removed upstream, stale mappings, added files,
    conflicts), else `fleet:job ok ...`.

- A source (`reviewed`): an upstream whose ideas we read. Our skills are ours;
  no run writes them. Its map entries are mode "ours" and record provenance:
  our `to` derives from upstream's `from`, and several `from` may name one
  `to`. `mirror = false` keeps no mirror (an unlicensed repo); such a source
  may have no map at all. The mirror `upstream/<name>/` holds the mapped files
  at `reviewed`, never at upstream's head, so a review change shows upstream's
  diff beside ours.
  - `--packet` (`just upstream-review <name>`) prints, as markdown, the commits
    in reviewed..head: per skill of ours, the commits touching its sources with
    upstream's diff; then the commits touching a unit never decided (neither
    mapped nor ignored), per unit; then how many touch only ignored paths.
    It writes nothing.
  - `--advance SHA` refuses while a commit in reviewed..SHA that touches a
    source or an undecided unit has no row in the ledger `upstream/<name>.md`.
    Otherwise it refreshes the mirror to SHA and rewrites `reviewed`.
  - The ledger: an optional `Seed: <sha>` line (the first `reviewed`), a
    Standing rules table, a Names table, then one section per review,
      ## Review <date> · <from>..<to> · change <jj change id>
    holding a table `commit | upstream change | ours | verdict | where or why`.
    `verdict` is one of VERDICTS; `ours` names skills or agents of ours,
    comma-separated, or `—`. `reviewed` equals the last review's `<to>`, or the
    seed when there is none. scripts/tests/test_upstream_ledger.py checks it.

Mapping semantics (`from` is relative to the upstream's `subdir`, `to` to the
repo root): `from` is a path pattern where `*` matches within one path
segment and `**` across segments. It matches a file when it matches the whole
path (file -> file) or a leading directory of it (dir -> dir; the rest of the
path is appended to `to`). `{1}`, `{2}`... in `to` are replaced by what the
wildcards matched, in order. The first matching entry wins.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
import tempfile
import tomllib
from dataclasses import dataclass, field
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
MODES = ("merge", "ours")
KEYS = {"url", "subdir", "branch", "base", "reviewed", "map", "units", "ignore", "mirror"}
VERDICTS = ("taken", "adapted", "already", "discarded", "new skill")


def git(*args: str, cwd: Path | None = None, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(["git", *args], cwd=cwd, check=check, capture_output=True)


def out(*args: str, cwd: Path) -> str:
    return git(*args, cwd=cwd).stdout.decode()


def pattern_regex(pattern: str) -> re.Pattern:
    """`pattern` matching a whole path or a leading directory of it."""
    parts = []
    i = 0
    while i < len(pattern):
        if pattern.startswith("**", i):
            parts.append("(.*?)")
            i += 2
        elif pattern[i] == "*":
            parts.append("([^/]*)")
            i += 1
        else:
            parts.append(re.escape(pattern[i]))
            i += 1
    return re.compile("^" + "".join(parts) + "(?P<rest>/.+)?$")


@dataclass
class Mapping:
    src: str
    dst: str
    mode: str = "merge"
    regex: re.Pattern = field(init=False)

    def __post_init__(self) -> None:
        self.src = self.src.strip("/")
        self.dst = self.dst.strip("/")
        if ".." in Path(self.dst).parts or Path(self.dst).is_absolute():
            raise SystemExit(f"error: mapping target escapes the repo: {self.dst}")
        if self.mode not in MODES:
            raise SystemExit(f"error: map {self.src}: unknown mode {self.mode!r} (one of {', '.join(MODES)})")
        self.regex = pattern_regex(self.src)

    def target(self, path: str) -> tuple[str, str] | None:
        """(where `path` lands, the mapped root it lies under)."""
        m = self.regex.match(path)
        if not m:
            return None
        dst = self.dst
        for n, value in enumerate(m.groups()[:-1], start=1):
            dst = dst.replace("{%d}" % n, value)
        return dst + (m.group("rest") or ""), dst


@dataclass
class Upstream:
    name: str
    url: str
    source: bool  # True: `reviewed`, entries of mode ours; False: a fork, `base`, entries of mode merge
    base: str = ""
    reviewed: str = ""
    mirror: bool = True
    subdir: str = ""
    branch: str = ""
    maps: list[Mapping] = field(default_factory=list)
    units: list[str] = field(default_factory=list)
    ignore: list[str] = field(default_factory=list)

    def match(self, path: str) -> tuple[Mapping, str, str] | None:
        """(the first matching entry, the target, its mapped root)."""
        for m in self.maps:
            t = m.target(path)
            if t is not None:
                return m, *t
        return None

    def unit(self, path: str) -> str:
        for u in self.units:
            m = pattern_regex(u).match(path)
            if m:
                return path[: len(path) - len(m.group("rest") or "")]
        return path.split("/", 1)[0]

    def ignored(self, path: str) -> bool:
        return any(pattern_regex(p).match(path) for p in self.ignore)


def parse_upstream(name: str, u: dict) -> Upstream:
    unknown = set(u) - KEYS
    if unknown:
        raise SystemExit(f"error: {name}: unknown key(s) {', '.join(sorted(unknown))} (one of {', '.join(sorted(KEYS))})")
    if "base" in u and "reviewed" in u:
        raise SystemExit(f"error: {name}: a fork records `base`, a source `reviewed`; not both")
    source = "reviewed" in u
    maps = [Mapping(m["from"], m["to"], m.get("mode", "merge")) for m in u.get("map", [])]
    for m in maps:
        if source and m.mode != "ours":
            raise SystemExit(f'error: {name}: a source (`reviewed`) takes only mode "ours" entries; {m.src} is {m.mode}')
        if not source and m.mode == "ours":
            raise SystemExit(f'error: {name}: mode "ours" ({m.src}) belongs to a source, which records `reviewed`, not `base`')
    if "mirror" in u and not source:
        raise SystemExit(f"error: {name}: `mirror` is for a source (`reviewed`); a fork always mirrors")
    return Upstream(
        name=name,
        url=u["url"],
        source=source,
        base=u.get("base", ""),
        reviewed=u.get("reviewed", ""),
        mirror=u.get("mirror", True),
        subdir=u.get("subdir", "").strip("/"),
        branch=u.get("branch", ""),
        maps=maps,
        units=u.get("units", []),
        ignore=u.get("ignore", []),
    )


def load_manifest(path: Path) -> list[Upstream]:
    data = tomllib.loads(path.read_text())
    return [parse_upstream(name, u) for name, u in data.get("upstream", {}).items()]


def set_key(manifest: Path, name: str, key: str, sha: str) -> None:
    """Rewrite `<key> = "..."` inside `[upstream.<name>]`, leaving the rest as is."""
    lines = manifest.read_text().splitlines(keepends=True)
    header = re.compile(r"^\s*\[\s*upstream\.%s\s*\]\s*(#.*)?$" % re.escape(name))
    in_section = False
    for i, line in enumerate(lines):
        if re.match(r"^\s*\[", line):
            in_section = bool(header.match(line))
            continue
        if in_section and re.match(r"^\s*%s\s*=" % key, line):
            lines[i] = re.sub(r'=\s*"[^"]*"', f'= "{sha}"', line, count=1)
            manifest.write_text("".join(lines))
            return
    raise SystemExit(f"error: no {key} line for upstream {name} in {manifest}")


def clone(u: Upstream, dest: Path) -> None:
    args = ["clone", "--quiet"]
    if u.url.startswith(("http://", "https://", "ssh://", "git@")):
        args.append("--filter=blob:none")
    if u.branch:
        args += ["--branch", u.branch]
    git(*args, u.url, str(dest))


def ls_files(clone_dir: Path, rev: str, subdir: str) -> list[str]:
    args = ["ls-tree", "-r", "--name-only", rev]
    if subdir:
        args += ["--", subdir + "/"]
    names = out(*args, cwd=clone_dir).splitlines()
    cut = len(subdir) + 1 if subdir else 0
    return [n[cut:] for n in names]


def show(clone_dir: Path, rev: str, path: str) -> bytes | None:
    p = git("show", f"{rev}:{path}", cwd=clone_dir, check=False)
    return p.stdout if p.returncode == 0 else None


def blobs_at(clone_dir: Path, rev: str, subdir: str, files: list[str]) -> dict[str, tuple[bytes, bool]]:
    """Each of `files` (relative to `subdir`) at `rev`: (its bytes, whether it is executable)."""
    prefix = f"{subdir}/" if subdir else ""
    tree = out("ls-tree", "-r", rev, *(["--", prefix] if prefix else []), cwd=clone_dir).splitlines()
    executable = {line.split("\t", 1)[1][len(prefix):] for line in tree if line.startswith("100755")}
    return {f: (show(clone_dir, rev, prefix + f) or b"", f in executable) for f in files}


def write(f: Path, data: bytes, executable: bool) -> None:
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_bytes(data)
    if executable:
        f.chmod(0o755)


def place(root: Path, want: dict[str, tuple[bytes, bool]], scopes: set[str], keep: set[str], dry_run: bool) -> list[str]:
    """The copy step: each `want` path gets its bytes; any other file under a
    `scopes` path, unless in `keep`, is deleted. Returns "<verb> <path>" per change."""
    changes = []
    for path, (data, executable) in sorted(want.items()):
        f = root / path
        if f.is_file() and f.read_bytes() == data:
            continue
        changes.append(f"{'updated' if f.exists() else 'added'} {path}")
        if not dry_run:
            write(f, data, executable)
    for scope in sorted(scopes):
        top = root / scope
        files = [top] if top.is_file() else sorted(p for p in top.rglob("*") if p.is_file())
        for f in files:
            path = f.relative_to(root).as_posix()
            if path not in want and path not in keep:
                changes.append(f"removed {path}")
                if not dry_run:
                    f.unlink()
        if not dry_run and top.is_dir():
            for d in sorted((p for p in top.rglob("*") if p.is_dir()), reverse=True):
                if not any(d.iterdir()):
                    d.rmdir()
    return changes


# --- forks: 3-way merge ---


@dataclass
class Result:
    head: str = ""
    base: str = ""
    added: list[str] = field(default_factory=list)
    updated: list[str] = field(default_factory=list)
    merged: list[str] = field(default_factory=list)
    conflicted: list[str] = field(default_factory=list)
    skipped: list[str] = field(default_factory=list)
    removed_upstream: list[str] = field(default_factory=list)
    mirrored: list[str] = field(default_factory=list)  # "<added|updated|removed> <path>"
    stale_maps: list[str] = field(default_factory=list)
    unmapped: list[tuple[str, bool]] = field(default_factory=list)  # (unit, new since base)


def sync(u: Upstream, root: Path, tmp: Path, dry_run: bool, list_only: bool) -> Result:
    up = tmp / u.name
    clone(u, up)
    r = Result(head=out("rev-parse", "HEAD", cwd=up).strip())
    if u.base and git("cat-file", "-e", f"{u.base}^{{commit}}", cwd=up, check=False).returncode == 0:
        r.base = u.base
    elif u.base:
        print(f"warning: {u.name}: recorded base {u.base} not found upstream; treating as first run", file=sys.stderr)

    prefix = f"{u.subdir}/" if u.subdir else ""
    head_files = ls_files(up, "HEAD", u.subdir)
    base_files = set(ls_files(up, r.base, u.subdir)) if r.base else set()

    # Unmapped units, and mapping sanity.
    unit_mapped: dict[str, bool] = {}
    targets: dict[str, str] = {}  # target -> upstream path
    for f in head_files:
        hit = u.match(f)
        if hit is None and u.ignored(f):
            continue
        unit = u.unit(f)
        unit_mapped[unit] = unit_mapped.get(unit, False) or hit is not None
        if hit is not None:
            t = hit[1]
            if t in targets and targets[t] != f:
                raise SystemExit(f"error: {u.name}: {targets[t]} and {f} both map to {t}")
            targets[t] = f
    for unit, mapped in sorted(unit_mapped.items()):
        if not mapped:
            new = not any(b == unit or b.startswith(unit + "/") for b in base_files)
            r.unmapped.append((unit, new))
    for m in u.maps:
        if not any(m.target(f) is not None for f in head_files):
            r.stale_maps.append(m.src)
    for f in sorted(base_files - set(head_files)):
        hit = u.match(f)
        if hit is not None and (root / hit[1]).exists():
            r.removed_upstream.append(hit[1])
    if list_only:
        return r

    blobs = blobs_at(up, "HEAD", u.subdir, list(targets.values()))
    mirror = f"upstream/{u.name}"
    r.mirrored = place(root, {f"{mirror}/{src}": blob for src, blob in blobs.items()}, {mirror}, set(), dry_run)

    for dst, src in sorted(targets.items(), key=lambda t: (t[1], t[0])):
        theirs, theirs_executable = blobs[src]
        local = root / dst
        if not local.exists():
            if not dry_run:
                write(local, theirs, theirs_executable)
            r.added.append(dst)
            continue
        mine = local.read_bytes()
        if mine == theirs:
            continue
        base = show(up, r.base, prefix + src) if r.base else None
        if base is None:
            r.skipped.append(dst)
            continue
        if base == theirs:
            continue  # upstream unchanged since last sync; the diff is ours
        if base == mine:
            if not dry_run:
                local.write_bytes(theirs)
            r.updated.append(dst)
            continue
        (tmp / "base").write_bytes(base)
        (tmp / "theirs").write_bytes(theirs)
        p = subprocess.run(
            ["git", "merge-file", "-p", "-L", "local", "-L", "base", "-L", "upstream",
             str(local), str(tmp / "base"), str(tmp / "theirs")],
            capture_output=True,
        )
        if p.returncode < 0 or p.returncode > 127:
            r.conflicted.append(dst + " (unmergeable, left as local)")
            continue
        if not dry_run:
            local.write_bytes(p.stdout)
        (r.conflicted if p.returncode else r.merged).append(dst)
    return r


def report(u: Upstream, r: Result, dry_run: bool, list_only: bool, all_unmapped: bool) -> None:
    where = u.url + (f" ({u.subdir}/)" if u.subdir else "")
    print(f"\n== {u.name}: {where}")
    print(f"   base {r.base[:12] or '(none)'} -> head {r.head[:12]}")

    def section(label: str, items: list[str]) -> None:
        if items:
            print(f"\n  {label}")
            for i in items:
                print(f"    {i}")

    if not list_only:
        section("Added (new upstream files):", r.added)
        section("Updated (upstream change, no local edits):", r.updated)
        section("Merged (upstream + local changes combined):", r.merged)
        section("CONFLICTED (fix conflict markers by hand):", r.conflicted)
        section("Skipped (local differs, no merge base; review manually):", r.skipped)
        section("Removed upstream (kept locally):", r.removed_upstream)
        section(f"Mirrored to upstream/{u.name}/:", r.mirrored)
        section("Stale mappings (match nothing upstream):", r.stale_maps)
    new = [x for x, n in r.unmapped if n]
    if list_only or all_unmapped:
        section(
            f"Unmapped upstream ({len(r.unmapped)}; * = new since base):",
            [x + (" *" if n else "") for x, n in r.unmapped],
        )
    else:
        section("New upstream, unmapped (add a mapping or an ignore):", new)
        if len(r.unmapped) > len(new):
            print(f"\n  ({len(r.unmapped) - len(new)} older unmapped units; see --list-unmapped)")
    if not list_only:
        counts = ", ".join(
            f"{k} {len(getattr(r, k))}" for k in ("added", "updated", "merged", "conflicted", "skipped", "mirrored")
        )
        print(f"\n  {counts}, unmapped {len(r.unmapped)} (new {len(new)})")
        if dry_run:
            print("  dry run: nothing written, base unchanged")
        elif r.conflicted:
            print(f"  base left at {r.base[:12] or '(none)'} (conflicts)")
        else:
            print(f"  base -> {r.head[:12]}")


def _some(items: list[str], most: int = 5) -> str:
    shown = ", ".join(items[:most])
    return shown + (f" and {len(items) - most} more" if len(items) > most else "")


def job_line(results: list[tuple[Upstream, Result]]) -> str:
    """The fleet job line closing a scheduled run: a note when something needs a decision."""
    notes, oks = [], []
    for u, r in results:
        span = f"{u.name} {r.base[:7] or '(none)'}" + (f"..{r.head[:7]}" if r.head != r.base else "")
        new = [x for x, n in r.unmapped if n]
        asks = [
            f"{len(items)} {label} ({_some(items)})"
            for label, items in (
                ("conflicted", r.conflicted),
                ("new unmapped", new),
                ("removed upstream", r.removed_upstream),
                ("stale mappings", r.stale_maps),
                ("added", r.added),
            )
            if items
        ]
        if asks:
            notes.append(f"{span}: {', '.join(asks)}")
        else:
            moved = [f"{k} {len(getattr(r, k))}" for k in ("updated", "merged", "mirrored") if getattr(r, k)]
            oks.append(f"{span}: {', '.join(moved) or 'unchanged'}")
    if notes:
        return "fleet:job note " + "; ".join(notes)
    return "fleet:job ok " + "; ".join(oks)


# --- sources: packet, ledger, advance ---


def ours_name(target: str) -> str | None:
    """The skill or agent of ours a target path lies in, if it is one."""
    m = re.match(r"skills/[^/]+/([^/]+)(?:/|$)", target) or re.match(r"agents/([^/]+)\.md$", target)
    return m.group(1) if m else None


def our_names(root: Path) -> set[str]:
    """Every skill folder and agent of ours, by name: what a ledger row's `ours` may name."""
    return {p.parent.name for p in root.glob("skills/*/*/SKILL.md")} | {p.stem for p in root.glob("agents/*.md")}


@dataclass(frozen=True)
class Commit:
    sha: str
    date: str
    subject: str
    merge: bool
    ours: dict[str, list[str]]  # skill of ours (or mapped root) -> the upstream paths of its sources it touches
    undecided: dict[str, list[str]]  # unit never decided -> the paths it touches

    @property
    def needs_row(self) -> bool:
        return bool(self.ours or self.undecided)

    def line(self) -> str:
        return f"{self.sha[:7]} {self.date} {self.subject}"


def commits(u: Upstream, up: Path, start: str, end: str) -> list[Commit]:
    """The commits in start..end that touch the upstream's subdir, oldest first, sorted by what they touch.
    The pathspec walk leaves out a merge that only brings in its branch's commits, which are listed themselves."""
    prefix = f"{u.subdir}/" if u.subdir else ""
    log = out(
        "log", "--reverse", "--no-renames", "--name-only", "--format=%x00%H%x09%P%x09%cs%x09%s",
        f"{start}..{end}", "--", prefix or ".", cwd=up,
    )
    found = []
    for record in log.split("\x00")[1:]:
        head, *rest = record.split("\n")
        sha, parents, date, subject = head.split("\t", 3)
        ours: dict[str, list[str]] = {}
        undecided: dict[str, list[str]] = {}
        for f in (line[len(prefix):] for line in rest if line.startswith(prefix) and line):
            hit = u.match(f)
            if hit is not None:
                ours.setdefault(ours_name(hit[1]) or hit[2], []).append(f)
            elif not u.ignored(f):
                undecided.setdefault(u.unit(f), []).append(f)
        found.append(Commit(sha, date, subject, len(parents.split()) > 1, ours, undecided))
    return found


def fenced(text: str, lang: str) -> str:
    longest = max((len(run) for run in re.findall(r"`+", text)), default=0)
    fence = "`" * max(3, longest + 1)
    return f"{fence}{lang}\n{text.rstrip(chr(10))}\n{fence}"


def packet(u: Upstream, up: Path) -> str:
    """The review packet for reviewed..HEAD, as markdown."""
    head = out("rev-parse", "HEAD", cwd=up).strip()
    found = commits(u, up, u.reviewed, head)
    prefix = f"{u.subdir}/" if u.subdir else ""

    def diff(c: Commit, paths: list[str]) -> str:
        return fenced(out("show", "--format=", "--no-renames", c.sha, "--", *(prefix + p for p in paths), cwd=up), "diff")

    ours_commits = [c for c in found if c.ours]
    undecided_commits = [c for c in found if not c.ours and c.undecided]
    ignored = [c for c in found if not c.needs_row and not c.merge]
    merges = [c for c in found if not c.needs_row and c.merge]
    where = f"`{u.url}`" + (f" ({u.subdir}/)" if u.subdir else "")
    lines = [
        f"# Upstream review: {u.name}",
        "",
        f"{where} · reviewed `{u.reviewed[:7]}` → head `{head}` · {len(found)} commits",
        "",
        f"{len(ours_commits)} touch a source of ours · {len(undecided_commits)} a unit never decided · "
        f"{len(ignored) + len(merges)} skipped. Each of the first two needs a row in `upstream/{u.name}.md` "
        f"before `--advance`.",
        "",
        "## Skills of ours",
    ]
    groups = sorted({g for c in ours_commits for g in c.ours})
    for g in groups:
        provenance = sorted({(m.dst, m.src) for m in u.maps for c in ours_commits for f in c.ours.get(g, []) if m.target(f)})
        lines += ["", f"### {g}", "", " · ".join(f"`{dst}` ← `{src}`" for dst, src in provenance)]
        for c in ours_commits:
            if g in c.ours:
                lines += ["", f"#### {c.line()}"]
                if len(c.ours) > 1:
                    lines.append(f"Also touches: {', '.join(x for x in sorted(c.ours) if x != g)}.")
                if c.undecided:
                    lines.append(f"Also touches undecided units: {', '.join(sorted(c.undecided))}.")
                lines += ["", diff(c, c.ours[g])]
    if not groups:
        lines += ["", "None."]
    lines += ["", "## Undecided units", ""]
    units = sorted({x for c in undecided_commits for x in c.undecided})
    if units:
        lines.append('Map each to a skill of ours (mode "ours") or ignore it with its reason, and give each commit a row.')
    else:
        lines.append("None.")
    for unit in units:
        lines += ["", f"### {unit}"]
        for c in undecided_commits:
            if unit in c.undecided:
                lines += ["", f"#### {c.line()}", "", diff(c, c.undecided[unit])]
    lines += ["", "## Skipped", ""]
    said = []
    if ignored:
        said.append(f"{len(ignored)} commit{'s touch' if len(ignored) != 1 else ' touches'} only ignored paths.")
    if merges:
        said.append(f"{len(merges)} merge commit{'s' if len(merges) != 1 else ''}, whose changes come in their own commits.")
    lines.append(" ".join(said) or "None.")
    return "\n".join(lines) + "\n"


@dataclass(frozen=True)
class Row:
    line: int
    commit: str
    change: str
    ours: tuple[str, ...]
    verdict: str
    why: str


@dataclass(frozen=True)
class Review:
    line: int
    date: str
    start: str
    end: str
    change: str
    rows: list[Row]


@dataclass(frozen=True)
class Ledger:
    seed: str | None
    seed_line: int
    reviews: list[Review]
    problems: list[tuple[int, str]]  # (line, what is malformed)


REVIEW_HEADING = re.compile(r"^## Review (\d{4}-\d{2}-\d{2}) · ([0-9a-f]{7,40})\.\.([0-9a-f]{7,40}) · change ([a-z]+)\s*$")
REVIEW_COLUMNS = ["commit", "upstream change", "ours", "verdict", "where or why"]
SEED = re.compile(r"^Seed: ([0-9a-f]{7,40})\b")


def cells(line: str) -> list[str]:
    return [c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]


def parse_ledger(text: str) -> Ledger:
    seed, seed_line = None, 0
    reviews: list[Review] = []
    problems: list[tuple[int, str]] = []
    table: list[tuple[int, str]] | None = None  # the current review's table lines

    def close() -> None:
        if table is None or not reviews:
            return
        review = reviews[-1]
        if len(table) < 2 or cells(table[0][1]) != REVIEW_COLUMNS:
            problems.append((review.line, f"a review's table starts with | {' | '.join(REVIEW_COLUMNS)} |"))
            return
        for n, line in table[2:]:
            c = cells(line)
            if len(c) != len(REVIEW_COLUMNS):
                problems.append((n, f"a row has {len(REVIEW_COLUMNS)} cells, this one {len(c)}"))
                continue
            ours = () if c[2] in ("—", "-") else tuple(x.strip() for x in c[2].split(","))
            review.rows.append(Row(n, c[0].strip("`"), c[1], ours, c[3], c[4]))

    for n, line in enumerate(text.splitlines(), start=1):
        if m := SEED.match(line):
            seed, seed_line = m.group(1), n
        elif line.startswith("## "):
            close()
            table = None
            if line.startswith("## Review"):
                if m := REVIEW_HEADING.match(line):
                    reviews.append(Review(n, *m.groups(), rows=[]))
                    table = []
                else:
                    problems.append((n, "a review heading reads `## Review <date> · <from>..<to> · change <id>`"))
        elif table is not None and line.lstrip().startswith("|"):
            table.append((n, line))
    close()
    return Ledger(seed, seed_line, reviews, problems)


def same_commit(a: str, b: str) -> bool:
    return min(len(a), len(b)) >= 7 and (a.startswith(b) or b.startswith(a))


def ledger_problems(path: Path, reviewed: str, names: set[str]) -> list[str]:
    """What is wrong with a ledger, each as `<path>:<line>: <what>`; empty when it is well formed."""
    ledger = parse_ledger(path.read_text(encoding="utf-8"))
    found = list(ledger.problems)
    for review in ledger.reviews:
        for row in review.rows:
            if not re.fullmatch(r"[0-9a-f]{7,40}", row.commit):
                found.append((row.line, f"commit {row.commit!r} is not an upstream sha"))
            if row.verdict not in VERDICTS:
                found.append((row.line, f"verdict {row.verdict!r} is not one of {', '.join(VERDICTS)}"))
            for name in row.ours:
                if name not in names:
                    found.append((row.line, f"ours {name!r} is no skill or agent of ours (or write —)"))
    if ledger.reviews:
        last = ledger.reviews[-1]
        if not same_commit(last.end, reviewed):
            found.append((last.line, f"reviewed {reviewed[:12]} in upstreams.toml is not the last review's end {last.end}"))
    elif ledger.seed is None:
        found.append((1, f"no review and no `Seed: <sha>` line to hold reviewed {reviewed[:12]}"))
    elif not same_commit(ledger.seed, reviewed):
        found.append((ledger.seed_line, f"reviewed {reviewed[:12]} in upstreams.toml is not the seed {ledger.seed}"))
    return [f"{path}:{n}: {what}" for n, what in sorted(found)]


def advance(u: Upstream, root: Path, manifest: Path, up: Path, rev: str) -> int:
    resolved = git("rev-parse", "--verify", "--quiet", f"{rev}^{{commit}}", cwd=up, check=False)
    if resolved.returncode != 0:
        print(f"error: {u.name}: no commit {rev} upstream", file=sys.stderr)
        return 1
    sha = resolved.stdout.decode().strip()
    if sha == u.reviewed:
        print(f"{u.name}: already reviewed at {sha[:12]}")
        return 0
    if git("merge-base", "--is-ancestor", u.reviewed, sha, cwd=up, check=False).returncode != 0:
        print(f"error: {u.name}: {rev} is not after reviewed {u.reviewed[:12]}", file=sys.stderr)
        return 1
    ledger = root / "upstream" / f"{u.name}.md"
    rows = [r.commit for rv in parse_ledger(ledger.read_text(encoding="utf-8")).reviews for r in rv.rows] if ledger.is_file() else []
    missing = [c for c in commits(u, up, u.reviewed, sha) if c.needs_row and not any(same_commit(c.sha, r) for r in rows)]
    if missing:
        print(f"error: {len(missing)} commit(s) in {u.reviewed[:7]}..{sha[:7]} have no row in upstream/{u.name}.md:", file=sys.stderr)
        for c in missing:
            print(f"  {c.line()}", file=sys.stderr)
        return 1
    if u.mirror:
        mapped = [f for f in ls_files(up, sha, u.subdir) if u.match(f) is not None]
        mirror = f"upstream/{u.name}"
        for change in place(root, {f"{mirror}/{f}": blob for f, blob in blobs_at(up, sha, u.subdir, mapped).items()}, {mirror}, set(), False):
            print(f"  {change}")
    set_key(manifest, u.name, "reviewed", sha)
    print(f"{u.name}: reviewed -> {sha[:12]}")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--dry-run", action="store_true", help="forks: report what would change; write nothing")
    ap.add_argument("--upstream", action="append", metavar="NAME", help="only this upstream (repeatable)")
    ap.add_argument("--list-unmapped", action="store_true", help="forks: only list upstream content no mapping covers")
    ap.add_argument("--all-unmapped", action="store_true", help="forks: list every unmapped unit, not only new ones")
    ap.add_argument("--job", action="store_true", help="forks: end with a fleet:job ok|note line, for a scheduled run")
    review = ap.add_mutually_exclusive_group()
    review.add_argument("--packet", action="store_true", help="a source: print the review packet for reviewed..head")
    review.add_argument("--advance", metavar="SHA", help="a source: move reviewed to SHA once every commit up to it has a ledger row")
    ap.add_argument("--root", type=Path, default=REPO, help=argparse.SUPPRESS)
    ap.add_argument("--manifest", type=Path, help="default: <root>/upstreams.toml")
    args = ap.parse_args(argv)

    root = args.root.resolve()
    manifest = args.manifest or root / "upstreams.toml"
    upstreams = load_manifest(manifest)
    if args.upstream:
        unknown = set(args.upstream) - {u.name for u in upstreams}
        if unknown:
            raise SystemExit(f"error: unknown upstream(s): {', '.join(sorted(unknown))}")
        upstreams = [u for u in upstreams if u.name in args.upstream]

    if args.packet or args.advance:
        if len(upstreams) != 1 or not upstreams[0].source:
            raise SystemExit("error: --packet and --advance take one --upstream, a source (`reviewed`)")
        u = upstreams[0]
        with tempfile.TemporaryDirectory() as t:
            up = Path(t) / u.name
            print(f"Cloning {u.name} ({u.url})...", file=sys.stderr)
            clone(u, up)
            if args.advance:
                return advance(u, root, manifest, up, args.advance)
            print(packet(u, up), end="")
            return 0

    results: list[tuple[Upstream, Result]] = []
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for u in upstreams:
            if u.source:
                print(f"\n== {u.name}: ours, reviewed at {u.reviewed[:12]}; read upstream with `just upstream-review {u.name}`")
                continue
            print(f"Cloning {u.name} ({u.url})...")
            r = sync(u, root, tmp, args.dry_run, args.list_unmapped)
            report(u, r, args.dry_run, args.list_unmapped, args.all_unmapped)
            results.append((u, r))
            if not (args.dry_run or args.list_unmapped or r.conflicted) and r.head != u.base:
                set_key(manifest, u.name, "base", r.head)
    real = not (args.dry_run or args.list_unmapped)
    if real and results:
        print("\nReview with: jj diff (or git diff)")
    if args.job:
        print(job_line(results))
    return 1 if real and any(r.conflicted for _, r in results) else 0


if __name__ == "__main__":
    sys.exit(main())
