#!/bin/sh
# Prints the current branch with its Git Town parents and the changed lines: main › rex-preview › claude-mods · (+12,-3).
# Prints nothing outside a Git repository or on a detached HEAD.

branch=$(git branch --show-current 2>/dev/null)
[ -n "$branch" ] || exit 0
# Git Town keeps each parent in git config as git-town-branch.<branch>.parent. One git config call reads them all.
# The stack stops at 20 parents, so a cycle in the config cannot hang the script.
stack=$(git config --get-regexp '^git-town-branch\..*\.parent$' | awk -v branch="$branch" '
  { gsub(/^git-town-branch\.|\.parent$/, "", $1); parent[$1] = $2 }
  END { stack = branch; while (branch in parent && n++ < 20) { branch = parent[branch]; stack = branch " › " stack }; print stack }')
# Staged and unstaged lines. A binary file counts as 0.
changes=$(git diff HEAD --numstat 2>/dev/null | awk '{ added += $1; deleted += $2 } END { printf "(+%d,-%d)", added, deleted }')
printf '%s · %s\n' "$stack" "$changes"
