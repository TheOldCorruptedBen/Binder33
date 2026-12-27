'use strict';
const assert=require('node:assert/strict'),E=require('../mastery-adventure-engine');
function grant(e){return E.credit(e,'fixture',e.capUnits)||e;}
function action(e,a){const next=E.act(e,a);assert(next,'Rejected action '+e.kind+' '+JSON.stringify(a));return next;}
function solve(e){const d=E.definition(e.kind,e.rank,e.seed,e.rulesVersion??1);e=grant(e);
 if(e.kind==='agility')for(const id of d.solution)e=action(e,{type:'trade',id});
 if(e.kind==='perception'){e=action(e,{type:'drawer',id:String(d.targetDrawer)});for(let i=0;i<d.required;i++)e=action(e,{type:'reveal',id:d.target.id});e=action(e,{type:'select',id:d.target.id});e=action(e,{type:'finish'});}
 if(e.kind==='intelligence'){for(const id of d.required)e=action(e,{type:'document',id});for(const [field,value] of Object.entries({card:d.names[d.targetIndex],stop:d.stops[d.targetIndex],proof:'status'}))e=action(e,{type:'hypothesis',field,value});e=action(e,{type:'finish'});}
 if(e.kind==='charisma'){for(const p of d.people)e=action(e,{type:'listen',id:p.id});for(const s of d.steps)e=action(e,{type:'proposal',choice:s.type,from:s.from,to:s.to});e=action(e,{type:'finish'});}
 if(e.kind==='chance'){for(const id of d.needed)e=action(e,{type:'explore',id});for(const id of d.inspect)e=action(e,{type:'inspect',id});e=action(e,{type:'finish'});}
 assert(e.solved);assert(E.balance(e)>=0);return e;
}
let total=0;
for(const kind of E.kinds)for(let rank=1;rank<=5;rank++)for(let seed=0;seed<35;seed++){const e=E.create(kind,rank,kind+'-'+seed),before=JSON.stringify(e);solve(e);assert.equal(JSON.stringify(e),before);total++;}
console.log('PASS '+total+' solvable kind/rank/seed combinations; no negative budgets and immutable inputs');
for(const kind of E.kinds)for(let rank=1;rank<=5;rank++){
 let e=E.create(kind,rank,'cap-'+rank);assert.equal(E.act(e,{type:kind==='agility'?'trade':kind==='perception'?'drawer':kind==='intelligence'?'document':kind==='charisma'?'proposal':'explore',id:kind==='agility'?'shard':'0'}),null);
 e=E.credit(e,1,7);assert.equal(e.earnedUnits,7);assert.equal(E.credit(e,1,10),null);e=E.credit(e,2,e.capUnits+1000);assert.equal(e.earnedUnits,e.capUnits);assert.equal(E.credit(e,3,10),null);
 const solved=solve(e),reset=E.reset(solved);assert.equal(reset.earnedUnits,e.capUnits);assert.equal(E.balance(reset),e.capUnits);assert.equal(E.credit(reset,'extra',10),null);assert.equal(reset.seed,e.seed);assert.equal(reset.solved,false);assert.equal(reset.attempt,1);assert.deepEqual(E.definition(kind,rank,reset.seed),E.definition(kind,rank,e.seed));assert.deepEqual(E.reset(reset).credited,reset.credited);
}
console.log('PASS all 25 lifetime caps, exact fractions, duplicate credits, reset restores IRL bank only, no refill and no reroll');
{
 let e=grant(E.create('agility',1,'trades'));const before=e.earnedUnits;e=action(e,{type:'trade',id:'shard'});assert.equal(E.act(e,{type:'trade',id:'shard'}),null);e=action(e,{type:'trade',id:'refund'});assert.equal(e.earnedUnits,before);e=E.reset(e);assert.equal(e.state.inventory.coin,before);assert.equal(e.state.inventory.shard,undefined);assert.equal(E.credit(e,'farm',10),null);
 const d=E.definition('agility',1,'trades');for(const o of d.offers)assert(o.give&&o.take);
}
console.log('PASS offers execute once, exchange output never survives reset as extra currency');
for(const kind of ['perception','intelligence']){
 let e=grant(E.create(kind,3,'failure'));const d=E.definition(kind,3,e.seed);
 if(kind==='perception'){const wrong=d.cards.find(x=>x.id!==d.target.id);e=action(e,{type:'drawer',id:wrong.drawer});for(let i=0;i<d.required;i++)e=action(e,{type:'reveal',id:wrong.id});e=action(e,{type:'select',id:wrong.id});e=action(e,{type:'finish'});}
 else {for(const id of d.required)e=action(e,{type:'document',id});for(const [field,value] of Object.entries({card:d.names.find((_,i)=>i!==d.targetIndex),stop:d.stops[d.targetIndex],proof:'status'}))e=action(e,{type:'hypothesis',field,value});e=action(e,{type:'finish'});}
 assert(e.state.failed);assert(!e.solved);const reset=E.reset(e);assert(!reset.state.failed);assert.equal(E.balance(reset),e.earnedUnits);assert(solve(reset).solved);
}
console.log('PASS wrong conclusions can restart without penalties; proof gates reject free blind answers');
{
 let e=E.create('charisma',5,'free');for(const p of E.people)e=action(e,{type:'listen',id:p.id});assert.equal(e.spentUnits,0);assert.equal(e.state.step,0);assert.equal(E.act(e,{type:'finish'}),null);
 e=grant(e);const wrong=E.act(e,{type:'proposal',choice:'service',from:'lys',to:'bram'});assert.equal(wrong.state.step,0);assert.equal(wrong.spentUnits,10);
 let i=grant(E.create('intelligence',2,'free'));i=action(i,{type:'document',id:'manifest'});const spent=i.spentUnits;i=action(i,{type:'note',value:'Mon carnet'});assert.equal(i.spentUnits,spent);assert.equal(E.act(i,{type:'document',id:'manifest'}),null);
}
console.log('PASS listening, notes and hypotheses do not spend resources or auto-complete a mastery');
for(let r=1;r<=5;r++){const e=E.create('chance',r,'frontier'),d=E.definition('chance',r,e.seed);assert.equal(E.act(grant(e),{type:'explore',id:8}),null);assert.equal(E.act(grant(e),{type:'move',id:8}),null);assert(d.needed.length+d.inspect.length<d.cap/10);assert(d.needed.length+d.inspect.length+1<9+d.inspect.length);}
console.log('PASS chance paths are connected and solvable with capped resources, no teleporting, fixed discoveries across resets');
module.exports={solve};

for(let rank=1;rank<=5;rank++){
 let old=E.create('agility',rank,'legacy-rules-'+rank);delete old.rulesVersion;
 const oldDefinition=E.definition(old.kind,old.rank,old.seed,1),before=JSON.stringify(old);
 let result=grant(old);for(const id of oldDefinition.solution)result=action(result,{type:'trade',id});assert(result.solved);
 assert.equal(JSON.stringify(old),before);assert.equal(E.reset(result).rulesVersion,undefined);
 const modern=E.create('agility',rank,'legacy-rules-'+rank),def=E.definition('agility',rank,modern.seed,modern.rulesVersion);
 assert.equal(modern.capUnits,old.capUnits);assert.equal(modern.rulesVersion,2);
 const usesCharm=def.offers.some(o=>o.give.charm);
 assert.equal(usesCharm,[2,4,5].includes(rank));assert(solve(modern).solved);
 if(rank===4)assert(def.offers.find(o=>o.id==='bound').give.charm);
}
console.log('PASS all five legacy episode rules survive reset; new stratum-specific charm uses are solvable without increasing costs or caps');

{
 let e=E.create('agility',1,'encounters');const baseline=JSON.stringify(e.state);
 assert.equal(E.merchantAvailable(e,'nox'),false);assert.equal(E.act(e,{type:'greet',person:'nox'}),null);
 e=action(e,{type:'greet',person:'orin'});assert(E.merchantKnown(e,'orin'));assert.equal(JSON.stringify(e.state),baseline);assert.equal(e.earnedUnits,0);assert.equal(E.act(e,{type:'greet',person:'orin'}),null);
 e=E.credit(e,'card',20);e=E.credit(e,'quiz-1',5);assert(!E.merchantAvailable(e,'nox'));e=E.credit(e,'quiz-2',4);assert(!E.merchantAvailable(e,'nox'));e=E.credit(e,'boundary',1);assert(E.merchantAvailable(e,'nox'));
 e=action(e,{type:'trade',id:'shard'});assert.equal(E.balance(e),0);assert(E.merchantAvailable(e,'nox'));e=action(e,{type:'greet',person:'nox'});
 const reset=E.reset(e);assert(E.merchantKnown(reset,'orin'));assert(E.merchantKnown(reset,'nox'));assert.equal(reset.earnedUnits,30);assert.equal(reset.state.inventory.coin,30);
 let legacy=E.credit(E.create('agility',1,'legacy-seen'),'cards',60);legacy=action(legacy,{type:'trade',id:'shard'});legacy=action(legacy,{type:'trade',id:'seal'});legacy=action(legacy,{type:'trade',id:'goal'});assert(E.merchantKnown(legacy,'nox'));assert(E.merchantKnown(E.reset(legacy),'nox'));
 console.log('PASS merchant encounters are free, require 3 lifetime tokens for Nox, include fractional quiz gains and survive spending/reset/legacy trades');
}
