#!/usr/bin/env bash
# Inside the box: Specular's phase 1 (code analysis) alone, for at most 90 minutes and about US$ 40.
# `specular analyze` runs the same phase but refuses --guidance (1.7.1), so this is `specular run` with the rest skipped.
set -euo pipefail
export RUN_CAP_USD=40 SESSION_CAP_USD=40
cd /work
exec timeout --signal=TERM --kill-after=120 90m specular run ${DRY:+--dry-run} --run-id="$NAME" \
  --agent=claude-code --model=opus --effort=high --keep-original \
  --policy-retries=0 --transient-resumes=5 --max-parallel=1 \
  --skip-specgen --skip-harness --skip-validate --skip-confirmation --skip-classification --skip-repair-loop \
  --artifact=/work/repo --guidance=/work/guidance.md \
  "$NAME|no access, the box has no network|see the repository|the scope in the guidance file"
