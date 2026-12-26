'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../ascension-engine'),M=require('../ascension-models'),model=M.models.find(m=>m.id==='d-archive-gap');
const now=Date.parse('2026-12-26T10:00:00+01:00'),text='Entre quelles balises l’écart d’archive est-il le plus grand ?';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ctx=vm.createContext({B33Ascension:E,B33AscensionModels:M,Math,Date,Intl,console,structuredClone,esc,state:{cards:[],rpg:{bonus:321},journal:{entries:[]}}});
vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx),clone=x=>JSON.parse(JSON.stringify(x));let total=0;
const test=(name,fn)=>{fn();console.log('PASS '+name);total++;};
const label=c=>[c.name,c.ref,c.tcg,...(c.set?[c.set]:[])].join(' · ');
function cards(){return Array.from({length:24},(_,i)=>({id:i+1,name:'Carte '+i,ref:'R033-'+i,tcg:'TCG',set:'Set',lang:i%2?'EN':'FR',type:i%2?'Foil':'Standard',position:9000+i}));}
function legacy(list=cards()){
 ctx.state.cards=list;const chosen=[0,2,7,17].map(i=>list[i]);const options=chosen.slice(1).map((c,i)=>label(chosen[i])+' → '+label(c));
 const q={id:'weekly:test',cadence:'weekly',kind:'ascension',done:false,createdAt:now-10000,end:E.at9('2026-12-28'),firstSublimation:E.at9('2026-12-26'),stages:[...Array.from({length:3},(_,i)=>({id:String(i),kind:'visit',required:true,weight:1,target:1,progress:1,completedAt:now-1000,openedAt:now-9000,gate:now-9000,seen:['proof:'+i]})),{id:'3',kind:'answer',text,options,answer:options[2],required:true,weight:2,target:1,progress:0,openedAt:now-100,completedAt:null,gate:now-500,hydratedAt:now-100,seen:[]}]};ctx.q=q;return q;
}
test('new model freezes language and finish for every physical variant',()=>{
 const list=cards();list[1]={...list[0],id:2,lang:'EN',type:'Foil'};let built;for(let i=0;i<100&&!built;i++)built=model.build({cards:list},now,Math.random);assert(built);const x=built.stages[0];assert(x.options.includes(x.answer));const identities=[...new Set(x.options.flatMap(v=>v.split(' → ')))];assert.equal(identities.length,4);
 for(const raw of identities){const found=list.filter(c=>label(c)+' · '+c.lang+' · '+c.type===raw);assert.equal(found.length,1);assert(!raw.includes('900'));}
});
test('unique legacy matches keep the exact question, pair order and correct answer',()=>{
 const q=legacy(),before=clone(q),oldAnswer=q.stages[3].answer;assert(run('ascensionRepairArchiveGap(q,'+now+')'));assert.equal(E.progress(q),.6);assert.deepEqual(q.stages.slice(0,3),before.stages.slice(0,3));
 const expand=raw=>raw.split(' → ').map(v=>{const c=ctx.state.cards.find(c=>label(c)===v);return v+' · '+c.lang+' · '+c.type;}).join(' → ');assert.deepEqual(q.stages[3].options,before.stages[3].options.map(expand));assert.equal(q.stages[3].answer,expand(oldAnswer));assert.equal(ctx.state.rpg.bonus,321);const once=JSON.stringify(q);assert(!run('ascensionRepairArchiveGap(q,'+now+')'));assert.equal(JSON.stringify(q),once);
});
test('ambiguous legacy variants renew only the unanswered stage',()=>{
 const list=cards();list[1]={...list[0],id:2,lang:'EN',type:'Foil'};const q=legacy(list),before=clone(q);assert(run('ascensionRepairArchiveGap(q,'+now+')'));assert.deepEqual(q.stages.slice(0,3),before.stages.slice(0,3));
 const x=q.stages[3];for(const k of ['id','required','weight','target','progress','openedAt','completedAt','gate','hydratedAt','seen'])assert.deepEqual(x[k],before.stages[3][k]);assert(x.options.includes(x.answer));assert(x.options.every(v=>v.split(' → ').every(v=>v.split(' · ').length===6)));assert.equal(E.progress(q),.6);assert.equal(ctx.state.rpg.bonus,321);assert(E.apply(q,{kind:'answer',quest:q.id,stage:x.id,value:x.answer,id:'answer',at:now}));assert.equal(E.progress(q),1);
});
test('completed questions and their rewards remain untouched',()=>{
 const q=legacy();Object.assign(q,{done:true,rewarded:true,xpEarned:150});const before=JSON.stringify(q);assert(!run('ascensionRepairArchiveGap(q,'+now+')'));assert.equal(JSON.stringify(q),before);
 q.done=false;q.stages[3].completedAt=now;const stage=JSON.stringify(q.stages[3]);assert(!run('ascensionRepairArchiveGap(q,'+now+')'));assert.equal(JSON.stringify(q.stages[3]),stage);
});
test('frozen variant details render independently of current collection or hidden answer',()=>{
 const q=legacy();run('ascensionRepairArchiveGap(q,'+now+')');const before=JSON.stringify(q),html=run('ascensionStageMarkup(q)');assert(html.includes('<dt>Langue</dt>'));assert(html.includes('<dt>Type</dt>'));assert(html.includes('<dd>EN</dd>'));assert(html.includes('<dd>Foil</dd>'));assert(!html.includes('9000'));ctx.state.cards=[];assert.equal(run('ascensionStageMarkup(q)'),html);assert.equal(JSON.stringify(q),before);q.stages[3].answer='HIDDEN';assert.equal(run('ascensionStageMarkup(q)'),html);
});
test('same-name same-reference variants have distinct short answer labels',()=>{
 const a='Même carte · REF033 · TCG · Set · FR · Standard',b='Même carte · REF033 · TCG · Set · EN · Foil',c='Autre · REF034 · TCG · Set · FR · Standard',d='Dernière · REF035 · TCG · Set · FR · Standard';
 ctx.q={id:'same',cadence:'weekly',stages:[{id:'0',kind:'answer',text,options:[a+' → '+b,b+' → '+c,c+' → '+d],answer:'SECRET',openedAt:now,completedAt:null,progress:0,target:1,required:true}]};const html=run('ascensionStageMarkup(q)');assert(html.includes('Même carte · REF033 · FR · Standard → Même carte · REF033 · EN · Foil'));assert(html.includes('Autre → Dernière'));assert(!html.includes('SECRET'));
});
test('no feasible replacement leaves an explicit unavailable stage, never guessed variants',()=>{
 const list=cards();list[1]={...list[0],id:2,lang:'EN',type:'Foil'};const q=legacy(list);ctx.state.cards=list.slice(0,2);const before=clone(q.stages[3]);assert(run('ascensionRepairArchiveGap(q,'+now+')'));assert(q.stages[3].techUnavailable);assert.deepEqual(q.stages[3].options,before.options);assert.equal(q.stages[3].answer,before.answer);assert.equal(E.progress(q),.6);
});
console.log('Variant identity checks: '+total);
