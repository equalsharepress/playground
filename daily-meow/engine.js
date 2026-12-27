/* Shared, UI-independent puzzle logic. */
(() => {
  'use strict';
  const {words, popularity, editorialAvoid=[]} = globalThis.MEOW_LEXICON;
  const flagged = new Set(editorialAvoid);
  const dictionary = new Set(words);
  const A = 'abcdefghijklmnopqrstuvwxyz';
  const graph = new Map();
  const cache = new Map();
  const neighbors = word => {
    if (!graph.has(word)) {
      const list = [];
      for (let i=0;i<word.length;i++) for (const c of A) {
        if (c===word[i]) continue;
        const w=word.slice(0,i)+c+word.slice(i+1);
        if (dictionary.has(w)) list.push(w);
      }
      graph.set(word,list);
    }
    return graph.get(word);
  };
  const distances = target => {
    if (cache.has(target)) return cache.get(target);
    const dist=new Map([[target,0]]), queue=[target];
    for(let i=0;i<queue.length;i++) {
      const w=queue[i];
      for(const n of neighbors(w)) if(!dist.has(n)) {
        dist.set(n,dist.get(w)+1); queue.push(n);
      }
    }
    cache.set(target,dist); return dist;
  };
  // Among equally short paths, prefer one whose least familiar intermediate
  // word is still familiar; break ties by total log popularity.
  const bestRoute=(start,target,avoidFlagged=false)=>{
    const d=distances(target);
    if(!dictionary.has(start)||!dictionary.has(target)||!d.has(start)||
      (avoidFlagged&&(flagged.has(start)||flagged.has(target)))) return null;
    const memo=new Map([[target,{path:[target],floor:Infinity,score:0}]]);
    function best(w){
      if(memo.has(w))return memo.get(w);
      let winner=null;
      for(const n of neighbors(w)){
        if(d.get(n)!==d.get(w)-1||(avoidFlagged&&flagged.has(n)))continue;
        const suffix=best(n);if(!suffix)continue;
        const p=n===target?Infinity:(popularity[n]||0);
        const option={path:[w,...suffix.path],floor:Math.min(p,suffix.floor),score:suffix.score+(n===target?0:Math.log1p(p))};
        if(!winner||option.floor>winner.floor||option.floor===winner.floor&&(option.score>winner.score||option.score===winner.score&&option.path.join().localeCompare(winner.path.join())<0))winner=option;
      }
      memo.set(w,winner);
      return winner;
    }
    return best(start)?.path??null;
  };
  const route=(start,target)=>bestRoute(start,target);
  // A flagged word is on at least one shortest ladder exactly when the two
  // breadth-first distances through it sum to the full-graph par. This also
  // checks both endpoints (distance zero). No path enumeration is necessary.
  function shortestPathFlags(start,target){
    if(!dictionary.has(start)||!dictionary.has(target))return [];
    const from=distances(start),to=distances(target),par=from.get(target);
    if(!Number.isFinite(par))return [];
    return [...flagged].filter(w=>from.get(w)+to.get(w)===par);
  }
  function editorialEligible(start,target){
    return start!==target&&dictionary.has(start)&&dictionary.has(target)&&
      distances(start).has(target)&&!shortestPathFlags(start,target).length;
  }
  // Defense in depth: only show an unflagged example that is optimal on the
  // FULL playable graph. If none exists, omit the example, never change par.
  const editorialRoute=(start,target)=>bestRoute(start,target,true);
  function swap(order, i, j){const a=order.slice();[a[i],a[j]]=[a[j],a[i]];return a}
  function cyclePar(order) {
    const seen=new Set();let cycles=0;
    for(let i=0;i<order.length;i++) if(!seen.has(i)){
      cycles++;let j=i;while(!seen.has(j)){seen.add(j);j=order[j]}
    }
    return order.length-cycles;
  }
  function isSolved(order){return order.every((n,i)=>n===i)}
  const changeCount=(a,b)=>a.length===b.length?[...a].filter((c,i)=>c!==b[i]).length:Infinity;
  const localDate=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  const dateShift=(date,n)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const displayDate=(date)=>new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  // Replay the rally into a route stack. Immediate reversals pop the stack,
  // but the complete rally remains unchanged so every shot is counted.
  function rallyRoute(path){
    const trail=[];
    for(const word of path){
      if(trail.length>1&&word===trail.at(-2))trail.pop();
      else trail.push(word);
    }
    return trail;
  }
  globalThis.MEOW_ENGINE={rallyRoute,dictionary,neighbors,distances,route,shortestPathFlags,editorialEligible,editorialRoute,swap,cyclePar,isSolved,changeCount,localDate,dateShift,displayDate};
})();
