const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const editor = fs.readFileSync('editor/editor.js', 'utf8');
const runtime = fs.readFileSync('engine/runtime.js', 'utf8');

test('editor scene preview draws imported sprite images and source rectangles', () => {
  assert.match(editor, /function previewImage\(src\)/);
  assert.match(editor, /function objectImage\(o\)/);
  assert.match(editor, /ctx\.drawImage\(img,Number\(f\.x\)/);
  assert.match(editor, /SPRITE ATLAS \/ ANIMATION/);
});

test('editor runtime preview creates animation components and uses the RPG tile atlas', () => {
  assert.match(editor, /new E\.Animation2D\(frames/);
  assert.match(editor, /new DWEngine\.Animation2D\(frames/);
  assert.match(editor, /map\.tilesetSrc='\.\/assets\/original-rpg-sprite-atlas\.svg'/);
  assert.match(runtime, /drawTileMaps\(scene,c\)/);
  assert.match(runtime, /map\.tilesetSrc&&typeof Image/);
});
