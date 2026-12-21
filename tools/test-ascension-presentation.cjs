'use strict';
// Synthetic fixtures only. Reports aggregate coverage, not future question content.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const errors=[],at='2026-12-18T10:00:00+01:00',key='binder33-v2';
const pass=s=>console.log('PASS '+s);
async function settle(p){for(let i=0;i<8;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]:not(#editor)')){d.querySelector('button[aria-label="Fermer"],button')?.click();if(d.open)d.close();}});await p.waitForTimeout(70);}}
async function boot(b,url,raw,width=393){const ctx=await b.newContext({viewport:{width,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});if(raw)await ctx.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw)},{key,raw});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date(at));await p.goto(url);await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('nav').inert,{},{timeout:20000});await settle(p);return {ctx,p};}
(async()=>{const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});try{
 const old=await boot(b,'http://127.0.0.1:8766/');
 let prior=await old.p.evaluate(()=>{
  const a=ascensionStore(),now=Date.now(); if(!a)throw Error('No test player');
  const cards=Array.from({length:240},(_,i)=>({id:i+1,name:'Carte fictive '+(i%79),ref:'R'+(i%37),tcg:'TCG fictif '+(i%33),set:'Set fictif '+(i%19),lang:['FR','EN','JP','KR','DE'][i%5],type:['Standard','Foil','Holo'][i%3],rarity:['C','R','SR'][i%3],illustrator:i%8?'Artiste '+i%31:'',publisher:'Editeur '+(i%12),year:1995+i%31,month:i%12+1,colors:[['Rouge','Bleu','Vert'][i%3]],origin:['gift','bulk','purchase','booster'][i%4],prestigeReference:'2026-11',notes:''}));
  state.cards=cards;state.nextId=241;state.binderOrderVersion=1;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(cards.map(c=>c[k]))]]));state.rpg.baseline=cards.map(c=>c.id);state.rpg.bonus=321;
  const pool=ascensionModels.filter(m=>m.id==='d-quick-conditional-witness');a.history.daily=[];delete a.quests.daily;let q=null;for(let i=0;i<100&&!q;i++)q=ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),Math.random);if(!q)throw Error('Fixture unavailable');ascensionMirror(a);savePlayerBookkeeping();save();return JSON.stringify(state);
 });
 await old.p.reload();await old.p.waitForFunction(()=>!document.querySelector('nav').inert);await settle(old.p);prior=await old.p.evaluate(()=>JSON.stringify(state));await old.ctx.close();
 const {p,ctx}=await boot(b,'http://127.0.0.1:8765/',prior);
 await p.evaluate(()=>{page='player';render()});await settle(p);
 const initial=JSON.parse(prior),actual=await p.evaluate(()=>({version:binderRelease,count:binderDevelopmentCount,cards:state.cards,bonus:state.rpg.bonus,q:state.rpg.ascension.quests.daily,history:state.rpg.ascension.history,sanctions:state.rpg.ascension.sanctions,artifacts:state.rpg.artifacts}));
 assert.equal(actual.version,'3.14.11');assert.equal(actual.count,461);assert.deepEqual(actual.cards,initial.cards);assert.equal(actual.bonus,initial.rpg.bonus);assert.deepEqual(actual.q,initial.rpg.ascension.quests.daily);assert.deepEqual(actual.history,initial.rpg.ascension.history);assert.deepEqual(actual.sanctions,initial.rpg.ascension.sanctions);assert.deepEqual(actual.artifacts,initial.rpg.artifacts);
 pass('migration stable : carte, quête ouverte, valeur, XP, historique, sanctions et artefacts conservés');
 let quest=p.locator('.ascension-panel').first();assert.equal(await quest.locator('.ascension-card-evidence').count(),4);assert.equal(await quest.locator('.ascension-card-field-label').count(),8);assert((await quest.locator('.ascension-consigne').innerText()).includes('mais qui n’est pas en'));
 assert.equal(await quest.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
 await quest.screenshot({path:process.env.B33_SCREEN_DIR+'/anomalie.png'});
 const button=await p.evaluate(()=>{const q=ascensionStore().quests.daily,s=q.stages[0];return [...document.querySelectorAll('[data-a-action]')].findIndex(x=>x.dataset.aQuest===q.id&&x.dataset.aValue===s.answer)});
 assert(button>=0);await p.locator('[data-a-action]').nth(button).click();await settle(p);
 const complete=await p.evaluate(()=>({done:ascensionStore().quests.daily.done,bonus:state.rpg.bonus,xp:ascensionStore().quests.daily.xpEarned}));
 assert(complete.done&&complete.xp>0);assert.equal(complete.bonus,actual.bonus+complete.xp);
 assert.equal(await p.locator('.ascension-panel.rpg-quest-complete').count(),1);assert.equal(await p.locator('.ascension-panel .rpg-quest-next time').count(),1);assert((await p.locator('.ascension-panel .rpg-quest-next').innerText()).includes('13 h 00'));
 await p.locator('.ascension-panel.rpg-quest-complete').screenshot({path:process.env.B33_SCREEN_DIR+'/accomplie.png'});
 await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert);await settle(p);assert.equal(await p.evaluate(()=>state.rpg.bonus),complete.bonus);pass('validation réelle, couleur historique, prochaine heure Paris, attribution XP unique après recharge');
 await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;const pool=ascensionModels.filter(m=>m.id==='d-quick-field-distance');if(!ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),()=>.42))throw Error('comparison unavailable');ascensionMirror(a);page='player';render();});
 await settle(p);quest=p.locator('.ascension-panel').first();assert.equal(await quest.locator('.ascension-card-evidence').count(),2);assert.equal(await quest.locator('dt').count(),10);assert((await quest.locator('.ascension-consigne').innerText()).includes('cinq caractéristiques'));await quest.screenshot({path:process.env.B33_SCREEN_DIR+'/comparaison.png'});pass('comparaison : données structurées sans répétition et cinq champs explicites');
 const coverage=await p.evaluate(()=>{
  const E=ascensionCore,now=E.at9('2027-01-04'),snapshot=ascensionSnapshot();snapshot.callAvailable=true;snapshot.adventureActive=true;snapshot.acquisitions=Array.from({length:30},(_,i)=>({day:E.shift('2026-11-14',i),cards:snapshot.cards.slice(i*4,i*4+4)}));
  const stats={};const shell=document.createElement('div');shell.style.cssText='position:fixed;left:0;top:0;width:300px;max-width:100%;visibility:hidden;';document.body.append(shell);
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const assert=ok=>{if(!ok)throw Error('Catalog presentation invariant');};
  for(const m of ascensionModels){const c=m.cadence,record=stats[c]??={definitions:0,buildable:0,stages:0,caseViews:0};record.definitions++;let built;
   for(let i=0;i<60&&!built;i++)built=m.build(snapshot,now,Math.random);if(!built)continue;record.buildable++;
   for(const [i,s] of built.stages.entries()){
    if(s.dynamicCandidates?.length&&!s.options)continue;
    const stage={...s,id:String(i),openedAt:now,completedAt:null,required:s.required!==false,weight:s.weight??1,target:s.target??1,progress:0,branch:undefined};const q={id:'fixture',cadence:c,stages:[stage],title:built.title||'Test',done:false};
    const original=JSON.stringify(q);const variants=stage.kind==='dossier'?(stage.cases||[]).map((_,i)=>({progress:i})):['memory','memorySequence'].includes(stage.kind)?[{}, {memoryStartedAt:now}]:[{}];
    for(const variant of variants){const view={...stage,...variant},test={...q,stages:[view]};const before=JSON.stringify(test);shell.innerHTML=ascensionStageMarkup(test);assert(JSON.stringify(test)===before);assert(!shell.querySelector('[data-a-action]')||[...shell.querySelectorAll('[data-a-action]')].every(b=>b.dataset.aQuest==='fixture'&&b.dataset.aStage===String(i)));
     if(['answer','choice','sequence'].includes(view.kind)){const values=[...shell.querySelectorAll('[data-a-action]')].map(b=>b.dataset.aValue).sort();const parsed=ascensionQuestionMarkup(view.text),filtered=view.kind==='answer'&&parsed.numberRange&&view.options.every(v=>/^\d+$/.test(v))?view.options.filter(v=>Number(v)>=parsed.numberRange[0]&&Number(v)<=parsed.numberRange[1]):view.options;assert(equal(values,[...(filtered.length>=2?filtered:view.options)].sort()));}
     if(view.kind==='multi')assert(equal([...shell.querySelectorAll('[data-a-choice]')].map(b=>b.dataset.aChoice).sort(),[...view.options].sort()));
     if(view.kind==='dossier'){assert(equal([...shell.querySelectorAll('[data-a-action]')].map(b=>b.dataset.aValue),view.cases[view.progress].options));record.caseViews++;}
     if(['memory','memorySequence'].includes(view.kind)&&!view.memoryStartedAt)assert(shell.querySelectorAll('[data-a-action]').length===1&&shell.querySelector('[data-a-action]').dataset.aAction==='memoryStart');
     assert(shell.scrollWidth<=shell.clientWidth+1);
    }
    assert(JSON.stringify(q)===original);record.stages++;
    shell.innerHTML=ascensionStageMarkup({...q,stages:[{...stage,openedAt:null,text:'MOT_CONFIDENTIEL_FUTUR'}]});assert(!shell.textContent.includes('MOT_CONFIDENTIEL_FUTUR')&&!shell.querySelector('button'));
   }
  }
  shell.remove();return stats;
 });
 console.log('PASS catalog presentation coverage '+JSON.stringify(coverage));
 // Explicit states of weekly/monthly and urgent, without touching actual state.
 const variants=await p.evaluate(()=>{const node=document.createElement('div');let ok=true;for(const c of ['weekly','monthly'])for(const verdict of ['Sublimation','Accomplissement','Réussite partielle','Contribution','Échec']){const q={cadence:c,title:'Aventure fictive',done:true,failed:verdict==='Échec',verdict,xpEarned:30,stages:[{required:true,weight:1,target:1,progress:1,completedAt:1}]};node.innerHTML=ascensionPanel(q,c);const el=node.firstElementChild;ok&&=el.classList.contains('rpg-quest-complete')===['Sublimation','Accomplissement'].includes(verdict);ok&&=el.classList.contains('rpg-quest-failed')===(verdict==='Échec');ok&&=el.classList.contains('ascension-partial')===['Réussite partielle','Contribution'].includes(verdict);}return ok;});assert(variants);
 await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();const pool=ascensionModels.filter(m=>m.cadence==='urgent'&&m.nature==='digital');let u=ascensionCore.openUrgent(a,pool,now,ascensionSnapshot(),Math.random);if(!u)throw Error('Urgent unavailable');ascensionCore.consult(a,state.rpg,u,now);state.rpg.urgent=u;ascensionUrgentDialog();});assert.equal(await p.locator('dialog[open].rpg-emergency').count(),1);assert.equal(await p.locator('dialog[open] [data-a-urgent="accept"]').count(),1);await p.locator('dialog[open] [data-a-urgent="accept"]').click();assert.equal(await p.locator('dialog[open].rpg-emergency').count(),1);await p.locator('dialog[open] [data-a-urgent="close"]').click();pass('verdicts hebdomadaires/mensuels distincts et transmission urgente consultable et acceptable');
 await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:20000});await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});await p.waitForFunction(()=>!document.querySelector('nav').inert);await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert);assert.equal(await p.evaluate(()=>binderRelease),'3.14.11');assert.deepEqual(await p.evaluate(()=>state.cards),initial.cards);pass('PWA hors ligne : nouvelle version et données conservées');
 assert.deepEqual(errors,[]);await ctx.close();
 }finally{await b.close();}})().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(1,4).join('\n'));process.exitCode=1;});
