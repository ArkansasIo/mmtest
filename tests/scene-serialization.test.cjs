const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const sources = ['engine/runtime.js','engine/script-runtime.js','engine/environment-runtime.js','engine/scene-serialization.js'].map(p=>fs.readFileSync(p,'utf8'));
const index = fs.readFileSync('index.html','utf8');
function runtime() {
  const window = {};
  for (const source of sources) vm.runInNewContext(source,{window,console,Math,JSON,Number,Object,Array,String,Error,TypeError,RangeError});
  return window;
}

test('scene serializer is loaded after core, script and environment runtimes',()=>{
  const paths=['./engine/runtime.js','./engine/script-runtime.js','./engine/environment-runtime.js','./engine/scene-serialization.js'];
  for(const path of paths) assert.ok(index.includes(path),'missing '+path);
  for(let i=1;i<paths.length;i++) assert.ok(index.indexOf(paths[i-1])<index.indexOf(paths[i]),paths[i]+' must load after '+paths[i-1]);
});

test('round-trips entities, transforms, tile layers, environment state and scripts',()=>{
  const w=runtime(),E=w.DWEngine;
  const scene=new E.Scene2D('Castle Town');
  const hero=new E.Entity2D({id:'hero',name:'Knight',x:42,y:64,width:24,height:32,color:'#ccaa55',layer:4});
  hero.transform.rotation=0.25;hero.transform.scale.x=1.5;hero.spriteAssetId='hero-id';
  hero.addComponent(new E.ScriptComponent('function onStart() { print("ready"); }'));
  scene.add(hero);
  const map=new E.TileMap(3,2,16),ground=map.addLayer('Ground');
  map.set(ground,2,1,7);ground.opacity=.75;scene.tilemaps.push(map);
  const env=new E.Environment2D({mapId:'castle',mapWidth:3,mapHeight:2,tileSize:16,weather:'rain',clock:720,switches:{gate:true},variables:{gold:125}});
  scene.setEnvironment(env);
  const restored=w.DWSceneSerializer.deserialize(w.DWSceneSerializer.serialize(scene));
  assert.equal(restored.name,'Castle Town');
  const copy=restored.find('hero');
  assert.equal(copy.transform.position.x,42);assert.equal(copy.transform.size.y,32);
  assert.equal(copy.transform.rotation,.25);assert.equal(copy.transform.scale.x,1.5);
  assert.equal(copy.spriteAssetId,'hero-id');assert.equal(copy.components[0].source,'function onStart() { print("ready"); }');
  assert.equal(restored.tilemaps[0].get(restored.tilemaps[0].layers[0],2,1),7);
  assert.equal(restored.tilemaps[0].layers[0].opacity,.75);
  assert.equal(restored.environment.weather,'rain');assert.equal(restored.environment.getSwitch('gate'),true);
  assert.equal(restored.environment.variables.gold,125);
});

test('rejects unsupported versions, malformed layers and oversized maps',()=>{
  const w=runtime(),E=w.DWEngine;
  assert.throws(()=>w.DWSceneSerializer.deserialize({format:'dw-scene',version:99,entities:[],tilemaps:[]}),/Unsupported/);
  assert.throws(()=>w.DWSceneSerializer.deserialize({format:'dw-scene',version:1,entities:[],tilemaps:[{width:2,height:2,layers:[{tiles:[1,2]}]}]}),/Tile layer size/);
  const map=new E.TileMap(1,1,16);
  const scene=new E.Scene2D('Bad');scene.tilemaps.push(map);
  map.width=3000;map.height=2000;
  assert.throws(()=>w.DWSceneSerializer.serialize(scene),/oversized/);
});

test('restored scripts receive a per-entity runtime API',()=>{
  const w=runtime(),E=w.DWEngine,scene=new E.Scene2D('Scripted');
  const entity=new E.Entity2D({id:'npc'});entity.addComponent(new E.ScriptComponent('function onStart() { print(Engine.time); }'));scene.add(entity);
  const restored=w.DWSceneSerializer.deserialize(w.DWSceneSerializer.serialize(scene),{scriptApi:()=>({time:()=>123})});
  restored.update(.016);
  assert.deepEqual(Array.from(restored.find('npc').components[0].interpreter.output),['123']);
});

test('round-trips sprite source rectangles, animation frames and tileset settings',()=>{
  const w=runtime(),E=w.DWEngine,scene=new E.Scene2D('Animated Field');
  const hero=new E.Entity2D({id:'animated-hero',name:'Hero',width:32,height:32});
  hero.spriteSrc='./assets/original-rpg-sprite-atlas.svg';
  hero.spriteFrame={x:64,y:32,width:32,height:32};
  hero.addComponent(new E.Animation2D([{x:0,y:64,width:64,height:64},{x:64,y:64,width:64,height:64}],12,false));
  scene.add(hero);
  const map=new E.TileMap(4,3,16);map.tilesetSrc='./assets/original-rpg-sprite-atlas.svg';
  map.tilesetConfig={columns:16,tileWidth:32,tileHeight:32,spacing:0,margin:0};
  const layer=map.addLayer('Ground');map.set(layer,1,1,5);scene.tilemaps.push(map);
  const restored=w.DWSceneSerializer.deserialize(w.DWSceneSerializer.serialize(scene));
  const copy=restored.find('animated-hero');
  assert.deepEqual(JSON.parse(JSON.stringify(copy.spriteFrame)),{x:64,y:32,width:32,height:32});
  const animation=copy.getComponent(E.Animation2D);
  assert.equal(animation.frames.length,2);assert.equal(animation.fps,12);assert.equal(animation.loop,false);assert.equal(animation.playing,true);
  assert.equal(restored.tilemaps[0].tilesetSrc,'./assets/original-rpg-sprite-atlas.svg');
  assert.equal(restored.tilemaps[0].tilesetConfig.columns,16);
  assert.equal(restored.tilemaps[0].get(restored.tilemaps[0].layers[0],1,1),5);
});
