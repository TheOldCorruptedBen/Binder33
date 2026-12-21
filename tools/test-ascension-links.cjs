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
  const pool=ascensionModels.filter(m=>m.id==='d-quick-bi-matching');a.history.daily=[];delete a.quests.daily;let q=null;for(let i=0;i<100&&!q;i++)q=ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),Math.random);if(!q)throw Error('Fixture unavailable');ascensionMirror(a);savePlayerBookkeeping();save();return JSON.stringify(state);
 });
 await old.p.reload();await old.p.waitForFunction(()=>!document.querySelector('nav').inert);await settle(old.p);prior=await old.p.evaluate(()=>JSON.stringify(state));await old.ctx.close();
 const {p,ctx}=await boot(b,'http://127.0.0.1:8765/',prior);
 await p.evaluate(()=>{page='player';render()});await settle(p);
 const initial=JSON.parse(prior),actual=await p.evaluate(()=>({version:binderRelease,count:binderDevelopmentCount,cards:state.cards,bonus:state.rpg.bonus,q:state.rpg.ascension.quests.daily,history:state.rpg.ascension.history,sanctions:state.rpg.ascension.sanctions,artifacts:state.rpg.artifacts}));
 assert.equal(actual.version,'3.14.10');assert.equal(actual.count,460);assert.deepEqual(actual.cards,initial.cards);assert.equal(actual.bonus,initial.rpg.bonus);assert.deepEqual(actual.q,initial.rpg.ascension.quests.daily);assert.deepEqual(actual.history,initial.rpg.ascension.history);assert.deepEqual(actual.sanctions,initial.rpg.ascension.sanctions);assert.deepEqual(actual.artifacts,initial.rpg.artifacts);
 pass('migration stable : carte, quête ouverte, valeur, XP, historique, sanctions et artefacts conservés');
 let quest=p.locator('.ascension-panel').first(),groups=quest.locator('[data-a-link-group]'),submit=quest.locator('[data-a-link-submit]');
 assert.equal(await groups.count(),2);assert.equal(await quest.locator('[data-a-choice]').count(),4);assert(await submit.isDisabled());assert.equal(await quest.locator('[data-a-link-count]').innerText(),'0 / 2');
 await groups.nth(0).locator('[data-a-choice]').nth(0).click();assert.equal(await quest.locator('[data-a-link-count]').innerText(),'1 / 2');assert(await submit.isDisabled());
 await groups.nth(0).locator('[data-a-choice]').nth(1).click();assert.equal(await groups.nth(0).locator('[aria-pressed=true]').count(),1);assert.equal(await quest.locator('[data-a-link-count]').innerText(),'1 / 2');assert(await submit.isDisabled());
 // The same incorrect credit on both subjects must be selectable and rejected only on submit.
 await groups.nth(1).locator('[data-a-choice]').nth(1).click();assert.equal(await quest.locator('[data-a-link-count]').innerText(),'2 / 2');assert(!(await submit.isDisabled()));await submit.click();
 assert.equal(await p.evaluate(()=>state.rpg.bonus),actual.bonus);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.done),false);assert.equal(await quest.locator('.ascension-attempts-last').count(),1);
 const good=await p.evaluate(()=>{const s=ascensionStore().quests.daily.stages[0];return [...document.querySelectorAll('[data-a-link-group]')].map(g=>[...g.querySelectorAll('[data-a-choice]')].findIndex(x=>s.answer.includes(x.dataset.aChoice)));});
 for(let i=0;i<2;i++){let choice=groups.nth(i).locator('[data-a-choice]').nth(good[i]);if(await choice.getAttribute('aria-pressed')!=='true')await choice.click();}
 assert.equal(await quest.locator('[data-a-link-count]').innerText(),'2 / 2');await quest.screenshot({path:process.env.B33_SCREEN_DIR+'/association.png'});await submit.click();await settle(p);
 const result=await p.evaluate(()=>({done:ascensionStore().quests.daily.done,bonus:state.rpg.bonus,xp:ascensionStore().quests.daily.xpEarned}));
 assert(result.done&&result.xp>0);assert.equal(result.bonus,actual.bonus+result.xp);await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert);await settle(p);assert.equal(await p.evaluate(()=>state.rpg.bonus),result.bonus);pass('association réelle : choix exclusif par carte, compteur, validation atomique, rejet et crédit unique');
 const coverage=await p.evaluate(()=>{
  const tests=[
   ['d-quick-bi-matching','multi'],['d-quick-event-pair','multi'],['d-trial-double-check','sequence'],
   ['d-quick-relational-join','answer'],['d-quick-missing-matrix','answer'],['d-quick-variant-integrity','answer'],['d-quick-strict-duplicate','answer'],['d-quick-credit-audit','answer'],['d-quick-swap-check','answer']
  ],now=Date.now(),snapshot=ascensionSnapshot();
  snapshot.acquisitions=[{day:'2026-11-14',cards:snapshot.cards.slice(0,4)},{day:'2026-11-15',cards:snapshot.cards.slice(4,8)}];
  const base=snapshot.cards[0];snapshot.cards=[...snapshot.cards,{...base,id:999,lang:base.lang==='FR'?'JP':'FR'}];
  // An intentionally sparse relationship ensures the missing-matrix model is feasible.
  const only=[{...base,id:900,name:'A',tcg:'A',lang:'FR',set:'S'}, {...base,id:901,name:'B',tcg:'A',lang:'EN',set:'S'}, {...base,id:902,name:'C',tcg:'B',lang:'FR',set:'T'}];
  const shell=document.createElement('div');shell.style.cssText='position:fixed;left:0;top:0;width:280px;max-width:100%;visibility:hidden';document.body.append(shell);
  let count=0;const must=(v)=>{if(!v)throw Error('Association presentation invariant '+count)};
  for(const [id,kind] of tests){
   const model=ascensionModels.find(m=>m.id===id);let built;for(let i=0;i<200&&!built;i++)built=model.build(id==='d-quick-missing-matrix'?{...snapshot,cards:only}:snapshot,now,Math.random);must(built);
   const v=built.stages[0],x={...v,id:'0',openedAt:now,completedAt:null,required:true,progress:0,target:v.target??1,weight:1},q={id:'fixture',stages:[x]};
   must(v.kind===kind);const before=JSON.stringify(q);shell.innerHTML=ascensionStageMarkup(q);must(before===JSON.stringify(q));must(shell.querySelector('.ascension-link-single,.ascension-link-matching,.ascension-association-answers'));must(shell.scrollWidth<=shell.clientWidth+1);
   const actual=[...shell.querySelectorAll(kind==='multi'?'[data-a-choice]':'[data-a-action]')].map(b=>kind==='multi'?b.dataset.aChoice:b.dataset.aValue).sort();must(JSON.stringify(actual)===JSON.stringify([...v.options].sort()));
   if(kind==='sequence'){
    const prefix='Associez successivement chaque balise à son couple monde / langue : ',labels=x.text.slice(prefix.length).split(' / '),card=ascensionLinkCard(labels[0]),subject=shell.querySelector('.ascension-association-card');
    must(subject.children.length===3&&subject.querySelector('strong').textContent===card.name&&subject.querySelector('.ascension-card-ref').textContent===card.ref);
    // Hidden TCG/set metadata must not leak into visible text or attributes.
    const changed=structuredClone(q);changed.stages[0].text=prefix+labels.map(raw=>{const parts=raw.split(' · ');parts[2]='TCG_A_MASQUER';if(parts.length===4)parts[3]='SET_A_MASQUER';return parts.join(' · ');}).join(' / ');
    must(ascensionStageMarkup(changed)===ascensionStageMarkup(q));
   }
   // Changing the answer without changing disclosed data cannot alter the UI.
   const copy=structuredClone(q);copy.stages[0].answer='SECRET_ANSWER';copy.stages[0].sequence=['SECRET_SEQUENCE'];
   must(ascensionStageMarkup(copy)===ascensionStageMarkup(q));
   shell.innerHTML=ascensionStageMarkup({...q,stages:[{...x,openedAt:null,text:'SEALED_FUTURE'}]});must(!shell.textContent.includes('SEALED_FUTURE')&&!shell.querySelector('button'));count++;
  }
  shell.remove();return count;
 });assert.equal(coverage,9);pass('9 familles/formats d’association : valeurs brutes identiques, mobile étroit, absence de fuite et états verrouillés');
 await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;const pool=ascensionModels.filter(m=>m.id==='d-trial-double-check');for(let i=0;i<100&&!a.quests.daily;i++)ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),Math.random);if(!a.quests.daily)throw Error('Sequential fixture unavailable');ascensionMirror(a);page='player';render();});await settle(p);
 let stage=p.locator('.ascension-panel').first();assert.equal(await stage.locator('.ascension-link-current').count(),1);
 assert.equal(await stage.locator('.rpg-check').count(),0);assert.equal(await stage.locator('.ascension-link-subject').count(),1);
 const sequenceBefore=await p.evaluate(()=>JSON.stringify(ascensionStore().quests.daily));
 const bad=await p.evaluate(()=>{const s=ascensionStore().quests.daily.stages[0];return [...document.querySelectorAll('.ascension-association [data-a-action]')].findIndex(b=>b.dataset.aValue!==s.sequence[s.progress]);});
 await stage.locator('[data-a-action="sequence"]').nth(bad).click();assert.equal(await stage.locator('.ascension-attempts-last').count(),1);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.answerMistakes),1);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.stages[0].progress),0);
 for(let i=0;i<3;i++){
  await p.clock.setFixedTime(new Date(Date.parse(at)+i*10000));
  await p.setViewportSize({width:[320,393,430][i],height:852});
  assert.equal(await stage.locator('.ascension-link-subject').count(),1);assert.equal(await stage.locator('[data-a-action="sequence"]').count(),3);
  assert.equal(await stage.locator('.ascension-stage').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
  assert.match(await stage.locator('.ascension-association-card>small').innerText(),new RegExp('Carte '+(i+1)+' sur 3'));
  const subject=await p.evaluate(()=>{const q=ascensionStore().quests.daily,s=q.stages[0],raw=s.text.slice('Associez successivement chaque balise à son couple monde / langue : '.length).split(' / ')[s.progress],card=ascensionLinkCard(raw),node=document.querySelector('.ascension-association-card');return {children:node.children.length,name:node.querySelector('strong').textContent,ref:node.querySelector('.ascension-card-ref').textContent,expectedName:card.name,expectedRef:card.ref};});
  assert.equal(subject.children,3);assert.equal(subject.name,subject.expectedName);assert.equal(subject.ref,subject.expectedRef);

  const layout=await stage.locator('[data-a-action="sequence"]').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {y:r.y,h:r.height}}));assert(layout[0].y===layout[1].y&&layout[2].y>layout[0].y&&layout.every(r=>r.h>=76));
  if(i===1)await stage.screenshot({path:process.env.B33_SCREEN_DIR+'/association-sequentielle.png'});
  const index=await p.evaluate(()=>{let q=ascensionStore().quests.daily,s=q.stages[0];return [...document.querySelectorAll('.ascension-panel [data-a-action="sequence"]')].findIndex(b=>b.dataset.aValue===s.sequence[s.progress]);});assert(index>=0);
  const stale=await stage.locator('[data-a-action="sequence"]').nth(index).elementHandle();
  await stale.click();if(i<2){assert.equal(await stage.locator('.ascension-dossier-loading').count(),1,'transition '+i);assert.equal(await stage.locator('[data-a-action]').count(),0);} // The final answer may already open the normal reward notice.
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('binder33-v2')).rpg.ascension.quests.daily.stages[0].progress),i+1);
  await stale.evaluate(b=>b.click());assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.stages[0].progress),i+1);
  if(i===0){await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert);await settle(p);await p.evaluate(()=>{page='player';render()});await settle(p);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.stages[0].progress),1);}
  else {await p.waitForTimeout(1100);await settle(p);}
 }
 assert(await p.evaluate(()=>ascensionStore().quests.daily.done));pass('association séquentielle : trois réponses dans l’ordre, progression native conservée');
 await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:20000});await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});await p.waitForFunction(()=>!document.querySelector('nav').inert);await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert);assert.equal(await p.evaluate(()=>binderRelease),'3.14.10');assert.deepEqual(await p.evaluate(()=>state.cards),initial.cards);pass('PWA hors ligne : version et collection préservées');
 assert.deepEqual(errors,[]);await ctx.close();
 }finally{await b.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
