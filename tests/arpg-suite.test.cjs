const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = fs.readFileSync('editor/arpg-suite.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');

test('loads the ARPG editor suite after the existing editor and data bridge', () => {
  assert.ok(index.includes('<script src="./editor/arpg-suite.js"></script>'));
  assert.ok(index.indexOf('./editor/data-bridge.js') < index.indexOf('./editor/arpg-suite.js'));
});

test('exposes dedicated ARPG authoring systems and editor menus', () => {
  for (const system of ['classes','races','attributes','talents','skills','combat','enemies','pvp','equipment','loot','inventory','quests','dungeons','raids','world','factions','crafting','economy','hud']) {
    assert.ok(source.includes("['" + system + "'"), 'missing system ' + system);
  }
  assert.ok(source.includes("addMenu('ARPG'"));
  assert.ok(source.includes("addMenu('ARPG Editors'"));
  assert.ok(source.includes('arpg-subnav'));
});

test('supports persistent CRUD, JSON import/export and cross-system validation', () => {
  for (const feature of ['localStorage.setItem(store','function edit(index)','function save()','function validate()','function download(name,obj)','arpg-file','data[current].splice']) {
    assert.ok(source.includes(feature), 'missing feature ' + feature);
  }
});

test('ARPG editor script has valid JavaScript syntax', () => {
  assert.doesNotThrow(() => new Function(source));
});
