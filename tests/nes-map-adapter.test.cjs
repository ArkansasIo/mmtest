const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('editor/nes-map-adapter.js','utf8');
const window={};
vm.runInNewContext(source,{window,Uint8Array,ArrayBuffer,Error,Number,Math,JSON});
const adapter=window.DWNESMapAdapter;

test('registers all 28 original town and dungeon map regions',()=>{
 assert.equal(adapter.maps.length,28);
 assert.equal(adapter.getMap('brecconary').offset,0x726);
 assert.deepEqual([adapter.getMap('kol').width,adapter.getMap('kol').height],[24,24]);
 assert.deepEqual([adapter.getMap('swamp-cave').width,adapter.getMap('swamp-cave').height],[6,30]);
 assert.deepEqual([adapter.getMap('rock-mountain-b2').width,adapter.getMap('rock-mountain-b2').height],[14,12]);
});

test('decodes and encodes two 4-bit tile IDs per byte, high nibble first',()=>{
 const map=adapter.getMap('tantegel-throne-room');
 const bytes=Uint8Array.from([0x12,0x3f,0xa0]);
 const tiles=adapter.decode(bytes,map);
 assert.deepEqual(Array.from(tiles.slice(0,6)),[1,2,3,15,10,0]);
 assert.deepEqual(Array.from(adapter.encode(tiles,map).slice(0,3)),[0x12,0x3f,0xa0]);
});

test('patches only the selected map region in a copy of the ROM buffer',()=>{
 const map=adapter.getMap('brecconary');
 const rom=new Uint8Array(0x726+450+16);rom.fill(0xaa);
 const tiles=new Uint8Array(map.width*map.height);tiles.fill(5);
 const patched=new Uint8Array(adapter.patchRom(rom.buffer,map.id,tiles));
 assert.equal(rom[map.offset],0xaa);
 assert.equal(patched[map.offset],0x55);
 assert.equal(patched[map.offset+449],0x55);
 assert.equal(patched[map.offset-1],0xaa);
 assert.equal(patched[map.offset+450],0xaa);
});

test('rejects truncated ROMs and invalid tile values or dimensions',()=>{
 assert.throws(()=>adapter.readRom(new ArrayBuffer(100),'brecconary'),/too small/);
 assert.throws(()=>adapter.encode([16],{width:1,height:1}),/0 to 15/);
 assert.throws(()=>adapter.encode([1],{width:2,height:1}),/Expected 2/);
});

test('round-trips standalone map JSON with dimension checks',()=>{
 const map=adapter.getMap('rock-mountain-b2');
 const tiles=new Uint8Array(map.width*map.height);tiles[0]=15;tiles[1]=8;
 const exported=adapter.exportMap(map.id,tiles);
 const imported=adapter.importMap(JSON.stringify(exported));
 assert.deepEqual(Array.from(imported.slice(0,2)),[15,8]);
 assert.throws(()=>adapter.importMap({map:{id:map.id,width:10,height:10,tiles:[]}}),/dimensions/);
});
