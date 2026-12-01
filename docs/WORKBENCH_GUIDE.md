# Dragon Warrior Studio — Workbench Guide

## Workspace pages
The editor adds a page bar below the main menus. The Scene page returns to the original 2D scene editor. Other pages open focused workspaces:

- Welcome: launchpad for editor workspaces.\n- Upstream Tools: browse the nine imported source snapshots and review their platform/integration status.
- World Map and Town & Dungeon: 16 × 10 terrain painting workspace.
- UI Layout: create and edit HUD/menu/dialogue layout elements.
- Database: structured record browser.
- Items & Equipment, Spells & Magic, Monsters & Zones, Shops & Chests, Dialogue, Quests, Battle Events: create, edit, search, and delete structured game records.
- Animation and Audio: basic project record authoring.
- Build & Export: basic validation and JSON export.

## Menus and tool windows
Additional Project, Create, Game Data, Editors, Tools, Window, Build, and Help menus provide shortcuts to pages, data tools, and floating windows. Floating windows can be dragged and closed. The existing File/Edit/Scene/Tools/Window/Help menus remain available.

## Data storage
Workbench data is stored in browser localStorage under `dw-workbench-data-v1`, separately from the original scene project save. Use Build & Export to download all workbench data as JSON. Data can be imported from a JSON object containing arrays keyed by dataset name.

## Current scope and limitations
This is a browser-based authoring workbench foundation. The map painter and record editors store project data locally and export JSON. They are not yet wired to native formats for each upstream editor, and the Build page performs basic validation rather than compiling a complete game. Native desktop/mobile builds, controller mapping, audio playback, animation playback, and full runtime game-data adapters remain future integration work.


## Canonical game-data integration

The **Data Bridge** workspace imports JSON files from editor exports and normalizes common field and collection names into the engine's canonical v1 database: items, spells, monsters, monster zones, shops, treasure chests, dialogue and maps. It supports common aliases such as `equipment`, `magic`, `monsterStats`, `monsterGroups`, `treasureChests`, `texts`, and `towns`. Imported data is saved in browser storage under `dw-canonical-game-database-v1`.

The 16 × 10 terrain painter is also synchronized into the canonical database as a `workbench-overworld` map with a 160-cell `tilemap` layer, tile size, and terrain index legend. This prevents the editor's painted map from being silently omitted when syncing data to the runtime.

The runtime exposes `DWEngine.getGameDatabase()` and `DWEngine.importGameDatabase(json)` for retrieving or importing the normalized database. Use **Data Bridge → Export Canonical Database** to download a normalized JSON file for a game build. The bridge is an adapter foundation: source-specific binary formats, project files, and any undocumented schemas still require inspection of the actual upstream repositories before direct native-format adapters can be written.

Nine MIT-licensed editor/calculator source snapshots are now present under `upstream/`, with their original LICENSE files preserved. Open **Upstream Tools** in the workbench to browse each source repository. These projects are mostly legacy C#/.NET desktop applications; the hub links to the preserved sources but does not pretend they are already ported into browser-native editors. The Town & Dungeon and Equipment/Monster Stats backends include ROM-offset file readers/writers, so their native binary formats must be adapted and tested separately. DragonWarriorJS remains a submodule reference until its redistribution license is confirmed.


## NES town and dungeon map editor

The **NES Map Editor** workspace ports the map-data portion of the imported Town & Dungeon editor into the browser. It includes 28 named town, castle, shrine and cave regions with their source offsets and dimensions. Each cell is a 4-bit tile ID; two cells are packed per byte (high nibble first). Town and dungeon tile palettes are based on the upstream tile names.

Load a compatible `.nes` ROM to read the selected region, paint cells, then export a patched ROM copy. The original selected file is never modified. You can also edit a blank map, save it in browser storage, and import/export standalone `dw-nes-map-v1` JSON files.

**Compatibility and safety:** the adapter uses the byte offsets in the imported C# backend, which accesses the selected file directly. Confirm the ROM revision before using ROM import/export and keep a backup. The upstream source contains two inconsistencies that the browser adapter avoids: the Sunlight Shrine getter reads at 0xD34 while its setter writes at 0xD35 (the adapter uses the read offset 0xD34), and Rock Mountain Cave B2 is documented as 14 × 12 but its getter reads 0x62 bytes; the adapter uses the documented 14 × 12 dimensions (0x54 bytes). This is a map-data port, not a full ROM compatibility guarantee.


## ARPG editor suite

Use the **ARPG** menu to open a system directly, or **ARPG Editors** to open its dedicated editor. The suite's in-page submenu groups tools by discipline:

- **Characters:** Classes & Jobs, Races & Species, Attributes & Resources, Talent Trees.
- **Combat:** Skills & Abilities, Combat & Damage, Enemies & Bosses, PvP & Competitive.
- **Items:** Equipment & Affixes, Loot Tables & Rewards, Inventory & Storage.
- **World:** Quests & Campaign, Dungeons & Trials, Raids & World Bosses, World Regions & Maps, Factions & Reputation.
- **Economy:** Crafting & Professions, Economy & Vendors.
- **Presentation:** ARPG HUD & Menus.

Each system has schema-specific fields and supports create, edit, delete, filter, JSON import, and JSON export. **Export All ARPG** downloads the complete ARPG authoring database. The suite stores its records in browser localStorage under `dw-arpg-suite-v1`, separately from the existing scene project and workbench databases. **Validate ARPG Data** checks missing names/IDs and duplicate IDs across all systems.

These workspaces establish the ARPG content-authoring layer. They do not claim that every field or mechanic is already consumed by the 2D runtime, that combat simulations are complete, or that a production game build is generated. Runtime adapters, encounter execution, balance simulation, and native platform packaging require further implementation.


## RPG Maker systems

Open the **RPG Maker** page from the editor page bar. Its workspaces include:

- **Map Editor:** create maps, change map dimensions, paint terrain tiles, and manage map event entries.
- **Event Editor:** create event pages, select action/player-touch/event-touch/autorun/parallel triggers, add switch or variable conditions, and author JSON command lists.
- **Database:** actors, classes, skills, items, weapons, armor, enemies, troops, states, animations, and tilesets.
- **Switches / Variables:** define named project flags and numeric variables for event logic.
- **Common Events:** store reusable command lists.
- **Environment:** configure world weather, day length, time scale, lighting profiles, regions, trigger zones, and map transfer points.
- **Floating editor windows:** edit map properties, event data, database records, and preview the environment monitor. Windows can be dragged and resized by viewport constraints.

The project is saved in browser storage under `dw-rpg-maker-project-v1`; use Export Project / Import Project to move it between browsers or source-control it as JSON.

## In-game environment runtime

`engine/environment-runtime.js` exposes `DWEngine.Environment2D` and `DWEnvironment.create(options)`. Attach an instance to a scene using `scene.setEnvironment(environment)`. `Scene2D.update(dt)` advances the clock and zone triggers. Event pages can be invoked with `environment.interact(eventId)`; commands are restricted to the documented switch, variable, message, weather, tint, transfer, heal, and interaction types. This is a new RPG Maker-inspired runtime layer, not full RPG Maker MV/MZ compatibility. The current visual map editor stores tile indices and terrain categories; full sprite-sheet autotiling, collision painting, pathfinding, and battle scene execution remain future integration work.


## Project settings

Use **Project → Project Settings** to edit General, Display & Rendering, Physics & Simulation, Input & Controllers, Audio, Gameplay & Localization, Accessibility, Platform & Network, and Build & Export settings. The configuration is stored separately in browser local storage under `dw-project-settings-v1`. Use Export Settings to create a JSON backup, Import JSON to restore one, and Reset Defaults to restore the schema defaults. Invalid values are blocked; incomplete online endpoints produce a warning.

Runtime access:

```js
const settings = window.DWProjectSettings.get();
const result = window.DWProjectSettings.validate(settings);
const json = window.DWProjectSettings.exportJSON();
```

Resolution and clear color are applied when a new Renderer2D is created. Input2D reads configured keyboard action bindings and standard gamepad axes/buttons. Audio, accessibility, native platform, and online-service options are configuration only until their corresponding subsystems are implemented. See [Engine Feature Inventory](ENGINE_FEATURE_INVENTORY.md) for the full system status and remaining work.
