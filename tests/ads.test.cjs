const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('ad-placement.js','utf8');
function simulate({choice='yes', enabled=true, width=1200, placement='responsive', ready='loading', broken=false}={}) {
 const slot={hidden:true,style:{}};
 let written='';
 const ctx={window:{WordMakerAds:{adsterra:enabled}},sessionStorage:{getItem(){if(broken)throw Error('blocked');return choice}},document:{
 currentScript:{dataset:{placement},closest:()=>slot},readyState:ready,documentElement:{clientWidth:width},write(s){written+=s}
 }};
 vm.runInNewContext(source,ctx);
 return {slot,written};
}
for(const [width,placement,key,w,h] of [[1200,'responsive','5d0469228e18866065a8b9802b9a8177',728,90],[375,'responsive','107b71a15397cdfc33209eb65f6ae1a9',320,50],[375,'footer','0d4391a1d27a31dbf98a8f4e6eba0794',300,250]]){
 const r=simulate({width,placement});
 assert.equal(r.slot.hidden,false);
 assert.match(r.written,new RegExp('bauval.org/22/'+key));
 assert.match(r.written,new RegExp('"width":'+w));
 assert.match(r.written,new RegExp('"height":'+h));
 assert.match(r.written, /<script>atOptions = .*;<\/script><script data-cfasync="false" src="https:\/\/bauval.org\/22\//);
 assert.equal((r.written.match(/https:\/\/bauval\.org/g)||[]).length,1);
}
for(const opts of [{choice:null},{enabled:false},{width:320},{broken:true},{ready:'complete'},{placement:'unexpected'}]){
 const r=simulate(opts);assert.equal(r.slot.hidden,true);assert.equal(r.written,'');
}
const controls=fs.readFileSync('ads.js','utf8');
function testControls(initial){
 let choice=initial,reloads=0;
 const els=Object.fromEntries(['adsterra-consent','adsterra-allow','adsterra-stop','adsterra-status'].map(k=>[k,{hidden:true}]));
 vm.runInNewContext(controls,{window:{WordMakerAds:{adsterra:true}},document:{getElementById:k=>els[k]},sessionStorage:{getItem:()=>choice,setItem:(k,v)=>choice=v,removeItem:()=>choice=null},location:{reload:()=>reloads++}});
 assert.equal(els['adsterra-consent'].hidden,false);
 assert.equal(els['adsterra-allow'].hidden,initial==='yes');
 assert.equal(els['adsterra-stop'].hidden,initial!=='yes');
 els[initial==='yes'?'adsterra-stop':'adsterra-allow'].onclick();
 assert.equal(choice,initial==='yes'?null:'yes');assert.equal(reloads,1);
}
testControls(null);testControls('yes');
assert(!/bauval|ad-placement|ad-config|ads\.js|googlesyndication/.test(fs.readFileSync('editor.html','utf8')));
console.log('Ad placement and consent tests passed (no network requests).');
