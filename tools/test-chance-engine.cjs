'use strict';
const assert=require('node:assert/strict'),C=require('../chance-engine.js');
let bad=[0,0,0,0],total=[0,0,0,0];
for(let level=0;level<4;level++)for(let seed=0;seed<500;seed++){
 const p=C.create(level,'route-'+seed),raw=JSON.stringify(p),d=p.definition;assert.deepEqual(C.create(level,'route-'+seed),p);assert.deepEqual(C.reset(p).state,p.state);
 const best=new Map([['start',{energy:d.initial,path:[]}]]);
 for(const n of d.nodes.slice(1)){total[level]++;if(n.kind==='bad')bad[level]++;let entry=null;for(const [a,b] of d.edges.filter(([,b])=>b===n.id)){const prev=best.get(a);if(!prev||prev.energy<1)continue;const energy=Math.max(0,Math.min(d.cap,prev.energy-1+(n.kind==='choice'?0:n.gain)));if(energy===0&&n.row<d.rows)continue;if(!entry||energy>entry.energy)entry={energy,path:[...prev.path,n.id]};}if(entry)best.set(n.id,entry);}
 const goal=d.nodes.find(n=>n.row===d.rows&&best.has(n.id));assert(goal,'viable route '+level+' '+seed);let run=p;for(const id of best.get(goal.id).path){const before=run;run=C.act(run,{type:'travel',id});assert(run);assert.equal(run.state.energy,before.state.energy-1);assert.equal(C.act(run,{type:'travel',id}),null);run=C.act(run,{type:'resolve',choice:'safe'});assert(run);assert(run.state.energy>=0&&run.state.energy<=d.cap);assert.equal(C.act(run,{type:'resolve',choice:'safe'}),null);}assert(run.state.solved);assert.equal(run.state.fragments,3);assert.equal(C.act(run,{type:'travel',id:goal.id}),null);assert.equal(JSON.stringify(p),raw);assert.deepEqual(C.reset(run).definition,d);run.counted=true;assert(C.reset(run).counted);
}
assert(bad[0]/total[0]<bad[1]/total[1]);assert(bad[1]/total[1]<bad[2]/total[2]);assert(bad[2]/total[2]<bad[3]/total[3]);
let p=C.create(0,'edge'),n=C.frontier(p)[0];n.kind='camp';n.gain=4;p.state.energy=1;let q=C.act(p,{type:'travel',id:n.id});assert.equal(q.state.energy,0);assert(!q.state.failed);q=C.act(q,{type:'resolve'});assert.equal(q.state.energy,4);assert(!q.state.failed);
p.state.energy=p.definition.cap;n.gain=4;q=C.act(C.act(p,{type:'travel',id:n.id}),{type:'resolve'});assert.equal(q.state.energy,p.definition.cap);
n.kind='bad';n.gain=-3;p.state.energy=1;q=C.act(C.act(p,{type:'travel',id:n.id}),{type:'resolve'});assert(q.state.failed);assert.equal(q.state.energy,0);
assert.equal(C.act(p,{type:'travel',id:'invalid'}),null);
console.log('PASS 2000 seeded routes, viability, determinism, retries, hazards, zero-energy rescue, caps, immutable state');
// Journal narratives, legacy histories and visual variants are deterministic and non-destructive.
const variants=new Set();for(let seed=0;seed<200;seed++){
 const run=C.create(seed%4,'visual-'+seed),raw=JSON.stringify(run);
 for(const n of run.definition.nodes.slice(1)){const v=C.sceneVariant(run,n);variants.add(v.path);assert.equal(C.sceneVariant(C.reset(run),n).path,v.path);assert(require('fs').existsSync(require('path').join(__dirname,'..',v.path)));}
 assert.equal(JSON.stringify(run),raw);
}
assert.equal(variants.size,32);
let legacy=C.create(0,'legacy-journal');legacy.state.history=[{id:'1-0',title:'Ancienne rencontre',delta:2,choice:null,fragment:false}];const legacyRaw=JSON.stringify(legacy),entry=C.journalEntry(legacy,legacy.state.history[0],0);assert.equal(entry.energy,9);assert.equal(entry.net,1);assert.equal(entry.cost,-1);assert(entry.text.length>80);assert.deepEqual(C.journalEntry(legacy,legacy.state.history[0],0),entry);assert.equal(JSON.stringify(legacy),legacyRaw);
console.log('PASS 32 reachable scene variants, fixed reset art, narrative dates and legacy journal without writes');
