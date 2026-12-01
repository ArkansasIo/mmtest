/* Dragon Warrior source adapter: imports authorized local maps/data and loads user-owned image assets. */
(()=>{'use strict';
const catalogKey='dw-dragonwarrior-assets-v2',mapKey='dw-dragonwarrior-maps-v1';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback))}catch{return fallback}};
const write=(key,value)=>{localStorage.setItem(key,JSON.stringify(value));return value};
function notifyAssets(){if(typeof CustomEvent==='function'&&window.dispatchEvent)window.dispatchEvent(new CustomEvent('dw-assets-updated'))}
function normalizeMap(file,obj){
 const width=Number(obj.width||obj.map?.width)||0,height=Number(obj.height||obj.map?.height)||0;
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>1000000)throw Error('Map width and height must be positive integers (maximum 1,000,000 tiles).');
 const raw=obj.layers||obj.map?.layers||[];
 const layers=raw.map((layer,i)=>{
  const common={id:layer.id??i+1,name:layer.name||'Layer '+(i+1),type:layer.type||'tilelayer',visible:layer.visible!==false,opacity:Number(layer.opacity??1)};
  if(common.type==='objectgroup')return {...common,objects:(layer.objects||[]).map(o=>({...o,properties:Array.isArray(o.properties)?o.properties:Object.entries(o.properties||{}).map(([name,value])=>({name,value}))}))};
  if(!Array.isArray(layer.data))return {...common,data:[]};
  const lw=Number(layer.width)||width,lh=Number(layer.height)||height;
  if(layer.data.length!==lw*lh)throw Error('Layer "'+common.name+'" has '+layer.data.length+' cells; expected '+(lw*lh)+'.');
  return {...common,width:lw,height:lh,data:layer.data.map(v=>Number(v)||0)};
 });
 const objects=layers.filter(x=>x.type==='objectgroup').flatMap(x=>x.objects||[]),collision=layers.find(x=>/collision/i.test(x.name)),territory=layers.find(x=>/enemy.?territory|monster.?zone/i.test(x.name));
 return {id:'dwjs-'+String(file).split('/').pop().split('.').slice(0,-1).join('.').toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:obj.name||file,kind:/cave|dungeon|castle/i.test(file)?'dungeon':'overworld',source:'DragonWarriorJS authorized local import',width,height,tileWidth:Number(obj.tilewidth||obj.tileSize)||16,tileHeight:Number(obj.tileheight||obj.tileSize)||16,orientation:obj.orientation||'orthogonal',layers,objects,collision:collision?.data||[],enemyTerritory:territory?.data||[],tilesets:obj.tilesets||[],properties:obj.properties||[],logicFile:obj.logicFile||null,backgroundColor:obj.backgroundcolor||obj.backgroundColor||null};
}
function detect(file,obj){
 const n=file.toLowerCase();
 if(n.includes('territor')||n.includes('zone'))return {kind:'monsterZones',value:Array.isArray(obj)?obj:(obj.territories||obj.zones||Object.values(obj))};
 if(n.includes('map')||n.includes('overworld')||n.includes('cave')||n.includes('castle')||n.includes('tiled')||Array.isArray(obj.layers))return {kind:'maps',value:normalizeMap(file,obj)};
 if(n.includes('equipment')||n.includes('item'))return {kind:'items',value:Array.isArray(obj)?obj:(obj.equipment||obj.items||Object.values(obj))};
 if(n.includes('shop'))return {kind:'shops',value:Array.isArray(obj)?obj:(obj.shops||Object.values(obj))};
 if(n.includes('chest')||n.includes('treasure'))return {kind:'chests',value:Array.isArray(obj)?obj:(obj.chests||obj.treasures||Object.values(obj))};
 if(n.includes('text')||n.includes('dialog'))return {kind:'dialogues',value:Array.isArray(obj)?obj:(obj.dialogues||obj.text||Object.values(obj))};
 if(n.includes('enemyatlas')||n.includes('tileset')||n.includes('atlas'))return {kind:'assetMetadata',value:obj};
 if(n.includes('enemy')||n.includes('enemi')||n.includes('monster'))return {kind:'monsters',value:Array.isArray(obj)?obj:(obj.enemies||obj.monsters||Object.values(obj))};
 return {kind:'unknown',value:obj};
}
const blobDbName='dw-dragonwarrior-image-blobs-v1';
function openBlobDb(){return new Promise((resolve,reject)=>{if(!window.indexedDB)return resolve(null);const req=window.indexedDB.open(blobDbName,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('images'))req.result.createObjectStore('images')};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('IndexedDB unavailable'))})}
async function putBlob(id,file){const db=await openBlobDb();if(!db)return false;return new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').put(file,id);tx.oncomplete=()=>{db.close();resolve(true)};tx.onerror=()=>{db.close();reject(tx.error||Error('Could not store image blob'))}})}
async function getBlob(id){const db=await openBlobDb();if(!db)return null;return new Promise((resolve,reject)=>{const tx=db.transaction('images','readonly'),req=tx.objectStore('images').get(id);req.onsuccess=()=>{db.close();resolve(req.result||null)};req.onerror=()=>{db.close();reject(req.error)}})}
function loadAssets(){return read(catalogKey,[])}
function loadMaps(){return read(mapKey,[])}
function saveAsset(asset){const all=loadAssets().filter(x=>x.id!==asset.id);all.push(asset);write(catalogKey,all);return asset}
function getAsset(id){return loadAssets().find(x=>x.id===id)||null}
async function loadAsset(id){const asset=getAsset(id);if(!asset)return null;let src=asset.dataUrl;if(!src){const blob=await getBlob(id);if(!blob)return null;src=URL.createObjectURL(blob)}if(window.DWEngine?.AssetStore){window.DWDragonWarriorAssets=window.DWDragonWarriorAssets||new window.DWEngine.AssetStore();return window.DWDragonWarriorAssets.loadImage(id,src)}return {id,src}}
function toTileMap(map){if(!window.DWEngine?.TileMap)throw Error('DWEngine.TileMap is not loaded.');const tilemap=new window.DWEngine.TileMap(map.width,map.height,Math.max(map.tileWidth||16,map.tileHeight||16));for(const layer of map.layers.filter(x=>x.type!=='objectgroup'&&x.data?.length)){const out=tilemap.addLayer(layer.name);layer.data.forEach((tile,i)=>tilemap.set(out,i%map.width,Math.floor(i/map.width),tile));out.visible=layer.visible;out.opacity=layer.opacity}return tilemap}
function readDataURL(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error||Error('Could not read '+file.name));reader.readAsDataURL(file)})}
async function importFiles(files){
 const db=window.DWDataBridge?.load?.()||{},report={imported:[],ignored:[],assets:[],maps:[]};
 for(const file of Array.from(files||[])){
  const name=file.webkitRelativePath||file.name||'asset',base=file.name||name.split('/').pop();
  if(/\.(png|jpe?g|webp|gif|svg)$/i.test(base)){
   try{const id='dwjs-asset-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);let dataUrl=null,storage='indexeddb';try{const stored=await putBlob(id,file);if(!stored){if(file.size>1800000)throw Error('Image exceeds 1.8 MB and IndexedDB is unavailable');dataUrl=await readDataURL(file);storage='localStorage'}}catch(e){if(file.size>1800000)throw e;dataUrl=await readDataURL(file);storage='localStorage'}saveAsset({id,name:base,path:name,type:'image',mime:file.type||'application/octet-stream',size:file.size,source:'User-selected authorized local file',storage,dataUrl,importedAt:new Date().toISOString()});await loadAsset(id);report.assets.push({name,id,storage})}catch(e){report.ignored.push(name+' ('+e.message+')')}continue;
  }
  if(!/\.json$/i.test(base)){report.ignored.push(name+' (unsupported file type)');continue}
  try{const obj=JSON.parse(await file.text()),found=detect(name,obj);if(found.kind==='unknown'){report.ignored.push(name+' (unrecognized JSON)');continue}
   if(found.kind==='assetMetadata'){const meta=read('dw-dragonwarrior-asset-metadata-v1',{});meta[name]=found.value;write('dw-dragonwarrior-asset-metadata-v1',meta);report.imported.push(name+' → asset metadata');continue}
   const list=Array.isArray(found.value)?found.value:[found.value];db[found.kind]=db[found.kind]||[];db[found.kind].push(...list);
   if(found.kind==='maps'){const maps=loadMaps();maps.push(...list);write(mapKey,maps);report.maps.push(...list.map(x=>x.id))}
   report.imported.push(name+' → '+found.kind+' ('+list.length+')');
  }catch(e){report.ignored.push(name+' ('+e.message+')')}
 }
 if(window.DWDataBridge?.save)window.DWDataBridge.save(db);else localStorage.setItem('dw-canonical-game-database-v1',JSON.stringify(db));
 if(window.DWEngine)window.DWEngine.gameDatabase=db;
 window.dispatchEvent(new CustomEvent('dw-assets-updated'));
 return report;
}
function open(){
 const old=document.querySelector('#dw-dwjs-import');old?.remove();
 const box=document.createElement('section');box.id='dw-dwjs-import';box.style.cssText='position:fixed;z-index:19999;inset:8% 6%;background:#172230;color:#e3ebf7;border:1px solid #53637a;border-radius:9px;padding:18px;box-shadow:0 15px 60px #000c;overflow:auto';
 box.innerHTML='<h2 style="color:#f0c36e">DragonWarriorJS Local Source & Asset Import</h2><p style="color:#aab8ca">Select JSON maps/data and image files from a local checkout or another source you are authorized to use. Imported images are stored locally and loaded into the engine asset store. No upstream repository is downloaded by this browser tool.</p><input id="dwjs-files" type="file" multiple accept=".json,.png,.jpg,.jpeg,.webp,.gif,.svg"><label style="display:block;margin:10px 0;color:#aab8ca">Or import a full local asset/source folder: <input id="dwjs-folder" type="file" multiple webkitdirectory directory></label><p style="font-size:11px;color:#aab8ca">Maps retain tile layers, object layers, tilesets and properties. Images use IndexedDB where available; localStorage fallback is limited to 1.8 MB per file.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="dwjs-import">Import selected files</button><button id="dwjs-close">Close</button></div><h3>Imported maps</h3><div id="dwjs-maps"></div><pre id="dwjs-report" style="white-space:pre-wrap;background:#0b121b;padding:10px;min-height:80px"></pre>';
 document.body.append(box);const maps=loadMaps();box.querySelector('#dwjs-maps').textContent=maps.length?maps.map(m=>m.name+' ('+m.width+'×'+m.height+')').join(' · '):'No maps imported yet.';
 box.querySelector('#dwjs-close').onclick=()=>box.remove();box.querySelector('#dwjs-import').onclick=async()=>{const input=box.querySelector('#dwjs-files'),folder=box.querySelector('#dwjs-folder'),files=[...input.files,...folder.files];if(!files.length)return;try{const r=await importFiles(files);box.querySelector('#dwjs-report').textContent=JSON.stringify(r,null,2);box.querySelector('#dwjs-maps').textContent=loadMaps().map(m=>m.name+' ('+m.width+'×'+m.height+')').join(' · ')}catch(e){box.querySelector('#dwjs-report').textContent='Import failed: '+e.message}};
}
const bar=document.querySelector('.menubar');if(bar){const b=document.createElement('button');b.className='menu-button';b.textContent='DragonWarriorJS Import';b.onclick=open;bar.append(b)}
window.DWDragonWarriorAdapter={open,importFiles,assets:loadAssets,maps:loadMaps,getAsset,loadAsset,toTileMap,normalizeMap,detect};window.dispatchEvent(new CustomEvent('dw-assets-updated'));
})();