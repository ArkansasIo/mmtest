# Upstream source repository imports

The engine integrates the following source projects in isolated directories so their original structures and names do not collide.

| Source repository | Purpose | Import policy |
|---|---|---|
| [bobbylight/DragonWarriorJS](https://github.com/bobbylight/DragonWarriorJS) | TypeScript game runtime, map loading, collision, NPC dialogue, shops, battles and sound | Git submodule pointer only until a redistribution license or permission is confirmed |
| [sleepy9090/DragonWarriorTownAndDungeonEditor](https://github.com/sleepy9090/DragonWarriorTownAndDungeonEditor) | Town and dungeon editor | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorEquipmentAndMagicDataEditor](https://github.com/sleepy9090/DragonWarriorEquipmentAndMagicDataEditor) | Equipment, item and magic data editor | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorTextEditor](https://github.com/sleepy9090/DragonWarriorTextEditor) | Text and dialogue editor | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorShopEditor](https://github.com/sleepy9090/DragonWarriorShopEditor) | Shop editor | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorTreasureChestEditor](https://github.com/sleepy9090/DragonWarriorTreasureChestEditor) | Treasure chest editor | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorMonsterZoneEditor](https://github.com/sleepy9090/DragonWarriorMonsterZoneEditor) | Monster zone and encounter editor | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorMonsterStatEditor](https://github.com/sleepy9090/DragonWarriorMonsterStatEditor) | Monster statistics editor | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorNameStatCalculator](https://github.com/sleepy9090/DragonWarriorNameStatCalculator) | Character name/stat calculator | Vendored shallow source snapshot; MIT LICENSE preserved |
| [sleepy9090/DragonWarriorIINameCompanionCalculator](https://github.com/sleepy9090/DragonWarriorIINameCompanionCalculator) | DWII name/companion calculator | Vendored shallow source snapshot; MIT LICENSE preserved |

## Import procedure

Run `bash tools/import_upstreams.sh` from a Git clone of this repository. It clones the nine MIT-licensed projects into `upstream/<repository-name>/`, preserving their LICENSE and notice files, and records source commit SHAs in this document. It tracks DragonWarriorJS as a Git submodule rather than copying its source because no root LICENSE file was found during inspection.

A GitHub Actions workflow is configured at `.github/workflows/import-upstreams.yml`. It runs on importer changes, on a monthly schedule, or manually from **Actions → Import upstream source repositories → Run workflow**. It commits refreshed snapshots to `main`.

## Important distinction

The nine vendored source snapshots are preserved upstream projects, not yet merged into the Studio runtime. The next integration stage is to inspect each project's build system and data formats, then add adapters and launchers while retaining each project's original license and attribution. No upstream application should be overwritten by the Studio's own editor files.
