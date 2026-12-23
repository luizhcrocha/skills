#!/usr/bin/env bash
# A one-commit git repo with no history or remote, of the files that PATHS lets in, at COMMIT.
# PATHS has one path from the repo's root a line, * and ** as in a git glob: "PATH" lets it in, "!PATH" leaves it out.
set -euo pipefail
paths=${1:?paths file} rev=${2:?commit} src=${3:?git repo} out=${4:?new directory}
[ -f "$paths" ] || { echo "No $paths: a repo with no list of what goes in the box is not read. See the skill's \"A repo's part\"." >&2; exit 1; }
[ ! -e "$out" ] || { echo "$out exists" >&2; exit 1; }
# Each line must name a file: an exclusion that matches nothing would let in what it was written to keep out.
names_a_file() { [ "$(git -C "$src" archive "$rev" -- ":(glob)$1" 2>/dev/null | tar -t 2>/dev/null | grep -vc '/$')" != 0 ]; }
in=() specs=() bad=0
while IFS= read -r line || [ -n "$line" ]; do
  case $line in '' | '#'*) continue ;; esac
  path=${line#!}
  names_a_file "$path" || { echo "$paths: \"$line\" names no file at $rev (a folder matched by a * needs /** after it)" >&2; bad=1; }
  if [ "$path" = "$line" ]; then in+=("$path"); specs+=(":(glob)$path"); else specs+=(":(exclude,glob)$path"); fi
done <"$paths"
[ "$bad" = 0 ] || exit 1
[ ${#in[@]} -gt 0 ] || { echo "$paths lets nothing in" >&2; exit 1; }
mkdir -p "$out"
git -C "$src" archive "$rev" -- "${specs[@]}" | tar -x -C "$out"
cd "$out"
git init -q -b main
git -c user.name=box -c user.email=box@localhost add -A -f
git -c user.name=box -c user.email=box@localhost commit -qm "source at the start of the reading"
echo "In the box: $(git ls-files | wc -l) files, $(du -sh --exclude=.git . | cut -f1)"
