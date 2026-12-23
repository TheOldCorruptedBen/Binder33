'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../ascension-engine'),M=require('../ascension-models');
const now=E.at9('2026-12-23')+E.HOUR,release=Date.parse('2026-12-17T15:12:16Z');
const model=M.models.find(m=>m.id==='d-quick-truth-test');
for(const [a,b] of [[22,2],[2,22],[2,2]]){
 const cards=[...Array.from({length:a},(_,i)=>({name:'A'+i,ref:'033',tcg:'Univers A'})),...Array.from({length:b},(_,i)=>({name:'B'+i,ref:'033',tcg:'Univers B'}))];
 for(const r of [.1,.4,.8]){const x=model.build({cards},now,()=>r).stages[0];assert.equal(x.options.length,3);assert.deepEqual([...x.options].sort(),['Univers A','Univers B','Autant de cartes dans les deux'].sort());assert.equal(x.answer,a===b?'Autant de cartes dans les deux':a>b?'Univers A':'Univers B');assert(!/\d/.test(x.text));}
}
function fixture(options,kind='answer'){
 const s=E.makeState(release),x={kind,text:'Test',options,answer:options[0],target:1};
 if(kind==='dossier')x.cases=[{text:'Test',options,answer:options[0]}];
 const q=E.open(s,'daily',[{id:'binary',cadence:'daily',family:'Test',difficulty:1,build:()=>({stages:[x]})}],now,{},()=>.4);
 if(kind==='memory')E.dispatch(s,{id:'start',at:now+1,quest:q.id,stage:'0',kind:'memoryStart'});
 return {s,q};
}
for(const options of [['Oui','Non'],['Faux','Vrai']])for(const kind of ['answer','memory','dossier']){
 const {s,q}=fixture(options,kind),event={id:'bad',at:now+10,quest:q.id,stage:'0',caseIndex:0,kind,value:options[1]};
 assert(E.binaryAnswer(q.stages[0]));assert(E.dispatch(s,event).changed);assert(q.done&&q.failed);assert.equal(q.answerMistakes,1);assert.equal(q.answerFailureReason,'binary');assert.equal(q.xpEarned,0);
 const saved=JSON.parse(JSON.stringify(s));assert.equal(E.dispatch(saved,{...event,id:'retry',value:options[0]}).changed,false);assert.equal(Object.keys(saved.receipts).length,1);
 const good=fixture(options,kind);E.dispatch(good.s,{...event,id:'good',value:options[0]});assert.equal(good.q.xpEarned,15);
}
const other=fixture(['Univers A','Univers B']);assert(!E.binaryAnswer(other.q.stages[0]));E.dispatch(other.s,{id:'bad',at:now+10,quest:other.q.id,stage:'0',kind:'answer',value:'Univers B'});assert(!other.q.done);assert.equal(other.q.answerMistakes,1);
const ctx=vm.createContext({B33Ascension:E,B33AscensionModels:M});vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter'),'utf8'),ctx);
ctx.q={id:'daily:1',model:'d-quick-truth-test',cadence:'daily',done:false,answerMistakes:1,stages:[{kind:'answer',text:'Les effectifs de Univers A (22) et Univers B (2) sont-ils strictement égaux ?',answer:'Non',options:['Oui','Non'],completedAt:null,progress:0}]};
assert(vm.runInContext('ascensionRepairComparison(q)',ctx));assert.equal(ctx.q.stages[0].answer,'Univers A');assert.equal(ctx.q.answerMistakes,1);assert.equal(ctx.q.id,'daily:1');assert(!vm.runInContext('ascensionRepairComparison(q)',ctx));
ctx.q.done=true;const done=JSON.stringify(ctx.q);assert(!vm.runInContext('ascensionRepairComparison(q)',ctx));assert.equal(JSON.stringify(ctx.q),done);
console.log('PASS three-way comparison, ties, binary failure/full reward, persistence, two nonbinary options, active repair and completed preservation');
