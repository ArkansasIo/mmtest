#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/upstream"
mkdir -p "$DEST"

repos=(
  "bobbylight/DragonWarriorJS"
  "sleepy9090/DragonWarriorTownAndDungeonEditor"
  "sleepy9090/DragonWarriorEquipmentAndMagicDataEditor"
  "sleepy9090/DragonWarriorTextEditor"
  "sleepy9090/DragonWarriorShopEditor"
  "sleepy9090/DragonWarriorTreasureChestEditor"
  "sleepy9090/DragonWarriorMonsterZoneEditor"
  "sleepy9090/DragonWarriorMonsterStatEditor"
  "sleepy9090/DragonWarriorNameStatCalculator"
  "sleepy9090/DragonWarriorIINameCompanionCalculator"
)

for repo in "${repos[@]}"; do
  name="${repo##*/}"
  target="$DEST/$name"
  url="https://github.com/$repo.git"

  if [[ -d "$target/.git" ]]; then
    echo "Updating $repo"
    git -C "$target" fetch --prune origin
    branch="$(git -C "$target" symbolic-ref --quiet --short HEAD || true)"
    if [[ -n "$branch" ]]; then
      git -C "$target" pull --ff-only origin "$branch" || {
        echo "Could not fast-forward $repo on branch $branch; leaving local checkout untouched." >&2
      }
    else
      echo "Detached HEAD in $target; fetched but did not pull." >&2
    fi
  else
    echo "Cloning $repo"
    git clone --depth 1 "$url" "$target"
  fi
done

echo
echo "Source checkouts are in: $DEST"
echo "Review upstream licenses before redistribution or integration."
