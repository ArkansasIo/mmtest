# Dragon Warrior Compatibility Lab

A separate, runnable sample project inside Dragon Warrior Studio. It recreates the *types of systems* exercised by the DragonWarriorJS reference game using original project data and original art: tile maps, collision layers, map warps, NPC interaction, treasure chests, enemy territories, simple turn-based encounters, shops, dialogue, inventory, spells, and progression.

## Run

Open `projects/dragon-warrior-compatibility-lab/index.html` through a local static server from the repository root, or use GitHub Pages:

`https://arkansasio.github.io/mmtest/projects/dragon-warrior-compatibility-lab/`

The project loads the shared engine from `../../engine` and uses the original studio atlas at `../../assets/original-rpg-sprite-atlas.svg`.

## Project layout

- `project.json` — project metadata, start scene, input map and systems under test.
- `index.html` — standalone project runtime and compatibility test panel.
- `scenes/overworld.json`, `scenes/town.json`, `scenes/cave.json` — original test maps.
- `data/` — project-owned characters, items, spells, shops, dialogue, monsters, zones and warps.
- `src/main.js` — runtime bootstrap and playable sample.
- `src/compat-tests.js` — in-project feature smoke tests.
- `assets/README.md` — asset provenance and authorized import workflow.

## Editor integration

Open the **Dragon Warrior Compatibility Lab** project from the workbench's Project menu, then use World Map, Town & Dungeon, Database, Items & Equipment, Spells & Magic, Monsters & Zones, Shops & Chests, Dialogue, Text & Dialogue Studio, Script IDE, Animation, Audio, Build & Export, Data Bridge and Upstream Tools.

The compatibility suite tests the engine APIs directly and reports unsupported or partial subsystems instead of marking them as complete. It does not patch or write to an upstream ROM.
