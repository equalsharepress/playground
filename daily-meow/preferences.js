/* Display preferences have their own storage key; never touch puzzle progress. */
(() => {
'use strict';
const KEY='daily-meow:preferences:v1', defaults={text:'standard',appearance:'light'};
const allowed={text:['standard','large','extra-large'],appearance:['light','night','device']};
const dark=window.matchMedia('(prefers-color-scheme: dark)');
let prefs={...defaults};
try{
 const saved=JSON.parse(localStorage.getItem(KEY)||'null');
 for(const k of Object.keys(allowed))if(allowed[k].includes(saved?.[k]))prefs[k]=saved[k];
}catch{}
function apply(){
 const night=prefs.appearance==='night'||prefs.appearance==='device'&&dark.matches;
 document.documentElement.dataset.theme=night?'night':'light';
 document.documentElement.dataset.caseText=prefs.text;
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',night?'#242824':'#f6eedd');
}
function set(key,value){
 if(!allowed[key]?.includes(value))return;
 prefs[key]=value;apply();
 try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}
}
apply();
if(dark.addEventListener)dark.addEventListener('change',apply);else dark.addListener(apply);
window.MEOW_PREFS={get:()=>({...prefs}),set};
})();
