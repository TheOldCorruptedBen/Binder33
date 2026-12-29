'use strict';
const assert=require('node:assert/strict'),P=require('../passage-engine.js');
for(let level=0;level<4;level++)for(let seed=0;seed<300;seed++){
 let run=P.create('intelligence',level,'dossier|'+level+'|'+seed),original=JSON.stringify(run),d=run.definition;
 assert.equal(d.initial,[6,7,8,8][level]);assert.equal(d.openCost,[2,4,6,6][level]);assert(d.documents.length>=[3,4,5,6][level]&&d.documents.length<=[3,5,6,7][level]);
 // Independently enumerate what a player can infer solely from the documents.
 const possible=[];for(let who=0;who<d.names.who.length;who++)for(let object=0;object<d.names.object.length;object++)for(let where=0;where<d.names.where.length;where++){const theory={who,object,where};if(d.documents.every(doc=>doc.rows.every(row=>theory[row.a]!==row.left||row.allowed.includes(theory[row.b]))))possible.push(theory);}
 assert.equal(possible.length,1);assert.deepEqual(possible[0],d.answer);assert(P.verify(run));assert.equal(P.act(run,{type:'finish'}),null);assert.equal(P.act(run,{type:'notes',value:'avant ouverture'}),null);
 run=P.act(run,{type:'open'});assert.equal(run.state.seals,d.initial-d.openCost);assert.equal(P.act(run,{type:'open'}),null);assert.equal(P.act(run,{type:'finish'}),null);
 run=P.act(run,{type:'notes',value:'Mes faits'});assert.equal(P.act(run,{type:'link',from:d.documents[0].id,to:d.documents[1].id}),null);assert.equal(run.state.seals,d.initial-d.openCost);assert.equal(P.act(run,{type:'hypothesis',field:'who',value:99}),null);
 for(const field of ['who','object','where'])run=P.act(run,{type:'hypothesis',field,value:possible[0][field]});
 run=P.act(run,{type:'hypothesis',field:'who',value:(possible[0].who+1)%d.names.who.length});const before=run.state.seals;run=P.act(run,{type:'finish'});assert(!run.state.solved);assert.equal(run.state.seals,before-1);assert.equal(run.state.log.length,1);assert.deepEqual(Object.keys(run.state.log[0]).sort(),['object','where','who']);
 run=P.act(run,{type:'hypothesis',field:'who',value:possible[0].who});run=P.act(run,{type:'finish'});assert(run.state.solved);assert.equal(P.act(run,{type:'finish'}),null);run.counted=true;const reset=P.reset(run);assert(reset.counted);assert.equal(reset.state.seals,d.initial);assert(!reset.state.opened);assert.deepEqual(reset.definition,d);assert.equal(JSON.stringify(P.create('intelligence',level,'dossier|'+level+'|'+seed)),original);
 let empty=P.act(P.create('intelligence',level,'empty'),{type:'open'});for(const field of ['who','object','where'])empty=P.act(empty,{type:'hypothesis',field,value:field==='who'?(empty.definition.answer.who+1)%empty.definition.names.who.length:empty.definition.answer[field]});while(empty.state.seals)empty=P.act(empty,{type:'finish'});assert.equal(P.act(empty,{type:'finish'}),null);assert(P.act(empty,{type:'notes',value:'Lecture encore possible'}));
}
console.log('PASS 1200 unique cases solved using visible documents, four budgets and difficulty sizes, atomic attempts, zero-resource reading, no answer feedback, immutable reset and deterministic generation');

for(let level=0;level<4;level++){
 let run=P.act(P.create('intelligence',level,'board-'+level),{type:'open'});const old=JSON.stringify(run);run.state.notes='Anciennes notes';run.state.notesHtml='<b>Anciennes notes</b>';
 const seals=run.state.seals,theory=JSON.stringify(run.state.hypothesis);for(const from of ['who','object'])for(const to of from==='who'?['object','where']:['where'])for(let subject=0;subject<run.definition.names[from].length;subject++)for(let index=0;index<run.definition.names[to].length;index++)for(const value of [1,2,0]){run=P.act(run,{type:'deduction',from,to,subject,index,value});assert(run);}
 assert.equal(run.state.seals,seals);assert.equal(JSON.stringify(run.state.hypothesis),theory);assert.equal(run.state.notes,'Anciennes notes');assert.equal(run.state.notesHtml,'<b>Anciennes notes</b>');assert.deepEqual(run.state.deductions,{});
 assert.equal(P.act(run,{type:'deduction',from:'object',to:'who',subject:0,index:0,value:1}),null);assert.equal(P.act(run,{type:'deduction',from:'who',to:'object',subject:999,index:0,value:1}),null);assert.equal(P.act(run,{type:'boardView',mode:'who',subject:-1}),null);
 const empty=structuredClone(run);empty.state.seals=0;assert(P.act(empty,{type:'deduction',from:'who',to:'object',subject:0,index:0,value:2}));run=P.act(run,{type:'boardView',mode:'object',subject:1});assert.equal(run.state.boardView.object,1);const reset=P.reset(run);assert(!reset.state.deductions);assert(!reset.state.boardView);
}
console.log('PASS deduction marks: independent pairs, free at zero seals, no automatic theory, legacy notes intact, valid indices and reset');
for(const field of ['who','object','where']){
 let run=P.act(P.create('intelligence',1,'dismiss'),{type:'open'});run=P.act(run,{type:'deduction',from:'who',subject:0,to:'object',index:0,value:2});
 const before=structuredClone(run);run=P.act(run,{type:'dismiss',field,index:0,value:true});assert(run.state.dismissed[field+':0']);assert.deepEqual(run.state.deductions,before.state.deductions);assert.equal(run.state.seals,before.state.seals);assert.deepEqual(run.state.hypothesis,before.state.hypothesis);assert.deepEqual(run.definition,before.definition);
 run=JSON.parse(JSON.stringify(run));run=P.act(run,{type:'dismiss',field,index:0,value:false});assert.deepEqual(run.state.dismissed,{});assert(!P.reset(run).state.dismissed);
 for(const a of [{field,index:-1,value:true},{field,index:99,value:true},{field,index:0,value:1},{field:'invalid',index:0,value:true}])assert.equal(P.act(run,{type:'dismiss',...a}),null);
 const empty=structuredClone(run);empty.state.seals=0;assert(P.act(empty,{type:'dismiss',field,index:0,value:true}));
 assert.equal(P.act(P.create('intelligence',1,'closed'),{type:'dismiss',field,index:0,value:true}),null);
}
console.log('PASS reversible dismissed pistes: all fields, persisted roundtrip, no cost, no deductions/theory changes, validation and reset');
