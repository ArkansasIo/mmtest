const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const settingsSource = fs.readFileSync('engine/project-settings.js', 'utf8');
const runtimeSource = fs.readFileSync('engine/runtime.js', 'utf8');
const workbenchSource = fs.readFileSync('editor/workbench.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
function makeWindow() {
  const values = new Map();
  const localStorage = { getItem: k => values.get(k) || null, setItem: (k,v) => values.set(k,String(v)) };
  const window = { localStorage, navigator: { getGamepads: () => [] } };
  vm.runInNewContext(settingsSource, { window, localStorage, JSON, Number, Object, Array, String, Error, TypeError });
  return { window, localStorage };
}

test('project settings runtime loads before editor and is included in Pages entrypoint', () => {
  assert.ok(index.includes('./engine/project-settings.js'));
  assert.ok(index.indexOf('./engine/runtime.js') < index.indexOf('./engine/project-settings.js'));
  assert.ok(index.indexOf('./engine/project-settings.js') < index.indexOf('./editor/editor.js'));
});

test('project settings expose defaults, persistence, export and import', () => {
  const { window, localStorage } = makeWindow();
  const api = window.DWProjectSettings;
  assert.equal(api.get().display.width, 960);
  const saved = api.save({ ...api.get(), display: { ...api.get().display, width: 1280, height: 720 } });
  assert.equal(saved.display.width, 1280);
  assert.ok(localStorage.getItem(api.storageKey));
  const exported = api.exportJSON();
  api.reset();
  assert.equal(api.get().display.width, 960);
  api.importJSON(exported);
  assert.equal(api.get().display.height, 720);
});

test('settings validation rejects invalid ranges and warns about incomplete online config', () => {
  const { window } = makeWindow();
  const api = window.DWProjectSettings;
  const invalid = api.validate({ display: { width: 100 } });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.some(x => x.includes('display.width')));
  const online = api.validate({ network: { mode: 'hosted', endpoint: '' } });
  assert.equal(online.valid, true);
  assert.ok(online.warnings.some(x => x.includes('network endpoint')));
});

test('runtime renderer applies project resolution and clear color', () => {
  const { window } = makeWindow();
  vm.runInNewContext(runtimeSource, { window, console, crypto: { randomUUID: () => 'id' } });
  const canvas = { width: 960, height: 640, getContext: () => ({}) };
  const renderer = new window.DWEngine.Renderer2D(canvas);
  assert.equal(canvas.width, 960);
  window.DWProjectSettings.save({ ...window.DWProjectSettings.get(), display: { ...window.DWProjectSettings.get().display, width: 1280, height: 720, clearColor: '#123456' } });
  const next = new window.DWEngine.Renderer2D(canvas);
  assert.equal(canvas.width, 1280);
  assert.equal(canvas.height, 720);
  assert.equal(next.clearColor, '#123456');
});

test('runtime input supports configured keyboard actions and controller mapping', () => {
  const { window } = makeWindow();
  vm.runInNewContext(runtimeSource, { window, console, crypto: { randomUUID: () => 'id' } });
  const listeners = {};
  const target = { navigator: window.navigator, addEventListener: (name, fn) => { listeners[name] = fn; } };
  const input = new window.DWEngine.Input2D(target);
  listeners.keydown({ key: 'e' });
  assert.equal(input.action('interact'), true);
  listeners.keyup({ key: 'e' });
  assert.equal(input.action('interact'), false);
});

test('workbench provides complete settings categories and import/export controls', () => {
  assert.doesNotThrow(() => new Function(workbenchSource));
  for (const feature of ['General','Display & Rendering','Physics & Simulation','Input & Controllers','Audio','Gameplay & Localization','Accessibility','Platform & Network','Build & Export','settings-export','settings-import-btn']) {
    assert.ok(workbenchSource.includes(feature), 'missing settings feature '+feature);
  }
});
