# Local AI Agent, D&D Rules and RPG Database

## Local Ollama agent

The editor includes a local-first AI panel. Open **AI Agent** in the top menu. The Script IDE also has **AI Assist**.

The agent connects directly from the browser to the Ollama service on the same computer:
- Default URL: http://127.0.0.1:11434
- Model discovery: GET /api/tags
- Model download: POST /api/pull
- Chat inference: POST /api/chat

No OpenAI API key or hosted inference subscription is used. Ollama and many downloadable models are free; model storage and inference use the user's own hardware, power and memory.

### Install and run

1. Install Ollama from https://ollama.com/download.
2. Start Ollama. On systems where the service is not started automatically, run `ollama serve`.
3. Download a model in a terminal or use Pull Selected Model in the editor:
   - `ollama pull qwen2.5-coder:7b` — stronger coding model; needs more memory.
   - `ollama pull qwen2.5-coder:3b` — smaller coding model.
   - `ollama pull llama3.2:3b` — general-purpose compact assistant.
4. Open the GitHub Pages editor and choose AI Agent → Refresh Models.

### Browser CORS

Because the editor is hosted on GitHub Pages and Ollama runs on localhost, Ollama must allow the Pages origin. Set the environment variable to:

```text
OLLAMA_ORIGINS=https://arkansasio.github.io
```

Restart Ollama after changing the environment variable. On Windows, set the user environment variable in Windows Environment Variables or PowerShell with `setx OLLAMA_ORIGINS "https://arkansasio.github.io"`, then quit and restart Ollama. On macOS/Linux, export it in the shell/session that launches Ollama.

Do not expose port 11434 to the public internet or set a permissive wildcard origin on a shared machine. The agent does not proxy through a remote server. If a browser blocks localhost access, use the local editor over localhost or configure the trusted Pages origin as above.

### Agent modes and safeguards

- Engine assistant: editor and engine questions.
- DWS script: drafts scripts for the custom sandboxed DWS language.
- Debug DWS: diagnoses supplied scripts and returns corrected source.
- RPG/ARPG/MMORPG database: generates importable JSON drafts.
- System design: data schemas, state transitions, formulas and test plans.
- Original asset specification: creates original SVG markup/specifications.

Generated scripts are inserted into the Script IDE but are never executed automatically. JSON must pass the editor's import validation. Review generated logic before using it in a release. The model can invent unsupported APIs or incorrect rules.

## Seeded RPG database

The initial game database is in `data/dnd5e-arpg-database.json`. The canonical data bridge loads it into browser local storage and exposes it through `DWDataBridge` and `DWEngine.getGameDatabase()`. The ARPG suite seeds its editor collections when the database-ready event fires.

Current seed content:
- 12 D&D 5e class records and 9 species records.
- 13 backgrounds, 34 feat records and 18 skill records.
- 30 original game spells and 20 original Dragon Warrior Studio creatures.
- 12 ARPG classes, 12 factions, 10 dungeons, 3 raids, 6 quest records and 14 loot tables.
- 12 world regions, crafting professions, currencies, equipment, maps, NPCs, shops, dialogue and crafting recipes.
- Progression and system definitions for the ARPG level cap, item rarity/grade, attributes, resources, damage types and equipment slots.

The content is a starter database with editable records, not a complete campaign or fully balanced production game. Some tables are templates awaiting more records, encounter tuning, localization and asset references.

## D&D 5e-compatible runtime

`engine/dnd5e-rules.js` exposes `window.DW5eRules`:
- Dice and d20 rolls, ability modifiers, proficiency bonus, skill checks and saving throws.
- Armor class, attack rolls, critical hits, damage types, resistance, vulnerability and immunity.
- Character creation, XP-based level lookup, hit point progression and level-up.
- Full-caster, half-caster and pact-magic spell slot progression data.
- Spell-slot spending and basic damage/healing spell resolution.
- Short-rest hit-die spending, long-rest recovery, death saves and condition state.
- Turn-based encounter initiative and action/bonus-action/reaction/movement budgets.

The kernel is an extensible implementation foundation, not a claim of complete 5e rules coverage. Class/subclass features, every spell's full text and interactions, multiclassing, feats, concentration, cover, grappling edge cases, tactical movement, all monster stat blocks and the full encounter rules still require implementation and conformance tests. The database intentionally uses concise rules data and original game content rather than reproducing non-SRD sourcebooks.

### SRD attribution

This work includes material from the System Reference Document 5.1 (SRD 5.1) by Wizards of the Coast LLC, available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

## DragonWarriorJS import and assets

The DragonWarriorJS project is referenced at https://github.com/bobbylight/DragonWarriorJS as a submodule pointer. Its root repository has no verified license in this integration, and the upstream public asset tree contains recognizable Dragon Quest game media. Therefore this repository does not copy or redistribute those sprites, tiles, music or source files.

Open **DragonWarriorJS Import** in the editor and select JSON/image files from a local checkout that you are authorized to use. The adapter recognizes:
- Tiled JSON maps (including maps whose filename is not descriptive), overworld/cave/castle map files.
- `enemies.json`, `equipment.json`, territory/zone JSON.
- `enemyAtlas.json`, tileset and atlas metadata.
- User-selected image files, stored as browser-local data URLs (1.8 MB per-file limit), previewed in the Asset Browser and assignable to scene sprites for Play mode.

The adapter imports selected files only. It does not download the upstream repository, extract proprietary assets, or grant redistribution rights. Check upstream rights before publishing any imported media.

An original placeholder sprite atlas is included at `assets/original-rpg-sprite-atlas.svg`, with separate hero, slime, drake, chest, tree, house, sword and potion SVG sprites under `assets/sprites/`. These are newly authored and are not DragonWarriorJS rips.

## Runtime APIs

```js
const db = window.DWEngine.getGameDatabase();
const hero = window.DW5eRules.createCharacter({
  name: 'Aelmoor Vanguard',
  classId: 'fighter',
  speciesId: 'human',
  abilities: { str: 16, dex: 12, con: 14, int: 10, wis: 12, cha: 10 }
});
const battle = new window.DW5eRules.CombatEncounter([hero, enemy]);
battle.start();
battle.spend('action');
```

Use `DWDataBridge.save(database)` for validated canonical persistence and `DWARPGEditor.importJSON(json)` for validated ARPG editor collections.
