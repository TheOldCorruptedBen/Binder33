'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../class-progression.js'),'utf8');
const rankFunction=fs.readFileSync(path.join(__dirname,'../binder-app.js'),'utf8').match(/function rpgClassRank\(level\)\{[^\n]*\}/)[0];
const traits=[{name:'Force'},{name:'Chance',origin:'booster',className:'Éclaireur du Hasard'},{name:'Perception',origin:'bulk',className:'Traqueur de Fragments'},{name:'Intelligence',className:'Gardien des Archives'},{name:'Agilité',origin:'purchase',className:'Lame du Marchand'},{name:'Charisme',origin:'gift',className:'Tisseur de Liens'}];
let checks=0;
function world(){const w={state:{cards:[{id:1,ref:'old',origin:'purchase'}],nextId:2,rpg:{awake:'yes',bonus:123,className:'Lame du Marchand',classRanks:{'Lame du Marchand':1},classJudgments:{lastLevel:10,pending:[]},history:[]}},metrics:{level:10,stats:[6,5,5,7,18,6]},rpgCharacteristics:traits,tradeOrigins:['trade_shop','trade_nomad'],rpgClassRank:n=>n>=50?5:n>=35?4:n>=20?3:n>=10?2:n>=5?1:0,trioKey:c=>c.tcg+'|'+c.set+'|'+c.ref,rpgMetrics:()=>w.metrics,savePlayerBookkeeping:()=>{},checkBinderStorage:()=>false,render:()=>w.classProgressionSync(),rpgNotice:()=>{},document:{querySelector:()=>null},esc:s=>String(s),systemFooter:s=>s};vm.createContext(w);vm.runInContext(source,w);vm.runInContext(rankFunction,w);return w}
function add(w,origin='bulk',ref){const c={id:w.state.nextId++,origin,ref:ref||'r'+w.state.nextId};w.state.cards.push(c);w.classMasteryAcquired(c);return c}
function ok(s){checks++;console.log('PASS '+s)}
{
 const w=world(),q={target:'Lame du Marchand',type:'class',judgmentLevel:10,ids:['1'],need:3,rank:1,eligibleRank:2,tiedCandidates:['Lame du Marchand']};w.state.rpg.className='Tisseur de Liens';w.state.rpg.classRanks={'Tisseur de Liens':1};w.state.rpg.classQuest=q;w.state.rpg.classJudgments.pending=[10];w.state.cards.push({id:2},{id:3});w.state.nextId=4;
 const before=JSON.stringify(q);w.classProgressionSync();assert.deepEqual(JSON.parse(JSON.stringify(q)),{...JSON.parse(before),rank:0,baseClass:true});assert.equal(w.classFreshCards(q),2);assert.equal(w.classActiveMastery(),null);w.classJudgmentComplete(q);assert.equal(w.state.rpg.classQuest,q);add(w);w.classJudgmentComplete(q);assert.equal(w.state.rpg.className,'Lame du Marchand');assert.equal(w.state.rpg.classRanks['Lame du Marchand'],0);assert.equal(w.classActiveMastery().rank,1);assert.equal(w.classActiveMastery().cards.length,0);assert.equal(w.state.rpg.bonus,123);ok('legacy 2/3 baseline preserved, early validation refused, base form then mastery I with no XP change');
}
{
 const w=world();w.classProgressionSync();const q=w.classActiveMastery();assert.equal(q.rank,2);assert.equal(q.specialNeed,3);assert.equal(q.freeNeed,8);add(w,'purchase');add(w,'trade_nomad');add(w,'bulk');assert.deepEqual(JSON.parse(JSON.stringify(w.classMasteryProgress(q))),{special:2,free:3});w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],1);add(w,'purchase');w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],2);assert.equal(w.classActiveMastery().rank,3);const history=w.state.rpg.history.length;w.classMasteryComplete(q);assert.equal(w.state.rpg.history.length,history);ok('parallel paths, nomad and purchase, no early or duplicate completion');
}
{
 const w=world();w.classProgressionSync();const q=w.classActiveMastery();for(let i=0;i<8;i++)add(w,'bulk');w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],2);assert.equal(q.path,'free');ok('8 free additions unlock II without specialized provenance');
}
{
 const w=world();w.metrics.stats[4]=50;w.classProgressionSync();for(const [rank,special,free] of [[2,3,8],[3,4,11],[4,5,14],[5,6,17]]){const q=w.classActiveMastery();assert.equal(q.rank,rank);assert.equal(q.specialNeed,special);assert.equal(q.freeNeed,free);assert.equal(q.cards.length,0);for(let i=0;i<special;i++)add(w,'purchase');w.classMasteryComplete(q);}assert.equal(w.classActiveMastery(),null);ok('threshold catch-up is sequential, correct goals, each next mastery starts empty, cap V');
}
{
 const w=world();w.classProgressionSync();const q=w.classActiveMastery();const a=add(w,'bulk');a.origin='purchase';w.classMasteryAcquired(a);assert.equal(w.classMasteryProgress(q).special,0);w.classMasteryAcquired(w.state.cards[0]);assert.equal(q.cards.length,1);w.state.cards=w.state.cards.filter(c=>c.id!==a.id);assert.equal(w.classMasteryProgress(q).free,0);ok('edits, baseline cards and duplicate acquire events do not mint progress; deleted cards no longer count');
}
{
 const w=world();w.state.rpg.className='Tisseur de Liens';w.state.rpg.classRanks={'Tisseur de Liens':3,'Lame du Marchand':2};w.state.rpg.classJudgments.lastLevel=10;w.metrics.level=14;w.classProgressionSync();assert.equal(w.state.rpg.classQuest,undefined);w.metrics.level=15;w.classProgressionSync();const q=w.state.rpg.classQuest;assert.equal(q.target,'Lame du Marchand');assert.equal(q.rank,2);for(let i=0;i<3;i++)add(w);w.classJudgmentComplete(q);assert.equal(w.state.rpg.classRanks['Lame du Marchand'],2);assert.equal(w.state.rpg.classRanks['Tisseur de Liens'],3);ok('class change only at 5-level boundaries restores previously acquired rank');
}
{
 const w=world();w.metrics.level=15;w.metrics.stats[5]=18;w.classProgressionSync();assert.equal(w.state.rpg.classQuest,undefined);assert.equal(w.state.rpg.classJudgments.pending.length,0);assert.equal(w.classActiveMastery().rank,2);ok('tie retains current class, class review never grants a stratum');
}
for(const [index,origins] of [[1,['booster']],[2,['bulk']],[4,['purchase','trade_nomad']],[5,['gift','trade_shop','trade_nomad']]]){
 const w=world(),name=traits[index].className;w.state.rpg.className=name;w.state.rpg.classRanks={[name]:1};w.metrics.stats=[1,1,1,1,1,1];w.metrics.stats[index]=10;w.classProgressionSync();const q=w.classActiveMastery();for(const origin of origins)add(w,origin);assert.equal(w.classMasteryProgress(q).special,origins.length);ok('specialization '+traits[index].name);
}
{
 const w=world(),name=traits[3].className;w.state.rpg.className=name;w.state.rpg.classRanks={[name]:1};w.metrics.stats=[1,1,1,10,1,1];w.classProgressionSync();const q=w.classActiveMastery();add(w,'bulk','old');add(w,'bulk','new');add(w,'bulk','new');add(w,'bulk','other');assert.equal(w.classMasteryProgress(q).special,2);ok('Intelligence requires new distinct references, not duplicates or language variants');
}
{
 const w=world();w.classProgressionSync();const q=w.classActiveMastery();add(w,'purchase');w.state.rpg.className='Tisseur de Liens';add(w,'purchase');assert.equal(q.cards.length,1);w.state.rpg.className=q.target;w.classProgressionSync();assert.equal(w.classActiveMastery(),q);assert.equal(w.classMasteryProgress(q).free,1);ok('paused mastery survives class switches and counts only additions in its active way');
}
{
 const w=world();w.state.rpg.classRanks['Lame du Marchand']=0;w.metrics.stats[4]=5;w.classProgressionSync();const q=w.classActiveMastery();assert.equal(q.rank,1);assert.equal(q.specialNeed,2);assert.equal(q.freeNeed,5);ok('first mastery I has balanced 2/5 goals');
}
{
 const w=world(),q={target:'Lame du Marchand',type:'rank',judgmentLevel:10,ids:['1'],need:3,rank:2,eligibleRank:2};w.state.rpg.classQuest=q;w.state.rpg.classJudgments.pending=[10];w.state.cards.push({id:2},{id:3});w.state.nextId=4;const raw=JSON.stringify(q);w.classProgressionSync();assert.equal(JSON.stringify(q),raw);assert(w.classMasteryInProgress());add(w);w.classJudgmentComplete(q);assert.equal(w.state.rpg.classRanks[q.target],2);ok('legacy stratum judgment also preserves its two counted cards and original reward');
}
{
 const w=world(),q={target:'Lame du Marchand',type:'class',judgmentLevel:10,ids:['1'],need:3,rank:0,eligibleRank:0};w.state.rpg.classQuest=q;w.classProgressionSync();assert.equal(q.rank,1);assert.deepEqual(q.ids,['1']);ok('legacy class judgment restores the acquired stratum without upgrading it');
}
{
 const w=world();w.classProgressionSync();const q=w.classActiveMastery();for(let i=0;i<3;i++)add(w,'purchase');w.metrics.stats[4]=9;w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],1);w.metrics.stats[4]=10;w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],2);ok('threshold corrections cannot grant an ineligible mastery, accumulated progress remains');
}
{
 const w=world();w.state.rpg.className='Tisseur de Liens';w.state.rpg.classRanks={'Tisseur de Liens':1};w.metrics={level:15,stats:[1,20,20,1,1,1]};w.classProgressionSync();const q=w.state.rpg.classQuest;assert.equal(q.type,'dual');assert.equal(q.need,5);for(let i=0;i<5;i++)add(w);w.classJudgmentComplete(q);const mastery=w.classActiveMastery();assert.equal(mastery.rank,1);add(w,'bulk');add(w,'booster');assert.equal(w.classMasteryProgress(mastery).special,2);ok('dual classes retain both ways and mastery uses their minimum eligible stratum');
}
{
 const w=world();for(const [stat,rank] of [[0,0],[1,0],[4,0],[5,1],[9,1],[10,2],[14,2],[15,3],[19,3],[20,4],[24,4],[25,5],[50,5]])assert.equal(w.rpgClassRank(stat),rank);ok('actual app thresholds: base below 5, I at 5, II 10, III 15, IV 20, V 25');
}
{
 const w=world();w.state.rpg.className='';w.state.rpg.classRanks={};w.state.rpg.classJudgments={lastLevel:0,pending:[]};w.metrics={level:1,stats:[1,1,1,1,3,1],className:'Lame du Marchand'};w.classProgressionSync();assert.equal(w.state.rpg.className,'Lame du Marchand');assert.equal(w.state.rpg.classRanks['Lame du Marchand'],0);assert.equal(w.classActiveMastery(),null);ok('initial way exists immediately as base class below first stat threshold');
}
{
 const w=world();w.state.rpg.className='Tisseur de Liens';w.state.rpg.classRanks={'Tisseur de Liens':0};w.state.rpg.classJudgments={lastLevel:0,pending:[]};w.metrics={level:5,stats:[1,1,1,1,4,2]};w.classProgressionSync();const q=w.state.rpg.classQuest;assert.equal(q.target,'Lame du Marchand');assert.equal(q.rank,0);for(let i=0;i<3;i++)add(w);w.classJudgmentComplete(q);assert.equal(w.state.rpg.className,q.target);assert.equal(w.state.rpg.classRanks[q.target],0);assert.equal(w.classActiveMastery(),null);w.metrics.stats[4]=5;w.classProgressionSync();assert.equal(w.classActiveMastery().rank,1);ok('class judgment below stat 5 succeeds at base form; first mastery opens at 5 without a player-level boundary');
}
{
 const w=world();w.state.rpg.classRanks['Lame du Marchand']=0;w.classProgressionSync();for(const rank of [1,2,3]){const q=w.classActiveMastery();assert.equal(q.rank,rank);assert.equal(q.cards.length,0);for(let i=0;i<q.specialNeed;i++)add(w,'purchase');w.classMasteryComplete(q);}assert.equal(w.classActiveMastery(),null);assert.equal(w.state.rpg.classRanks['Lame du Marchand'],3);ok('Agility 18 allows sequential mastery I-II-III, never automatic promotion or IV');
}
{
 const w=world();w.state.rpg.classRanks['Lame du Marchand']=2;w.metrics.stats[4]=15;w.classProgressionSync();const q=w.classActiveMastery();for(let i=0;i<3;i++)add(w,'purchase');const before=JSON.stringify(q);w.classProgressionSync();assert.equal(JSON.stringify(q),before);assert.equal(w.classMasteryProgress(q).special,3);add(w,'purchase');w.classMasteryComplete(q);assert.equal(w.state.rpg.classRanks[q.target],3);ok('existing 3/4 mastery progress survives threshold update and can finish normally');
}
{
 const w=world();w.metrics.stats[4]=4;w.state.rpg.classRanks['Lame du Marchand']=4;w.classProgressionSync();assert.equal(w.state.rpg.classRanks['Lame du Marchand'],4);assert.equal(w.classActiveMastery(),null);delete w.state.rpg.classRanks['Lame du Marchand'];w.state.rpg.history=[{name:'Lame du Marchand',rank:4}];w.classProgressionSync();assert.equal(w.state.rpg.classRanks['Lame du Marchand'],4);ok('earned strata never regress, including recovery from an older class history');
}
console.log(checks+' mastery engine scenarios passed');
