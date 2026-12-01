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

## Planned shared engine layers

1. Game runtime adapter for DragonWarriorJS.
2. Common schemas for items, equipment, spells, monsters, shops, chests, dialogue, towns, and dungeons.
3. Import/export adapters for each editor's native data format.
4. Validation and conversion tests.
5. Unified editor launcher and build pipeline.
