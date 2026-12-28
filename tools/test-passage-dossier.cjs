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
