#!/bin/sh
# Build the game and publish it to the gh-pages branch, which GitHub Pages serves.
# Run with: npm run deploy
set -e
cd "$(dirname "$0")/.."

npm run check:charts
npm run build
touch dist/.nojekyll

# Commit dist/ on its own branch without touching the working tree or the normal index.
index="$(mktemp -d)/index"
trap 'rm -rf "$(dirname "$index")"' EXIT
GIT_INDEX_FILE="$index" git --work-tree=dist add -A -f .
tree=$(GIT_INDEX_FILE="$index" git write-tree)

parent=$(git ls-remote origin refs/heads/gh-pages | cut -f1)
if [ -n "$parent" ]; then
  git fetch -q origin gh-pages
  if [ "$(git rev-parse "$parent^{tree}")" = "$tree" ]; then
    echo "Already up to date: the published game matches this build."
    exit 0
  fi
fi
commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Publish build of $(git rev-parse --short HEAD)")

if [ "$1" = "--dry-run" ]; then
  echo "Dry run: built $commit, nothing pushed."
  exit 0
fi
git push origin "$commit:refs/heads/gh-pages"
