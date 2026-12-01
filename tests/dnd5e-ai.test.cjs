const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const rulesSource = fs.readFileSync('engine/dnd5e-rules.js', 'utf8');
const agentSource = fs.readFileSync('editor/ai-agent.js', 'utf8');
const adapterSource = fs.readFileSync('editor/dragonwarrior-adapter.js', 'utf8');
const data = JSON.parse(fs.readFileSync('data/dnd5e-arpg-database.json', 'utf8'));
const index = fs.readFileSync('index.html', 'utf8');
function rules() {
  const window = { DW5eData: { ruleset: {
    skills: [{ id: 'athletics', ability: 'str' }],
    conditions: ['prone'],
    xpThresholds: [0, 300, 900, 2700, 6500],
    spellcastingClasses: { fullCaster: ['wizard'], halfCaster: ['paladin'], pactMagic: ['warlock'] },
    spellSlotProgression: { fullCaster: [[2],[3],[4,2]], halfCaster: [[0],[2],[3]], pactMagic: [[1],[2],[2]] }
  } } };
  vm.runInNewContext(rulesSource, { window, Math, Number, String, Object, Array, Error });
  return window.DW5eRules;
}

test('D&D 5e compatible database seeds the core character and game content', () => {
  assert.equal(data.classes.length, 12);
  assert.equal(data.species.length, 9);
  assert.ok(data.backgrounds.length >= 10);
  assert.ok(data.feats.length >= 20);
  assert.ok(data.ruleset.skills.length === 18);
  assert.ok(data.spells.length >= 10);
  assert.ok(data.monsters.length >= 10);
  assert.ok(data.arpgClasses.length >= 10);
  assert.ok(data.dungeonsData.length >= 8);
  assert.ok(data.raids.length >= 3);
  assert.ok(data.factions.length >= 10);
  assert.ok(data.quests.length >= 5);
  assert.equal(data.attribution.license, 'CC BY 4.0');
});

test('d20 core implements modifiers, proficiency, checks, skills and saves', () => {
  const r = rules();
  const actor = { level: 5, abilities: { str: 16, dex: 12, con: 14 }, skillProficiencies: ['athletics'], saveProficiencies: ['str'] };
  assert.equal(r.abilityModifier(actor, 'str'), 3);
  assert.equal(r.proficiency(5), 3);
  assert.equal(r.skillCheck(actor, 'athletics', { dc: 10, rng: () => 0.5 }).total, 17);
  assert.equal(r.savingThrow(actor, 'str', { dc: 12, rng: () => 0.5 }).success, true);
  assert.equal(r.levelForXP(6500), 5);
});

test('combat handles attack rolls, armor class and damage mitigation', () => {
  const r = rules();
  const attacker = { level: 1, abilities: { str: 16 } };
  const target = { abilities: { dex: 10 }, armor: { base: 12 }, hp: 20, maxHp: 20, resistances: ['fire'] };
  const hit = r.attack(attacker, target, { damage: '1d6+2', damageType: 'fire', rng: () => 0.99 });
  assert.equal(hit.hit, true);
  assert.equal(hit.damage.amount, 4);
  assert.equal(r.armorClass(target), 12);
  assert.equal(r.applyDamage(target, 6, 'fire').applied, 3);
  assert.equal(r.heal(target, 5).remaining, 20);
});

test('rest, death saves, conditions and spell slots mutate actor state', () => {
  const r = rules();
  const actor = { level: 4, hp: 2, maxHp: 24, abilities: { con: 14 }, hitDice: { total: 4, spent: 0 }, spellSlots: { 1: 1 }, maxSpellSlots: { 1: 2 } };
  const short = r.rest(actor, 'short', { spendHitDie: true, hitDie: 'd8', rng: () => 0.99 });
  assert.equal(short.hitDiceAvailable, 3);
  assert.equal(actor.hp, 12);
  assert.equal(r.spendSpellSlot(actor, 1), true);
  assert.equal(r.spendSpellSlot(actor, 1), false);
  r.addCondition(actor, 'prone');
  assert.equal(actor.conditions[0].id, 'prone');
  r.removeCondition(actor, 'prone');
  assert.equal(actor.conditions.length, 0);
  const long = r.rest(actor, 'long');
  assert.equal(actor.hp, 24);
  assert.equal(actor.spellSlots[1], 2);
  assert.equal(long.hitDice.spent, 0);
});

test('character creation, leveling and initiative combat action economy work', () => {
  const r = rules();
  const hero = r.createCharacter({ name: 'Test Hero', classId: 'fighter', abilities: { str: 16, con: 14, dex: 12 } });
  assert.equal(hero.level, 1);
  assert.equal(hero.hp, hero.maxHp);
  const gained = r.levelUp(hero);
  assert.equal(gained.level, 2);
  assert.ok(hero.maxHp > 10);
  const foe = { id: 'foe', hp: 12, maxHp: 12, level: 1, speed: 30, abilities: { dex: 10 } };
  const battle = new r.CombatEncounter([hero, foe], { rng: () => 0.5 });
  assert.ok(battle.start());
  assert.ok(battle.current);
  assert.equal(battle.spend('action'), true);
  assert.equal(battle.spend('action'), false);
  assert.ok(battle.endTurn());
  assert.equal(battle.round, 1);
  assert.equal(battle.finish().rounds, 1);
});

test('spell-slot progression and condition-based saving throw rules are available', () => {
  const r = rules();
  assert.deepEqual(Object.assign({}, r.spellSlotsForLevel('wizard', 3)), { 1: 4, 2: 2 });
  const actor = { level: 1, abilities: { dex: 12 }, conditions: [{ id: 'stunned' }] };
  const save = r.savingThrow(actor, 'dex', { dc: 10 });
  assert.equal(save.automaticFailure, true);
  assert.equal(r.conditionEffects(actor).incapacitated, true);
});

test('agent and DragonWarriorJS adapter load in editor and script IDE', () => {
  assert.doesNotThrow(() => new Function(agentSource));
  assert.doesNotThrow(() => new Function(adapterSource));
  assert.ok(index.includes('./engine/dnd5e-rules.js'));
  assert.ok(index.includes('./editor/ai-agent.js'));
  assert.ok(index.includes('./editor/dragonwarrior-adapter.js'));
  assert.ok(agentSource.includes('/api/chat'));
  assert.ok(agentSource.includes('/api/pull'));
  assert.ok(agentSource.includes('Insert into Script IDE'));
  assert.ok(adapterSource.includes('Local Source & Asset Import'));
});

test('runtime draws original sprite images on scene entities', () => {
  const runtimeSource = fs.readFileSync('engine/runtime.js', 'utf8');
  const window = {};
  vm.runInNewContext(runtimeSource, { window, console });
  let draws = 0;
  const ctx = { fillStyle: '', fillRect() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage() { draws++; } };
  const canvas = { width: 320, height: 240, getContext: () => ctx };
  const scene = new window.DWEngine.Scene2D('Sprite Test');
  scene.add(new window.DWEngine.Entity2D({ id: 'hero', sprite: { complete: true, naturalWidth: 32 }, x: 0, y: 0 }));
  new window.DWEngine.Renderer2D(canvas).drawScene(scene);
  assert.equal(draws, 1);
  assert.ok(fs.existsSync('assets/sprites/hero.svg'));
  assert.ok(fs.existsSync('assets/sprites/slime.svg'));
  assert.ok(fs.existsSync('assets/asset-manifest.json'));
});

test('editor exposes original sprite assets as selectable runtime sprites', () => {
  const editor = fs.readFileSync('editor/editor.js', 'utf8');
  assert.doesNotThrow(() => new Function(editor));
  for (const name of ['hero.svg', 'slime.svg', 'drake.svg', 'chest.svg', 'tree.svg', 'house.svg', 'sword.svg', 'potion.svg']) {
    assert.ok(editor.includes(name), 'missing built-in sprite ' + name);
  }
  assert.ok(editor.includes('spriteSrc'));
  assert.ok(editor.includes('new Image()'));
});

test('canonical database loader seeds local storage with D&D and ARPG records', async () => {
  const bridgeSource = fs.readFileSync('editor/data-bridge.js', 'utf8');
  const seed = JSON.parse(fs.readFileSync('data/dnd5e-arpg-database.json', 'utf8'));
  const storage = new Map();
  const localStorage = { getItem: k => storage.get(k) || null, setItem: (k,v) => storage.set(k,String(v)) };
  const window = { DWEngine: {}, dispatchEvent() {} };
  const fetch = async () => ({ ok: true, json: async () => seed });
  class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail; } }
  vm.runInNewContext(bridgeSource, { window, localStorage, fetch, CustomEvent, console, JSON, Number, String, Object, Array, Error });
  const db = await window.DWDataBridge.loadSeed();
  assert.equal(db.classes.length, 12);
  assert.equal(db.arpgClasses.length, 12);
  assert.equal(db.raids.length, 3);
  assert.ok(db.worldRegions.length >= 10);
  assert.equal(window.DWEngine.gameDatabase.classes.length, 12);
});

test('original sprite atlas is included in project assets', () => {
  const svg = fs.readFileSync('assets/original-rpg-sprite-atlas.svg', 'utf8');
  assert.ok(svg.includes('<svg'));
  assert.ok(svg.includes('ORIGINAL DRAGON WARRIOR STUDIO'));
});
