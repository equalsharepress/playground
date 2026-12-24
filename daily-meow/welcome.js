/* One-time Christmas 2026 card. No game, statistics or preference writes.
   Preview is an explicit diagnostic-only action on any calendar date. */
(() => {
'use strict';
const DAY='2026-12-25',KEY='daily-meow:christmas-welcome:2026';
const diagnostic=window.MEOW_MODE.diagnostic;
const dialog=document.getElementById('christmasWelcome');
const title=document.getElementById('welcomeTitle');
const art=document.getElementById('welcomeArt');
const button=document.getElementById('welcomeContinue');
let seenThisPage=false,previewing=false;
function seen(){
 if(seenThisPage)return true;
 try{return localStorage.getItem(KEY)==='seen'}catch{return false}
}
function dismiss(){
 if(!dialog.open)return;
 if(!previewing){
  seenThisPage=true;
  try{localStorage.setItem(KEY,'seen')}catch{/* Still dismiss for this page. */}
 }
 dialog.close();
}
function open(preview){
 if(dialog.open)return false;
 previewing=preview;
 button.textContent=preview?'Return to test edition →':'Open the Christmas Edition →';
 if(!art.getAttribute('src'))art.src=art.dataset.src;
 dialog.showModal();
 // Start at the heading rather than auto-scrolling to the button on small phones.
 dialog.scrollTop=0;title.focus({preventScroll:true});
 return true;
}
function showIfDue(today){
 return !diagnostic&&today===DAY&&!seen()&&open(false);
}
function preview(){return diagnostic&&open(true)}
button.addEventListener('click',dismiss);
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
window.MEOW_WELCOME=Object.freeze({showIfDue,preview});
})();
