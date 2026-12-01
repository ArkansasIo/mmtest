# Dragon Warrior Unified Engine (mmtest)

This repository is the integration workspace for the Dragon Warrior JavaScript game and related editor tools.

## Upstream sources

The import script checks out each project under `upstream/`, keeping each source tree isolated to prevent filename collisions and preserve original project structure.

| Project | Purpose |
|---|---|
| [DragonWarriorJS](https://github.com/bobbylight/DragonWarriorJS) | JavaScript/TypeScript game clone |
| [DragonWarriorTownAndDungeonEditor](https://github.com/sleepy9090/DragonWarriorTownAndDungeonEditor) | Town and dungeon editing |
| [DragonWarriorEquipmentAndMagicDataEditor](https://github.com/sleepy9090/DragonWarriorEquipmentAndMagicDataEditor) | Equipment and magic data |
| [DragonWarriorTextEditor](https://github.com/sleepy9090/DragonWarriorTextEditor) | Text/dialogue editing |
| [DragonWarriorShopEditor](https://github.com/sleepy9090/DragonWarriorShopEditor) | Shop data |
| [DragonWarriorTreasureChestEditor](https://github.com/sleepy9090/DragonWarriorTreasureChestEditor) | Treasure chest data |
| [DragonWarriorMonsterZoneEditor](https://github.com/sleepy9090/DragonWarriorMonsterZoneEditor) | Monster zones/encounters |
| [DragonWarriorMonsterStatEditor](https://github.com/sleepy9090/DragonWarriorMonsterStatEditor) | Monster statistics |
| [DragonWarriorNameStatCalculator](https://github.com/sleepy9090/DragonWarriorNameStatCalculator) | Character name/stat calculator |
| [DragonWarriorIINameCompanionCalculator](https://github.com/sleepy9090/DragonWarriorIINameCompanionCalculator) | DWII name/companion calculator |

## Import the upstream repositories

Requirements: Git and Bash (Git Bash, WSL, macOS, or Linux).

```bash
bash tools/import_upstreams.sh
```

The script clones missing projects and fetches updates for existing checkouts.

## Integration and licensing rules

- Review each upstream repository's LICENSE and notices before redistributing or modifying its code.
- Do not copy ROM images, copyrighted game assets, or third-party content unless you have the rights to do so.
- Preserve upstream attribution and license files.
- Integrate through adapters and shared data contracts; do not blindly overlay files with colliding names.
- The import script prepares source checkouts. It does not claim the projects are already merged into one executable engine.

## Import all source repositories

The ten upstream repositories and their import/licensing rules are documented in [UPSTREAM_SOURCES.md](docs/UPSTREAM_SOURCES.md). Run `bash tools/import_upstreams.sh` locally, or use **Actions → Import upstream source repositories → Run workflow** to clone and refresh them automatically. Nine editor/calculator repositories have verified MIT LICENSE files and are vendored under `upstream/`. DragonWarriorJS is tracked as a submodule reference only until its redistribution rights are confirmed.

## 2D Studio IDE

The repository root now contains a dependency-free browser editor. Open `index.html` locally or publish the repository root with GitHub Pages.

Implemented workspace areas:
- File/Edit/Scene/Tools/Window/Help menus and keyboard shortcuts.
- Scene canvas, hierarchy, object inspector, selection/move tools, grid and zoom.
- Tile palette and tile painting/eraser.
- Asset browser with local image import.
- Animation frame timeline controls.
- Console, local save, project JSON import/export, and runtime preview.
- Reusable 2D runtime primitives in `engine/runtime.js` for scenes, entities, transforms, Canvas rendering, camera, tile maps, AABB collision, keyboard input, animation, assets and the update loop.

See [Editor Guide](docs/EDITOR_GUIDE.md) for usage and current limitations.

## Planned shared engine layers

1. Game runtime adapter for DragonWarriorJS.
2. Common schemas for items, equipment, spells, monsters, shops, chests, dialogue, towns, and dungeons.
3. Import/export adapters for each editor's native data format.
4. Validation and conversion tests.
5. Unified editor launcher and build pipeline.

## Dragon Warrior compatibility project

A separate playable test project now lives at [projects/dragon-warrior-compatibility-lab](projects/dragon-warrior-compatibility-lab/README.md). It includes its own project manifest, source code, three sample maps, character/item/spell/monster/shop/dialogue/encounter data, an original-art asset manifest, and an in-project engine smoke-test runner. GitHub Pages publishes it at [Dragon Warrior Compatibility Lab](https://arkansasio.github.io/mmtest/projects/dragon-warrior-compatibility-lab/).

The project validates shared runtime features against Dragon Warrior-style game workflows: tilemaps, collision, map objects, NPC conversations, chests, enemy territories, shops, encounters, input, animation, rendering, environment events, scripting and the D&D 5e rules module. It is an original compatibility fixture, not a redistribution of the upstream game.

**Text & Dialogue Studio** is now a browser workspace porting the MIT DragonWarriorTextEditor feature groups: dialogue/NPC text, menus and commands, title screens, item/equipment/spell/monster messages, and ending/credits banks. It includes token preview, JSON import/export, and local persistence. It does not write to NES ROMs.

The DragonWarriorJS importer accepts a selected local checkout folder and stores authorized image files as binary Blobs in IndexedDB; recognized Tiled JSON maps preserve tile, collision, object/warp/NPC and enemy-territory layers. The upstream game repository currently has no root license declaration, so its sprites, maps, music and source remain outside this repository pending permission.

## Expanded editor workbench

The IDE now includes page-based workspaces for world maps, towns/dungeons, UI layouts, game databases, items/equipment, spells, monsters/zones, shops/chests, dialogue, quests, battle events, animation, audio, and build/export. Additional Project, Create, Game Data, Editors, Tools, Window, Build, and Help menus expose these tools. Workbench records are stored in browser local storage and can be exported as JSON. See [Workbench Guide](docs/WORKBENCH_GUIDE.md) for scope and limitations.

### Canonical game-data bridge

Open **Data Bridge** in the editor to import common JSON exports from the Dragon Warrior data editors and normalize them into the shared v1 runtime database (items, spells, monsters, zones, shops, chests, dialogue and maps). The runtime exposes `DWEngine.getGameDatabase()` and `DWEngine.importGameDatabase(json)`. Export a normalized database from the Data Bridge page for use in game builds. See [Workbench Guide](docs/WORKBENCH_GUIDE.md). Source-specific formats still require inspection after the upstream repositories are imported.


### NES Map Editor

The browser workbench includes a native map editor port for the 28 map regions described by the imported Dragon Warrior Town & Dungeon Editor. It supports 4-bit tile painting, compatible ROM region import, safe copy-based ROM patch export, and standalone map JSON. See [the workbench guide](docs/WORKBENCH_GUIDE.md#nes-town-and-dungeon-map-editor) for offsets, compatibility caveats and usage.


## ARPG editor suite

The browser IDE now includes dedicated ARPG authoring workspaces under the **ARPG** and **ARPG Editors** menus. The suite covers classes/jobs, races/species, attributes/resources, talent trees, skills/abilities, combat and damage, enemies/bosses, PvP, equipment/affixes, loot tables, inventory/storage, quests/campaign, dungeons/trials, raids/world bosses, world regions, factions/reputation, crafting/professions, economy/vendors, and HUD/menu layouts. Each workspace provides record creation, editing, deletion, filtering, local persistence, JSON import/export, and shared identifier validation. These are data-authoring tools; full runtime execution of every authored mechanic remains a separate integration task. See [ARPG editor guide](docs/WORKBENCH_GUIDE.md#arpg-editor-suite).


## Dragon Warrior Script (DWS)

Dragon Warrior Studio includes a first-party, sandboxed, object-oriented scripting language inspired by Java, JavaScript and Lua. DWS provides classes, constructors, methods, inheritance, variables, functions, arrays, objects, conditionals, loops, math helpers and engine lifecycle callbacks. Open the **Script IDE** editor tab or **Scripting** menu to create, save, run and step through scripts. Its initial engine bindings include logging, Vector2, scene object spawning and lookup. Scripts execute in a restricted interpreter with an instruction budget rather than unrestricted JavaScript evaluation. See [the DWS language guide](docs/DRAGON_WARRIOR_SCRIPT.md) for syntax, API and current limitations.


## RPG Maker-style editor and environment systems

The browser editor includes an RPG Maker-inspired authoring suite with a tile map editor, map properties, event pages and triggers, event command lists, common events, switches, variables, and database editors for actors, classes, skills, items, weapons, armor, enemies, troops, states, animations, and tilesets. The Environment workspace configures weather, world clock, lighting profiles, map regions, trigger zones, and transfer points.

The in-game `DWEngine.Environment2D` runtime supports world time, weather, switches, numeric variables, conditional event pages, message/transfer/tint/heal/interaction commands, and trigger-zone enter/exit events. Attach it to a `Scene2D` with `scene.setEnvironment(environment)`; scene updates advance the environment. Project authoring data is saved locally and can be exported/imported as JSON. This is an RPG Maker-inspired foundation, not a claim of full RPG Maker MV/MZ compatibility or a complete game compiler.


## Project settings and system roadmap

Open **Project → Project Settings** to configure project metadata, display/rendering, physics, keyboard/gamepad/touch input, controller deadzone and bindings, audio levels, gameplay, accessibility, platform target, network endpoint and build preferences. Settings are validated, saved locally, and can be imported/exported as JSON. Display resolution and clear color are applied to new runtime renderers; configured input bindings and gamepad polling are consumed by Input2D. Other categories are persisted configuration until their corresponding runtime systems are implemented. See [Engine Feature Inventory](docs/ENGINE_FEATURE_INVENTORY.md) for the implemented/partial/missing system matrix and completion order.

## Local AI agent and RPG database

The editor now includes an Ollama-backed local AI agent in the **AI Agent** top menu and **AI Assist** in the DWS Script IDE. It discovers/downloads local models, chats locally, drafts DWS scripts, helps debug code and generates RPG/ARPG database JSON for review. No hosted AI API key is required; install Ollama and a model on your computer and configure `OLLAMA_ORIGINS=https://arkansasio.github.io` for the GitHub Pages origin. See [Local AI and RPG Database Guide](docs/LOCAL_AI_AND_RPG_DATABASE.md).

The canonical seed database is `data/dnd5e-arpg-database.json`. It includes 12 5e classes, 9 species, 13 backgrounds, 34 feats, 18 skills, 30 original spells, 20 original creatures, 12 ARPG classes, 12 factions, 10 dungeons, 3 raids, quests, loot, crafting, regions, maps, shops and dialogue. `engine/dnd5e-rules.js` supplies a 5e-compatible rules foundation for d20 checks, character creation/leveling, combat turns, attacks, damage, rests, death saves, conditions and spell slots. This is an extensible foundation, not complete 5e rules or a complete campaign.

This project uses SRD 5.1 material under CC BY 4.0 with attribution in the database and guide. Original content is distinguished from SRD material. DragonWarriorJS remains a submodule pointer without a verified root license; the new **DragonWarriorJS Import** tool accepts user-selected local JSON/assets only and does not redistribute upstream media. The original placeholder sprite atlas is `assets/original-rpg-sprite-atlas.svg`.
