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
