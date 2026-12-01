/* Dragon Warrior Studio: validated project configuration and runtime settings. */
(()=>{'use strict';
const KEY='dw-project-settings-v1';
const DEFAULTS={
 general:{projectName:'Dragon Warrior',version:'1.0.0',description:'',author:'',locale:'en-CA',startScene:'Overworld'},
 display:{width:960,height:640,scaleMode:'fit',fullscreen:false,vsync:true,pixelArt:true,clearColor:'#18212c',showFps:false},
 renderer:{antialias:false,shadows:true,lighting:true,particles:true,animationFps:12},
 physics:{gravityX:0,gravityY:980,fixedTimestep:1/60,maxFrameDelta:0.05,collisionEnabled:true},
 input:{keyboard:true,gamepad:true,touch:true,deadzone:0.18,bindings:{up:'w',down:'s',left:'a',right:'d',confirm:'enter',cancel:'escape',menu:'tab',interact:'e'}},
 audio:{enabled:true,master:1,music:0.8,effects:1,ui:0.8,muteOnBlur:true},
 gameplay:{difficulty:'normal',autosave:true,autosaveMinutes:5,startingLives:3,language:'en',pauseOnBlur:true},
 accessibility:{subtitles:true,screenShake:true,flashingEffects:false,textScale:1,highContrast:false,colorblindMode:'off'},
 platform:{target:'web',orientation:'landscape',controllerProfile:'standard',safeArea:true,offlineSupport:true},
 network:{mode:'offline',endpoint:'',region:'auto',maxPlayers:4},
 build:{output:'dist',minify:true,sourceMaps:false,includeDebug:false,versionLabel:'release'}
};
const clone=o=>JSON.parse(JSON.stringify(o));
function merge(base,patch){const out=clone(base);if(!patch||typeof patch!=='object'||Array.isArray(patch))return out;for(const [k,v] of Object.entries(patch)){if(v&&typeof v==='object'&&!Array.isArray(v)&&out[k]&&typeof out[k]==='object')out[k]=merge(out[k],v);else if(k in out)out[k]=v}return out}
function validate(input){const s=merge(DEFAULTS,input),errors=[],warnings=[];
const num=(path,min,max)=>{const [a,b]=path.split('.'),v=s[a][b];if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)errors.push(path+' must be between '+min+' and '+max)};
num('display.width',320,7680);num('display.height',240,4320);num('renderer.animationFps',1,120);num('physics.fixedTimestep',0.001,0.1);num('physics.maxFrameDelta',0.01,0.25);num('input.deadzone',0,0.95);num('audio.master',0,1);num('audio.music',0,1);num('audio.effects',0,1);num('audio.ui',0,1);num('gameplay.autosaveMinutes',1,120);num('accessibility.textScale',0.5,3);num('network.maxPlayers',1,256);
for(const [k,v] of Object.entries(s.input.bindings)){if(typeof v!=='string'||!v.trim())errors.push('input.bindings.'+k+' must be a non-empty key')}
if(!['web','desktop','mobile','console'].includes(s.platform.target))errors.push('platform.target is unsupported');
if(!['offline','hosted','dedicated'].includes(s.network.mode))errors.push('network.mode is unsupported');
if(s.network.mode!=='offline'&&!s.network.endpoint.trim())warnings.push('A network endpoint is required before online sessions can connect');
if(s.display.fullscreen&&s.platform.target==='web')warnings.push('Browser fullscreen requires a user gesture at runtime');
return {valid:errors.length===0,errors,warnings,settings:s}}
function load(){try{return merge(DEFAULTS,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return clone(DEFAULTS)}}
let current=load();
function save(next=current){const result=validate(next);if(!result.valid)throw new Error(result.errors.join('; '));current=result.settings;try{localStorage.setItem(KEY,JSON.stringify(current))}catch(e){throw new Error('Could not save project settings: '+e.message)}return clone(current)}
function reset(){current=clone(DEFAULTS);try{localStorage.setItem(KEY,JSON.stringify(current))}catch{}return clone(current)}
function importJSON(json){const parsed=typeof json==='string'?JSON.parse(json):json;const candidate=parsed.projectSettings||parsed.settings||parsed;const result=validate(candidate);if(!result.valid)throw new Error(result.errors.join('; '));return save(result.settings)}
function exportJSON(){return JSON.stringify({schemaVersion:1,projectSettings:current},null,2)}
function applyRenderer(renderer){if(!renderer)return renderer;const d=current.display;renderer.canvas.width=d.width;renderer.canvas.height=d.height;renderer.camera.viewport.x=d.width;renderer.camera.viewport.y=d.height;renderer.clearColor=d.clearColor;return renderer}
function get(){return clone(current)}
window.DWProjectSettings={defaults:()=>clone(DEFAULTS),get,save,reset,validate,importJSON,exportJSON,applyRenderer,storageKey:KEY};
})();
