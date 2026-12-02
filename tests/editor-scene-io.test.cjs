const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const editor = fs.readFileSync('editor/editor.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');

test('File menu exposes current-scene import and export commands', () => {
  assert.match(index, /data-action="export-scene"/);
  assert.match(index, /data-action="import-scene"/);
  assert.match(index, /id="scene-file"/);
  assert.match(editor, /case'export-scene':exportScene\(\)/);
  assert.match(editor, /case'import-scene':\$\('#scene-file'\)\.click\(\)/);
});

test('scene import and export bridge editor objects, tilemaps and scripts', () => {
  assert.match(editor, /function buildSerializableScene\(\)/);
  assert.match(editor, /DWSceneSerializer\.serialize\(buildSerializableScene\(\)\)/);
  assert.match(editor, /function importScene\(data\)/);
  assert.match(editor, /DWSceneSerializer\.deserialize\(data/);
  assert.match(editor, /state\.scripts\[e\.id\]=c\.source/);
  assert.match(editor, /state\.tiles\.push\(/);
  assert.match(editor, /exportScene,importScene/);
});

test('serializer loads before editor bootstraps its File menu actions', () => {
  assert.ok(index.indexOf('./engine/scene-serialization.js') < index.indexOf('./editor/editor.js'));
});
