'use strict';const C=require('../chance-engine'),assert=require('node:assert/strict');
for(let level=0;level<4;level++){
 let p=C.create(level,'bonus-'+level);p=C.act(p,{type:'greet'});const d=p.definition;
 // A controlled two-way encounter fixture isolates timing from graph generation.
 d.nodes=[{id:'start',kind:'calm',gain:0},{id:'a',kind:'camp',gain:1},{id:'b',kind:'calm',gain:0},{id:'c',kind:'bad',gain:-1},{id:'f',kind:'calm',gain:0,fear:'fear0'}];d.edges=[['start','a'],['a','b'],['b','c'],['a','f']];
 const travel=id=>{p=C.act(p,{type:'travel',id});assert(p);if(p.state.pending)p=C.act(p,{type:'resolve'});assert(p);};
 travel('a');assert.equal(p.state.energy,d.cap+1);assert.deepEqual(p.state.bonus,[{left:[4,3,2,2][level]}]);
 p=C.act(p,{type:'toggleBlock',id:'b'});assert(C.isBlocked(p,'b'));assert.equal(C.act(p,{type:'travel',id:'b'}),null);assert.equal(p.state.bonus[0].left,[4,3,2,2][level]);p=JSON.parse(JSON.stringify(p));p=C.act(p,{type:'toggleBlock',id:'b'});assert(!C.isBlocked(p,'b'));
 travel('b');assert.equal(p.state.bonus[0].left,[4,3,2,2][level]-1);
 travel('c');assert.equal(p.state.energy,d.cap);assert.equal(p.state.bonus.length,0);assert.equal(p.state.lastResult.expired,0,'negative event consumes bonus before expiry');
 p=C.reset(p);p=C.act(p,{type:'greet'});travel('a');const duration=[4,3,2,2][level];for(let i=0;i<duration;i++)travel(i%2?'a':'b');assert.equal(p.state.energy,d.cap);assert.equal(p.state.bonus.length,0);assert.equal(p.state.lastResult.expired,1);
 // Old schema-3 saves gain optional fields on first action without losing the map or progress.
 const legacy=C.create(level,'legacy');delete legacy.state.bonus;delete legacy.state.blocked;const upgraded=C.act(legacy,{type:'greet'});assert.deepEqual(upgraded.definition,legacy.definition);assert.deepEqual(upgraded.state.bonus,[]);assert.deepEqual(upgraded.state.blocked,[]);
}
console.log('PASS surplus durations 4/3/2/2, event before expiry, free revisits count, manual blocks persist without spending time, legacy compatibility');
