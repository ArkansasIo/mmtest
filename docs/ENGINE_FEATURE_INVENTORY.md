# Dragon Warrior Studio — Engine Feature Inventory and Completion Roadmap

This document is the current implementation inventory for the browser-based unified editor. It distinguishes working foundations from authoring-only data and planned systems. A menu or database schema is not evidence that the corresponding game runtime is complete.

Status key: **Implemented** = code path and tests exist; **Partial** = editor/data foundation exists but runtime integration is incomplete; **Not implemented** = no verified production implementation in this repository.

## Project configuration and settings

The Project → Project Settings window now persists a validated configuration document in browser local storage (dw-project-settings-v1). It can reset defaults and import/export JSON.

| Category | Settings included | Status |
|---|---|---|
| General | project name, version, description, author, locale, start scene | Implemented as project configuration |
| Display | resolution, scale mode, fullscreen preference, vsync preference, pixel-art scaling, clear color, FPS visibility | Partial; resolution and clear color apply to new renderers |
| Rendering | antialiasing, shadows, lighting, particles, animation FPS | Configuration only except animation FPS data |
| Physics | gravity, fixed timestep, maximum frame delta, collision toggle | Partial; frame-delta cap applies; gravity/fixed-step need physics-body simulation |
| Input | keyboard/gamepad/touch toggles, deadzone, action key bindings | Partial; keyboard actions and gamepad buttons/axes are read by Input2D; touch mapping is pending |
| Audio | master/music/effects/UI volume, mute-on-blur | Configuration only; audio mixer/playback subsystem is pending |
| Gameplay | difficulty, autosave, autosave interval, starting lives, language, pause-on-blur | Configuration only |
| Accessibility | subtitles, screen shake, flashing effects, text scale, contrast, color-blind mode | Configuration only; UI/runtime consumers are pending |
| Platform | web/desktop/mobile/console target, orientation, controller profile, safe areas, offline support | Configuration only; native packaging and platform adapters are pending |
| Network | offline/hosted/dedicated mode, endpoint, region, player cap | Configuration only; multiplayer transport, auth, matchmaking and server are pending |
| Build | output directory, minify, source maps, debug inclusion, channel | Configuration only; production compiler/export pipeline is pending |

Settings are available to the runtime through window.DWProjectSettings. Renderer2D applies configured resolution and clear color at construction. Input2D reads configured keyboard bindings and standard gamepad axes/buttons. Values outside supported ranges are rejected; incomplete online endpoints produce warnings rather than pretending a server is connected.

## Engine and editor inventory

| System | Current implementation | Remaining work |
|---|---|---|
| 2D scene graph | Entities, transforms, components, scenes | Parent/child hierarchy, serialization versioning, lifecycle tooling |
| Renderer | Canvas 2D, camera transform, colored entity rectangles | Sprite batching, texture atlas, shader/effect pipeline, render layers and lighting |
| Camera | World/screen conversion, zoom and position | Camera bounds, follow targets, split-screen, shake and transitions |
| Tile maps | Multi-layer tile data and JSON serialization | Visual tileset renderer, autotile rules, terrain collision and chunk streaming |
| Collision | AABB overlap and axis-separated movement | Rigid-body solver, sensors, slopes, navigation and physics debugging |
| Animation | Frame list, FPS, looping | Sprite-sheet import, timelines, skeletal animation and runtime event tracks |
| Assets | Browser image import and AssetStore image/audio maps | Asset registry, audio decoding/mixer, atlases, font pipeline, hot reload and dependency packaging |
| Input | Keyboard state, action bindings and standard gamepad polling | Editable controller profiles, touch controls, rebinding UI, rumble and per-player input |
| DWS scripting | Sandboxed object-oriented language, interpreter, ScriptComponent | Debugger breakpoints, modules, typed APIs, async/tasks, profiler and broader runtime bindings |
| Workbench | Menus, pages, floating windows, local storage and JSON export | Docking layout persistence, resize/focus management, accessibility and undo across all editors |
| RPG Maker suite | Map/event/database authoring and environment data | Live map rendering, automatic collision/event triggers, full battle execution and native project import |
| ARPG suite | Authoring schemas for classes, stats, talents, combat, gear, loot, raids, factions and economy | Runtime execution, balance simulator, server authority, complete encounter and loot systems |
| NES map editor | 28-map tile editor and copy-based ROM patch codec | More source revision verification, fixture coverage and adapters for other upstream tools |
| Data bridge | Canonical JSON import/export and reference checks | Verified native-format adapters for each source project |
| Build/export | JSON export and validation | Complete playable game packaging, asset bundling, production builds and platform signing |

## Game system inventory

### Content and progression
- **Authoring foundations:** actors, classes, skills, items, weapons, armor, enemies, troops, states, tilesets, quests, dialogue, shops, chests, monsters/zones, factions, crafting, currencies and world maps.
- **Not yet a complete runtime:** XP/level progression, class/job switching, stat formulas, talent point allocation, skill execution, status-effect ticking, equipment stat aggregation, inventory persistence, loot rolls, crafting recipes, quest-state progression and vendor transactions.
- **Needed shared contract:** stable IDs, schema versions, localization keys, validation rules, migrations, references and deterministic serialization for every record type.

### Combat and encounters
- **Foundations:** ARPG combat/enemy/boss/troop/raid data editors; RPG Maker event command records.
- **Remaining runtime:** turn-based battle loop, action queue, targeting, range/line-of-sight, damage pipeline, mitigation, criticals, resistances, threat, aggro, AI behavior trees, boss phases, telegraphs, encounter scripting, party roles, rewards and combat logs.

### World and environment
- **Implemented:** environment clock/day counter, weather state, switches, variables, conditional event pages, whitelisted commands, map transfer state and zone enter/exit events.
- **Remaining:** actual weather particle rendering, lighting/tint post-processing, tile passability, map streaming, NPC pathfinding, event collision/action triggers, region effects, minimap generation and persistent world state.

### Multiplayer and platform
- **Configuration only:** target platform, controller profile, network mode, endpoint, region and player limit.
- **Remaining:** account/authentication, character creation, authoritative server simulation, persistence/database, matchmaking, parties, guilds, chat, anti-cheat, replication, reconnect handling, moderation and operations/telemetry.
- **Platform packaging remains:** desktop wrappers, mobile touch/UI adaptation, console SDK integration, signing and store submission. A controller profile setting does not constitute console certification or a native PS5 build.

### Production pipeline
- **Implemented:** GitHub Pages deployment, Node test workflow, JSON exports and local browser persistence.
- **Remaining:** deterministic build graph, asset import pipeline, compression, code splitting, versioned game bundles, automated browser smoke tests, crash reporting and deployment promotion/rollback.

## Recommended implementation order

1. **Core playable slice:** project settings, versioned project manifest, scene serialization, sprite/tileset renderer, keyboard/gamepad/touch input, collision and player movement.
2. **RPG loop:** map passability, NPC/event triggers, dialogue, quests, inventory, equipment, items, shops and save slots.
3. **Combat vertical slice:** battle state machine, actions/targets, damage/effects, enemy AI, rewards and combat tests.
4. **Content pipeline:** canonical schemas, migrations, import adapters, asset registry and deterministic game export.
5. **Advanced ARPG:** talent/gear/affix/loot/crafting/raid systems connected to the runtime and validated with simulation tests.
6. **Online services:** server-authoritative multiplayer, identity, persistence, matchmaking and operational security.
7. **Platform delivery:** responsive mobile controls, desktop packages, platform-specific controller support, accessibility implementation and release testing.

## Quality gates

- New data schemas must define IDs, defaults, validation, migration and serialization.
- New runtime systems must have isolated unit tests and integration tests.
- Editor controls must persist, import/export and expose validation feedback.
- Runtime behavior must be exercised in a playable browser smoke test before being described as complete.
- External upstream code must retain its license and provenance; do not merge code until redistribution rights and source compatibility are checked.
