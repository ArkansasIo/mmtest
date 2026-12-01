# Integration status

## Source repositories

The ten upstream repositories are listed in the root README and imported into isolated directories by `tools/import_upstreams.sh`. This script must be run in a Git environment; the GitHub API file editor cannot execute shell commands or clone repositories into this repository.

## Shared contracts added

- Items/equipment and spells
- Monsters and monster-zone encounter tables
- Shops and stock
- Treasure chests
- NPC dialogue nodes and choices
- Tiled map references and warps
- Canonical JSON database loader, serializer, and reference validation

## Next integration stages

1. Run the upstream import script and audit every upstream license.
2. Inspect each editor's native source/data format and map it to the canonical contracts.
3. Implement per-editor import/export adapters; retain original source formats where conversion is lossy.
4. Connect the DragonWarriorJS runtime to the canonical database and Tiled maps.
5. Add automated fixture tests from legally redistributable sample data.
6. Add a unified editor UI and production build only after the runtime and formats are verified.

## Important limitation

The upstream code has not yet been vendored or merged. Do not treat this integration scaffold as a completed game engine.
