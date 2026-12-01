(()=>{'use strict';
const STORAGE='dw-canonical-game-database-v1';
const aliases={
 items:['items','equipment','weapons','armors','armor','itemData','equipmentData','treasures'],
 spells:['spells','magic','magics','spellData','magicData'],
 monsters:['monsters','monsterStats','monsterData','enemies'],
 monsterZones:['monsterZones','zones','monsterGroups','encounters','monsterZoneData'],
 shops:['shops','shopData','storeData'],
 chests:['chests','treasureChests','treasureChestData','treasures'],
 dialogues:['dialogues','dialogue','texts','textData','messages','npcText'],
 maps:['maps','towns','dungeons','mapData','townData','dungeonData'],
 classes:['classes','characterClasses'],species:['species','races'],backgrounds:['backgrounds'],feats:['feats'],conditions:['conditions'],equipment:['equipmentData','equipmentRecords'],skills:['skills'],arpgClasses:['arpgClasses','jobs'],currencies:['currencies'],professions:['professions'],talentTrees:['talentTrees','talents'],worldRegions:['worldRegions','regions'],dungeonsData:['dungeonsData'],raids:['raids'],factions:['factions'],quests:['quests'],attributes:['attributes'],npcs:['npcs','characters'],lootTables:['lootTables','loot'],craftingRecipes:['craftingRecipes','recipes'],achievements:['achievements']
};
const arr=x=>Array.isArray(x)?x:(x&&typeof x==='object'?Object.values(x):[]);
const pick=(o,names,fallback)=>{for(const n of names)if(o&&o[n]!==undefined&&o[n]!==null)return o[n];return fallback};
const num=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
const id=(o,i,p)=>String(pick(o,['id','ID','key','name','Name'],p+'-'+(i+1))).trim().replace(/\s+/g,'-');
const name=(o,i,p)=>String(pick(o,['name','Name','title','Title','label','text'],p+' '+(i+1)));
const base=()=>({version:2,items:[],spells:[],monsters:[],monsterZones:[],shops:[],chests:[],dialogues:[],maps:[],classes:[],species:[],backgrounds:[],feats:[],conditions:[],equipment:[],skills:[],arpgClasses:[],currencies:[],professions:[],talentTrees:[],worldRegions:[],dungeonsData:[],raids:[],factions:[],quests:[],attributes:[],npcs:[],lootTables:[],craftingRecipes:[],achievements:[]});
function mapRecord(kind,o,i){
 if(!o||typeof o!=='object')o={value:o};
 const rid=id(o,i,kind),n=name(o,i,kind);
 if(kind==='items')return {id:rid,name:n,description:String(pick(o,['description','desc','text'],'')),kind:(['weapon','armor','shield','accessory','consumable','key'].includes(String(pick(o,['kind','type','category'],'consumable')).toLowerCase())?String(pick(o,['kind','type','category'],'consumable')).toLowerCase():'consumable'),price:num(pick(o,['price','cost','gold','value'],0)),attack:num(pick(o,['attack','atk','power'],0)),defense:num(pick(o,['defense','def','armor','armour'],0)),usableInBattle:!!pick(o,['usableInBattle','battleUsable','useInBattle'],false)};
 if(kind==='spells')return {id:rid,name:n,description:String(pick(o,['description','desc','text'],'')),mpCost:num(pick(o,['mpCost','mp','cost','mana'],0)),target:(['self','ally','all-allies','enemy','all-enemies'].includes(String(pick(o,['target','targetType'],'enemy')).toLowerCase())?String(pick(o,['target','targetType'],'enemy')).toLowerCase():'enemy'),power:num(pick(o,['power','damage','heal','strength'],0)),effect:(['damage','heal','status','utility'].includes(String(pick(o,['effect','type'],'damage')).toLowerCase())?String(pick(o,['effect','type'],'damage')).toLowerCase():'damage')};
 if(kind==='monsters')return {id:rid,name:n,hp:num(pick(o,['hp','HP','health'],1),1),mp:num(pick(o,['mp','MP','mana'],0)),attack:num(pick(o,['attack','atk','ATK'],0)),defense:num(pick(o,['defense','def','DEF'],0)),agility:num(pick(o,['agility','speed','AGI'],0)),experience:num(pick(o,['experience','exp','xp'],0)),gold:num(pick(o,['gold','money','reward'],0))};
 if(kind==='monsterZones')return {id:rid,mapId:String(pick(o,['mapId','map','mapID','zoneId'],'unassigned-map')),encounters:arr(pick(o,['encounters','monsters','groups'],[])).map((e,j)=>({monsterId:String(pick(e,['monsterId','id','monster'],e)),weight:num(pick(e,['weight','rate','chance'],1)),minCount:num(pick(e,['minCount','min','count'],1)),maxCount:num(pick(e,['maxCount','max','count'],1))}))};
 if(kind==='shops')return {id:rid,name:n,inventory:arr(pick(o,['inventory','items','stock','goods'],[])).map(x=>({itemId:String(pick(x,['itemId','id','item'],x)),stock:num(pick(x,['stock','quantity','count'],-1)),priceOverride:pick(x,['priceOverride','price'],undefined)}))};
 if(kind==='chests')return {id:rid,mapId:String(pick(o,['mapId','map','mapID'],'unassigned-map')),x:num(pick(o,['x','tileX'],0)),y:num(pick(o,['y','tileY'],0)),contents:arr(pick(o,['contents','items','rewards','treasure'],[])).map(x=>({itemId:pick(x,['itemId','id','item'],undefined),gold:pick(x,['gold','money'],undefined),quantity:num(pick(x,['quantity','count'],1))})),oneTime:pick(o,['oneTime','once','singleUse'],true)!==false};
 if(kind==='maps')return {id:rid,name:n,kind:/dungeon/i.test(String(pick(o,['kind','type'],'')))?'dungeon':/town/i.test(String(pick(o,['kind','type'],'')))?'town':'overworld',tiledJsonPath:String(pick(o,['tiledJsonPath','path','file','mapFile'],'')),warps:[]};
 if(kind==='dialogues')return {npcId:String(pick(o,['npcId','id','speakerId'],rid)),startNodeId:String(pick(o,['startNodeId'],'start')),nodes:[{id:'start',text:String(pick(o,['text','dialogue','message','value'],'')),choices:[]}]};
 return o;
}
function importObject(input){
 const source=typeof input==='string'?JSON.parse(input):input;if(!source||typeof source!=='object')throw Error('Import must be a JSON object.');
 const root=source.data&&typeof source.data==='object'?source.data:source;
 const out=base(),report={imported:[],unrecognized:[],warnings:[]};
 for(const kind of Object.keys(aliases)){
  let found;for(const a of aliases[kind])if(root[a]!==undefined){found=root[a];break}
  if(found===undefined)continue;
  const values=arr(found);out[kind]=values.map((v,i)=>mapRecord(kind,v,i));report.imported.push(kind+': '+values.length);
 }
 if(!report.imported.length)report.warnings.push('No recognized data arrays were found. Expected arrays such as items, spells, monsters, shops, chests, maps or dialogues.');
 out.ruleset=root.ruleset||{};out.systems=root.systems||{};out.attribution=root.attribution||{};out.arpgProgression=root.arpgProgression||{};out.worldRegions=arr(root.world?.regions||root.worldRegions);
 const mapIds=new Set(out.maps.map(x=>x.id));const itemIds=new Set(out.items.map(x=>x.id));const monsterIds=new Set(out.monsters.map(x=>x.id));
 out.monsterZones.forEach(z=>{if(!mapIds.has(z.mapId))report.warnings.push('Monster zone '+z.id+' references map '+z.mapId+' that is not in this import.')});
 out.monsters.forEach(m=>{if(m.hp<1)report.warnings.push('Monster '+m.id+' has invalid HP; set to 1.');});
 out.shops.forEach(s=>s.inventory.forEach(x=>{if(!itemIds.has(x.itemId))report.warnings.push('Shop '+s.id+' references item '+x.itemId+' not included in this import.')}));
 report.unrecognized=Object.keys(root).filter(k=>!Object.values(aliases).some(a=>a.includes(k)));
 return {database:out,report};
}
function validate(db){
 const errors=[];for(const k of Object.keys(base()).filter(k=>k!=='version')){const seen=new Set();(db[k]||[]).forEach(r=>{const key=k==='dialogues'?r.npcId:r.id;if(!key)errors.push(k+' record is missing '+(k==='dialogues'?'npcId':'id'));else if(seen.has(key))errors.push(k+' contains duplicate identifier '+key);seen.add(key)})}
 const items=new Set((db.items||[]).map(x=>x.id)),maps=new Set((db.maps||[]).map(x=>x.id)),monsters=new Set((db.monsters||[]).map(x=>x.id));
 (db.monsters||[]).forEach(m=>{if(m.hp<1)errors.push('Monster '+m.id+' must have positive HP')});
 (db.monsterZones||[]).forEach(z=>{if(!maps.has(z.mapId))errors.push('Zone '+z.id+' references missing map '+z.mapId);z.encounters.forEach(e=>{if(!monsters.has(e.monsterId))errors.push('Zone '+z.id+' references missing monster '+e.monsterId)})});
 (db.shops||[]).forEach(s=>s.inventory.forEach(x=>{if(!items.has(x.itemId))errors.push('Shop '+s.id+' references missing item '+x.itemId)}));
 return errors;
}
function load(){try{return JSON.parse(localStorage.getItem(STORAGE)||'null')||base()}catch{return base()}}
function syncWorkbench(w){
 const previous=load();
 const input={...previous,items:w.items??w.equipment??previous.items,spells:w.spells??previous.spells,monsters:w.monsters??previous.monsters,monsterZones:w.zones??w.monsterZones??previous.monsterZones,shops:w.shops??previous.shops,chests:w.chests??previous.chests,dialogues:w.dialogue??w.dialogues??previous.dialogues,maps:w.maps??previous.maps};
 const normalized=importObject(input).database;
 if(Array.isArray(w.map)&&w.map.length){const tiles=w.map.slice(0,160).map(v=>Math.max(0,Math.min(7,num(v,0))));while(tiles.length<160)tiles.push(0);const editorMap={id:'workbench-overworld',name:'Workbench Overworld',kind:'overworld',tiledJsonPath:'',warps:[],tilemap:{width:16,height:10,tileSize:32,layerName:'Terrain',data:tiles,terrain:['Grass','Dirt','Water','Stone','Sand','Forest','Wall','Lava']}};const existing=normalized.maps.find(m=>m.id==='workbench-overworld');if(existing)Object.assign(existing,editorMap);else normalized.maps.push(editorMap)}
 localStorage.setItem(STORAGE,JSON.stringify(normalized));if(window.DWEngine)window.DWEngine.gameDatabase=normalized;return normalized;
}
function save(db){const errors=validate(db);if(errors.length)throw Error(errors.join('\\n'));localStorage.setItem(STORAGE,JSON.stringify(db));if(window.DWEngine)window.DWEngine.gameDatabase=db;return db}
async function loadSeed(url='./data/dnd5e-arpg-database.json'){const r=await fetch(url);if(!r.ok)throw Error('Database seed fetch failed: '+r.status);const seed=await r.json(),existing=load(),merged={...seed,...existing};for(const [k,v] of Object.entries(seed))if(Array.isArray(v)){const local=Array.isArray(existing[k])?existing[k]:[],ids=new Set(local.map(x=>x?.id).filter(Boolean));merged[k]=[...v.filter(x=>!ids.has(x?.id)),...local]}merged.version=Math.max(Number(seed.schemaVersion||seed.version||1),Number(existing.version||1));merged.worldRegions=seed.world?.regions||seed.worldRegions||merged.worldRegions||[];merged.arpgProgression=seed.arpgProgression||merged.arpgProgression||{};if(window.DWEngine)window.DWEngine.gameDatabase=merged;localStorage.setItem(STORAGE,JSON.stringify(merged));window.dispatchEvent(new CustomEvent('dw-database-ready',{detail:{version:merged.version}}));return merged}
function download(db){const errors=validate(db);if(errors.length)throw Error(errors.join('\n'));const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.href=u;a.download='dragon-warrior-game-database.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)}
window.DWDataBridge={importObject,validate,syncWorkbench,save,loadSeed,download,load(){try{return JSON.parse(localStorage.getItem(STORAGE)||'null')||base()}catch{return base()}},storageKey:STORAGE};
if(window.DWEngine){window.DWEngine.getGameDatabase=()=>window.DWDataBridge.load();window.DWEngine.importGameDatabase=input=>{const result=importObject(input);localStorage.setItem(STORAGE,JSON.stringify(result.database));window.DWEngine.gameDatabase=result.database;return result.report};window.DWEngine.gameDatabase=window.DWDataBridge.load();if(typeof fetch==='function')window.DWDataBridge.loadSeed().then(db=>{window.DWEngine.gameDatabase=db;window.DW5eRules?.load?.().catch(e=>console.warn('5e rules data unavailable',e))}).catch(e=>console.warn('Game database seed unavailable',e))}
})();