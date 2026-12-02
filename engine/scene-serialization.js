/* Dragon Warrior Studio: versioned scene serialization for project save/load. */
(()=>{'use strict';
const FORMAT='dw-scene',VERSION=1,MAX_ENTITIES=50000,MAX_TILES=4000000;
const finite=(v,fallback=0)=>Number.isFinite(Number(v))?Number(v):fallback;
const cloneJSON=(value,label)=>{try{return JSON.parse(JSON.stringify(value))}catch{throw new TypeError(label+' must contain JSON-safe data')}};
function serialize(scene){
 if(!scene||!Array.isArray(scene.entities)||!Array.isArray(scene.tilemaps))throw new TypeError('A valid Scene2D instance is required');
 if(scene.entities.length>MAX_ENTITIES)throw new RangeError('Scene entity limit exceeded');
 const entities=scene.entities.map(e=>{
  const t=e.transform||{},p=t.position||{},s=t.size||{};
  const scripts=(e.components||[]).filter(c=>typeof c.source==='string').map(c=>({source:c.source,enabled:c.enabled!==false}));
  return {id:String(e.id),name:String(e.name||'Entity'),position:{x:finite(p.x),y:finite(p.y)},size:{x:finite(s.x,32),y:finite(s.y,32)},rotation:finite(t.rotation),scale:{x:finite(t.scale?.x,1),y:finite(t.scale?.y,1)},color:String(e.color||'#ffffff'),layer:finite(e.layer),visible:e.visible!==false,active:e.active!==false,spriteAssetId:e.spriteAssetId??null,spriteSrc:e.spriteSrc??null,spriteFrame:e.spriteFrame?cloneJSON(e.spriteFrame,'Sprite frame'):null,animation:e.getComponent?.(window.DWEngine?.Animation2D)?.frames?{frames:cloneJSON(e.getComponent(window.DWEngine.Animation2D).frames,'Animation frames'),fps:finite(e.getComponent(window.DWEngine.Animation2D).fps,8),loop:e.getComponent(window.DWEngine.Animation2D).loop!==false}:null,scripts};
 });
 const tilemaps=scene.tilemaps.map(m=>{
  if(!Number.isInteger(m.width)||!Number.isInteger(m.height)||m.width<1||m.height<1||m.width*m.height>MAX_TILES)throw new RangeError('Invalid or oversized tilemap');
  return {width:m.width,height:m.height,tileSize:finite(m.tileSize,32),tilesetSrc:m.tilesetSrc??null,tilesetConfig:cloneJSON(m.tilesetConfig||{},'Tileset config'),layers:(m.layers||[]).map(l=>({name:String(l.name||'Layer'),tiles:Array.from(l.tiles||[]),visible:l.visible!==false,opacity:finite(l.opacity,1)}))};
 });
 return {format:FORMAT,version:VERSION,name:String(scene.name||'Scene'),entities,tilemaps,environment:scene.environment?.toJSON?cloneJSON(scene.environment.toJSON(),'Environment'):null};
}
function deserialize(data,options={}){
 if(!data||data.format!==FORMAT||data.version!==VERSION)throw new Error('Unsupported scene format or version');
 if(!Array.isArray(data.entities)||data.entities.length>MAX_ENTITIES||!Array.isArray(data.tilemaps))throw new TypeError('Invalid scene collections');
 const E=window.DWEngine;
 if(!E?.Scene2D||!E?.Entity2D||!E?.TileMap)throw new Error('DWEngine runtime must load before scene serialization');
 const scene=new E.Scene2D(String(data.name||'Scene'));
 for(const raw of data.entities){
  if(!raw||typeof raw.id!=='string'||!raw.id)throw new TypeError('Every scene entity needs a non-empty id');
  const e=new E.Entity2D({id:raw.id,name:String(raw.name||'Entity'),x:finite(raw.position?.x),y:finite(raw.position?.y),width:finite(raw.size?.x,32),height:finite(raw.size?.y,32),color:String(raw.color||'#ffffff'),layer:finite(raw.layer)});
  e.transform.rotation=finite(raw.rotation);e.transform.scale.x=finite(raw.scale?.x,1);e.transform.scale.y=finite(raw.scale?.y,1);
  e.visible=raw.visible!==false;e.active=raw.active!==false;
  if(raw.spriteAssetId!=null)e.spriteAssetId=String(raw.spriteAssetId);
  if(raw.spriteSrc!=null)e.spriteSrc=String(raw.spriteSrc);if(raw.spriteFrame&&typeof raw.spriteFrame==='object')e.spriteFrame=cloneJSON(raw.spriteFrame,'Sprite frame');if(raw.animation&&Array.isArray(raw.animation.frames)&&raw.animation.frames.length){const animation=new E.Animation2D(raw.animation.frames,finite(raw.animation.fps,8),raw.animation.loop!==false);e.addComponent(animation);if(raw.animation.playing!==false)animation.play()}
  for(const script of Array.isArray(raw.scripts)?raw.scripts:[]){
   if(typeof script.source!=='string')continue;
   if(!E.ScriptComponent)throw new Error('DWS ScriptComponent must load before restoring scripted scenes');
   const component=new E.ScriptComponent(script.source,typeof options.scriptApi==='function'?options.scriptApi(e):{});
   component.enabled=script.enabled!==false;e.addComponent(component);
  }
  scene.add(e);
 }
 for(const raw of data.tilemaps){
  if(!raw||!Number.isInteger(raw.width)||!Number.isInteger(raw.height)||raw.width<1||raw.height<1||raw.width*raw.height>MAX_TILES)throw new RangeError('Invalid or oversized tilemap');
  const map=new E.TileMap(raw.width,raw.height,finite(raw.tileSize,32));map.tilesetSrc=raw.tilesetSrc==null?null:String(raw.tilesetSrc);map.tilesetConfig={...map.tilesetConfig,...(raw.tilesetConfig||{})};
  for(const layer of raw.layers||[]){
   if(!Array.isArray(layer.tiles)||layer.tiles.length!==raw.width*raw.height)throw new TypeError('Tile layer size does not match map dimensions');
   const target=map.addLayer(String(layer.name||'Layer'));target.tiles=layer.tiles.map(v=>finite(v,-1));target.visible=layer.visible!==false;target.opacity=Math.max(0,Math.min(1,finite(layer.opacity,1)));
  }
  scene.tilemaps.push(map);
 }
 if(data.environment){
  if(!E.Environment2D)throw new Error('Environment runtime must load before restoring scene environments');
  scene.setEnvironment(new E.Environment2D(data.environment));
 }
 return scene;
}
window.DWSceneSerializer={format:FORMAT,version:VERSION,serialize,deserialize};
})();