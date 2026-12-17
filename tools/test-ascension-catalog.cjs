'use strict';
const assert=require('node:assert/strict');
const E=require('../ascension-engine'), {models}=require('../ascension-models');
const snapshot={cards:[],acquisitions:[],homeAvailable:true,travelAvailable:true,acquireAvailable:true,adventureActive:true,callAvailable:true};
for(let i=0;i<240;i++){const c={id:i+1,name:'Carte '+(i%79),ref:'R'+(i%37),tcg:'TCG '+(i%33),set:'Set '+(i%19),lang:['FR','EN','JP','KR','DE'][i%5],type:['Standard','Foil','Holo'][i%3],rarity:['C','R','SR'][i%3],illustrator:i%8?'Artiste '+i%31:'',publisher:'Editeur '+(i%12),year:1995+i%31,colors:[['Bleu','Vert','Rouge'][i%3]],origin:['gift','bulk','purchase','booster'][i%4]};snapshot.cards.push(c);}
for(let i=0;i<30;i++)snapshot.acquisitions.push({day:E.shift('2026-11-14',i),cards:snapshot.cards.slice(i*2,i*2+2)});
if(process.env.B33_TEST_BACKUP){const real=JSON.parse(require('node:fs').readFileSync(process.env.B33_TEST_BACKUP,'utf8'));Object.assign(snapshot,{cards:real.cards,acquisitions:real.journal?.entries?.filter(e=>e.kind==='acquisitions')||[],explorations:real.explorations||[],journalHistory:real.journal?.entries||[]});}
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const now=E.at9('2027-01-04'),minimum={daily:60,weekly:32,monthly:24,urgent:40};
const families={daily:8,weekly:8,monthly:6,urgent:8};let all=true;const details={};
assert.equal(new Set(models.map(m=>m.id)).size,models.length);
for(const c of Object.keys(minimum)){const pool=models.filter(x=>x.cadence===c);assert(pool.length>=minimum[c]);assert.equal(new Set(pool.map(x=>x.family)).size,families[c]);const built=[];const random=rng(1234);for(const m of pool){let ok=false;for(let i=0;i<24;i++){let b=m.build(snapshot,now,random);if(!b)continue;assert(b.stages.length);assert.equal(new Set(b.stages.map((s,i)=>s.id??String(i))).size,b.stages.length);for(const s of b.stages){if(s.kind==='acquire'&&s.required!==false){assert(!s.match);assert(!s.criteria);}if(s.kind==='multi'){assert(Array.isArray(s.answer));assert(s.answer.length>0&&s.answer.length<s.options.length);assert.equal(new Set(s.options).size,s.options.length);assert(s.answer.every(v=>s.options.includes(v)));}if(s.kind==='answer'){assert(s.options.includes(s.answer));assert(s.options.length>=2);}if(s.kind==='sequence'){assert.equal(s.target,s.sequence.length);assert.equal(new Set(s.sequence).size,s.sequence.length);}for(const id of s.after||[])assert(b.stages.some(x=>x.id===id));if(s.branch){assert(b.stages.some(x=>x.id===s.branch.from&&((x.kind==='choice'&&x.options.includes(s.branch.value))||(x.kind==='either'&&x.alternatives.some(a=>a.path===s.branch.value)))));}}if(c==='weekly'||c==='monthly')assert(b.stages.some(s=>s.required!==false&&!s.branch&&s.gate>=E.range(c,E.period(c,now)).firstSublimation));ok=true;break;}if(ok)built.push(m.id);}details[c]={definitions:pool.length,buildable:built.length};}
console.log('Catalog structural checks (not a semantic distinctness certification):',JSON.stringify(details));
function simulateDaily(sc,seed,days=30){const r=rng(seed),h=[],gaps=[];for(let i=0;i<days*8;i++){const at=now+Math.floor(i/8)*E.DAY+(i%8)*3*E.HOUR;const selected=E.select('daily',models,h,at,sc,r);if(!selected){gaps.push(i);continue;}const {model,built}=selected;h.push({period:E.period('daily',at),model:model.mechanic||model.id,family:model.family,fingerprint:built.fingerprint,statement:built.stages.map(v=>v.text).join('\n'),at});}return {issued:h.length,gaps:gaps.length};}
for(const [profile,sc] of [['rich',snapshot],['no-physical-reserve',{...snapshot,acquireAvailable:false,homeAvailable:false,travelAvailable:false,callAvailable:false}],['small',{...snapshot,cards:snapshot.cards.slice(0,40),acquisitions:snapshot.acquisitions.slice(0,10),acquireAvailable:false,callAvailable:false}]]){const rows=[1,2,3,4,5].map(seed=>simulateDaily(sc,seed));console.log('Daily stress '+profile,JSON.stringify(rows));if(rows.some(r=>r.gaps))all=false;}
for(const c of ['weekly','monthly']){const h=[],r=rng(9812);let gaps=0,steps=c==='weekly'?156:36;for(let i=0;i<steps;i++){const at=c==='weekly'?E.at9(E.shift('2027-01-04',7*i)):Date.UTC(2027,i,1,12);const selected=E.select(c,models,h,at,snapshot,r);if(!selected){gaps++;continue;}const {model,built}=selected;h.push({period:E.period(c,at),model:model.mechanic||model.id,family:model.family,fingerprint:built.fingerprint,statement:built.stages.map(v=>v.text).join('\n'),at});}console.log(c+' multi-year scheduling:',{issued:h.length,gaps,requests:steps});if(gaps)all=false;}
// Exercise both sides of each buildable branching graph without displaying content.
for(const c of ['weekly','monthly']){
 const key=c==='weekly'?'2027-01-04':'2027-01',base=E.range(c,key),pool=models.filter(x=>x.cadence===c);let attempts=0,reached=0,early=0,unavailable=0;
 for(const m of pool)for(const branch of [0,1]){
  const s=E.makeState(E.at9('2026-12-01')),r=rng(6000+attempts*31+branch);let q=null;for(let i=0;i<24&&!q;i++)q=E.open(s,c,[m],base.start,snapshot,r);if(!q){unavailable++;continue;}attempts++;let seq=0;
  for(let at=base.start;at<base.end;at+=E.DAY){E.unlock(q,at);for(let turn=0;turn<120;turn++){
   let changed=false;for(const x of q.stages){if(!x.required||x.completedAt!==null||x.openedAt===null||E.branchExcluded(q,x))continue;
    const kind=x.kind==='route'?'visit':x.kind;const value=x.kind==='dossier'?x.cases[x.progress].answer:x.kind==='answer'?x.answer:x.kind==='choice'?x.options[Math.min(branch,x.options.length-1)]:x.kind==='route'||x.kind==='sequence'?x.sequence[x.progress]:x.match;
    if(E.apply(q,{kind,value,quest:q.id,stage:x.id,caseIndex:x.progress,id:String(++seq),eligible:true,at:at+turn*1000}))changed=true;
   }if(!changed)break;}
   if(E.progress(q)===1){if(at<base.firstSublimation)early++;else reached++;break;}
  }
 }
 console.log(c+' gate graph simulation:',{attempts,reached,early,unavailable});if(early||attempts!==reached)all=false;
}
if(!all){console.log('Reserve: strict capacity not certified.');process.exitCode=2;}
