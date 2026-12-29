/* Tests for the full-graph playing dictionary and separate editorial gate. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('../lexicon.js');require('../engine.js');require('../puzzles.js');
const E=MEOW_ENGINE,flags=new Set(MEOW_LEXICON.editorialAvoid);
assert.equal(E.dictionary.size,MEOW_LEXICON.words.length);
assert(MEOW_LEXICON.words.every(w=>/^[a-z]{4}$/.test(w)));
assert([...flags].every(w=>E.dictionary.has(w)));
for(const w of ['dope','rape','cock','hand','ache','edge','upon','okay','prod'])assert(E.dictionary.has(w),w+' must remain playable');
assert(E.neighbors('dose').includes('dope'),'A legitimate shot into DOPE must be accepted');
assert(E.neighbors('rock').includes('cock'));
assert(!flags.has('hand'));
assert(!flags.has('prod'));
assert(E.neighbors('prop').includes('prod'),'PROD is a valid shot from PROP');
assert(E.neighbors('plod').includes('prod'),'PROD is a valid shot from PLOD');
assert.equal(E.distances('prod').get('poop'),2);
assert(!E.editorialEligible('dose','dope'),'flagged endpoint rejected editorially');
assert(!E.editorialEligible('dope','dose'));
assert.equal(E.editorialRoute('dose','dope'),null);
assert.deepEqual(E.shortestPathFlags('rice','corn'),['cock']);
assert(!E.editorialEligible('rice','corn'));
const route=E.editorialRoute('rice','corn');
assert.equal(route.length-1,5);assert(route.every(w=>!flags.has(w)));
assert.deepEqual(E.shortestPathFlags('corn','rice'),['cock']);
assert(E.editorialEligible('dink','bell'));
assert(!E.editorialEligible('zzzz','bell'));
assert(!E.editorialEligible('bell','bell'));
for(const {date,dink:[s,t]} of MEOW_EDITIONS){
 const example=E.editorialRoute(s,t);
 assert(example&&example.every(w=>!flags.has(w)),date+' clean example');
 assert.equal(example.length-1,E.distances(s).get(t));
 assert.equal(E.editorialEligible(s,t),date!=='2026-12-27');
}
// A synthetic graph with two equal shortest routes (only one flagged).
// Ranking must never choose a flagged example even when more familiar.
const source=fs.readFileSync(__dirname+'/../engine.js','utf8');
function boot(words,editorialAvoid,popularity={}){
 const ctx={MEOW_LEXICON:{words,editorialAvoid,popularity}};
 vm.runInNewContext(source,ctx);return ctx.MEOW_ENGINE;
}
const equal=boot(['cold','cord','bold','bord'],['cord'],{cord:1000,bold:1});
assert.deepEqual(Array.from(equal.route('cold','bord')),['cold','cord','bord']);
assert.deepEqual(Array.from(equal.shortestPathFlags('cold','bord')),['cord']);
assert(!equal.editorialEligible('cold','bord'));
assert.deepEqual(Array.from(equal.editorialRoute('cold','bord')),['cold','bold','bord']);
// Safe longer paths do not change par or become a falsely labeled optimal example.
const unavoidable=boot(['cold','cord','card','bold','bald','bard'],['cord']);
assert.equal(unavoidable.distances('cold').get('card'),2);
assert.equal(unavoidable.editorialRoute('cold','card'),null);
assert(unavoidable.route('cold','card').includes('cord'));
console.log('Full dictionary shots, shortest-path flag detection, clean optimal examples, no-safe-example fallback and published exception verified.');
