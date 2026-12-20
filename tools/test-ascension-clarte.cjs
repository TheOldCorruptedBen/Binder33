'use strict';
// Synthetic local-only fixtures. No player records, quest answers or future
// content are printed. Run the prior and candidate PWA on ports 8766/8765.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const oldURL=process.env.B33_BASE_URL||'http://127.0.0.1:8766/';
const newURL=process.env.B33_TEST_URL||'http://127.0.0.1:8765/';
const screens=process.env.B33_SCREEN_DIR||'/tmp';
const key='binder33-v2',at='2026-12-20T10:00:00+01:00',errors=[];
async function settle(p){for(let i=0;i<8;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]:not(#editor)')){d.querySelector('button[aria-label="Fermer"],button')?.click();if(d.open)d.close();}});await p.waitForTimeout(70);}}
async function capture(locator,file){for(let i=0;i<5;i++){try{await locator.screenshot({path:file,timeout:10000});return;}catch(e){if(i===4)throw e;await locator.page().waitForTimeout(200);}}}
async function tap(p,locator){
 await locator.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));await p.waitForTimeout(100);
 const point=await locator.evaluate(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,hit:e.contains(document.elementFromPoint(x,y)),vw:innerWidth,vh:innerHeight};});
 assert(point.hit&&point.x>=0&&point.x<point.vw&&point.y>=0&&point.y<point.vh,'Touch target must be visible and unobstructed');
 await p.touchscreen.tap(point.x,point.y);
}
async function boot(b,url,raw,width=393){
 const ctx=await b.newContext({viewport:{width,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});
 if(raw)await ctx.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw)},{key,raw});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date(at));await p.goto(url);await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('nav').inert,{},{timeout:20000});await settle(p);return {ctx,p};
}
(async()=>{fs.mkdirSync(screens,{recursive:true});const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});try{
 const old=await boot(b,oldURL);
 await old.p.evaluate(()=>{
  const a=ascensionStore(),now=Date.now();if(!a)throw Error('No synthetic player');
  const cards=Array.from({length:240},(_,i)=>({id:i+1,name:'Carte fictive très longue '+i+' – épreuve de lisibilité',ref:'R 033/'+(300+i),tcg:'Jeu de cartes à collectionner fictif '+(i%33),set:'Extension fictive au nom volontairement long '+(i%19),lang:['FR','EN','JP','KR','DE'][i%5],type:['Standard','Foil','Holo'][i%3],rarity:['C','R','SR'][i%3],illustrator:'Artiste '+i%31,publisher:'Editeur '+(i%12),year:1995+i%31,month:i%12+1,colors:[['Rouge','Bleu','Vert'][i%3]],origin:['gift','bulk','purchase','booster'][i%4],prestigeReference:'2026-11',notes:''}));
  state.cards=cards;state.nextId=241;state.binderOrderVersion=1;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(cards.map(c=>c[k]))]]));state.rpg.baseline=cards.map(c=>c.id);state.rpg.bonus=321;
  const pool=ascensionModels.filter(m=>m.id==='d-anomaly-crossed-set');a.history.daily=[];delete a.quests.daily;
  const q=ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),()=>.42);if(!q)throw Error('Fixture unavailable');
  // Simulate the already issued v3.14.3 question containing an impossible distractor.
  q.stages[0].options=['3','0','2','1'];ascensionMirror(a);savePlayerBookkeeping();save();page='player';render();
 });
 await settle(old.p);
 await capture(old.p.locator('.ascension-panel').first(),path.join(screens,'clarte-avant.png'));
 const prior=await old.p.evaluate(()=>JSON.stringify(state));await old.ctx.close();
 const {p,ctx}=await boot(b,newURL,prior);
 await p.evaluate(()=>{page='player';render()});await settle(p);
 const initial=JSON.parse(prior),actual=await p.evaluate(()=>({version:binderRelease,count:binderDevelopmentCount,cards:state.cards,bonus:state.rpg.bonus,q:ascensionStore().quests.daily,history:ascensionStore().history,sanctions:ascensionStore().sanctions,artifacts:state.rpg.artifacts}));
 assert.equal(actual.version,'3.14.4');assert.equal(actual.count,454);assert.deepEqual(actual.cards,initial.cards);assert.equal(actual.bonus,initial.rpg.bonus);assert.deepEqual(actual.q,initial.rpg.ascension.quests.daily);assert.deepEqual(actual.history,initial.rpg.ascension.history);assert.deepEqual(actual.sanctions,initial.rpg.ascension.sanctions);assert.deepEqual(actual.artifacts,initial.rpg.artifacts);
 assert.match(await p.locator('.app-version').first().innerText(),/v3\.14\.4/);
 const quest=p.locator('.ascension-panel').first();
 assert.equal(await quest.locator('.ascension-reference-group .ascension-card-evidence').count(),1);
 assert.equal(await quest.locator('.ascension-evidence-section:not(.ascension-reference-group) .ascension-card-evidence').count(),2);
 assert.equal(await quest.locator('.ascension-card-evidence dt').count(),6);
 assert.equal(await quest.locator('.ascension-consigne').count(),1);
 assert.match(await quest.locator('.ascension-consigne').innerText(),/extension portant le même nom/);
 assert.equal(await quest.locator('.ascension-consigne').innerText().then(s=>s.includes('Carte fictive')),false);
 assert.deepEqual(await quest.locator('[data-a-action=answer]').evaluateAll(bs=>bs.map(b=>b.dataset.aValue)),['0','2','1']);
 assert.equal(await quest.locator('.ascension-actions-numeric').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),2);
 assert.equal(await quest.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
 await capture(quest,path.join(screens,'clarte-apres.png'));
 console.log('PASS migration, cartouches, grille numérique, filtrage des distracteurs et immutabilité de la quête ouverte');
 const wrong=await p.evaluate(()=>{const q=ascensionStore().quests.daily,s=q.stages[0];return [...document.querySelectorAll('.ascension-panel [data-a-action=answer]')].findIndex(x=>x.dataset.aQuest===q.id&&x.dataset.aValue!==s.answer)});
 assert(wrong>=0);await tap(p,quest.locator('[data-a-action=answer]').nth(wrong));
 assert.equal(await p.evaluate(()=>state.rpg.bonus),actual.bonus);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.done),false);
 const right=await p.evaluate(()=>{const q=ascensionStore().quests.daily,s=q.stages[0];return [...document.querySelectorAll('.ascension-panel [data-a-action=answer]')].findIndex(x=>x.dataset.aQuest===q.id&&x.dataset.aValue===s.answer)});
 assert(right>=0);await tap(p,quest.locator('[data-a-action=answer]').nth(right));await settle(p);
 const complete=await p.evaluate(()=>({done:ascensionStore().quests.daily.done,bonus:state.rpg.bonus,xp:ascensionStore().quests.daily.xpEarned}));
 assert(complete.done&&complete.xp>0);assert.equal(complete.bonus,actual.bonus+complete.xp);
 await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert);await settle(p);
 assert.equal(await p.evaluate(()=>state.rpg.bonus),complete.bonus);console.log('PASS validation native et crédit XP unique, même après rechargement');
 const tested=await p.evaluate(()=>{
  const IDs=['archive-parity','archive-reconciliation','pantheon-diversity','worlds-coverage','observatory-median','observatory-decades','trial-sum','trial-cross','archive-page-span','observatory-range-mean','observatory-year-threshold','observatory-color-union','memory-origin-transition','trial-order-year','anomaly-inversion-count','anomaly-year-duplicates','pantheon-dual-criterion','trial-boolean-conjunction','anomaly-paired-mismatch','anomaly-crossed-set','archive-address','pantheon-credit','pantheon-patron','observatory-color','treasure-rare','treasure-finish','memory-contributor','trial-language-mask','anomaly-date','archive-page-position'];
  const snapshot=ascensionSnapshot(),now=Date.now();let count=0;
  const shell=document.createElement('div');shell.style.cssText='position:fixed;left:0;top:0;width:280px;max-width:100%;visibility:hidden';document.body.append(shell);
  const must=(condition)=>{if(!condition)throw Error('Embedded presentation invariant '+count)};
  for(const id of IDs){
   const model=ascensionModels.find(m=>m.id==='d-'+id);let built;for(let i=0;i<100&&!built;i++)built=model.build(snapshot,now,Math.random);must(built);
   const v=built.stages[0],x={...v,id:'0',openedAt:now,completedAt:null,required:true,progress:0,target:v.target??1,weight:1},q={id:'fixture',stages:[x]},before=JSON.stringify(q);
   const question=ascensionQuestionMarkup(x.text);must(question.rows.length>0&&question.html.includes('ascension-evidence-section'));
   shell.innerHTML=ascensionStageMarkup(q);must(before===JSON.stringify(q));must(shell.scrollWidth<=shell.clientWidth+1);
   const values=[...shell.querySelectorAll('[data-a-action]')].map(b=>b.dataset.aValue);
   must(JSON.stringify(values.slice().sort())===JSON.stringify([...x.options].sort()));
   if(x.kind==='answer')must(values.includes(x.answer));
   if(question.numberRange){const [lo,hi]=question.numberRange;must(values.every(v=>Number(v)>=lo&&Number(v)<=hi));}
   // No answer/sequence data used to derive the visible evidence or choices.
   const copy=structuredClone(q);copy.stages[0].answer='SECRET_ANSWER';copy.stages[0].sequence=['SECRET_SEQUENCE'];
   must(ascensionStageMarkup(copy)===ascensionStageMarkup(q));
   shell.innerHTML=ascensionStageMarkup({...q,stages:[{...x,openedAt:null,text:'SEALED_FUTURE'}]});must(!shell.textContent.includes('SEALED_FUTURE')&&!shell.querySelector('button'));count++;
  }
  shell.remove();return count;
 });assert.equal(tested,30);console.log('PASS 30 formats : preuve structurée, exactitude des valeurs, plage, confidentialité et absence de débordement');
 await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:20000});await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});await p.waitForFunction(()=>!document.querySelector('nav').inert);await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert);assert.equal(await p.evaluate(()=>binderRelease),'3.14.4');assert.deepEqual(await p.evaluate(()=>state.cards),initial.cards);await ctx.close();
 const mobile=await boot(b,newURL,prior,320);await mobile.p.evaluate(()=>{page='player';render()});await settle(mobile.p);const narrow=mobile.p.locator('.ascension-panel').first();assert.equal(await narrow.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);assert.equal(await mobile.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await capture(narrow,path.join(screens,'clarte-mobile.png'));await mobile.ctx.close();assert.deepEqual(errors,[]);
 console.log('PASS mobile 320px, service worker et nouvelle version hors connexion, aucune erreur JavaScript');
 }finally{await b.close();}})().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(1,4).join('\n'));process.exitCode=1;});
