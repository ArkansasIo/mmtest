const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..','projects','dragon-warrior-compatibility-lab');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('compatibility lab project has complete source tree and valid project manifest',()=>{
 const project=JSON.parse(read('project.json'));
 assert.equal(project.id,'dragon-warrior-compatibility-lab');
 for(const p of ['index.html','README.md','src/main.js','src/compat-tests.js','scenes/overworld.json','scenes/town.json','scenes/cave.json','data/characters.json','data/items.json','data/spells.json','data/monsters.json','data/shops.json','data/dialogue.json','data/encounters.json','assets/README.md'])assert.ok(fs.existsSync(path.join(root,p)),p+' missing');
 assert.equal(project.startupScene,'scenes/overworld.json');
});
test('sample maps and game data have consistent dimensions and references',()=>{
 const map=JSON.parse(read('scenes/overworld.json')),items=JSON.parse(read('data/items.json')),monsters=JSON.parse(read('data/monsters.json')),shops=JSON.parse(read('data/shops.json')),zones=JSON.parse(read('data/encounters.json'));
 assert.equal(map.layers.find(x=>x.name==='Ground').data.length,map.width*map.height);
 assert.equal(map.layers.find(x=>x.name==='Collision').data.length,map.width*map.height);
 const itemIds=new Set(items.items.map(x=>x.id)),monsterIds=new Set(monsters.monsters.map(x=>x.id));
 assert.ok(shops.shops[0].inventory.every(x=>itemIds.has(x.itemId)));
 assert.ok(zones.zones[0].encounters.every(x=>monsterIds.has(x.monsterId)));
});
test('game bootstrap and in-project compatibility runner are syntactically valid',()=>{
 new vm.Script(read('src/main.js'));new vm.Script(read('src/compat-tests.js'));
 const html=read('index.html');for(const p of ['../../engine/runtime.js','../../engine/environment-runtime.js','./src/compat-tests.js','./src/main.js'])assert.ok(html.includes(p));
});
test('project explicitly uses original studio assets and does not vendor upstream game art',()=>{
 const manifest=JSON.parse(read('project.json'));
 assert.match(manifest.sourceAttribution.gameLicense,/No repository license declaration/);
 assert.match(read('assets/README.md'),/does not vendor DragonWarriorJS/);
 assert.ok(fs.existsSync(path.join(__dirname,'..','assets','original-rpg-sprite-atlas.svg')));
});

test('all shared 2D runtime subsystems execute in a headless compatibility smoke test',async()=>{
 const runtime=fs.readFileSync(path.join(__dirname,'..','engine','runtime.js'),'utf8');
 const envSource=fs.readFileSync(path.join(__dirname,'..','engine','environment-runtime.js'),'utf8');
 const scriptSource=fs.readFileSync(path.join(__dirname,'..','engine','script-runtime.js'),'utf8');
 const dndSource=fs.readFileSync(path.join(__dirname,'..','engine','dnd5e-rules.js'),'utf8');
 const listeners={};let rafCallback=null,rafId=0,draws=0;
 const ctx={fillRect(){draws++},save(){},restore(){},translate(){},scale(){},rotate(){}};
 const window={addEventListener:(n,fn)=>listeners[n]=fn,navigator:{getGamepads:()=>[]},DWProjectSettings:{get:()=>({input:{}}),applyRenderer:()=>{}}};
 const sandbox={window,Image:class{set src(v){this.onload?.()}},performance:{now:()=>100},requestAnimationFrame:fn=>(rafCallback=fn,++rafId),cancelAnimationFrame:()=>{},console,Math,Number,String,Object,Array,Map,Set,Promise,Error,TypeError,Date,JSON,Uint8Array};
 vm.runInNewContext(runtime,sandbox);vm.runInNewContext(envSource,sandbox);vm.runInNewContext(scriptSource,sandbox);vm.runInNewContext(dndSource,sandbox);
 const E=window.DWEngine;assert.ok(E.Vector2&&E.Entity2D&&E.Scene2D&&E.Camera2D&&E.CollisionWorld&&E.TileMap&&E.Animation2D&&E.Input2D&&E.AssetStore&&E.Renderer2D&&E.EngineLoop&&E.Environment2D&&E.ScriptComponent);
 const v=new E.Vector2(2,3).add(new E.Vector2(1,4));assert.equal(v.x,3);assert.equal(v.y,7);
 const scene=new E.Scene2D('test'),entity=new E.Entity2D({id:'hero',x:1,y:2});let ticks=0;entity.addComponent({update(){ticks++}});scene.add(entity);scene.update(.016);assert.equal(ticks,1);
 const camera=new E.Camera2D(320,240);const point=new E.Vector2(30,40);assert.ok(Math.abs(camera.screenToWorld(camera.worldToScreen(point)).x-30)<.001);
 assert.ok(new E.AABB(0,0,8,8).intersects(new E.AABB(4,4,8,8)));
 const wall=new E.Entity2D({id:'wall',x:10,y:0,width:8,height:20}),world=new E.CollisionWorld();world.add(wall);const moving=new E.Entity2D({id:'moving',x:0,y:0,width:8,height:8});assert.equal(world.move(moving,5,0).dx,0);
 const map=new E.TileMap(2,2,16),layer=map.addLayer();map.set(layer,1,1,3);assert.equal(E.TileMap.fromJSON(map.toJSON()).get(layer,1,1),3);
 const anim=new E.Animation2D([0,1],10);anim.play();anim.update(.11);assert.equal(anim.current,1);
 const keys={};const target={navigator:{getGamepads:()=>[]},addEventListener:(n,fn)=>keys[n]=fn};const input=new E.Input2D(target);keys.keydown({key:'enter'});assert.ok(input.down('enter'));
 const assets=new E.AssetStore();await assets.loadImage('sample','sample.svg');assert.ok(assets.image('sample'));
 const renderer=new E.Renderer2D({width:100,height:100,getContext:()=>ctx});renderer.drawScene(scene);assert.ok(draws>=2);
 const loop=new E.EngineLoop(scene,renderer);loop.start();rafCallback(116);assert.ok(ticks>=2);loop.stop();
 const environment=new E.Environment2D({events:[{id:'gate',pages:[{commands:[{type:'message',text:'Open'}]}]}]});assert.ok(environment.interact('gate'));assert.equal(environment.messages[0],'Open');
 assert.ok(window.DWScript&&window.DW5eRules);
 const script=window.DWScript.run('let power = 2; function strike(x) { return x * 3; } print(strike(power));');assert.equal(script.output[0],'6');
 const hero=window.DW5eRules.createCharacter({name:'Wayfarer',classId:'fighter',abilities:{str:16,con:14,dex:12}}),foe={id:'foe',hp:20,maxHp:20,level:1,speed:30,abilities:{dex:10},armor:{base:10}};
 const hit=window.DW5eRules.attack(hero,foe,{damage:'1d6+2',rng:()=>.99});assert.ok(hit.hit);assert.ok(hit.damage.amount>0);window.DW5eRules.applyDamage(foe,hit.damage.amount,hit.damage.type);assert.ok(foe.hp<20);
 const battle=new window.DW5eRules.CombatEncounter([hero,foe],{rng:()=>.5});battle.start();assert.ok(battle.current);assert.equal(battle.spend('action'),true);
});
test('DragonWarriorJS local importer recognizes Tiled layers and data file families',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','editor','dragonwarrior-adapter.js'),'utf8');
 const local={getItem:()=>null,setItem:()=>{}},window={dispatchEvent(){}};class CustomEvent{constructor(type){this.type=type}}const sandbox={window,CustomEvent,localStorage:local,document:{querySelector:()=>null},console,Date,Math,Promise,Error,Array,Object,String,Number,JSON,RegExp};
 vm.runInNewContext(source,sandbox);
 const api=window.DWDragonWarriorAdapter;
 const tiled={name:'Greenfield',width:2,height:2,tilewidth:16,tileheight:16,layers:[{name:'tileLayer',type:'tilelayer',width:2,height:2,data:[1,2,3,4]},{name:'collisionLayer',type:'tilelayer',width:2,height:2,data:[0,1,0,0]},{name:'warpLayer',type:'objectgroup',objects:[{id:1,type:'warp',x:16,y:16,properties:[{name:'map',value:'town'}]}]},{name:'enemyTerritoryLayer',type:'tilelayer',width:2,height:2,data:[0,0,1,1]}]};
 const map=api.normalizeMap('maps/overworld.json',tiled);assert.equal(map.layers.length,4);assert.equal(map.collision[1],1);assert.equal(map.enemyTerritory[3],1);assert.equal(map.objects[0].type,'warp');
 assert.equal(api.detect('equipment.json',{equipment:[]}).kind,'items');
 assert.equal(api.detect('enemies.json',{enemies:[]}).kind,'monsters');
 assert.equal(api.detect('enemyTerritories.json',{territories:[]}).kind,'monsterZones');
 assert.equal(api.detect('enemyAtlas.json',{}).kind,'assetMetadata');
});
test('Dragon Warrior text editor port exposes all source editor banks',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','editor','dragonwarrior-text-editor.js'),'utf8');
 assert.doesNotThrow(()=>new vm.Script(source));
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 for(const key of ['NPC Dialogue','Dialogue Editor 1','Dialogue Editor 9','Menus & Commands','Title Screens','Item Text','Equipment Text','Spell Text','Monster Messages','Ending & Credits','Control tokens'])assert.ok(source.includes(key),key+' missing');
 assert.ok(html.includes('./editor/dragonwarrior-text-editor.js'));
});

test('main editor exposes one-click loader for the compatibility project',()=>{
 const editor=fs.readFileSync(path.join(__dirname,'..','editor','editor.js'),'utf8');
 const loader=fs.readFileSync(path.join(__dirname,'..','editor','dragonwarrior-project-loader.js'),'utf8');
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 assert.ok(editor.includes('DWStudio.loadProject'));
 assert.doesNotThrow(()=>new vm.Script(loader));
 assert.ok(loader.includes('scenes/overworld.json'));
 assert.ok(loader.includes('data/encounters.json'));
 assert.ok(html.includes('./editor/dragonwarrior-project-loader.js'));
});
