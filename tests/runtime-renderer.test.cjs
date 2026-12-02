const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('engine/runtime.js', 'utf8');
function setup() {
  const calls = [];
  const context = {
    fillRect(...args) { calls.push(['fillRect', ...args]); },
    drawImage(...args) { calls.push(['drawImage', ...args]); },
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {}
  };
  const canvas = { width: 128, height: 96, getContext: () => context };
  const window = {};
  vm.runInNewContext(source, { window, console, Math, Number, Array, Map, Image: undefined });
  return { E: window.DWEngine, canvas, calls };
}

test('renderer draws tile atlas source rectangles before entities', () => {
  const { E, canvas, calls } = setup();
  const scene = new E.Scene2D('Atlas');
  const map = new E.TileMap(2, 1, 16);
  const ground = map.addLayer('Ground');
  ground.tiles = [0, 3];
  map.tileset = { complete: true, naturalWidth: 128 };
  map.tilesetConfig = { columns: 4, tileWidth: 32, tileHeight: 32, spacing: 0, margin: 0 };
  scene.tilemaps.push(map);
  const entity = new E.Entity2D({ id: 'hero', x: 4, y: 8, width: 16, height: 16 });
  entity.sprite = { complete: true, naturalWidth: 128 };
  entity.spriteFrame = { x: 64, y: 32, width: 16, height: 16 };
  scene.add(entity);

  new E.Renderer2D(canvas).drawScene(scene);
  const draws = calls.filter(call => call[0] === 'drawImage');
  assert.equal(draws.length, 3);
  assert.deepEqual(draws[0].slice(2, 6), [0, 0, 32, 32]);
  assert.deepEqual(draws[1].slice(2, 6), [96, 0, 32, 32]);
  assert.deepEqual(draws[2].slice(2, 6), [64, 32, 16, 16]);
});

test('renderer skips hidden tile layers and empty tile indices', () => {
  const { E, canvas, calls } = setup();
  const scene = new E.Scene2D();
  const map = new E.TileMap(2, 1, 16);
  const layer = map.addLayer('Ground');
  layer.tiles = [-1, 2];
  map.tileset = { complete: true, naturalWidth: 128 };
  map.tilesetConfig = { columns: 4, tileWidth: 32, tileHeight: 32 };
  scene.tilemaps.push(map);
  new E.Renderer2D(canvas).drawScene(scene);
  assert.equal(calls.filter(call => call[0] === 'drawImage').length, 1);
  layer.visible = false;
  calls.length = 0;
  new E.Renderer2D(canvas).drawScene(scene);
  assert.equal(calls.filter(call => call[0] === 'drawImage').length, 0);
});

test('Animation2D advances frames and stops on the final non-looping frame', () => {
  const { E } = setup();
  const animation = new E.Animation2D([{ x: 0 }, { x: 16 }], 8, false);
  animation.play();
  animation.update(0.125);
  assert.equal(animation.current.x, 16);
  animation.update(0.25);
  assert.equal(animation.current.x, 16);
  assert.equal(animation.playing, false);
});

test('sprite animation can be attached to an entity and advanced by scene updates', () => {
  const { E } = setup();
  const scene = new E.Scene2D('Animation');
  const entity = new E.Entity2D({ id: 'animated' });
  const animation = new E.Animation2D([{ x: 0 }, { x: 32 }], 4, true);
  animation.play();
  entity.addComponent(animation);
  scene.add(entity);
  scene.update(0.25);
  assert.equal(entity.getComponent(E.Animation2D).current.x, 32);
});
