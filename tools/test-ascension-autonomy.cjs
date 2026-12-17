'use strict';
// Regression: no Player-managed eligibility; use synthetic data only.
const assert=require('node:assert/strict');
const E=require('../ascension-engine'), {models}=require('../ascension-models');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const cards=Array.from({length:240},(_,i)=>Object.freeze({id:i+1,name:'Fixture '+i,ref:'F-'+i,tcg:'TCG '+i%33,set:'Set '+i%19,lang:['FR','EN','JP','KR'][i%4],type:['Standard','Foil'][i%2],rarity:['C','R','SR'][i%3],illustrator:'Artiste '+i%31,publisher:'Editeur '+i%12,year:1995+i%31,colors:Object.freeze([['Bleu','Vert','Rouge'][i%3]])}));
[cards[0],cards[1]]=[cards[1],cards[0]];Object.freeze(cards);
const snapshot={cards,acquisitions:[],adventureActive:true};
const at=E.at9('2027-01-04')+E.HOUR, profiles=[{}, {acquireAvailable:false,homeAvailable:false,travelAvailable:false}, {acquireAvailable:true,homeAvailable:true,travelAvailable:true}];
let count=0;
for(const m of models){for(let i=1;i<=5;i++){const outputs=profiles.map(p=>m.build({...snapshot,...p},at,rng(i)));assert.deepEqual(outputs[0],outputs[1]);assert.deepEqual(outputs[0],outputs[2]);count++;}}
for(const c of ['daily','weekly','monthly','urgent']){for(let seed=1;seed<=200;seed++){const outputs=profiles.map(p=>E.select(c,models,[],at,{...snapshot,...p},rng(seed)));assert.deepEqual(outputs[0],outputs[1]);assert.deepEqual(outputs[0],outputs[2]);}}
const acquisition=models.find(m=>m.cadence==='daily'&&m.build(snapshot,at,rng(1))?.stages.some(x=>x.kind==='acquire'&&x.required!==false));assert(acquisition);
for(const nature of ['home','travel']){const u=E.openUrgent(E.makeState(at-E.DAY),models.filter(m=>m.cadence==='urgent'&&m.nature===nature),at,snapshot,rng(5));assert.equal(u.nature,nature);}
// Derogation follows the existing rule, independently of any former settings.
const s=E.makeState(at-E.DAY),r={},u=E.openUrgent(s,models.filter(m=>m.cadence==='urgent'&&m.nature==='travel'),at,snapshot,rng(9));assert(E.consult(s,r,u,at));const next=E.substitute(s,r,u,models,at+1000,snapshot,['portrait'],rng(10));assert(next&&next.nature!=='travel'&&next.substitute);assert(E.consult(s,r,next,at+2000));assert(E.resolveUrgent(s,next,'refused',at+3000,['portrait'],rng(11)));const penalty=s.sanctions.find(x=>x.reason==='derogation');assert(penalty&&penalty.until-penalty.startsAt>=15*E.MIN&&penalty.until-penalty.startsAt<=20*E.MIN);
assert.equal(cards[0].id,2);assert.equal(cards[1].id,1);console.log('PASS model/profile invariance, frozen collection, all cadence draws, physical/acquisition eligibility, unchanged urgent substitution:',count,'model builds × 3 profiles');
