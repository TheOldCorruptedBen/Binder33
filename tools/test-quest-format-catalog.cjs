'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fixtureData=require('./quest-format-fixtures.cjs')();
(async()=>{assert.equal(fixtureData.missing.length,0,'Every catalog definition must have a synthetic fixture');const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});try{
 const p=await b.newPage({viewport:{width:430,height:932},timezoneId:'Europe/Paris',reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date('2026-12-18T10:00:00+01:00'));await p.goto('http://127.0.0.1:8765/');await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.ascension&&!document.querySelector('nav').inert);
 for(const width of [320,393,430]){
  const result=await p.evaluate(({data,width})=>{
   const shell=document.createElement('div');shell.style.cssText='position:fixed;left:0;top:0;width:'+(width-32)+'px;max-width:100%;visibility:hidden';document.body.append(shell);
   const stats={models:0,stages:0,views:0,byCadence:{},kinds:{}};let diagnostic='';
   const must=(ok,rule)=>{if(!ok)throw Error('Catalog format '+diagnostic+': '+rule);};const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const sorted=a=>[...a].sort();
   for(const f of data.fixtures){stats.models++;stats.byCadence[f.cadence]=(stats.byCadence[f.cadence]||0)+1;
    for(const [index,s] of f.built.stages.entries()){
     diagnostic=f.id+'/'+index;stats.stages++;stats.kinds[s.kind]=(stats.kinds[s.kind]||0)+1;
     const stage={...s,id:String(s.id??index),openedAt:data.now,completedAt:null,required:s.required!==false,weight:s.weight??1,target:s.target??1,progress:0,branch:undefined};
     if(stage.dynamicCandidates?.length&&!stage.options&&stage.kind!=='dossier')stage.techUnavailable=true;
     const variants=stage.kind==='dossier'?stage.cases.map((_,progress)=>({progress})):['memory','memorySequence'].includes(stage.kind)?[{}, {memoryStartedAt:data.now}]:['sequence'].includes(stage.kind)&&stage.target>1?[{}, {progress:stage.target-1}]:[{}];
     for(const variant of variants){const view={...stage,...variant},q={id:'fixture',cadence:f.cadence,stages:[view]},before=JSON.stringify(q);const html=ascensionStageMarkup(q);
      must(JSON.stringify(q)===before,'render mutation');shell.innerHTML='<section class="rpg-panel rpg-quest-card ascension-panel">'+html+'</section>';stats.views++;
      must(shell.querySelectorAll('.rpg-check').length===0,'decorative objective bullet');must(shell.scrollWidth<=shell.clientWidth+1,'horizontal overflow');
      const actions=[...shell.querySelectorAll('[data-a-action]')];must(actions.every(b=>b.dataset.aQuest===q.id&&b.dataset.aStage===view.id),'action routing');
      if(!view.techUnavailable){
       if(['answer','choice','sequence'].includes(view.kind)){const parsed=ascensionQuestionMarkup(view.text);let expected=view.options;if(view.kind==='answer'&&parsed.numberRange&&expected.every(v=>/^\d+$/.test(v))){const filtered=expected.filter(v=>Number(v)>=parsed.numberRange[0]&&Number(v)<=parsed.numberRange[1]);if(filtered.length>=2)expected=filtered;}must(equal(sorted(actions.map(b=>b.dataset.aValue)),sorted(expected)),'changed answer tokens');}
       if(view.kind==='multi')must(equal(sorted([...shell.querySelectorAll('[data-a-choice]')].map(b=>b.dataset.aChoice)),sorted(view.options)),'changed multi tokens');
       if(view.kind==='dossier')must(equal(actions.map(b=>b.dataset.aValue),view.cases[view.progress].options),'changed dossier tokens');
       if(['memory','memorySequence'].includes(view.kind)){if(!view.memoryStartedAt)must(actions.length===1&&actions[0].dataset.aAction==='memoryStart','memory observation controls');else must(!shell.querySelector('.ascension-memory-list')&&actions.some(b=>b.dataset.aAction==='memoryRetry'),'memory evidence not hidden');}
      }
      const poisoned=structuredClone(q);poisoned.stages[0].answer='HIDDEN_ANSWER';poisoned.stages[0].sequence=['HIDDEN_SEQUENCE'];must(ascensionStageMarkup(poisoned)===html,'answer-derived rendering');
      if(f.id==='d-quick-one-hole'){const ref=shell.querySelector('.ascension-reference-group .ascension-card-ref');must(ref&&ref.textContent.includes('□'),'complete reference leaked');}
      const otherCards=state.cards;state.cards=[{name:'UNRELATED',ref:'SECRET',tcg:'HIDDEN'}];must(ascensionStageMarkup(q)===html,'live collection enriches disclosed evidence');state.cards=otherCards;
     }
     const q={id:'fixture',cadence:f.cadence,stages:[{...stage,openedAt:null,text:'SEALED_FUTURE'}]};must(ascensionStageMarkup(q)==='','locked content revealed');
     shell.innerHTML=ascensionStageMarkup({...q,stages:[{...stage,completedAt:data.now}]});must(!shell.querySelector('button')&&!shell.querySelector('.rpg-check'),'completed state controls');
    }
   }
   shell.remove();return stats;
  },{data:fixtureData,width});
  assert.equal(result.models,fixtureData.total);console.log('PASS '+width+'px '+JSON.stringify(result));
 }
 for(const width of [320,393,430]){await p.setViewportSize({width,height:932});await p.evaluate(width=>{
  const shell=document.createElement('section');shell.className='rpg-panel ascension-panel';shell.style.cssText='position:fixed;left:0;top:0;width:'+(width-32)+'px;box-sizing:border-box;visibility:hidden';document.body.append(shell);
  const name='Carte de certification au nom volontairement très long — 試験カード',ref='REF-000033-TEST-REFERENCE',tcg='Univers fictif avec un nom particulièrement long',set='Extension fictive au nom volontairement très long pour éprouver la lisibilité';
  const label=[name,ref,tcg,set].join(' · ');
  const samples=[{kind:'answer',text:'Quel artisan est crédité sur '+label+' ?',options:['Crédit fictif particulièrement long un','Crédit fictif particulièrement long deux']},{kind:'memorySequence',text:'Restituez les inscriptions.',memoryEvidence:[label,label+' bis'].join(' → '),options:['A','B'],target:2},{kind:'choice',text:'Choix de certification.',options:[tcg,set,name]}];
  for(const sample of samples){const q={id:'stress',cadence:'daily',stages:[{...sample,id:'0',openedAt:1,completedAt:null,progress:0,target:sample.target||1,required:true}]};shell.innerHTML=ascensionStageMarkup(q);if(shell.scrollWidth>shell.clientWidth+1)throw Error('Long-field overflow');}
  const malformed='Le cartouche de Nom · avec séparateurs · RÉFÉRENCE_SECRÈTE · TCG · Set contient une lacune : REF-□33. Quel caractère a disparu ?';shell.innerHTML=ascensionQuestionMarkup(malformed).html;if(shell.textContent.includes('RÉFÉRENCE_SECRÈTE'))throw Error('Unparsed masked reference leaked');
  const escaped=ascensionOptionLabel('<img src=x onerror=alert(1)>');shell.innerHTML=escaped;if(shell.querySelector('img'))throw Error('Unescaped option');
  shell.remove();
 },width);}
 console.log('PASS long French/non-Latin fields, masked-reference fallback and escaped text');
 assert.deepEqual(errors,[]);await b.close();
}finally{await b.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
