'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../ascension-engine'),M=require('../ascension-models');
let now=Date.parse('2026-12-26T09:02:00+01:00'),saves=0;
const FakeDate=class extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
const ctx=vm.createContext({B33Ascension:E,B33AscensionModels:M,Date:FakeDate,Intl,Math,console,structuredClone,
 document:{hidden:false},esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),state:{cards:[],journal:{entries:[]},rpg:{awake:true,bonus:321,quests:{},questArchive:[]}},
 checkBinderStorage:()=>false,savePlayerBookkeeping:()=>saves++,queueMicrotask:()=>{},journalAdd:(kind,x)=>ctx.state.journal.entries.push({kind,...x}),artifactDefinition:()=>null});
vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter.js'),'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),clone=x=>JSON.parse(JSON.stringify(x));let count=0;
function test(name,fn){fn();count++;console.log('PASS '+name);}
function fixture(cadence='weekly'){
 const period=E.period(cadence,now),range=E.range(cadence,period),start=range.start;
 return {id:cadence+':test',kind:'ascension',cadence,period,model:'repair-test',title:'Le premier degré',createdAt:start,end:range.end,firstSublimation:range.firstSublimation,difficulty:0,done:false,rewarded:false,xpEarned:0,
 stages:Array.from({length:5},(_,i)=>({id:String(i),kind:i<3?'visit':'answer',text:'Question fictive ?',required:true,weight:1,target:1,progress:i<3?1:0,openedAt:i===4?null:start,completedAt:i<3?start+1000:null,gate:i===4?range.firstSublimation:start,seen:i<3?['proof-'+i]:[],options:['A','B','C'],answer:'A',...(i===4?{hydratedAt:now}:{} )}))};
}
function install(q){const a=E.makeState(Date.parse('2026-12-17T15:12:16Z'));a.quests[q.cadence]=q;a.applied={};ctx.state.rpg.ascension=a;ctx.state.rpg.quests={};ctx.state.rpg.bonus=321;ctx.state.journal.entries=[];return a;}
function failed(q){delete q.stages[4].target;q.stages[4].openedAt=now;Object.assign(q,{done:true,failed:true,rewarded:false,verdict:'Échec',ratio:null,completedAt:new Date(now).toISOString()});const a=install(q);a.receipts[q.id]={id:q.id,cadence:q.cadence,period:q.period,title:q.title,at:now,natural:false,xp:0,reward:null,verdict:'Échec',ratio:null};a.applied[q.id]=true;ctx.state.journal.entries=[{kind:'ascension-adventure',questId:q.id,verdict:'Échec',xp:0,note:'Note conservée'},{kind:'other',note:'Sans changement'}];return a;}
test('invalid targets, weights and progress never settle, even after the deadline',()=>{
 for(const [field,value] of [['target',undefined],['target',null],['target',0],['target',NaN],['weight',NaN],['progress',NaN]]){
  const q=fixture();q.stages[3][field]=value;const a=install(q);assert.equal(E.progress(q),0);assert.equal(E.settle(a,q,now),null);assert.equal(E.settle(a,q,q.end+1),null);assert.equal(q.done,false);assert.equal(Object.keys(a.receipts).length,0);
 }
});
test('the frozen 60% and all completed evidence survive target restoration',()=>{
 const q=fixture();delete q.stages[4].target;const proofs=clone(q.stages.slice(0,4));assert(E.repairHydratedTargets(q));assert.equal(E.progress(q),.6);assert.deepEqual(q.stages.slice(0,4),proofs);assert(!E.repairHydratedTargets(q));assert.equal(E.settle(install(q),q,now),null);
});
test('hydration applies the implicit target before a correct answer is submitted',()=>{
 const q=fixture();Object.assign(q.stages[3],{dynamicCandidates:['d-quick-discriminant'],hydratedAt:undefined});
 const temporary={id:'d-quick-discriminant',cadence:'daily',build:()=>({stages:[{kind:'answer',text:'Nouvelle preuve ?',options:['A','B','C'],answer:'A'}]})};M.models.push(temporary);
 try{install(q);assert(run('ascensionHydrate(state.rpg.ascension.quests.weekly)'));assert.equal(q.stages[3].target,1);assert(E.apply(q,{kind:'answer',quest:q.id,stage:'3',value:'A',id:'answer:1',at:now}));assert.equal(q.stages[3].progress,1);assert.equal(q.stages[3].completedAt,now);}finally{M.models.pop();}
});
test('a persisted Saturday failure reopens at 60%, preserves notes and never adds XP',()=>{
 const a=failed(fixture()),before=clone(a.quests.weekly.stages.slice(0,4));ctx.state=clone(ctx.state);
 assert(run('ascensionRepairProgress(state.rpg.ascension)'));const q=ctx.state.rpg.ascension.quests.weekly;
 assert.equal(q.done,false);assert.equal(q.failed,false);assert.equal(E.progress(q),.6);assert.deepEqual(q.stages.slice(0,4),before);assert.equal(ctx.state.rpg.bonus,321);assert.equal(Object.keys(ctx.state.rpg.ascension.receipts).length,0);assert.equal(Object.keys(ctx.state.rpg.ascension.applied).length,0);assert.equal(ctx.state.journal.entries[0].note,'Note conservée');assert.equal(ctx.state.journal.entries[1].note,'Sans changement');assert.notEqual(ctx.state.journal.entries[0].verdict,'Échec');
 const once=JSON.stringify(ctx.state);assert(!run('ascensionRepairProgress(state.rpg.ascension)'));assert.equal(JSON.stringify(ctx.state),once);
});
test('normal sync persists recovery, mirrors it and credits final completion once',()=>{
 failed(fixture());ctx.state.rpg.ascension.quests.daily={id:'daily:fixture',kind:'ascension',cadence:'daily',period:E.period('daily',now),done:true,rewarded:true,completedAt:new Date(now).toISOString(),end:E.range('daily',E.period('daily',now)).end,stages:[],xpEarned:0};run("ascensionReleaseEpoch=Date.parse('2026-12-17T15:12:16Z')");const before=saves;run('ascensionSync()');const q=ctx.state.rpg.ascension.quests.weekly;assert(saves>before);assert.equal(q.done,false);assert.equal(ctx.state.rpg.quests.weekly,q);assert.equal(E.progress(q),.6);
 for(const x of q.stages.filter(x=>x.completedAt===null))run("ascensionEvent('answer',"+JSON.stringify({quest:q.id,stage:x.id,value:'A',id:'finish:'+x.id})+")");
 assert.equal(q.done,true);assert.equal(q.failed,false);assert.equal(q.xpEarned,150);assert.equal(ctx.state.rpg.bonus,471);ctx.state=clone(ctx.state);run('ascensionSync()');assert.equal(ctx.state.rpg.bonus,471);assert.equal(ctx.state.journal.entries.filter(e=>e.questId===q.id&&e.verdict==='Sublimation').length,1);
});
test('a legitimate unfinished week remains open Saturday and closes normally Monday',()=>{
 const q=fixture(),a=install(q);assert.equal(E.settle(a,q,now),null);const rec=E.settle(a,q,q.end);assert.equal(rec.natural,true);assert.equal(rec.verdict,'Réussite partielle');assert.equal(rec.xp,65);assert.equal(E.settle(a,q,q.end+1),null);
});
test('real failures, rewards, unrelated corruption and expired periods are not reopened',()=>{
 for(const change of [a=>{a.receipts['weekly:test'].ratio=.2;},a=>{a.receipts['weekly:test'].natural=true;},a=>{a.receipts['weekly:test'].xp=35;},a=>{a.quests.weekly.rewarded=true;},a=>{a.receipts['weekly:test'].at=a.quests.weekly.end;},a=>{a.quests.weekly.end=now;},a=>{a.quests.weekly.stages[4].target=1;}]){
  const a=failed(fixture());change(a);const rec=clone(a.receipts);run('ascensionRepairProgress(state.rpg.ascension)');assert.equal(a.quests.weekly.done,true);assert.deepEqual(a.receipts,rec);assert.equal(ctx.state.rpg.bonus,321);
 }
});
test('the same identifiable monthly incident recovers during its active period',()=>{
 now=Date.parse('2027-01-26T10:00:00+01:00');const a=failed(fixture('monthly'));assert(run('ascensionRepairProgress(state.rpg.ascension)'));assert.equal(a.quests.monthly.done,false);assert.equal(E.progress(a.quests.monthly),.6);assert.equal(ctx.state.rpg.bonus,321);
});
test('discriminant evidence uses the existing carousel without changing stored question or answers',()=>{
 const label=c=>[c.name,c.ref,c.tcg,...(c.set?[c.set]:[])].join(' · ');
 const cards=[{name:'Ritter',ref:'23-033C',tcg:'Final Fantasy Trading Card Game',set:'Hidden Trials',illustrator:'Square Enix',publisher:'Square Enix'},{name:'Squall',ref:'6-033H',tcg:'Final Fantasy Trading Card Game',set:'Opus VI',illustrator:'Yoshitaka Amano',publisher:'Square Enix'},{name:'Bouclier de lumière de Teyo',ref:'033/264 WAR',tcg:'Magic: The Gathering',set:'La Guerre des Planeswalkers',illustrator:'Igor Kieryluk',publisher:'Wizards of the Coast'}];
 ctx.fixtureText='Un seul de ces trois critères isole '+label(cards[1])+' parmi les inscriptions suivantes. Lequel ?\n'+cards.map(c=>label(c)+' · '+c.illustrator+' · '+c.publisher+' · '+c.tcg).join('\n');
 const text=ctx.fixtureText,view=run('ascensionQuestionMarkup(fixtureText)');assert.equal(view.rows.length,3);assert.equal(view.rows[1].illustrator,'Yoshitaka Amano');assert.equal(view.rows[2].ref,'033/264 WAR');assert(view.html.includes('data-a-carousel-track'));assert(view.html.includes('Carte 1 / 3'));assert(view.html.includes('<dt>Illustrateur</dt>'));assert.equal(ctx.fixtureText,text);
 ctx.fixtureText=text.replace('Yoshitaka Amano','<script>test</script>');assert(run('ascensionQuestionMarkup(fixtureText)').html.includes('&lt;script&gt;test&lt;/script&gt;'));
 ctx.fixtureText=text.replace('Square Enix · Square Enix · Final Fantasy Trading Card Game','Square Enix · Square Enix · Other');assert.equal(run('ascensionQuestionMarkup(fixtureText)').rows.length,0);
});
console.log('Progress recovery and discriminant checks: '+count);
