'use strict';
// Sanitized simulation output. Set B33_TEST_BACKUP to use a private actual backup;
// no backup contents, model ids, objectives, or reward identities leave the process.
const fs=require('node:fs'),assert=require('node:assert/strict');
const E=require('../ascension-engine'),{models}=require('../ascension-models');
const raw=process.env.B33_TEST_BACKUP?JSON.parse(fs.readFileSync(process.env.B33_TEST_BACKUP,'utf8')):null;
const snapshot=raw?{cards:raw.cards,explorations:raw.explorations||[],journalHistory:raw.journal?.entries||[],acquisitions:raw.journal?.entries?.filter(e=>e.kind==='acquisitions')||[]}:{cards:Array.from({length:240},(_,i)=>({id:i+1,name:'Fixture '+i,ref:'F-'+i,tcg:'TCG '+i%33,set:'Set '+i%19,lang:['FR','EN','JP','KR'][i%4],type:['Standard','Foil'][i%2],rarity:['C','R','SR'][i%3],illustrator:'Artiste '+i%31,publisher:'Editeur '+i%12,year:1995+i%31,colors:[['Bleu','Vert','Rouge'][i%3]]})),acquisitions:[]};
Object.assign(snapshot,{acquireAvailable:false,homeAvailable:false,travelAvailable:false,callAvailable:false});
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const cadence of [1,3,8]){let aggregate=[0,0,0,0],gaps=0;for(let seed=1;seed<=5;seed++){const h=[],r=rng(seed);for(let i=0;i<cadence*90;i++){const t=E.at9(E.shift('2027-01-04',Math.floor(i/cadence)))+i%cadence*3*E.HOUR;const q=E.select('daily',models,h,t,snapshot,r);if(!q){gaps++;continue;}const {model,built}=q;h.push({period:E.period('daily',t),model:model.mechanic||model.id,family:model.family,fingerprint:built.fingerprint,statement:built.stages.map(x=>x.text).join('\n'),at:t});aggregate[model.difficulty]++;}}const n=aggregate.reduce((a,b)=>a+b);console.log('Daily cadence',cadence,'issued',n,'gaps',gaps,'percent',aggregate.map(x=>Math.round(x/n*1000)/10));assert.equal(gaps,0);}
let generated=0,presented=0,eligibleGaps=0,intensities=[0,0,0,0],modes={};
for(let seed=1;seed<=8;seed++){const r=rng(seed),s=E.makeState(E.at9('2027-01-01')),state={};for(let d=0;d<365*3;d++){const now=E.at9(E.shift('2027-01-01',d)),draw=E.drawUrgent(state,now,r).draw;if(!draw.selected)continue;generated++;
 const at=draw.triggerAt;if(!E.urgentWindow('digital',at))continue;const q=E.openUrgent(s,models,at,snapshot,r);if(!q){eligibleGaps++;continue;}
 assert(E.consult(s,state,q,at));presented++;intensities[q.difficulty]++;modes[q.rewardMode]=(modes[q.rewardMode]||0)+1;
 const history=s.history.urgent,last=history.at(-1),earlier=history.slice(0,-1);assert(!earlier.some(x=>x.model===last.model&&last.at-x.at<30*E.DAY));assert(!earlier.slice(-2).some(x=>x.family===last.family));
}}
console.log('Urgent actual motor simulation',JSON.stringify({draws:generated,presented,eligibleGaps,intensityPercent:intensities.map(x=>Math.round(x/presented*1000)/10),rewardModePercent:Object.fromEntries(Object.entries(modes).map(([k,v])=>[k,Math.round(v/presented*1000)/10]))}));
assert.equal(eligibleGaps,0);
const meanDaily=E.dailyWeights.reduce((n,w,i)=>n+w*E.dailyRewards[i],0),meanUrgent=.8*E.urgentWeights.reduce((n,w,i)=>n+w*E.urgentRewards[i],0);
for(const [profile,days,daily,w,m,u] of [['modere',15,1,[35,35,65,0],140,2],['regulier',25,2,[65,65,110,110],440,4],['intensif',30,5,[150,150,150,150],600,6],['maximal',30,8,[150,150,150,150],600,7]]){
 const oldDaily=days*Array.from({length:daily},(_,i)=>[15,7.5,3.75][i]??1).reduce((a,b)=>a+b,0),newDaily=days*daily*meanDaily,main=newDaily+w.reduce((a,b)=>a+b,0)+m+u*meanUrgent;
 console.log('30-day XP profile',profile,JSON.stringify({oldDaily,newDaily,mainQuestXP:Math.round(main)}));
}
