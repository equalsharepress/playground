/* URL-gated development sandbox. The normal storage schema and keys remain
 * compatible with the launch build. Diagnostic writes NEVER use those keys.
 */
(() => {
'use strict';
const url=new URL(window.location.href);
const diagnostic=url.searchParams.get('mode')==='diagnostic';
const normalURL=new URL(url.href);normalURL.searchParams.delete('mode');
const GAME='daily-meow:launch-2026',TEST_GAME='daily-meow:diagnostic:progress:v1';
const PREFS='daily-meow:preferences:v1',TEST_PREFS='daily-meow:diagnostic:preferences:v1';
function record(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
function read(key){try{const x=JSON.parse(localStorage.getItem(key)||'null');return record(x)?x:null}catch{return null}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function loadProgress(){
 const old=read(GAME);
 // Import previous preview progress once if no sandbox has been saved yet.
 // Never import real games, and never mutate the old preview or real records.
 if(diagnostic)return read(TEST_GAME)||(record(old?.preview)?old.preview:{});
 return record(old?.real)?old.real:{};
}
function saveProgress(progress){
 if(diagnostic)return write(TEST_GAME,progress);
 // Keep the original object shape and legacy preview for older builds.
 const old=read(GAME)||{};
 return write(GAME,{...old,real:progress,preview:record(old.preview)?old.preview:{}});
}
function loadPreferences(){return diagnostic?(read(TEST_PREFS)||read(PREFS)||{}):(read(PREFS)||{})}
function savePreferences(prefs){return write(diagnostic?TEST_PREFS:PREFS,prefs)}
function availableEditions(editions,today){
 const available=editions.filter(e=>diagnostic||e.date<=today);
 return diagnostic?available:available.reverse();
}
function initialDate(editions,today){
 if(!diagnostic||!editions.length)return today;
 if(today<editions[0].date)return editions[0].date;
 if(today>editions.at(-1).date)return editions.at(-1).date;
 return today;
}
window.MEOW_MODE=Object.freeze({diagnostic,normalURL:normalURL.href,loadProgress,saveProgress,loadPreferences,savePreferences,availableEditions,initialDate});
})();
