const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const engine = fs.readFileSync('engine/runtime.js', 'utf8');
const environment = fs.readFileSync('engine/environment-runtime.js', 'utf8');
const suite = fs.readFileSync('editor/rpg-maker-suite.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
function runtime() {
  const window = {};
  vm.runInNewContext(engine, { window, console });
  vm.runInNewContext(environment, { window, console });
  return window;
}

test('environment runtime loads after engine and before game editor', () => {
  assert.ok(index.includes('./engine/environment-runtime.js'));
  assert.ok(index.includes('./editor/rpg-maker-suite.js'));
  assert.ok(index.indexOf('./engine/runtime.js') < index.indexOf('./engine/environment-runtime.js'));
  assert.ok(index.indexOf('./engine/environment-runtime.js') < index.indexOf('./editor/editor.js'));
  assert.ok(index.indexOf('./editor/script-ide.js') < index.indexOf('./editor/rpg-maker-suite.js'));
});

test('environment supports world clock, weather, switches and variables', () => {
  const w = runtime();
  const env = new w.DWEngine.Environment2D({ clock: 480, timeScale: 1 });
  env.update(60);
  assert.equal(env.clock, 540);
  assert.equal(env.setWeather('rain'), 'rain');
  env.setSwitch('door-open', true);
  assert.equal(env.getSwitch('door-open'), true);
  env.setVariable('coins', 10);
  assert.equal(env.changeVariable('coins', 5), 15);
  assert.throws(() => env.setWeather('acid'), /Unsupported weather/);
});

test('event pages evaluate conditions and execute whitelisted environment commands', () => {
  const w = runtime();
  const env = new w.DWEngine.Environment2D({
    events: [{
      id: 'chest-1', name: 'Treasure Chest', pages: [{
        conditions: [{ type: 'switch', id: 'quest-ready', value: true }],
        commands: [
          { type: 'message', text: 'The chest opens.' },
          { type: 'variable', id: 'gold', operation: 'add', value: 25 },
          { type: 'switch', id: 'chest-open', value: true }
        ]
      }]
    }]
  });
  assert.equal(env.interact('chest-1'), false);
  env.setSwitch('quest-ready', true);
  assert.equal(env.interact('chest-1'), true);
  assert.equal(env.variables.gold, 25);
  assert.equal(env.getSwitch('chest-open'), true);
  assert.equal(env.messages[0], 'The chest opens.');
});

test('scene updates advance attached environment and trigger zones once per entry', () => {
  const w = runtime();
  const scene = new w.DWEngine.Scene2D('Field');
  const env = new w.DWEngine.Environment2D({ zones: [{ id: 'safe-zone', x: 0, y: 0, width: 5, height: 5 }] });
  let entries = 0;
  env.on('zoneEnter', () => entries++);
  scene.setEnvironment(env);
  env.setPlayerPosition(2, 2);
  scene.update(1);
  scene.update(1);
  assert.equal(entries, 1);
  assert.equal(env.clock, 482);
});

test('RPG Maker suite exposes map, event, database and environment tools', () => {
  assert.doesNotThrow(() => new Function(suite));
  for (const key of ['maps','events','actors','classes','skills','items','weapons','armor','enemies','troops','states','animations','tilesets','switches','variables','commonEvents','environment']) {
    assert.ok(suite.includes("'" + key + "'"), 'missing RPG Maker system ' + key);
  }
  for (const feature of ['Map Editor','Event Editor','Environment2D','window.DWRPGMaker','Export Project','Import Project','rpg-window']) {
    assert.ok(suite.includes(feature), 'missing feature ' + feature);
  }
});

test('project data arrays are keyed by each group data key, not its menu label', () => {
  const groups = vm.runInNewContext('(' + suite.match(/const groups=(\{.*?\});/)[1] + ')');
  assert.ok(suite.includes('const types=Object.values(groups).map(g=>g[0])'));
  assert.equal(groups.Map[0], 'maps');
  assert.equal(groups.Environment[0], 'environment');
  // An empty saved environment list must still receive the default world environment.
  assert.ok(suite.includes('data.environment=data.environment.length?data.environment:['));
  // Menu labels (e.g. "Map") and data keys (e.g. "maps") must route to the same editor.
  assert.ok(suite.includes('k=dataKey(current);if(k===\'maps\')renderMap(host)'));
});
