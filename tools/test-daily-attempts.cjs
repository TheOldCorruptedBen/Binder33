'use strict';
// Synthetic domain fixtures only; no player data or future quest content.
const assert=require('node:assert/strict'),E=require('../ascension-engine');
const release=Date.parse('2026-12-17T15:12:16Z'),now=E.at9('2026-12-22')+E.HOUR;
let serial=0,passed=0;
const check=(name,fn)=>{fn();console.log('PASS '+name);passed++;};
function fixture(kind='answer',cadence='daily',at=now){
 const definition={kind,text:'Synthetic',target:1,options:['A','B','C'],answer:'A'};
 if(kind==='multi')definition.answer=['A','B'];
 if(['sequence','memorySequence'].includes(kind))Object.assign(definition,{target:2,sequence:['A','B']});
 if(kind==='dossier')Object.assign(definition,{target:2,cases:[{text:'Synthetic 1',options:['A','B','C'],answer:'A'},{text:'Synthetic 2',options:['A','B','C'],answer:'B'}]});
 const s=E.makeState(release),model={cadence,id:'test',family:'synthetic',difficulty:1,build:()=>({title:'Synthetic daily',stages:[definition,...(['weekly','monthly'].includes(cadence)?[{kind:'visit',match:'journal',gate:E.range(cadence,E.period(cadence,at)).firstSublimation}]:[])]})};
 const q=E.open(s,cadence,[model],at,{},()=>.4);assert(q);
 if(kind.startsWith('memory'))E.dispatch(s,{id:'start:'+ ++serial,at:at+1,kind:'memoryStart',quest:q.id,stage:q.stages[0].id});
 return {s,q,at};
}
function event(f,value,extras={}){const stage=f.q.stages[0];return {id:'attempt:'+ ++serial,at:f.at+10+serial,kind:stage.kind,quest:f.q.id,stage:stage.id,caseIndex:stage.progress,progressIndex:stage.progress,expectedMistakes:f.q.answerMistakes||0,value,...extras};}
function submit(f,value,extra){return E.dispatch(f.s,event(f,value,extra));}
function finish(f){while(!f.q.done){const x=f.q.stages[0],value=x.kind==='dossier'?x.cases[x.progress].answer:['sequence','memorySequence'].includes(x.kind)?x.sequence[x.progress]:x.answer;const r=submit(f,value);assert(r.changed);}}
for(const kind of ['answer','multi','sequence','memory','memorySequence','dossier']){
 check(kind+': first mistake halves XP, state survives serialization and success pays once',()=>{
  let f=fixture(kind);assert(E.dailyAnswerLimited(f.q));const before=f.q.stages[0].progress;
  const bad=kind==='multi'?['C']:'C',ev=event(f,bad);assert(E.dispatch(f.s,ev).changed);assert.equal(f.q.answerMistakes,1);assert.equal(f.q.stages[0].progress,before);assert(!f.q.done);
  assert.equal(E.dispatch(f.s,ev).changed,false);assert.equal(f.q.answerMistakes,1);
  const s=JSON.parse(JSON.stringify(f.s));f={...f,s,q:s.quests.daily};finish(f);assert.equal(f.q.xpEarned,7.5);assert.equal(f.s.receipts[f.q.id].xpMultiplier,.5);assert.equal(f.q.verdict,'Sublimation');assert.equal(E.settle(f.s,f.q,f.at+500),null);
  assert.equal(submit(f,'C').changed,false);assert.equal(f.q.xpEarned,7.5);
 });
 check(kind+': second mistake fails immediately with no XP and no third attempt',()=>{const f=fixture(kind),bad=kind==='multi'?['C']:'C';submit(f,bad);const r=submit(f,bad);assert(r.changed);assert(f.q.done&&f.q.failed&&f.q.answerFailed);assert.equal(f.q.answerMistakes,2);assert.equal(f.q.xpEarned,0);assert.equal(r.earned.length,1);assert.equal(r.earned[0].verdict,'Échec');assert.equal(submit(f,'A').changed,false);assert.equal(Object.keys(f.s.receipts).length,1);});
 check(kind+': no mistakes retain full XP',()=>{const f=fixture(kind);finish(f);assert.equal(f.q.xpEarned,15);assert.equal(f.q.answerMistakes,undefined);});
}
check('one shared budget across different daily stages',()=>{const f=fixture();f.q.stages.push({...structuredClone(f.q.stages[0]),id:'next',openedAt:null,after:['0']});submit(f,'C');submit(f,'A');assert(!f.q.done);const next=f.q.stages[1];const r=E.dispatch(f.s,{id:'next:'+ ++serial,kind:'answer',quest:f.q.id,stage:next.id,at:f.at+1000,value:'B',progressIndex:0,expectedMistakes:1});assert(r.changed);assert(f.q.failed&&f.q.done);assert.equal(f.q.answerMistakes,2);assert.equal(f.q.xpEarned,0);});
check('malformed, empty, stale, unrevealed and unrelated submissions do not consume errors',()=>{
 const f=fixture('multi');for(const value of [[],['UNKNOWN'],['C','C'],'C']){assert.equal(submit(f,value).changed,false);assert.equal(f.q.answerMistakes,undefined);}
 assert.equal(submit(f,['C'],{quest:'other'}).changed,false);assert.equal(submit(f,['C'],{stage:'other'}).changed,false);assert.equal(submit(f,['C'],{progressIndex:4}).changed,false);
 submit(f,['C']);assert.equal(f.q.answerMistakes,1);assert.equal(submit(f,['C'],{expectedMistakes:0}).changed,false);assert.equal(f.q.answerMistakes,1);
 const seq=fixture('sequence');const good=event(seq,'A');E.dispatch(seq.s,good);assert.equal(E.dispatch(seq.s,good).changed,false);assert.equal(seq.q.answerMistakes,undefined);
 const dossier=fixture('dossier');assert.equal(submit(dossier,'C',{caseIndex:7}).changed,false);assert.equal(dossier.q.answerMistakes,undefined);
 const closed=fixture();closed.q.stages[0].openedAt=null;closed.q.stages[0].gate=now+E.HOUR;assert.equal(submit(closed,'C').changed,false);assert.equal(closed.q.answerMistakes,undefined);
});
check('memory reread preserves the quest-wide mistake',()=>{const f=fixture('memorySequence');submit(f,'C');E.dispatch(f.s,event(f,'retry',{kind:'memoryRetry'}));assert.equal(f.q.answerMistakes,1);E.dispatch(f.s,event(f,'start',{kind:'memoryStart'}));submit(f,'C');assert(f.q.failed);});
check('weekly, monthly and urgent answers retain their existing rules',()=>{for(const cadence of ['weekly','monthly','urgent']){const f=cadence==='urgent'?fixture():fixture('answer',cadence,cadence==='monthly'?E.at9('2027-01-05')+E.HOUR:now);if(cadence==='urgent'){f.q.cadence='urgent';f.q.kind='ascensionUrgent';f.q.status='accepted';}const before=JSON.stringify(f.q);for(let i=0;i<4;i++)assert.equal(E.apply(f.q,event(f,'C')),false);assert.equal(JSON.stringify(f.q),before);assert(!E.dailyAnswerLimited(f.q));}});
check('non-answer daily actions carry no attempt penalty',()=>{const f=fixture();f.q.stages[0].kind='choice';for(const val of ['C','B']){if(f.q.done)break;submit(f,val);}assert.equal(f.q.answerMistakes,undefined);assert.equal(f.q.xpEarned,15);});
check('33-day multiplier composes with the half reward',()=>{const f=fixture('answer','daily',E.at9('2026-12-21')+E.HOUR);submit(f,'C');finish(f);assert.equal(f.q.xpEarned,15);});
check('failed daily keeps the existing three-hour renewal and historical receipt',()=>{const f=fixture();submit(f,'C');submit(f,'B');const completed=Date.parse(f.q.completedAt),model={cadence:'daily',id:'replacement',family:'other',difficulty:0,build:()=>({stages:[{kind:'visit',match:'journal'}]})};assert.equal(E.tick(f.s,[model],completed+3*E.HOUR-1,{},()=>.4).issued.length,0);assert.equal(E.tick(f.s,[model],completed+3*E.HOUR,{},()=>.4).issued.length,1);assert.equal(f.s.quests.daily.answerMistakes,undefined);assert.equal(f.s.archive[0].answerMistakes,2);assert.equal(f.s.receipts[f.q.id].xp,0);});
check('already completed quests and old receipts remain byte-identical',()=>{const f=fixture();finish(f);const before=JSON.stringify(f.s);E.dispatch(f.s,event(f,'C'));assert.equal(JSON.stringify(f.s),before);});
check('optional daily XP is halved with the main reward',()=>{const f=fixture();f.q.stages.push({id:'bonus',kind:'visit',required:false,openedAt:now,completedAt:now,target:1,progress:1,weight:1,bonusXp:7});submit(f,'C');finish(f);assert.equal(f.q.xpEarned,11);});
check('favor bonus uses the same multiplier and is credited only once',()=>{
 const vm=require('node:vm'),fs=require('node:fs'),f=fixture();submit(f,'C');finish(f);f.s.rewards=[{family:'favor',charges:1,xp:3,at:now-1}];
 const state={rpg:{bonus:100,ascension:f.s}},context=vm.createContext({B33Ascension:E,B33AscensionModels:{models:[]},state,Date,Intl,Math,console,structuredClone,document:{hidden:false},queueMicrotask:()=>{}});
 vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter.js'),'utf8'),context);
 assert(vm.runInContext('ascensionCredit(state.rpg.ascension,Object.values(state.rpg.ascension.receipts))',context));assert.equal(state.rpg.bonus,109);assert.equal(f.q.xpEarned,9);assert.equal(f.s.rewards[0].charges,0);
 assert.equal(vm.runInContext('ascensionCredit(state.rpg.ascension,Object.values(state.rpg.ascension.receipts))',context),false);assert.equal(state.rpg.bonus,109);
});
console.log('Daily attempt policy checks: '+passed);
