// Commits whatever the previous step wrote on the `list` branch and pushes,
// rebasing and retrying on a race. Run from inside the list worktree.
set -euo pipefail

git config user.name "svc-control-panel"
git config user.email "svc-control-panel@noreply.git.int.kalidasu.net"
git add -A
if git diff --cached --quiet; then
  echo "db: no change to commit"
  exit 0
fi
git commit -m "${1:-list: update subscriber db}"
for attempt in 1 2 3 4 5; do
  if git push origin HEAD:list; then
    echo "db: pushed"
    exit 0
  fi
  echo "db: push rejected (attempt ${attempt}), rebasing"
  git pull --rebase origin list
done
echo "db: push kept failing" >&2
exit 1
