/* Dependency-free test of the live welcome controller with shared browser-like
 * storage and minimal dialog/element doubles. Real layout is tested separately. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../welcome.js','utf8');
const key='daily-meow:christmas-welcome:2026',day='2026-12-25';
function boot(diagnostic,storage,blocked=false){
 const events={},elements={};
 for(const id of ['christmasWelcome','welcomeTitle','welcomeArt','welcomeContinue']){
  elements[id]={
   events:{},dataset:{src:'assets/christmas-editors.webp'},open:false,
   showModal(){this.open=true},close(){this.open=false},focus(){},
   getAttribute(k){return this[k]||null},addEventListener(k,f){this.events[k]=f}
  };
 }
 const ctx={window:{MEOW_MODE:{diagnostic}},document:{getElementById:id=>elements[id]},
  localStorage:{getItem:k=>{if(blocked)throw Error('blocked');return storage[k]||null},
   setItem:(k,v)=>{if(blocked)throw Error('blocked');storage[k]=v;events[k]=v}}
 };
 vm.runInNewContext(source,ctx);
 return {w:ctx.window.MEOW_WELCOME,dialog:elements.christmasWelcome,art:elements.welcomeArt,
  button:elements.welcomeContinue,writes:events};
}
const storage={'daily-meow:launch-2026':'preserve progress','daily-meow:preferences:v1':'preserve preferences'};
const before={...storage};
for(const date of ['2026-12-24','2026-12-26','2027-12-25']){
 const page=boot(false,storage);assert.equal(page.w.showIfDue(date),false);assert(!page.dialog.open);assert(!page.art.src);assert(!page.w.preview());
}
const diag=boot(true,storage);
assert.equal(diag.w.showIfDue(day),false);assert(diag.w.preview());assert(diag.dialog.open);
assert.equal(diag.button.textContent,'Return to test edition →');
diag.button.events.click();assert(!diag.dialog.open);assert.deepEqual(storage,before);
assert(diag.w.preview());diag.dialog.events.cancel({preventDefault(){}});assert.deepEqual(storage,before);
const real=boot(false,storage);
assert(real.w.showIfDue(day));assert(real.dialog.open);assert(real.art.src);assert(!real.w.showIfDue(day));assert(!storage[key]);
real.button.events.click();assert(!real.dialog.open);assert.deepEqual(storage,{...before,[key]:'seen'});
assert(!real.w.showIfDue(day));assert(!boot(false,storage).w.showIfDue(day));
assert(boot(true,storage).w.preview());
const blocked=boot(false,{},true);
assert(blocked.w.showIfDue(day));blocked.dialog.events.cancel({preventDefault(){}});assert(!blocked.dialog.open);assert(!blocked.w.showIfDue(day));
assert.deepEqual(Object.keys(real.writes),[key]);assert.deepEqual(diag.writes,{});
console.log('Christmas date gate, one-time dismissal, no premature image load, diagnostic replay isolation, and storage failure fallback verified.');
