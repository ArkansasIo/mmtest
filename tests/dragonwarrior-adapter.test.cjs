const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','editor','dragonwarrior-adapter.js'),'utf8');
function harness(){
 const store=new Map(),loaded=[];
 class TileMap{constructor(width,height,tileSize){Object.assign(this,{width,height,tileSize,layers:[]})}addLayer(name){const l={name,tiles:new Array(this.width*this.height).fill(-1)};this.layers.push(l);return l}set(layer,x,y,v){layer.tiles[y*this.width+x]=v}}
 class AssetStore{async loadImage(id,src){loaded.push({id,src});return {id,src}}}
 const localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))};
 class FileReader{readAsDataURL(file){this.result='data:'+file.type+';base64,QUJD';this.onload()}}
 class CustomEvent{constructor(type){this.type=type}}
 const window={dispatchEvent(){},DWEngine:{TileMap,AssetStore},DWDataBridge:{data:{},load(){return this.data},save(v){this.data=v}}};
 const sandbox={window,CustomEvent,document:{querySelector:()=>null},localStorage,FileReader,console,Date,Math,Promise,Array,Object,String,Number,Error};
 vm.runInNewContext(source,sandbox);
 return {adapter:window.DWDragonWarriorAdapter,window,store,loaded};
}
test('Dragon Warrior map adapter preserves tile and object layers with normalized properties',()=>{
 const {adapter}=harness();
 const map=adapter.normalizeMap('castle.json',{name:'Castle',width:2,height:2,tilewidth:16,tileheight:16,layers:[{name:'Ground',type:'tilelayer',width:2,height:2,data:[1,2,3,4]},{name:'Objects',type:'objectgroup',objects:[{id:7,type:'npc',properties:{dialogueId:'elder'}}]}]});
 assert.equal(map.width,2);assert.equal(map.layers.length,2);assert.deepEqual(Array.from(map.layers[0].data),[1,2,3,4]);assert.equal(map.layers[1].objects[0].properties[0].name,'dialogueId');assert.equal(map.kind,'dungeon');
});
test('Dragon Warrior map adapter rejects invalid dimensions and malformed tile data',()=>{
 const {adapter}=harness();
 assert.throws(()=>adapter.normalizeMap('bad.json',{width:0,height:2,layers:[]}),/positive integers/);
 assert.throws(()=>adapter.normalizeMap('bad.json',{width:2,height:2,layers:[{name:'Ground',data:[1,2]}]}),/expected 4/);
});
test('imported maps enter the canonical database and convert to engine TileMap',async()=>{
 const {adapter,window}=harness();
 const map={width:2,height:2,tileSize:16,layers:[{name:'Ground',type:'tilelayer',data:[1,2,3,4]},{name:'Objects',type:'objectgroup',objects:[]}]};
 const file={name:'overworld.json',async text(){return JSON.stringify(map)}};
 const report=await adapter.importFiles([file]);
 assert.equal(report.maps.length,1);assert.equal(adapter.maps().length,1);assert.equal(window.DWDataBridge.data.maps.length,1);
 const tilemap=adapter.toTileMap(adapter.maps()[0]);assert.equal(tilemap.width,2);assert.equal(tilemap.layers.length,1);assert.equal(tilemap.layers[0].tiles[3],4);
});
test('authorized local image imports are persisted and loaded into the runtime AssetStore',async()=>{
 const {adapter,loaded}=harness();
 const image={name:'hero.png',type:'image/png',size:128};
 const report=await adapter.importFiles([image]);
 assert.equal(report.assets.length,1,JSON.stringify(report));assert.equal(adapter.assets().length,1);assert.equal(loaded.length,1);assert.ok(loaded[0].src.includes('data:image/png;base64'));
});
