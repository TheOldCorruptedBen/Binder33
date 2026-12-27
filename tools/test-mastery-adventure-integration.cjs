'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),E=require('../mastery-adventure-engine');
const base=path.resolve(__dirname,'..'),engine=fs.readFileSync(path.join(base,'class-progression.js'),'utf8'),adapter=fs.readFileSync(path.join(base,'mastery-adventures.js'),'utf8'),app=fs.readFileSync(path.join(base,'binder-app.js'),'utf8');
const traits=[{name:'Force'},{name:'Chance',origin:'booster',className:'Éclaireur du Hasard'},{name:'Perception',origin:'bulk',className:'Traqueur de Fragments'},{name:'Intelligence',className:'Gardien des Archives'},{name:'Agilité',origin:'purchase',className:'Lame du Marchand'},{name:'Charisme',origin:'gift',className:'Tisseur de Liens'}];
function world(name='Lame du Marchand'){
 const w={state:{cards:[{id:1,ref:'old',tcg:'T',origin:'purchase'}],nextId:2,explorations:[{id:1}],rpg:{awake:'yes',bonus:321,className:name,classRanks:{[name]:0},classJudgments:{lastLevel:10,pending:[]},history:[]}},page:'player',metrics:{level:10,stats:[6,16,16,16,16,16]},B33Mastery:E,rpgCharacteristics:traits,structuredClone,tradeOrigins:['trade_shop','trade_nomad'],isTrade:c=>['trade_shop','trade_nomad'].includes(c.origin),rpgExplorationPurchase:c=>c.origin==='purchase'&&c.explorationId===1,trioKey:c=>c.tcg+'|'+c.ref,rpgMetrics:()=>w.metrics,savePlayerBookkeeping:()=>{},checkBinderStorage:()=>false,render:()=>w.classProgressionSync(),rpgNotice:()=>{},document:{querySelector:()=>null},esc:v=>String(v),systemFooter:v=>v,console};
 vm.createContext(w);vm.runInContext(adapter+'\n'+engine+'\n'+app.match(/function rpgClassRank\(level\)\{[^\n]*\}/)[0],w);return w;
}
function add(w,origin='purchase',extra={}){const c={id:w.state.nextId++,ref:'new'+w.state.nextId,tcg:'T',origin,...extra};w.state.cards.push(c);w.classMasteryAcquired(c);return c;}
function solve(ep){let e=E.credit(ep,'certification',ep.capUnits)||ep;const d=E.definition(e.kind,e.rank,e.seed,e.rulesVersion??1),a=x=>{const n=E.act(e,x);assert(n);e=n};
 if(e.kind==='agility')d.solution.forEach(id=>a({type:'trade',id}));
 if(e.kind==='perception'){a({type:'drawer',id:String(d.targetDrawer)});for(let i=0;i<d.required;i++)a({type:'reveal',id:d.target.id});a({type:'select',id:d.target.id});a({type:'finish'});}
 if(e.kind==='intelligence'){d.required.forEach(id=>a({type:'document',id}));Object.entries({card:d.names[d.targetIndex],stop:d.stops[d.targetIndex],proof:'status'}).forEach(([field,value])=>a({type:'hypothesis',field,value}));a({type:'finish'});}
 if(e.kind==='charisma'){d.people.forEach(p=>a({type:'listen',id:p.id}));d.steps.forEach(s=>a({type:'proposal',choice:s.type,from:s.from,to:s.to}));a({type:'finish'});}
 if(e.kind==='chance'){d.needed.forEach(id=>a({type:'explore',id}));d.inspect.forEach(id=>a({type:'inspect',id}));a({type:'finish'});}return e;
}
{
 const w=world('Tisseur de Liens'),r=w.state.rpg;r.classRanks={'Tisseur de Liens':1};r.classQuest={target:'Lame du Marchand',type:'class',rank:0,judgmentLevel:10,ids:['1'],need:3,baseClass:true};r.classJudgments.pending=[10];w.state.cards.push({id:2},{id:3});w.state.nextId=4;const old=JSON.stringify(r.classQuest);w.classProgressionSync();assert.equal(JSON.stringify(r.classQuest),old);assert.equal(w.classFreshCards(r.classQuest),2);assert.equal(w.classActiveMastery(),null);add(w);w.classJudgmentComplete(r.classQuest);assert.equal(r.className,'Lame du Marchand');assert.equal(r.classRanks['Lame du Marchand'],0);const q=w.classActiveMastery();assert(q.adventure);assert.equal(q.adventure.episodes.agility.earnedUnits,0);assert.equal(r.bonus,321);
 console.log('PASS held class judgment 2/3 is unchanged; third card completes it; adventure I begins with no replayed cards or XP change');
}
{
 const w=world();w.classProgressionSync();const q=w.classActiveMastery();add(w,'gift');add(w,'bulk');assert.equal(q.adventure.episodes.agility.earnedUnits,20);const first=add(w,'purchase');assert.equal(q.adventure.episodes.agility.earnedUnits,40);w.classMasteryAcquired(first);w.classMasteryAcquired(w.state.cards[0]);assert.equal(q.adventure.episodes.agility.earnedUnits,40);first.origin='bulk';w.masteryEnsure(q);assert.equal(q.adventure.episodes.agility.earnedUnits,40);for(let i=0;i<50;i++)add(w);const e=q.adventure.episodes.agility;assert.equal(e.earnedUnits,e.capUnits);w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],0);q.adventure.episodes.agility=solve(e);w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],1);assert.equal(w.state.rpg.bonus,321);assert.equal(w.classActiveMastery().rank,2);assert.equal(w.classActiveMastery().adventure.episodes.agility.earnedUnits,0);assert.equal(w.state.rpg.classProgression.archive.length,1);w.classMasteryComplete(q);assert.equal(w.state.rpg.classProgression.archive.length,1);
 console.log('PASS purchase 2 tokens / other addition 1 token; no duplicate/edit/baseline minting, lifetime cap, no free-path award, solved adventure awards once and next stratum starts empty');
}
for(const [name,kind,cases] of [['Traqueur de Fragments','perception',[['bulk',{},10],['purchase',{explorationId:1},7],['purchase',{},5]]],['Gardien des Archives','intelligence',[['bulk',{ref:'unique'},10],['gift',{ref:'unique'},5],['bulk',{ref:'old'},5]]],['Tisseur de Liens','charisma',[['gift',{},10],['trade_shop',{},10],['trade_nomad',{},10],['purchase',{},5]]],['Éclaireur du Hasard','chance',[['booster',{},10],['purchase',{},5]]]]){
 const w=world(name);w.classProgressionSync();const q=w.classActiveMastery();let total=0;for(const [origin,extra,n] of cases){add(w,origin,extra);total+=n;assert.equal(q.adventure.episodes[kind].earnedUnits,total);}console.log('PASS exact acquisition resource rate: '+kind);
}
{
 const w=world(),r=w.state.rpg;r.classRanks['Lame du Marchand']=1;w.state.cards.push({id:2,ref:'A',tcg:'T',origin:'purchase'},{id:3,ref:'B',tcg:'T',origin:'gift'});w.state.nextId=4;r.classProgression={schema:1,masteries:{'Lame du Marchand':{target:'Lame du Marchand',rank:2,ids:['1'],firstId:2,openedAt:'2026-12-27T00:00:00Z',references:['T|old'],specialNeed:3,freeNeed:8,cards:[{id:'2',reference:'T|A',special:true},{id:'3',reference:'T|B',special:false}]}}};w.classProgressionSync();const q=w.classActiveMastery(),before=q.adventure.episodes.agility.earnedUnits;assert.equal(before,15);w.classProgressionSync();assert.equal(q.adventure.episodes.agility.earnedUnits,before);assert.equal(q.cards.length,2);assert.equal(JSON.parse(JSON.stringify(q)).adventure.episodes.agility.earnedUnits,15);add(w,'purchase');assert.equal(q.adventure.episodes.agility.earnedUnits,35);w.masteryEnsure(q);assert.equal(q.adventure.episodes.agility.earnedUnits,35);
 console.log('PASS in-progress legacy mastery keeps counted cards as frozen resources and survives repeated initialization and backup JSON');
}
{
 const w=world(),r=w.state.rpg;r.classRanks['Lame du Marchand']=1;r.classQuest={target:'Lame du Marchand',type:'rank',rank:2,judgmentLevel:10,ids:['1'],need:3};r.classJudgments.pending=[10];w.state.cards.push({id:2,ref:'A',tcg:'T',origin:'purchase'},{id:3,ref:'B',tcg:'T',origin:'purchase'});w.state.nextId=4;w.classProgressionSync();assert.equal(w.classFreshCards(r.classQuest),2);assert.equal(w.classActiveMastery(),r.classQuest);assert.equal(r.classQuest.adventure.episodes.agility.earnedUnits,20);const q=r.classQuest;w.classJudgmentComplete(q);assert.equal(r.classRanks[q.target],1);q.adventure.episodes.agility=solve(q.adventure.episodes.agility);w.classMasteryComplete(q);assert.equal(r.classRanks[q.target],2);assert.equal(r.classQuest,undefined);
 console.log('PASS legacy stratum judgments become adventures without losing their two counted cards or bypassing the required puzzle');
}
{
 const name='Lame du Marchand + Tisseur de Liens',w=world(name);w.classProgressionSync();const q=w.classActiveMastery();add(w,'purchase');assert.equal(q.adventure.episodes.agility.earnedUnits,20);assert.equal(q.adventure.episodes.charisma.earnedUnits,5);q.adventure.episodes.agility=solve(q.adventure.episodes.agility);w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[name],0);q.adventure.episodes.charisma=solve(q.adventure.episodes.charisma);w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[name],1);assert.equal(w.state.rpg.bonus,321);
 console.log('PASS dual classes require both saved chapters, earned resources remain separate and rank is granted only once');
}

{
 const w=world();w.classProgressionSync();const q=w.classActiveMastery();
 const prior=JSON.stringify({cards:w.state.cards,bonus:w.state.rpg.bonus,judgment:w.state.rpg.classQuest});
 let session=w.masteryQuizBegin();assert(session);
 const answer=(s,i,ok=true,assisted=false)=>w.masteryQuizAnswer(s,i,ok,assisted);
 for(let i=0;i<9;i++)assert.equal(answer(session,i),0);
 assert.equal(q.adventure.episodes.agility.earnedUnits,0);assert.equal(answer(session,9),5);
 assert.equal(answer(session,9),0);assert.equal(q.adventure.episodes.agility.earnedUnits,5);
 for(let i=10;i<20;i++)answer(session,i);assert.equal(q.adventure.episodes.agility.earnedUnits,10);
 assert.equal(answer(session,20,false),0);assert.equal(q.adventure.episodes.agility.earnedUnits,10);
 session=w.masteryQuizBegin();for(let i=0;i<9;i++)answer(session,i);
 session=w.masteryQuizBegin();for(let i=0;i<9;i++)answer(session,i);assert.equal(q.adventure.episodes.agility.earnedUnits,10);
 answer(session,9,true,true);for(let i=10;i<19;i++)answer(session,i);assert.equal(q.adventure.episodes.agility.earnedUnits,10);assert.equal(answer(session,19),5);
 add(w,'purchase');add(w,'gift');assert.equal(q.adventure.episodes.agility.earnedUnits,45);
 session=w.masteryQuizBegin();for(let i=0;i<40;i++)answer(session,i);assert.equal(q.adventure.episodes.agility.earnedUnits,60);
 q.adventure.episodes.agility=E.reset(q.adventure.episodes.agility);assert.equal(q.adventure.episodes.agility.state.inventory.coin,60);
 for(let i=40;i<50;i++)answer(session,i);assert.equal(q.adventure.episodes.agility.earnedUnits,60);
 assert.equal(w.state.rpg.bonus,321);assert.equal(w.state.rpg.classQuest,undefined);
 console.log('PASS quiz runs: 9/10/20 streaks, no replay/duplicate credit, no cumulative short runs, assisted answer breaks streak, shared cap/reset');
}
{
 const w=world();w.classProgressionSync();let q=w.classActiveMastery(),session=w.masteryQuizBegin();
 w.state.rpg.classQuest={type:'class',target:'Tisseur de Liens',need:3,ids:['1']};for(let i=0;i<10;i++)w.masteryQuizAnswer(session,i,true);assert.equal(q.adventure.episodes.agility.earnedUnits,0);assert.equal(w.masteryQuizBegin(),null);
 delete w.state.rpg.classQuest;q.adventure.episodes.agility.solved=true;assert.equal(w.masteryQuizBegin(),null);
 const other=world('Traqueur de Fragments');other.classProgressionSync();assert.equal(other.masteryQuizBegin(),null);
 console.log('PASS no quiz stock without an active unsolved agility mastery; no funding class judgments, other classes or a changed target');
}

{
 const w=world();w.classProgressionSync();const session=w.masteryQuizBegin(),q=w.classActiveMastery();
 for(let i=0;i<9;i++)w.masteryQuizAnswer(session,i,true);
 q.openedAt='another-episode';assert.equal(w.masteryQuizAnswer(session,9,true),0);assert.equal(q.adventure.episodes.agility.earnedUnits,0);
 console.log('PASS an ongoing quiz never transfers its streak reward into a replaced mastery');
}
