'use strict';
// Aggregate audit: never output instantiated missions or private answers.
const assert=require('node:assert/strict');
const E=require('../ascension-engine'), {models}=require('../ascension-models');
const minima={daily:[10,8,8,8,6,6,8,6],weekly:Array(8).fill(4),monthly:Array(6).fill(4),urgent:Array(8).fill(5)};
const snapshot={cards:Array.from({length:240},(_,i)=>({id:i+1,name:'X'+i,ref:'R'+(i%37),tcg:'T'+(i%33),set:'S'+(i%19),lang:['FR','EN','JP','KR','DE'][i%5],type:['Standard','Foil','Holo'][i%3],rarity:['C','R','SR'][i%3],illustrator:i%8?'I'+i%31:'',publisher:'P'+(i%12),year:1995+i%31,colors:[['Rouge','Bleu','Vert'][i%3]]})),acquisitions:[],homeAvailable:true,travelAvailable:true,acquireAvailable:true,adventureActive:true};
if(process.env.B33_TEST_BACKUP){const real=JSON.parse(require('node:fs').readFileSync(process.env.B33_TEST_BACKUP,'utf8'));Object.assign(snapshot,{cards:real.cards,acquisitions:real.journal?.entries?.filter(e=>e.kind==='acquisitions')||[],explorations:real.explorations||[],journalHistory:real.journal?.entries||[]});}
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const now=E.at9('2027-01-04')+E.HOUR;
let sums=0;
for(const c of Object.keys(minima)){
 const groups=new Map();for(const m of models.filter(m=>m.cadence===c)){const k=m.mechanic||m.id;if(groups.has(k))assert.equal(groups.get(k),m.family);groups.set(k,m.family);}
 const f=[...new Set(groups.values())];assert.equal(f.length,minima[c].length);const counts=f.map(family=>[...groups.values()].filter(x=>x===family).length);
 if(c==='urgent')assert(counts.every(n=>n>=5));else assert(counts.every((n,i)=>n>=minima[c][i]));
 sums+=groups.size;console.log(c,groups.size,JSON.stringify(counts));
 for(const m of models.filter(m=>m.cadence===c)){const h=[{model:m.mechanic||m.id,family:'other',at:now,period:E.period(c,now)}];assert(!E.eligibleModel(c,m,h,now));}
}
assert(sums>=156);
let variants=0,passed=0,unavailable=0;
for(const m of models.filter(m=>m.cadence==='urgent'))for(const branch of [0,1]){
 const s=E.makeState(E.at9('2026-12-01')),r=rng(1134+variants++);let u;
 for(let k=0;k<30&&!u;k++)u=E.openUrgent(s,[m],now,snapshot,r);
 if(!u){unavailable++;continue;}
 assert(E.consult(s,{},u,now));assert(E.accept(u,now));let seq=0;
 for(let k=0;k<100&&E.progress(u)<1;k++){
  let changed=false;
  for(const x of u.stages){if(!x.required||x.openedAt===null||x.completedAt!==null||E.branchExcluded(u,x))continue;
   const event={kind:x.kind,at:now+(k+1)*1000,id:'event'+(++seq),quest:u.id,stage:x.id,eligible:true,caseIndex:x.progress};
   if(x.kind==='memory'||x.kind==='memorySequence'){if(!x.memoryStartedAt)event.kind='memoryStart';else event.value=x.kind==='memory'?x.answer:x.sequence[x.progress];}
   else if(x.kind==='either'){Object.assign(event,{kind:x.alternatives[Math.min(branch,x.alternatives.length-1)].kind,value:x.alternatives[Math.min(branch,x.alternatives.length-1)].match});}
   else if(x.kind==='actionSequence'||x.kind==='evidenceBundle'){const input=x.inputs[x.progress];Object.assign(event,{kind:input.kind,value:input.match});}
   else if(x.kind==='dossier')event.value=x.cases[x.progress].answer;
   else if(x.kind==='route'){event.kind='visit';event.value=x.sequence[x.progress];}
   else event.value=x.kind==='answer'||x.kind==='multi'?x.answer:x.kind==='choice'?x.options[Math.min(branch,x.options.length-1)]:x.kind==='sequence'?x.sequence[x.progress]:x.match;
   if(E.apply(u,event))changed=true;
  }if(!changed)break;
 }
 assert.equal(E.progress(u),1,'Urgent contract failed to resolve');assert(E.resolveUrgent(s,u,'success',now+120000,['portrait'],r));passed++;
}
console.log('Urgent contract execution:',{variants,passed,unavailable});assert(passed>=80);if(process.env.B33_TEST_BACKUP)assert.equal(unavailable,0);
// Actual digital-only maximum pressure under the existing occurrence engine's most extreme hypothetical output.
const sc={...snapshot,acquireAvailable:false,homeAvailable:false,travelAvailable:false},r=rng(9323),h=[];let gaps=0;
for(let i=0;i<180;i++){const at=E.at9(E.shift('2027-01-04',i))+E.HOUR;const item=E.select('urgent',models,h,at,sc,r,m=>m.nature==='digital');if(!item){gaps++;continue;}const {model}=item;h.push({model:model.mechanic||model.id,family:model.family,at,period:E.period('urgent',at)});}
console.log('Urgent density stress (one hypothetical occurrence per day, digital only):',{days:180,gaps});
