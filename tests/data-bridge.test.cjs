const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('editor/data-bridge.js', 'utf8');
const storage = new Map();
const localStorage = {
  getItem(key) { return storage.has(key) ? storage.get(key) : null; },
  setItem(key, value) { storage.set(key, String(value)); }
};
const window = { DWEngine: {} };
vm.runInNewContext(source, { window, localStorage, document: {} });
const bridge = window.DWDataBridge;

test('exposes all imported editor sources in the Upstream Tools workspace', () => {
  const workbench = fs.readFileSync('editor/workbench.js', 'utf8');
  const repositories = [
    'DragonWarriorTownAndDungeonEditor',
    'DragonWarriorEquipmentAndMagicDataEditor',
    'DragonWarriorTextEditor',
    'DragonWarriorShopEditor',
    'DragonWarriorTreasureChestEditor',
    'DragonWarriorMonsterZoneEditor',
    'DragonWarriorMonsterStatEditor',
    'DragonWarriorNameStatCalculator',
    'DragonWarriorIINameCompanionCalculator'
  ];
  assert.ok(workbench.includes("'Upstream Tools'"));
  for (const repository of repositories) assert.ok(workbench.includes(repository), repository);
  assert.ok(workbench.includes('Windows Forms/.NET desktop applications'));
  assert.ok(workbench.includes('pending license confirmation'));
});

test('imports common Dragon Warrior editor JSON keys into canonical collections', () => {
  const result = bridge.importObject({
    equipment: [{ id: 'bronze-sword', name: 'Bronze Sword', type: 'weapon', price: 120, attack: 8 }],
    magic: [{ id: 'heal', name: 'Heal', mp: 3, target: 'ally', effect: 'heal', power: 20 }],
    monsterStats: [{ id: 'slime', name: 'Slime', hp: 8, attack: 3, defense: 1 }],
    towns: [{ id: 'brecconary', name: 'Brecconary', type: 'town', path: 'maps/town.json' }]
  });
  assert.equal(result.database.items.length, 1);
  assert.equal(result.database.items[0].id, 'bronze-sword');
  assert.equal(result.database.spells[0].id, 'heal');
  assert.equal(result.database.monsters[0].hp, 8);
  assert.equal(result.database.maps[0].kind, 'town');
  assert.ok(result.report.imported.length >= 4);
});

test('validates canonical database IDs and cross references', () => {
  const result = bridge.importObject({
    maps: [{ id: 'field', name: 'Field' }],
    monsters: [{ id: 'slime', name: 'Slime', hp: 5 }],
    monsterZones: [{ id: 'field-zone', mapId: 'field', encounters: [{ monsterId: 'slime', weight: 1 }] }]
  });
  assert.deepEqual(Array.from(bridge.validate(result.database)), []);
  result.database.monsterZones[0].mapId = 'missing-map';
  assert.ok(bridge.validate(result.database).some(x => x.includes('missing map')));
});

test('syncs workbench data for runtime consumption', () => {
  const database = bridge.syncWorkbench({
    equipment: [{ id: 'staff', name: 'Staff', kind: 'weapon', price: 10 }],
    spells: [], monsters: [], zones: [], shops: [], chests: [], dialogue: [{ id: 'npc1', text: 'Welcome' }], maps: []
  });
  assert.equal(database.items[0].id, 'staff');
  assert.equal(bridge.load().items[0].id, 'staff');
  assert.equal(window.DWEngine.getGameDatabase().items[0].id, 'staff');
  assert.equal(database.dialogues[0].npcId, 'npc1');
  assert.deepEqual(Array.from(bridge.validate(database)), []);
});

test('preserves the 16x10 terrain editor map in the canonical runtime database', () => {
  const tiles = Array.from({ length: 160 }, (_, i) => i % 8);
  const database = bridge.syncWorkbench({ map: tiles, items: [], spells: [], monsters: [], zones: [], shops: [], chests: [], dialogue: [], maps: [] });
  const map = database.maps.find(x => x.id === 'workbench-overworld');
  assert.ok(map);
  assert.equal(map.tilemap.width, 16);
  assert.equal(map.tilemap.height, 10);
  assert.equal(map.tilemap.data.length, 160);
  assert.equal(map.tilemap.data[7], 7);
  assert.deepEqual(Array.from(map.tilemap.terrain), ['Grass', 'Dirt', 'Water', 'Stone', 'Sand', 'Forest', 'Wall', 'Lava']);
});
