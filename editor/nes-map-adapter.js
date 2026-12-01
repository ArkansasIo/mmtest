/* Dragon Warrior NES map adapter.
 * Offsets and map dimensions are derived from the imported Town & Dungeon editor.
 * The upstream C# reader contains a Rock Mountain B2 read-length inconsistency;
 * this adapter uses the documented 14x12 dimensions (84 bytes), not its 98-byte read.
 * This edits copies in-browser and never writes the selected source file in place.
 */
(function(root){
'use strict';
const maps=[
{id:'brecconary',name:'Brecconary',kind:'town',width:30,height:30,offset:0x726,tileset:'town'},
{id:'cantlin',name:'Cantlin',kind:'town',width:30,height:30,offset:0x8E8,tileset:'town'},
{id:'charlock-b1',name:'Charlock Castle — B1',kind:'dungeon',width:20,height:20,offset:0xDCA,tileset:'dungeon'},
{id:'charlock-b2',name:'Charlock Castle — B2',kind:'dungeon',width:10,height:10,offset:0xE92,tileset:'dungeon'},
{id:'charlock-b3',name:'Charlock Castle — B3',kind:'dungeon',width:10,height:10,offset:0xEC4,tileset:'dungeon'},
{id:'charlock-b4',name:'Charlock Castle — B4',kind:'dungeon',width:10,height:10,offset:0xEF6,tileset:'dungeon'},
{id:'charlock-b5',name:'Charlock Castle — B5',kind:'dungeon',width:10,height:10,offset:0xF28,tileset:'dungeon'},
{id:'charlock-b6',name:'Charlock Castle — B6',kind:'dungeon',width:10,height:10,offset:0xF5A,tileset:'dungeon'},
{id:'charlock-b7',name:'Charlock Castle — B7',kind:'dungeon',width:30,height:30,offset:0x444,tileset:'dungeon'},
{id:'charlock-f1',name:'Charlock Castle — F1',kind:'dungeon',width:20,height:20,offset:0xC0,tileset:'dungeon'},
{id:'erdrick-cave-b1',name:"Erdrick's Cave — B1",kind:'dungeon',width:10,height:10,offset:0x12C0,tileset:'dungeon'},
{id:'erdrick-cave-b2',name:"Erdrick's Cave — B2",kind:'dungeon',width:10,height:10,offset:0x12F2,tileset:'dungeon'},
{id:'garinham',name:'Garinham',kind:'town',width:20,height:20,offset:0xAAA,tileset:'town'},
{id:'garinham-grave-b1',name:"Garinham's Grave — B1",kind:'dungeon',width:20,height:20,offset:0x10AA,tileset:'dungeon'},
{id:'garinham-grave-b2',name:"Garinham's Grave — B2",kind:'dungeon',width:14,height:12,offset:0x126C,tileset:'dungeon'},
{id:'garinham-grave-b3',name:"Garinham's Grave — B3",kind:'dungeon',width:20,height:20,offset:0x1172,tileset:'dungeon'},
{id:'garinham-grave-b4',name:"Garinham's Grave — B4",kind:'dungeon',width:10,height:10,offset:0x123A,tileset:'dungeon'},
{id:'hauksness',name:'Hauksness Ruins',kind:'town',width:20,height:20,offset:0x188,tileset:'town'},
{id:'kol',name:'Kol',kind:'town',width:24,height:24,offset:0x606,tileset:'town'},
{id:'rain-shrine',name:'Rain Shrine',kind:'dungeon',width:10,height:10,offset:0xD66,tileset:'dungeon'},
{id:'rainbow-shrine',name:'Rainbow Shrine',kind:'dungeon',width:10,height:10,offset:0xD98,tileset:'dungeon'},
{id:'rimuldar',name:'Rimuldar',kind:'town',width:30,height:30,offset:0xB72,tileset:'town'},
{id:'rock-mountain-b1',name:'Rock Mountain Cave — B1',kind:'dungeon',width:14,height:14,offset:0xFE6,tileset:'dungeon'},
{id:'rock-mountain-b2',name:'Rock Mountain Cave — B2',kind:'dungeon',width:14,height:12,offset:0x1048,tileset:'dungeon'},
{id:'swamp-cave',name:'Swamp Cave',kind:'dungeon',width:6,height:30,offset:0xF8C,tileset:'dungeon'},
{id:'tantegel-castle',name:'Tantegel Castle',kind:'town',width:30,height:30,offset:0x250,tileset:'town'},
{id:'tantegel-sunlight-shrine',name:'Tantegel Castle — Sunlight Shrine',kind:'dungeon',width:10,height:10,offset:0xD34,tileset:'dungeon'},
{id:'tantegel-throne-room',name:'Tantegel Castle — Throne Room',kind:'dungeon',width:10,height:10,offset:0x412,tileset:'dungeon'}
];
const tileNames={town:['Grass','Desert','Water','Treasure Chest','Solid Wall','Stairs Up','Red Brick Floor','Stairs Down','Forest','Poison Swamp','Barrier','Locked Door','Weapon Shop Sign','Inn Sign','Bridge','Desk'],dungeon:['Cracked Stone Wall','Stairs Up','Red Brick Floor','Stairs Down','Treasure Chest','Locked Door','Princess Gwaelin','Black Wall','Alt Tile 8','Alt Tile 9','Alt Tile A','Alt Tile B','Alt Tile C','Alt Tile D','Alt Tile E','Alt Tile F']};
function getMap(id){const m=maps.find(x=>x.id===id);if(!m)throw new Error('Unknown map: '+id);return m}
function decode(bytes,map){const m=typeof map==='string'?getMap(map):map;const count=m.width*m.height,needed=Math.ceil(count/2);if(bytes.length<needed)throw new Error('Map data is truncated: expected '+needed+' bytes, received '+bytes.length);const out=new Uint8Array(count);for(let i=0;i<count;i++){const b=bytes[i>>1];out[i]=(i&1)?(b&15):(b>>4)}return out}
function encode(tiles,map){const m=typeof map==='string'?getMap(map):map,count=m.width*m.height;if(tiles.length!==count)throw new Error('Expected '+count+' tile values, received '+tiles.length);const out=new Uint8Array(Math.ceil(count/2));for(let i=0;i<count;i++){const v=Number(tiles[i]);if(!Number.isInteger(v)||v<0||v>15)throw new Error('Tile '+i+' must be an integer from 0 to 15');if(i&1)out[i>>1]|=v;else out[i>>1]=v<<4}return out}
function readRom(buffer,mapId){const m=getMap(mapId),view=new Uint8Array(buffer),size=Math.ceil(m.width*m.height/2);if(m.offset+size>view.length)throw new Error('Selected file is too small for '+m.name+' at source offset 0x'+m.offset.toString(16).toUpperCase()+'. Confirm this is the expected Dragon Warrior ROM revision.');return decode(view.subarray(m.offset,m.offset+size),m)}
function patchRom(buffer,mapId,tiles){const m=getMap(mapId),source=new Uint8Array(buffer),patch=encode(tiles,m);if(m.offset+patch.length>source.length)throw new Error('Selected file is too small for this map region.');const copy=source.slice();copy.set(patch,m.offset);return copy.buffer}
function exportMap(mapId,tiles){const m=getMap(mapId);return {format:'dw-nes-map-v1',source:'DragonWarriorTownAndDungeonEditor',map:{id:m.id,name:m.name,kind:m.kind,width:m.width,height:m.height,tiles:Array.from(tiles)}}}
function importMap(json,mapId){const obj=typeof json==='string'?JSON.parse(json):json;if(!obj||!obj.map||!Array.isArray(obj.map.tiles))throw new Error('Invalid map JSON: expected map.tiles array');const m=getMap(mapId||obj.map.id);if(obj.map.width!==m.width||obj.map.height!==m.height)throw new Error('Map dimensions do not match '+m.name);encode(obj.map.tiles,m);return Uint8Array.from(obj.map.tiles)}
root.DWNESMapAdapter={maps,tileNames,getMap,decode,encode,readRom,patchRom,exportMap,importMap};
})(typeof window!=='undefined'?window:globalThis);
