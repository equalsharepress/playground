/* Run with node tools/test-preferences.js; settings must not touch progress. */
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../preferences.js','utf8');
const modeSource=fs.readFileSync(__dirname+'/../mode.js','utf8');
const key='daily-meow:preferences:v1',progressKey='daily-meow:launch-2026';
function boot(store,darkMode=false,blocked=false,diagnostic=false){
 const dataset={},meta={},writes=[],mql={matches:darkMode,addEventListener:(event,cb)=>{assert.equal(event,'change');mql.listener=cb}};
 const ctx={URL,window:{location:{href:'https://example.com/daily-meow/'+(diagnostic?'?mode=diagnostic':'')},matchMedia:(q)=>{assert.equal(q,'(prefers-color-scheme: dark)');return mql}},document:{documentElement:{dataset},querySelector:s=>({setAttribute:(k,v)=>{meta[k]=v}})},localStorage:{
   getItem:k=>{if(blocked)throw Error('blocked');return store[k]||null},
   setItem:(k,v)=>{if(blocked)throw Error('blocked');writes.push(k);store[k]=v}
 }};
 vm.runInNewContext(modeSource,ctx);
 vm.runInNewContext(source,ctx);
 return {dataset,meta,writes,mql,prefs:ctx.window.MEOW_PREFS};
}
const store={[progressKey]:'unchanged progress'};
let a=boot(store,true);
assert.equal(a.dataset.theme,'light');assert.equal(a.dataset.caseText,'standard');
a.prefs.set('text','extra-large');a.prefs.set('appearance','night');
assert.equal(a.dataset.caseText,'extra-large');assert.equal(a.dataset.theme,'night');
assert.equal(a.meta.content,'#242824');
assert.equal(store[progressKey],'unchanged progress');assert(a.writes.every(k=>k===key));
a=boot(store);
assert.equal(a.dataset.caseText,'extra-large');assert.equal(a.dataset.theme,'night');
a.prefs.set('appearance','device');assert.equal(a.dataset.theme,'light');
a.mql.matches=true;a.mql.listener();assert.equal(a.dataset.theme,'night');
a.prefs.set('appearance','light');a.mql.listener();assert.equal(a.dataset.theme,'light');
a.prefs.set('text','unknown');assert.equal(a.dataset.caseText,'extra-large');
a=boot({[key]:'{"text":"bad","appearance":"bad"}'});
assert.equal(a.dataset.theme,'light');assert.equal(a.dataset.caseText,'standard');
a=boot({[key]:'not json'},false);
assert.equal(a.dataset.theme,'light');
a=boot({},false,true);a.prefs.set('appearance','night');assert.equal(a.dataset.theme,'night');
const normalPref=store[key];a=boot(store,false,false,true);
a.prefs.set('text','large');a.prefs.set('appearance','night');
assert.equal(store[key],normalPref);assert.equal(a.dataset.caseText,'large');assert.equal(a.dataset.theme,'night');
assert.equal(a.writes.length,2);assert(a.writes.every(k=>k==='daily-meow:diagnostic:preferences:v1'));
assert.equal(boot(store,false,false,true).dataset.theme,'night');
assert.equal(boot(store).dataset.theme,'light');
console.log('Display preference defaults, persistence, OS updates, invalid storage, and progress isolation verified.');
