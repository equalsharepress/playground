/* Exercise the actual mode module with shared mock browser storage, including
 * concurrent public/diagnostic tabs and migration of pre-launch previews. */
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../mode.js','utf8');
const prod='daily-meow:launch-2026',diag='daily-meow:diagnostic:progress:v1',
 prefs='daily-meow:preferences:v1',testPrefs='daily-meow:diagnostic:preferences:v1';
const base='https://equalsharepress.github.io/playground/daily-meow/';
const json=x=>JSON.parse(JSON.stringify(x));
function boot(url,store,blocked=false){
 const writes=[],ctx={URL,window:{location:{href:url}},localStorage:{
   getItem:k=>{if(blocked)throw Error('blocked');return store[k]??null},
   setItem:(k,v)=>{if(blocked)throw Error('blocked');writes.push(k);store[k]=v}
 }};
 vm.runInNewContext(source,ctx);
 return {m:ctx.window.MEOW_MODE,writes};
}
const dates=['2026-12-25','2026-12-26','2027-01-01'].map(date=>({date}));
const real={'2026-12-25':{purr:{finished:true}}},preview={'2026-12-26':{dink:{moves:4}}};
const store={[prod]:JSON.stringify({real,preview}),[prefs]:JSON.stringify({text:'large',appearance:'light'})};
const normal=boot(base,store),diagnostic=boot(base+'?mode=diagnostic&v=9#test',store);
assert(!normal.m.diagnostic);assert(diagnostic.m.diagnostic);
assert.equal(diagnostic.m.normalURL,base+'?v=9#test');
for(const query of ['?mode=preview','?mode=Diagnostic','?diagnostic=true','?mode=diagnostic-extra'])assert(!boot(base+query,store).m.diagnostic);
assert.deepEqual(json(normal.m.availableEditions(dates,'2026-12-24')),[]);
assert.deepEqual(json(normal.m.availableEditions(dates,'2026-12-26')),dates.slice(0,2).reverse());
assert.deepEqual(json(diagnostic.m.availableEditions(dates,'2026-12-24')),dates);
assert.equal(normal.m.initialDate(dates,'2026-12-24'),'2026-12-24');
assert.equal(diagnostic.m.initialDate(dates,'2026-12-24'),'2026-12-25');
assert.equal(diagnostic.m.initialDate(dates,'2027-03-01'),'2027-01-01');
assert.equal(diagnostic.m.initialDate(dates,'2026-12-26'),'2026-12-26');
assert.deepEqual(json(normal.m.loadProgress()),real);
assert.deepEqual(json(diagnostic.m.loadProgress()),preview);
let normalBefore=store[prod],prefBefore=store[prefs];
let testProgress=diagnostic.m.loadProgress();testProgress['2027-01-01']={suspects:{finished:true}};
assert(diagnostic.m.saveProgress(testProgress));assert(diagnostic.m.savePreferences({text:'extra-large',appearance:'night'}));
assert.equal(store[prod],normalBefore);assert.equal(store[prefs],prefBefore);
assert.deepEqual(diagnostic.writes,[diag,testPrefs]);
assert.deepEqual(json(boot(base+'?mode=diagnostic',store).m.loadProgress()),json(testProgress));
assert.deepEqual(json(boot(base,store).m.loadProgress()),real);
assert.deepEqual(json(normal.m.loadPreferences()),{text:'large',appearance:'light'});
assert.deepEqual(json(diagnostic.m.loadPreferences()),{text:'extra-large',appearance:'night'});
const diagnosticBefore=store[diag],diagPrefsBefore=store[testPrefs];
const realProgress=normal.m.loadProgress();realProgress['2026-12-26']={purr:{finished:true}};
assert(normal.m.saveProgress(realProgress));assert(normal.m.savePreferences({text:'standard',appearance:'device'}));
assert.equal(store[diag],diagnosticBefore);assert.equal(store[testPrefs],diagPrefsBefore);assert.deepEqual(JSON.parse(store[prod]).preview,preview);
assert.deepEqual(normal.writes,[prod,prefs]);
// A reset persists an empty sandbox rather than reimporting old test records.
assert(diagnostic.m.saveProgress({}));assert.deepEqual(json(boot(base+'?mode=diagnostic',store).m.loadProgress()),{});
assert.deepEqual(json(boot(base,store).m.loadProgress()),json(realProgress));
const blocked=boot(base+'?mode=diagnostic',{},true);assert.deepEqual(json(blocked.m.loadProgress()),{});assert(!blocked.m.saveProgress({}));assert(!blocked.m.savePreferences({}));
console.log('Diagnostic URL, future-edition gate, preview migration, normal/test progress and settings isolation, reset, and exit verified.');
