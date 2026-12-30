'use strict';const assert=require('node:assert/strict'),C=require('../chance-engine.js');
function step(p,id){let q=C.act(p,{type:'travel',id});assert(q);if(q.state.pending)q=C.act(q,{type:'resolve'});assert(q);return q;}
function path(d,from,to){const q=[[from]],seen=new Set([from]);for(const p of q){if(p.at(-1)===to)return p.slice(1);for(const id of C.neighbours(d,p.at(-1)))if(!seen.has(id)&&!d.nodes.find(n=>n.id===id).fear){seen.add(id);q.push([...p,id]);}}}
assert.equal(C.phobias.length,10);
for(let level=0;level<4;level++)for(let seed=0;seed<200;seed++){
 const p=C.create(level,'graph-'+seed),raw=JSON.stringify(p),d=p.definition;assert.equal(d.required,level+3);assert.equal(d.initial,4-level);assert.equal(d.cap,d.initial);assert.equal(d.phobias.length,level+1);assert.equal(new Set(d.phobias.map(x=>x.id)).size,level+1);assert.deepEqual(C.create(level,p.seed),p);assert(d.edges.length>=d.nodes.length);assert(d.shortcuts.length);let q=C.act(p,{type:'greet'});assert.equal(C.act(p,{type:'travel',id:C.frontier(p)[0].id}),null,'briefing required');
 for(const n of d.nodes.filter(n=>n.fear)){assert(d.phobias.some(x=>x.id===n.fear));const from=C.neighbours(d,n.id)[0],theme=C.phobias.find(x=>x.id===n.fear);assert(theme.hints.includes(d.observations[from+'|'+n.id]));}
 const walk=C.route(d);assert(walk);for(const id of walk){assert.equal(C.cost(q,id),0);q=step(q,id);assert(!q.state.failed);assert(q.state.energy>=1&&q.state.energy<=d.cap+(q.state.bonus||[]).length);}
 assert(q.state.solved);assert.equal(q.state.fragments,level+3);assert.equal(new Set(q.state.collected).size,level+3);assert.equal(JSON.stringify(p),raw);assert.deepEqual(C.reset(q).definition,d);assert.equal(C.reset(q).state.energy,d.initial);q.counted=true;assert(C.reset(q).counted);
 // Each panic costs exactly one, returns to its junction, and cannot be farmed or charged twice.
 q=C.act(p,{type:'greet'});
 for(const n of d.nodes.filter(n=>n.fear)){
  const from=C.neighbours(d,n.id)[0];for(const id of path(d,q.state.current,from))q=step(q,id);
  q.state.bonus=[];q.state.energy=Math.min(q.state.energy,2);const before=q.state.energy;q=step(q,n.id);assert.equal(q.state.energy,before-1);assert.equal(q.state.current,from);assert(q.state.refused.includes(n.id));assert.equal(C.act(q,{type:'travel',id:n.id}),null);assert.equal(q.state.history.at(-1).delta,-1);
  if(q.state.failed){assert.equal(q.state.energy,0);assert.equal(C.act(q,{type:'greet'}),null);break;}
 }
 assert(q.state.failed,'enough distinct marked hazards allow a real defeat');
 // Ordinary setbacks can never end a run; known visits never repeat any reward.
 const bad=d.nodes.find(n=>n.kind==='bad');if(bad){q=C.act(p,{type:'greet'});for(const id of path(d,'start',bad.id)){q.state.energy=1;q.state.bonus=[];q=step(q,id);}assert.equal(q.state.energy,1);assert(!q.state.failed);}
 const camp=d.nodes.find(n=>n.kind==='camp');if(camp){q=C.act(p,{type:'greet'});for(const id of path(d,'start',camp.id)){q.state.energy=1;q.state.bonus=[];q=step(q,id);}assert.equal(q.state.energy,2);const back=C.neighbours(d,camp.id).find(id=>q.state.visited.includes(id));if(back){q=step(q,back);const energy=q.state.energy;q=step(q,camp.id);assert.equal(q.state.history.at(-1).delta,0);assert(q.state.history.at(-1).revisit);}}
}
const store={sentiersRevision:2,games:{agility:{wins:[3,2,1,0]},chance:{wins:[99,99,99,99],current:{old:true}},charisma:{untouched:true}},quizRecord:42},other=JSON.stringify([store.games.agility,store.games.charisma]);assert(C.migrateStore(store));assert.deepEqual(store.games.chance,{wins:[0,0,0,0],best:0,current:null});assert.equal(store.sentiersRevision,3);store.games.chance.wins[0]=1;assert(!C.migrateStore(store));assert.equal(store.games.chance.wins[0],1);assert.equal(JSON.stringify([store.games.agility,store.games.charisma]),other);assert.equal(store.quizRecord,42);
console.log('PASS 800 deterministic safe networks, ten hidden themes, mandatory briefing, 1–4 fears, free travel, panic/refusal/defeat, nonlethal setbacks, once-only recovery, immutable retries and selective reset');
