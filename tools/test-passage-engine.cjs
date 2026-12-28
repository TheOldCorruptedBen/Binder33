'use strict';const assert=require('node:assert/strict'),P=require('../passage-engine.js');
for(const kind of ['agility','perception'])for(let level=0;level<4;level++)for(let seed=0;seed<1000;seed++){
 let p=P.create(kind,level,kind+'|'+level+'|'+seed),original=JSON.stringify(p);assert(P.verify(p));assert.deepEqual(P.reset(p).state,p.state);
 if(kind==='agility'){
  const owner=p.definition.owner;assert.equal(P.act(p,{type:'trade',id:p.definition.solution.at(-1)}),null);
  for(const id of p.definition.solution){const o=p.definition.offers.find(x=>x.id===id);p=P.act(p,{type:'greet',person:o.person})||p;p=P.act(p,{type:'ask',person:o.person})||p;assert(P.afford(p,o));p=P.act(p,{type:'trade',id});assert(Object.values(p.state.inventory).every(n=>n>=0));assert(p.state.stock[o.stock]>=0);}
  assert(p.state.solved);assert.equal(P.act(p,{type:'trade',id:p.definition.solution[0]}),null);
 }else{
  const d=p.definition;for(let i=0;i<d.labels.length;i++)p=P.act(p,{type:'drawer',id:i});for(let i=0;i<d.required;i++)p=P.act(p,{type:'reveal',id:d.target});p=P.act(p,{type:'select',id:d.target});const charges=p.state.charges;
  for(let i=0;i<d.required;i++)p=P.act(p,{type:'proof',index:i,value:(d.features[i]+1)%4});p=P.act(p,{type:'finish'});assert(!p.state.solved);assert.equal(p.state.charges,charges);
  for(let i=0;i<d.required;i++)p=P.act(p,{type:'proof',index:i,value:d.features[i]});p=P.act(p,{type:'finish'});assert(p.state.solved);assert.equal(p.state.charges,charges);
 }
 assert.equal(JSON.stringify(P.create(kind,level,kind+'|'+level+'|'+seed)),original);p.counted=true;assert(P.reset(p).counted);assert.equal(P.reset(p).state.solved,false);
}
for(let level=1;level<4;level++){const wins=[0,0,0,0];assert(!P.available(wins,level));wins[level-1]=P.thresholds[level];assert(P.available(wins,level));}
const p=P.create('agility',1,'stocks');let n=P.act(p,{type:'greet',person:'orin'});assert(n);assert.equal(JSON.stringify(p),JSON.stringify(P.create('agility',1,'stocks')));
console.log('PASS 8000 deterministic solvable puzzles, all four levels, finite stocks, immutable actions, insufficient-resource guards, proof without penalties, reset retaining counted marker and 3/5/7 gates');

let stock=P.create('agility',0,'alternative-stock');const alt=stock.definition.offers.find(o=>o.id==='alternative'),primary=stock.definition.offers.find(o=>o.id!==alt.id&&o.stock===alt.stock);for(const person of ['orin','mira','nox'])stock=P.act(stock,{type:'greet',person})||stock;stock=P.act(stock,{type:'trade',id:'curiosity'});assert(stock);stock=P.act(stock,{type:'trade',id:alt.id});assert(stock);assert.equal(stock.state.stock[alt.stock],0);assert.equal(P.act(stock,{type:'trade',id:primary.id}),null);console.log('PASS alternative payments consume the same finite item stock');

for(let level=0;level<4;level++){
 let run=P.create('perception',level,'free-drawers-'+level);const charges=run.state.charges;
 for(let id=0;id<run.definition.labels.length;id++){run=P.act(run,{type:'drawer',id});assert.equal(run.state.charges,charges);}
 let empty=P.create('perception',level,'empty-free-'+level);empty.state.charges=0;
 const before=JSON.stringify(empty);const opened=P.act(empty,{type:'drawer',id:0});assert(opened);assert.equal(opened.state.charges,0);assert.equal(JSON.stringify(empty),before);assert.equal(P.act(opened,{type:'drawer',id:0}),null);assert.equal(P.act(opened,{type:'reveal',id:opened.definition.cards[0].id}),null);
 const revealed=P.act(run,{type:'reveal',id:run.definition.target});assert.equal(revealed.state.charges,charges-1);
}
console.log('PASS free drawers at every difficulty, including zero charges; reveals still cost one; saved runs remain immutable');
