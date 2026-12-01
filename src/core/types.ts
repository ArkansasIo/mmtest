/** Shared canonical data contracts for the Dragon Warrior unified engine. */
export type Direction = "north" | "east" | "south" | "west";
export type EntityId = string;

export interface Item {
  id: EntityId; name: string; description?: string;
  kind: "weapon" | "armor" | "shield" | "accessory" | "consumable" | "key";
  price: number; attack?: number; defense?: number; usableInBattle?: boolean;
}
export interface Spell {
  id: EntityId; name: string; description?: string;
  mpCost: number; target: "self" | "ally" | "all-allies" | "enemy" | "all-enemies";
  power?: number; effect: "damage" | "heal" | "status" | "utility";
}
export interface Monster {
  id: EntityId; name: string; hp: number; mp: number;
  attack: number; defense: number; agility: number; experience: number; gold: number;
  drops?: Array<{ itemId: EntityId; chance: number }>;
}
export interface MonsterZone {
  id: EntityId; mapId: EntityId; encounters: Array<{ monsterId: EntityId; weight: number; minCount: number; maxCount: number }>;
}
export interface Shop {
  id: EntityId; name: string; inventory: Array<{ itemId: EntityId; stock?: number; priceOverride?: number }>;
}
export interface Chest {
  id: EntityId; mapId: EntityId; x: number; y: number;
  contents: Array<{ itemId?: EntityId; gold?: number; quantity?: number }>;
  oneTime: boolean;
}
export interface DialogueNode {
  id: EntityId; text: string;
  choices?: Array<{ label: string; nextNodeId: EntityId }>;
}
export interface NpcDialogue { npcId: EntityId; startNodeId: EntityId; nodes: DialogueNode[]; }
export interface MapWarp { x: number; y: number; targetMapId: EntityId; targetX: number; targetY: number; direction?: Direction; }
export interface GameMap {
  id: EntityId; name: string; kind: "overworld" | "town" | "dungeon" | "interior";
  tiledJsonPath: string; warps?: MapWarp[]; shopIds?: EntityId[]; chestIds?: EntityId[];
  monsterZoneIds?: EntityId[];
}
export interface GameDatabase {
  version: 1; items: Item[]; spells: Spell[]; monsters: Monster[];
  monsterZones: MonsterZone[]; shops: Shop[]; chests: Chest[];
  dialogues: NpcDialogue[]; maps: GameMap[];
}

export function validateDatabase(db: GameDatabase): string[] {
  const errors: string[] = [];
  const unique = (kind: string, entries: Array<{id:string}>) => {
    const seen = new Set<string>();
    for (const entry of entries) {
      if (!entry.id?.trim()) errors.push(kind + " contains an empty id");
      else if (seen.has(entry.id)) errors.push(kind + " has duplicate id: " + entry.id);
      seen.add(entry.id);
    }
  };
  unique("items", db.items); unique("spells", db.spells); unique("monsters", db.monsters);
  unique("monsterZones", db.monsterZones); unique("shops", db.shops); unique("chests", db.chests);
  unique("maps", db.maps);
  const itemIds = new Set(db.items.map(x => x.id));
  const monsterIds = new Set(db.monsters.map(x => x.id));
  const mapIds = new Set(db.maps.map(x => x.id));
  for (const item of db.items) if (item.price < 0) errors.push("Item " + item.id + " has negative price");
  for (const spell of db.spells) if (spell.mpCost < 0) errors.push("Spell " + spell.id + " has negative MP cost");
  for (const monster of db.monsters) {
    if (monster.hp < 1) errors.push("Monster " + monster.id + " must have positive HP");
    for (const drop of monster.drops ?? []) if (!itemIds.has(drop.itemId)) errors.push("Monster " + monster.id + " references missing item " + drop.itemId);
  }
  for (const zone of db.monsterZones) {
    if (!mapIds.has(zone.mapId)) errors.push("Monster zone " + zone.id + " references missing map " + zone.mapId);
    for (const encounter of zone.encounters) if (!monsterIds.has(encounter.monsterId)) errors.push("Monster zone " + zone.id + " references missing monster " + encounter.monsterId);
  }
  for (const shop of db.shops) for (const stock of shop.inventory) if (!itemIds.has(stock.itemId)) errors.push("Shop " + shop.id + " references missing item " + stock.itemId);
  for (const chest of db.chests) {
    if (!mapIds.has(chest.mapId)) errors.push("Chest " + chest.id + " references missing map " + chest.mapId);
    for (const content of chest.contents) if (content.itemId && !itemIds.has(content.itemId)) errors.push("Chest " + chest.id + " references missing item " + content.itemId);
  }
  return errors;
}
