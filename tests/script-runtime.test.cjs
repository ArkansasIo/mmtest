const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const engineSource = fs.readFileSync('engine/runtime.js', 'utf8');
const runtimeSource = fs.readFileSync('engine/script-runtime.js', 'utf8');
const ideSource = fs.readFileSync('editor/script-ide.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
function loadRuntime() {
  const window = {};
  vm.runInNewContext(engineSource, { window, console });
  vm.runInNewContext(runtimeSource, { window, console });
  return window;
}
test('loads DWS runtime before editor and IDE after ARPG tools', () => {
  assert.ok(index.includes('<script src="./engine/script-runtime.js"></script>'));
  assert.ok(index.includes('<script src="./editor/script-ide.js"></script>'));
  assert.ok(index.indexOf('./engine/runtime.js') < index.indexOf('./engine/script-runtime.js'));
  assert.ok(index.indexOf('./engine/script-runtime.js') < index.indexOf('./editor/editor.js'));
  assert.ok(index.indexOf('./editor/arpg-suite.js') < index.indexOf('./editor/script-ide.js'));
});
test('supports classes, constructors, instance fields and methods', () => {
  const w = loadRuntime();
  const result = w.DWScript.run(`
    class Actor {
      init(name, hp) { this.name = name; this.hp = hp; }
      hit(amount) { this.hp = this.hp - amount; return this.hp; }
    }
    let hero = new Actor("Knight", 100);
    print(hero.name);
    print(hero.hit(25));
  `);
  assert.deepEqual(Array.from(result.output), ['Knight', '75']);
});
test('supports functions, conditionals, loops, arrays, objects and math', () => {
  const w = loadRuntime();
  const result = w.DWScript.run(`
    function sumTo(n) {
      let total = 0;
      for (let i = 1; i <= n; i++) { total += i; }
      return total;
    }
    let values = [2, 4, 6];
    let config = {level: 12, enabled: true};
    if (config.enabled && values[1] == 4) print(sumTo(config.level));
    print(Math.clamp(150, 0, 100));
  `);
  assert.deepEqual(Array.from(result.output), ['78', '100']);
});
test('supports inheritance and parent method lookup', () => {
  const w = loadRuntime();
  const result = w.DWScript.run(`
    class Base {
      init() { this.value = 7; }
      getValue() { return this.value; }
    }
    class Hero extends Base {
      boost() { this.value += 5; }
    }
    let h = new Hero();
    h.boost();
    print(h.getValue());
  `);
  assert.deepEqual(Array.from(result.output), ['12']);
});
test('exposes engine API and script component lifecycle callbacks', () => {
  const w = loadRuntime();
  const spawned = [];
  const component = new w.DWScript.ScriptComponent(`
    function onStart() { Engine.spawn("Player", 10, 20); print("started"); print(Engine.time); }
    function onUpdate(dt) { print(dt > 0); }
  `, {spawn: (...args) => spawned.push(args), time: () => 42});
  assert.deepEqual(Array.from(component.start()), ['started', '42']);
  component.update(1 / 60);
  assert.deepEqual(spawned, [['Player', 10, 20]]);
  assert.equal(component.interpreter.engineFacade.delta, 1 / 60);
  assert.deepEqual(Array.from(component.interpreter.output), ['started', '42', 'true']);
  assert.ok(w.DWEngine.ScriptComponent);
});
test('rejects unknown globals, arbitrary properties and runaway loops', () => {
  const w = loadRuntime();
  assert.throws(() => w.DWScript.run('window.alert("no");'), /Undefined variable/);
  assert.throws(() => w.DWScript.run('let x = {}; print(x.constructor);'), /not exposed/);
  assert.throws(() => w.DWScript.run('while (true) { let x = 1; }', {}, {maxSteps: 30}), /Instruction budget exceeded/);
});
test('script IDE includes save, run, tick and reset controls', () => {
  for (const text of ['dw-script-editor','dw-script-save','dw-script-run','dw-script-tick','dw-script-reset','ScriptComponent','localStorage']) assert.ok(ideSource.includes(text), 'missing IDE feature '+text);
  assert.doesNotThrow(() => new Function(ideSource));
});


test('script components run automatically through Scene2D entity updates', () => {
  const w = loadRuntime();
  const scene = new w.DWEngine.Scene2D('Dungeon');
  const entity = new w.DWEngine.Entity2D({id:'hero', name:'Hero'});
  const events = [];
  entity.addComponent(new w.DWEngine.ScriptComponent(`
    function onStart() { print("ready"); }
    function onUpdate(dt) { print("frame"); }
  `, {onError:error => events.push(error.message)}));
  scene.add(entity);
  scene.update(1 / 60);
  scene.update(1 / 60);
  assert.deepEqual(Array.from(entity.components[0].interpreter.output), ['ready','frame','frame']);
  assert.deepEqual(events, []);
});

test('script runtime errors disable only the failing component', () => {
  const w = loadRuntime();
  const scene = new w.DWEngine.Scene2D('Test');
  const entity = new w.DWEngine.Entity2D({id:'broken'});
  const errors = [];
  const component = entity.addComponent(new w.DWEngine.ScriptComponent(
    'function onUpdate(dt) { missingFunction(); }',
    {onError:error => errors.push(error.message)}
  ));
  scene.add(entity);
  scene.update(1 / 60);
  scene.update(1 / 60);
  assert.equal(component.enabled, false);
  assert.match(errors[0], /Undefined variable/);
});

test('Studio exposes attach and detach hooks and persists script source', () => {
  const editor = fs.readFileSync('editor/editor.js', 'utf8');
  const ide = fs.readFileSync('editor/script-ide.js', 'utf8');
  assert.match(editor, /attachScript:/);
  assert.match(editor, /detachScript:/);
  assert.match(editor, /scripts:state\.scripts/);
  assert.match(editor, /new DWEngine\.ScriptComponent/);
  assert.match(ide, /dw-script-attach/);
  assert.match(ide, /saveProject/);
});
