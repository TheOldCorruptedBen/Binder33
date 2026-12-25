'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../ascension-engine'),M=require('../ascension-models');
const cards=Array.from({length:12},(_,i)=>({id:i,name:'Carte '+i,ref:'033-'+i,tcg:'Univers',set:'Extension'}));
const model=M.models.find(m=>m.id==='d-quick-inversions');
for(let seed=1;seed<=100;seed++){
 let n=seed;const r=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 const x=model.build({cards},0,r).stages[0];assert.equal(x.options.length,3);assert.equal(new Set(x.options).size,3);
 const selected=x.options.map(o=>cards.find(c=>o.startsWith(c.name+' · ')));assert(selected.every(Boolean));
 assert(x.answer.startsWith('Carte '+Math.max(...selected.map(c=>c.id))+' · '));
}
const ctx=vm.createContext({B33Ascension:E,B33AscensionModels:M,state:{cards,rpg:{}},console});
vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter'),'utf8'),ctx);
const q={id:'preserved',model:model.id,cadence:'daily',done:false,answerErrors:1,createdAt:100,end:999999,xpEarned:0,stages:[{id:'0',kind:'answer',text:'Dans cette séquence, comptez les couples où le numéro de gauche dépasse celui de droite : 41 / 135 / 110.',answer:'1',options:['1','2','4','0'],completedAt:null,openedAt:101,progress:0,seen:['attempt']}]};
ctx.q=q;const before=structuredClone(q);assert(vm.runInContext('ascensionHydrate(q)',ctx));
for(const k of Object.keys(before).filter(k=>k!=='stages'))assert.deepEqual(q[k],before[k]);
for(const k of ['id','completedAt','openedAt','progress','seen'])assert.deepEqual(q.stages[0][k],before.stages[0][k]);
const saved=JSON.stringify(q);assert(!vm.runInContext('ascensionHydrate(q)',ctx));assert.equal(JSON.stringify(q),saved);
for(const flag of ['done','failed','answerFailed']){ctx.q={...structuredClone(before),[flag]:true};assert(!vm.runInContext('ascensionRepairNumberComparison(q)',ctx));}
console.log('PASS 100 generated questions, unique correct answers, active migration, attempts and dates preserved, idempotency, terminal quests unchanged');
