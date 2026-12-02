const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('engine/runtime.js', 'utf8');

function createInput(gamepads = []) {
  const listeners = {};
  const target = {
    navigator: { getGamepads: () => gamepads },
    addEventListener(name, callback) { listeners[name] = callback; }
  };
  const window = { DWProjectSettings: { get: () => ({ input: {} }) } };
  vm.runInNewContext(source, { window, console, Math });
  return { input: new window.DWEngine.Input2D(target), listeners };
}

test('normalizes diagonal keyboard movement without changing cardinal speed', () => {
  const { input, listeners } = createInput();
  listeners.keydown({ key: 'd' });
  listeners.keydown({ key: 'w' });

  const diagonal = input.axis;
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 1e-10);
  assert.ok(Math.abs(diagonal.x - Math.SQRT1_2) < 1e-10);
  assert.ok(Math.abs(diagonal.y + Math.SQRT1_2) < 1e-10);

  listeners.keyup({ key: 'w' });
  const cardinal = input.axis;
  assert.equal(cardinal.x, 1);
  assert.equal(cardinal.y, 0);
});

test('normalizes diagonal gamepad input while preserving analog magnitude below one', () => {
  const pad = { connected: true, axes: [0.8, 0.8], buttons: [] };
  const { input } = createInput([pad]);
  const diagonal = input.axis;
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 1e-10);

  pad.axes = [0.3, 0.4];
  const analog = input.axis;
  assert.ok(Math.abs(analog.x - 0.3) < 1e-10);
  assert.ok(Math.abs(analog.y - 0.4) < 1e-10);
});
