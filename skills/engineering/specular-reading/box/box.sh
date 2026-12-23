#!/usr/bin/env bash
# The closed container of one Specular reading, from the workspace root:
#   box.sh build NAME COMMIT GUIDANCE [PART]   stage the code, build the image, start the box, prove it is closed;
#                                       PART is the repo's part, by default .specular-reading/ at the workspace root
#   box.sh start NAME                   Luiz, in a terminal: signs the box in to Claude and starts the reading
#   box.sh status NAME                  the last lines, the exit code when it ended, the cost
#   box.sh out NAME DIR                 copy the results to DIR
#   box.sh down NAME                    remove the box with its sign-in, its image and the staged code
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
usage() { sed -n '2,8s/^# \{0,1\}//p' "$here/box.sh"; exit 2; }
[ $# -ge 2 ] || usage
verb=$1 NAME=$2
[[ $NAME =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "NAME takes a-z, 0-9 and -" >&2; exit 2; }
export NAME IMAGE="specular-reading-$NAME"
box="$IMAGE-box-1"
stage="$HOME/.cache/$IMAGE"
compose() { docker compose -p "$IMAGE" -f "$here/compose.yaml" "$@"; }
in_box() { docker exec "$box" "$@"; }

case $verb in
build)
  [ $# -eq 4 ] || [ $# -eq 5 ] || usage
  [ ! -e "$stage" ] || { echo "$stage exists: box.sh down $NAME first" >&2; exit 1; }
  [ -f "$4" ] || { echo "No guidance file $4" >&2; exit 1; }
  root=$(jj root --ignore-working-copy)
  part=${5:-$root/.specular-reading}
  # A secondary jj workspace has no .git: its .jj/repo is a file that names the main one's.
  if [ -f "$root/.jj/repo" ]; then root=$(cd "$root/.jj" && cd "$(cat repo)/../.." && pwd); fi
  bash "$here/stage-repo.sh" "$part/paths" "$3" "$root" "$stage/repo"
  # box.sh and compose.yaml go too: the plugin's folder is replaced on each update, and the later verbs run from here.
  cp "$here"/{box.sh,compose.yaml,Dockerfile,proxy.mjs,managed-settings.json,claude-capped,read.sh} "$stage/"
  cp -r "$part" "$stage/part"
  cp "$4" "$stage/guidance.md"
  docker build -t "$IMAGE" "$stage"
  compose up -d
  if in_box env -u HTTPS_PROXY -u HTTP_PROXY curl -sS -m 5 -o /dev/null https://github.com 2>/dev/null; then echo "The box reaches the internet without the proxy." >&2; compose down; exit 1; fi
  if in_box curl -sS -m 5 -o /dev/null https://github.com 2>/dev/null; then echo "The proxy lets github.com through." >&2; compose down; exit 1; fi
  [ "$(docker inspect "$box" --format '{{len .Mounts}}')" = 0 ] || { echo "The box has a mount." >&2; compose down; exit 1; }
  # In a container of its own: a dry run leaves a run folder that the real one would attach to.
  docker run --rm --network none -e DRY=1 -e NAME "$IMAGE" /opt/cap/read.sh | grep -a "Skip phases"
  echo "Built and closed. Next, Luiz: bash $stage/box.sh start $NAME"
  ;;
start)
  if in_box test -e /work/read.log; then echo "Already started: box.sh status $NAME" >&2; exit 1; fi
  [ -t 0 ] || { echo "This needs Luiz's typed yes and Claude sign-in, in a terminal." >&2; exit 3; }
  echo "Specular reading '$NAME': Claude agents with --dangerously-skip-permissions, in a container with none of this machine's files."
  echo "Caps: 90 minutes and about US\$ 40 at API prices, from your Claude subscription."
  read -r -p "Type yes to sign the box in and start it: " said
  [ "$said" = yes ] || { echo "Not started."; exit 5; }
  in_box claude auth status >/dev/null 2>&1 || docker exec -it "$box" claude auth login --claudeai
  in_box claude auth status >/dev/null
  if in_box claude mcp list 2>&1 | grep -i 'claude\.ai'; then echo "Your claude.ai connectors reach the box. Not starting." >&2; exit 4; fi
  docker exec -d "$box" bash -c '/opt/cap/read.sh > /work/read.log 2>&1; echo "exit $?" > /work/read.exit'
  sleep 5
  in_box tail -n 5 /work/read.log
  echo "Started. To stop it: docker stop $box"
  ;;
status)
  in_box bash -c 'tail -n 5 /work/read.log; cat /work/read.exit 2>/dev/null || echo running; jq -s "group_by(.session) | map(map(.usd) | max) | add" /work/spend.jsonl 2>/dev/null || true'
  ;;
out)
  [ $# -eq 3 ] || usage
  mkdir -p "$3"
  for f in modeling-brief.md analysis-report.md defect-ledger.json; do docker cp "$box:/home/box/.specular/runs/$NAME/$NAME/.specular-output/$f" "$3/"; done
  docker cp "$box:/work/read.log" "$3/"
  docker cp "$box:/work/spend.jsonl" "$3/"
  ;;
down)
  compose down
  if docker image inspect "$IMAGE" >/dev/null 2>&1; then docker rmi "$IMAGE"; fi
  rm -rf "$stage"
  ;;
*) usage ;;
esac
