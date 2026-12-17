'use strict';
// Local-only real-browser integration tests. All cards, dates and forced draws are synthetic.
// Never print instance content, answers, sealed data or discovered rewards.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const BASE='http://127.0.0.1:8766/',CANDIDATE='http://127.0.0.1:8765/';
const release=Date.parse('2026-12-16T17:00:00Z');
const before=Date.parse('2026-12-16T18:00:00Z');
const key='binder33-v2',results=[],errors=[];
const pass=s=>{results.push(s);console.log('PASS '+s)};
let browser;
async function boot(ctx,url,at){
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e.message).slice(0,200)));p.on('dialog',d=>d.accept());
 await p.clock.setFixedTime(new Date(at));await p.goto(url);await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('body > nav').inert,{},{timeout:20000});return p;
}
async function settle(p){
 for(let i=0;i<10;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of [...document.querySelectorAll('dialog[open]:not(#editor)')]){if(d.classList.contains('rpg-intro')||d.classList.contains('b33-achievement-ceremony'))d.querySelector('button')?.click();else d.close();}});await p.waitForTimeout(100);}
}
async function context(snapshot){
 const ctx=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});
 if(snapshot)await ctx.addInitScript(({key,snapshot})=>{if(!localStorage.getItem(key))localStorage.setItem(key,snapshot)},{key,snapshot});
 return ctx;
}
async function move(p,at){await p.clock.setFixedTime(new Date(at));await p.evaluate(()=>{syncRpgState();render()});}
async function opensPlayer(p){await settle(p);await p.evaluate(()=>{page='player';render()});await p.waitForSelector('.rpg-panel');}
async function snapshot(p){return p.evaluate(()=>JSON.stringify(state))}
(async()=>{
 browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
 const oldctx=await context(),old=await boot(oldctx,BASE,before);await settle(old);
 await old.evaluate(()=>{
  const fixture=Array.from({length:240},(_,i)=>({id:i+1,name:'Carte fictive '+i,ref:'T-'+i+'-033',tcg:'TCG fictif '+(i%33),set:'Set fictif '+(i%19),lang:['FR','EN','JP','KR','DE'][i%5],type:['Standard','Foil','Holo'][i%3],rarity:['C','R','SR'][i%3],illustrator:'Artiste fictif '+i%31,publisher:'Éditeur fictif '+i%12,year:1995+i%31,month:i%12+1,colors:[['Bleu','Vert','Rouge'][i%3]],notes:''}));
  state.cards=fixture;state.nextId=241;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(fixture.map(c=>c[k]))]]));state.rpg.baseline=fixture.map(c=>c.id);state.rpg.bonus=321;
  const r=state.rpg;r.quests={};for(const c of ['daily','weekly','monthly'])rpgQuest(c);
  // Only test-related old stocks. Existing application metadata is preserved.
  awardArtifact('hourglass','Certification');awardArtifact('hourglass','Certification');awardArtifact('seal','Certification');
  save();return JSON.stringify(state);
 });
 await old.reload();await old.waitForFunction(()=>!document.querySelector("body > nav").inert);await settle(old);const legacy=await snapshot(old);const L=JSON.parse(legacy);
 assert.equal(L.cards.length,240);assert.equal(L.rpg.artifacts.hourglass.quantity,2);assert.equal(L.rpg.artifacts.seal.quantity,1);assert(L.rpg.quests.daily&&L.rpg.quests.weekly&&L.rpg.quests.monthly);
 await oldctx.close();
 const ctx=await context(legacy),p=await boot(ctx,CANDIDATE,before);await settle(p);
 const initial=JSON.parse(await snapshot(p));assert.equal(initial.rpg.ascension.releaseAt,release);assert.deepEqual(initial.cards,L.cards);assert.equal(initial.rpg.bonus,L.rpg.bonus);
 for(const c of ['daily','weekly','monthly'])assert.equal(initial.rpg.quests[c].kind,L.rpg.quests[c].kind);
 assert.equal(await p.evaluate(()=>binderRelease),'3.12.0');assert.equal(await p.evaluate(()=>binderDevelopmentCount),443);
 pass('migration réelle de sauvegarde stable : ordre des 240 cartes, XP, anciennes quêtes et version');
 await move(p,'2026-12-17T08:01:00Z');await opensPlayer(p);
 assert.equal(await p.evaluate(()=>state.rpg.quests.daily.kind),'ascension');
 assert.equal(await p.evaluate(()=>state.rpg.quests.weekly.kind),L.rpg.quests.weekly.kind);
 assert.equal(await p.evaluate(()=>state.rpg.quests.monthly.kind),L.rpg.quests.monthly.kind);
 assert(await p.evaluate(()=>ascensionArtifactRetired('hourglass')&&ascensionArtifactRetired('seal')&&state.rpg.artifacts.hourglass.quantity===2&&state.rpg.artifacts.seal.quantity===1));
 pass('activation quotidienne naturelle et conservation interne des stocks retirés');
 // Select an actual answer model, with the normal engine and normal DOM validation.
 await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;const pool=ascensionModels.filter(m=>{if(m.cadence!=='daily')return false;const b=m.build(ascensionSnapshot(),now,()=>.42);return b?.stages?.length===1&&b.stages[0].kind==='answer';});if(!pool.length)throw Error('No eligible single-stage fixture');const q=ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),()=>.42);if(!q)throw Error('No daily fixture');ascensionMirror(a);savePlayerBookkeeping();render()});
 await settle(p);
 const baseline=await p.evaluate(()=>({bonus:state.rpg.bonus,id:ascensionStore().quests.daily.id,xp:ascensionCore.dailyRewards[ascensionStore().quests.daily.difficulty]}));
 const btn=await p.evaluate(()=>{const q=ascensionStore().quests.daily,s=q.stages[0];return [...document.querySelectorAll('[data-a-action]')].findIndex(x=>x.dataset.aQuest===q.id&&x.dataset.aStage===s.id&&x.dataset.aValue===s.answer)});
 assert(btn>=0,'real action button absent');await p.locator('[data-a-action]').nth(btn).click();await settle(p);
 assert.equal(await p.evaluate(()=>state.rpg.bonus),baseline.bonus+baseline.xp);assert(await p.evaluate(()=>ascensionStore().quests.daily.done));
 await p.reload();await p.waitForFunction(()=>!document.querySelector('body > nav').inert);await settle(p);
 assert.equal(await p.evaluate(()=>state.rpg.bonus),baseline.bonus+baseline.xp);
 await move(p,'2026-12-17T10:59:59Z');assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.id),baseline.id);
 await move(p,'2026-12-17T11:02:00Z');assert.notEqual(await p.evaluate(()=>ascensionStore().quests.daily.id),baseline.id);
 pass('validation par bouton, paiement unique après recharge et délai de trois heures');
 // Atomic multiple selection: deliberate invalid submission, then actual correct buttons.
 await opensPlayer(p);await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;const pool=ascensionModels.filter(m=>{if(m.cadence!=='daily')return false;return m.build(ascensionSnapshot(),now,()=>.42)?.stages?.[0]?.kind==='multi';});if(!pool.length)throw Error('No selection fixture');const q=ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),()=>.42);if(!q)throw Error('No selection fixture');ascensionMirror(a);savePlayerBookkeeping();render()});
 await settle(p);const mbase=await p.evaluate(()=>state.rpg.bonus);
 await p.locator('[data-a-action=multi]').first().click();assert.equal(await p.evaluate(()=>state.rpg.bonus),mbase);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.done),false);
 const selected=await p.evaluate(()=>{const s=ascensionStore().quests.daily.stages[0];return [...document.querySelectorAll('[data-a-choice]')].map((x,i)=>s.answer.includes(x.dataset.aChoice)?i:-1).filter(i=>i>=0)});
 for(const i of selected)await p.locator('[data-a-choice]').nth(i).click();
 const expected=await p.evaluate(()=>ascensionCore.dailyRewards[ascensionStore().quests.daily.difficulty]);await p.locator('[data-a-action=multi]').first().click();await settle(p);
 assert.equal(await p.evaluate(()=>state.rpg.bonus),mbase+expected);pass('sélection multiple atomique : rejet incomplet, puis validation et paiement uniques');

 // Test true future activation on a fresh isolated fixture (avoid application-specific event dates).
 await move(p,'2026-12-21T08:01:00Z');await opensPlayer(p);
 assert.equal(await p.evaluate(()=>state.rpg.quests.weekly.kind),'ascension');
 assert.equal(await p.evaluate(()=>state.rpg.quests.monthly.kind),L.rpg.quests.monthly.kind);
 assert(await p.evaluate(()=>ascensionStore().quests.weekly.stages.some(x=>x.required&&x.openedAt===null&&x.gate>=ascensionStore().quests.weekly.firstSublimation)));
 pass('activation hebdomadaire autonome et absence de visibilité des objectifs verrouillés');
 await move(p,'2027-01-01T08:01:00Z');await opensPlayer(p);
 assert.equal(await p.evaluate(()=>state.rpg.quests.monthly.kind),'ascension');
 assert(await p.evaluate(()=>ascensionStore().quests.monthly.stages.some(x=>x.required&&x.openedAt===null&&x.gate>=ascensionStore().quests.monthly.firstSublimation)));
 pass('activation mensuelle autonome après absence et progression verrouillée');
 // Generate an actual urgent using a real feasible digital model. Test forced draw only.
 async function urgentFixture(at, nature='digital'){
  await move(p,at);await settle(p);
  return p.evaluate(nature=>{const r=state.rpg,a=ascensionStore(),now=Date.now(),key=ascensionCore.day(now);a.availability={day:key,travel:true,home:true,reserve:true};a.history.urgent=[];const pool=ascensionModels.filter(m=>m.cadence==='urgent'&&m.nature===nature);r.urgent=ascensionCore.openUrgent(a,pool,now,ascensionSnapshot(),()=>.42);if(!r.urgent)throw Error('No urgent fixture');savePlayerBookkeeping();return {id:r.urgent.id,oldStart:r.urgentChanceStart,sanctions:a.sanctions.length,history:a.history.urgent.length}},nature)
 }
 async function urgentDialog(){await settle(p);await p.evaluate(()=>ascensionUrgentDialog());await p.locator('.rpg-emergency[open]').waitFor();}
 let u=await urgentFixture('2027-01-03T11:00:00Z');await urgentDialog();await p.locator('[data-a-urgent=close]').click();await settle(p);
 assert.equal(await p.evaluate(()=>state.rpg.urgent.status),'generated');
 await move(p,'2027-01-04T08:01:00Z');
 assert(await p.evaluate(id=>ascensionStore().urgentArchive.some(x=>x.id===id&&x.status==='notPresented'),u.id));
 assert.equal(await p.evaluate(()=>ascensionStore().sanctions.length),u.sanctions);
 assert.equal(await p.evaluate(()=>state.rpg.urgentChanceStart),u.oldStart);
 pass('urgence non consultée : aucune sanction, compteur d’apparition préservé');
 u=await urgentFixture('2027-01-04T11:00:00Z');await urgentDialog();await p.locator('[data-a-urgent=consult]').click();
 assert.equal(await p.evaluate(()=>state.rpg.urgent.status),'pending');
 assert.equal(await p.evaluate(()=>state.rpg.urgentChanceStart),'2027-01-05');
 await p.locator('[data-a-urgent=refuse]').click();await settle(p);
 assert(await p.evaluate(id=>ascensionStore().urgentArchive.some(x=>x.id===id&&x.status==='refused'),u.id));
 assert.equal(await p.evaluate(()=>ascensionStore().sanctions.length),u.sanctions+1);
 const penalty=await p.evaluate(id=>ascensionStore().sanctions.find(x=>x.id===id+':refused'),u.id);
 await p.reload();await p.waitForFunction(()=>!document.querySelector('body > nav').inert);await settle(p);
 assert.equal(await p.evaluate(id=>ascensionStore().sanctions.filter(x=>x.id===id+':refused').length,u.id),1);
 await move(p,'2027-01-05T08:01:00Z');
 assert.equal(await p.evaluate(t=>ascensionCore.sanctions(ascensionStore(),t,Date.now()).length,penalty.target),0);
 pass('consultation et refus par interface : sanction unique, persistance, expiration naturelle');
 u=await urgentFixture('2027-01-05T11:00:00Z','travel');await urgentDialog();await p.locator('[data-a-urgent=consult]').click();
 await p.locator('[data-a-urgent=substitute]').click();await p.waitForTimeout(250);
 assert(await p.evaluate(id=>ascensionStore().urgentArchive.some(x=>x.id===id&&x.status==='derogation'),u.id));
 assert(await p.evaluate(()=>state.rpg.urgent.substitute&&state.rpg.urgent.nature!=='travel'));
 assert.equal(await p.locator('[data-a-urgent=substitute]').count(),0);
 if(await p.locator('[data-a-urgent=consult]').count())await p.locator('[data-a-urgent=consult]').click();
 await p.locator('[data-a-urgent=refuse]').click();await settle(p);
 assert.equal(await p.evaluate(()=>ascensionStore().sanctions.length),u.sanctions+2);
 pass('dérogation extérieure et substitution : statut indépendant, double sanction au refus');
 u=await urgentFixture('2027-01-06T11:00:00Z');await urgentDialog();await p.locator('[data-a-urgent=consult]').click();await settle(p);
 await move(p,'2027-01-07T08:01:00Z');assert(await p.evaluate(id=>ascensionStore().urgentArchive.some(x=>x.id===id&&x.status==='ignored'),u.id));
 const ignore=await p.evaluate(id=>ascensionStore().sanctions.find(x=>x.id===id+':ignored'),u.id);assert(ignore);assert.equal(ignore.until-ignore.startsAt,24*60*60*1000);
 pass('ignorance après consultation : verdict distinct et cycle disciplinaire complet');
 u=await urgentFixture('2027-01-08T11:00:00Z');await urgentDialog();await p.locator('[data-a-urgent=consult]').click();
 await p.evaluate(()=>{const orig=Storage.prototype.setItem;let fail=true;Storage.prototype.setItem=function(k,v){if(fail&&k==='binder33-v2'){fail=false;throw new DOMException('fixture','QuotaExceededError');}return orig.call(this,k,v)}});
 await p.locator('[data-a-urgent=accept]').click();await settle(p);
 assert(await p.evaluate(id=>ascensionStore().urgentArchive.some(x=>x.id===id&&x.status==='technical'),u.id));
 assert.equal(await p.evaluate(()=>ascensionStore().sanctions.length),u.sanctions);
 pass('incident réel de stockage pendant acceptation : verdict technique, aucune sanction');
 // Both natural closings on the same Paris civil reset; use test-only two-stage
 // adventures with real engine events. No production model or content is printed.
 await move(p,'2027-01-31T12:00:00Z');await settle(p);
 const echoTest=await p.evaluate(()=>{const a=ascensionStore(),E=ascensionCore,ids=[];for(const c of ['weekly','monthly']){const start=E.at9(c==='weekly'?'2027-01-25':'2027-01-01'),period=E.period(c,start),range=E.range(c,period);a.history[c]=[];const m={id:'fixture-echo-'+c,cadence:c,family:'test',build:()=>({title:'Certification',fingerprint:c,stages:[{id:'one',kind:'visit',match:'collection',text:'Certification',gate:start},{id:'two',kind:'visit',match:'settings',text:'Certification',gate:range.firstSublimation}]})};const q=E.open(a,c,[m],start,ascensionSnapshot(),()=>.5);if(!q||!E.apply(q,{kind:'visit',value:'collection',id:'fixture-'+c,at:start+1000}))throw Error('No closing fixture');ids.push(q.id);}ascensionMirror(a);savePlayerBookkeeping();return {ids,bonus:state.rpg.bonus}});
 await p.clock.setFixedTime(new Date('2027-02-01T08:05:00Z'));await p.reload();await p.waitForFunction(()=>!document.querySelector('body > nav').inert);
 const exact=await p.evaluate(ids=>{const a=ascensionStore();return {receipts:ids.map(id=>a.receipts[id]?.xp),echo:(a.echoes['2027-01-31']||[]).filter(x=>ids.includes(x.id)).map(x=>x.xp),pending:ascensionEchoPending()}},echoTest.ids);
 assert.deepEqual(exact.receipts,[35,140]);assert.deepEqual(exact.echo,[35,140]);assert.equal(exact.pending,'2027-01-31');
 await p.evaluate(()=>dailyEcho());await p.locator('.daily-echo').waitFor({state:'visible'});
 const echo=await p.locator('.daily-echo').textContent();assert(echo.includes('Quête hebdomadaire terminée : +35 XP.'));assert(echo.includes('Quête mensuelle terminée : +140 XP.'));
 await p.locator('.daily-echo button').first().click();await settle(p);const paid=await p.evaluate(()=>state.rpg.bonus);
 await p.reload();await p.waitForFunction(()=>!document.querySelector('body > nav').inert);await settle(p);
 assert.equal(await p.evaluate(()=>state.rpg.bonus),paid);
 assert.equal(await p.evaluate(()=>ascensionEchoPending()),null);
 assert.deepEqual(await p.evaluate(ids=>ids.map(id=>ascensionStore().receipts[id].xp),echoTest.ids),[35,140]);
 pass('Écho simultané hebdomadaire et mensuel après fermeture : deux mentions exactes, aucun double gain');
 // Conflicting live restriction: the quest takes precedence, penalty remains stored
 // and resumes its normal presentation when the protected objective is no longer active.
 await p.evaluate(()=>{const a=ascensionStore(),E=ascensionCore,now=Date.now();a.history.daily=[];delete a.quests.daily;const m={id:'fixture-protection',cadence:'daily',family:'fixture',difficulty:0,build:()=>({title:'Certification',fingerprint:'fixture',stages:[{kind:'visit',match:'journal',text:'Certification'}]})};E.open(a,'daily',[m],now,ascensionSnapshot(),()=>.5);a.sanctions.push({id:'fixture-protection',target:'journal',family:'restriction',reason:'failure',startsAt:now,until:now+30*E.MIN});ascensionMirror(a);savePlayerBookkeeping();render()});
 assert.equal(await p.evaluate(()=>rpgSanctionActive('journal')),false);
 await p.evaluate(()=>navigateBinder('journal'));await settle(p);
 assert(await p.evaluate(()=>ascensionStore().quests.daily.done));
 assert(await p.evaluate(()=>ascensionStore().sanctions.some(x=>x.id==='fixture-protection')));
 pass('protection de la résolution active malgré une restriction conflictuelle, sans effacement de sanction');
 // Add a genuinely eligible synthetic card through the real assisted-acquisition UI.
 await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();a.availability={day:ascensionCore.day(now),reserve:true};a.history.daily=[];delete a.quests.daily;const pool=ascensionModels.filter(m=>m.cadence==='daily'&&m.build(ascensionSnapshot(),now,()=>.42)?.stages?.some(x=>x.kind==='acquire'&&x.required!==false));if(!pool.length)throw Error('No acquisition model');ascensionCore.open(a,'daily',pool,now,ascensionSnapshot(),()=>.42);ascensionMirror(a);savePlayerBookkeeping();page='settings';render()});
 const acquired=await p.evaluate(()=>({count:state.cards.length,id:ascensionStore().quests.daily.id,xp:ascensionCore.dailyRewards[ascensionStore().quests.daily.difficulty]}));
 await p.locator('#scribe-file').setInputFiles({name:'certification.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'B33-Acquisition',schemaVersion:'1.0',cards:[{tcg:'TCG fictif 0',set:'Set fictif 0',name:'Carte de certification inédite',ref:'NEW-033',rarity:'C',type:'Standard',lang:'FR',publisher:'Éditeur fictif 0',illustrator:'Artiste fictif 0',year:2026,month:12,colors:['Bleu']}]}))});
 for(let i=0;i<30&&!(await p.locator('#editor[open] #form').count());i++){await settle(p);await p.waitForTimeout(100);}
 await p.locator('#editor[open] #form').waitFor({state:'attached'});
 await p.evaluate(()=>{const f=document.querySelector('#form');f.requestSubmit();f.requestSubmit()});
 await p.waitForFunction(n=>state.cards.length===n,acquired.count+1,{timeout:15000});await settle(p);
 assert.equal(await p.evaluate(id=>ascensionStore().receipts[id]?.xp,acquired.id),acquired.xp);
 assert.equal(await p.evaluate(()=>state.cards.length),acquired.count+1);
 pass('acquisition réelle via le Scribe sous Ascension : carte libre, objectif principal et reçu uniques');


 // New mechanics exercised through actual controls, not synthetic completions.
 await settle(p);await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;const pool=ascensionModels.filter(m=>m.cadence==='daily'&&m.build(ascensionSnapshot(),now,Math.random)?.stages?.[0]?.kind==='memory');for(let i=0;i<20&&!a.quests.daily;i++)ascensionCore.open(a,'daily',pool,now,ascensionSnapshot());if(!a.quests.daily)throw Error('Missing memory fixture');ascensionMirror(a);savePlayerBookkeeping();page='player';render()});
 await settle(p);await p.locator('[data-a-action=memoryStart]').first().click();
 assert(await p.evaluate(()=>!!ascensionStore().quests.daily.stages[0].memoryStartedAt));
 assert(await p.evaluate(()=>!document.querySelector('.ascension-stage').textContent.includes(ascensionStore().quests.daily.stages[0].memoryEvidence)));
 await p.evaluate(()=>{const x=ascensionStore().quests.daily.stages[0];[...document.querySelectorAll('[data-a-action=memory]')].find(b=>b.dataset.aValue===x.answer).click()});await settle(p);
 assert(await p.evaluate(()=>ascensionStore().quests.daily.done));
 pass('épreuve de mémoire réelle : consultation, masquage, validation par interface');
 await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();delete a.quests.weekly;a.history.weekly=[];const m=ascensionModels.filter(x=>x.cadence==='weekly');let q;for(let i=0;i<40;i++){q=ascensionCore.open(a,'weekly',m,now,ascensionSnapshot());if(q?.stages.some(x=>x.kind==='dossier'&&x.openedAt!==null))break;delete a.quests.weekly;a.history.weekly=[];}if(!q?.stages.some(x=>x.kind==='dossier'&&x.openedAt!==null))throw Error('Missing dossier fixture');ascensionHydrate(q,now);ascensionMirror(a);savePlayerBookkeeping();page='player';render()});await settle(p);
 const dossier=await p.evaluate(()=>{const q=ascensionStore().quests.weekly,x=q.stages.find(x=>x.kind==='dossier'&&x.openedAt!==null);return {id:q.id,stage:x.id,count:x.target}});assert(dossier.count>1);
 await p.evaluate(({id,stage})=>{const x=ascensionStore().quests.weekly.stages.find(x=>x.id===stage);[...document.querySelectorAll('[data-a-action=dossier]')].find(b=>b.dataset.aQuest===id&&b.dataset.aStage===stage&&b.dataset.aValue===x.cases[x.progress].answer).click()},dossier);await settle(p);
 assert.equal(await p.evaluate(stage=>ascensionStore().quests.weekly.stages.find(x=>x.id===stage).progress,dossier.stage),1);
 assert(await p.evaluate(({id,stage})=>{const x=ascensionStore().quests.weekly.stages.find(x=>x.id===stage);return !ascensionEvent('dossier',{quest:id,stage,caseIndex:0,value:x.cases[0].answer})},dossier));
 assert(await p.evaluate(()=>!ascensionStore().quests.weekly.done));
 pass('dossier évolutif réel : preuve courante, rejet d’une preuve obsolète, absence de sublimation anticipée');
 // Genuine card inspection and quiz completion are observed through the existing Binder interfaces.
 await settle(p);await p.evaluate(()=>{page='collection';render()});await p.locator('[data-prestige-card]').first().waitFor();
 const inspectedId=await p.locator('[data-prestige-card]').first().getAttribute('data-prestige-card');
 await p.evaluate(id=>{const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;const m={id:'fixture-real-inspect',cadence:'daily',family:'fixture',difficulty:0,build:()=>({title:'Certification',fingerprint:'fixture-inspect',stages:[{kind:'inspect',match:id,text:'Certification'}]})};ascensionCore.open(a,'daily',[m],now,ascensionSnapshot());ascensionMirror(a);savePlayerBookkeeping()},inspectedId);
 await p.locator('[data-prestige-card]').first().click();assert(await p.locator('.card-prestige-dialog[open]').count());
 assert(await p.evaluate(()=>ascensionStore().quests.daily.done));await settle(p);
 pass('inspection d’une carte par le bouton de Prestige existant : reçu de quête unique');
 await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;const m=ascensionModels.filter(m=>m.cadence==='daily'&&m.build(ascensionSnapshot(),now,Math.random)?.stages?.[0]?.kind==='quiz');if(!ascensionCore.open(a,'daily',m,now,ascensionSnapshot()))throw Error('Missing quiz action fixture');ascensionMirror(a);savePlayerBookkeeping();const previous=quizMaterialize;quizMaterialize=function(entry){const q=previous(entry);window.__b33TestQuiz={answerIndex:q.options?.indexOf(q.answer),order:q.presentation?.ordering?.length||0};return q};openBinderQuiz()});
 await p.locator('[data-quiz-start]').first().click();await p.waitForFunction(()=>window.__b33TestQuiz&&document.querySelector('[data-quiz-option],[data-quiz-order-item]'));
 await p.waitForTimeout(600);
 const quiz=await p.evaluate(()=>window.__b33TestQuiz);
 if(quiz.order){for(let i=0;i<quiz.order;i++)await p.locator('[data-quiz-order-item="'+i+'"]').click();await p.locator('[data-quiz-validate]').click();}else await p.locator('[data-quiz-option="'+quiz.answerIndex+'"]').click();
 await p.waitForFunction(()=>ascensionStore().quests.daily.done);await settle(p);
 pass('réponse réelle non assistée en Salle 33/ reconnue par le moteur de quêtes');
 // Test the actual reward adapter and a cross-temporality opportunity without exposing either reward identity.
 await settle(p);await p.evaluate(()=>{const a=ascensionStore(),r=state.rpg,now=Date.now();a.history.urgent=[];const pool=ascensionModels.filter(m=>m.cadence==='urgent'&&m.build(ascensionSnapshot(),now,Math.random)?.effect==='opportunity');const q=ascensionCore.openUrgent(a,pool,now,ascensionSnapshot());if(!q)throw Error('Missing opportunity');q.rewardMode='mystery';r.urgent=q;savePlayerBookkeeping()});
 const urgentRewardId=await p.evaluate(()=>state.rpg.urgent.id);await urgentDialog();await p.locator('[data-a-urgent=consult]').click();await p.locator('[data-a-urgent=accept]').click();
 assert.equal(await p.locator('.rpg-emergency[open]').getByText(/\+\d+ XP/).count(),0);
 await p.locator('[data-a-urgent=close]').click();await settle(p);await p.evaluate(()=>navigateBinder('journal'));await settle(p);
 assert(await p.evaluate(id=>{const a=ascensionStore(),rec=a.receipts[id];return rec?.xp===0&&rec.reward?.items?.length===1&&rec.discovered?.length===1&&a.applied[id]&&Object.values(a.quests).some(q=>q.stages.some(x=>x.id==='opportunity:'+id&&!x.required))},urgentRewardId));
 pass('récompense urgente mystérieuse réelle, confidentielle avant résolution et interaction facultative inter-cycle');
 await move(p,'2027-03-25T09:30:00Z');await settle(p);
 const monthlyId=await p.evaluate(()=>{const a=ascensionStore(),now=Date.now();delete a.quests.monthly;a.history.monthly=[];const m={id:'fixture-month-reward',cadence:'monthly',family:'fixture',build:()=>({title:'Certification',fingerprint:'fixture-month-reward',stages:[{kind:'visit',match:'journal',text:'Certification',gate:ascensionCore.range('monthly',ascensionCore.period('monthly',now)).firstSublimation}]})};const q=ascensionCore.open(a,'monthly',[m],now,ascensionSnapshot());ascensionMirror(a);savePlayerBookkeeping();return q.id});
 await p.evaluate(()=>navigateBinder('collection'));await settle(p);await p.evaluate(()=>navigateBinder('journal'));await settle(p);
 assert(await p.evaluate(id=>{const a=ascensionStore(),rec=a.receipts[id];return rec?.xp===600&&rec.reward?.items?.length===2&&new Set(rec.reward.items.map(x=>x.family)).size===2&&rec.discovered?.length===2&&a.applied[id]&&!Object.values(a.echoes).flat().some(x=>x.id===id)},monthlyId));
 const monthlyPaid=await p.evaluate(()=>state.rpg.bonus);await p.reload();await p.waitForFunction(()=>!document.querySelector('body > nav').inert);await settle(p);assert.equal(await p.evaluate(()=>state.rpg.bonus),monthlyPaid);
 pass('sublimation mensuelle : 600 XP, deux familles de distinction, absence de double gain après rechargement');
 // Test the protected event boundary without unsealing any content.
 await settle(p);const protectedBoundary=await p.evaluate(async()=>{const deadline=sealedB33Deadline;const result=[];for(const status of ['victory','defeat']){const pre={status,issuedAt:deadline-1,grants:[],signature:'invalid'};result.push(!sealedB33Eligible(pre,deadline-1),!sealedB33Eligible(pre,deadline+1),(await sealedB33Open(state,pre,deadline+1))===null);const invalid={status,issuedAt:deadline,grants:[],signature:'invalid'};result.push((await sealedB33Open(state,invalid,deadline+1))===null);}return result.every(Boolean)});assert(protectedBoundary);
 await move(p,'2026-12-20T23:01:00Z');await settle(p);await p.evaluate(()=>{localStorage.removeItem('binder33-celebration-day');showBinder33Day()});assert(await p.locator('.binder33-day[open]').count());
 assert(await p.evaluate(()=>ascensionCore.xpFactor(Date.now())===2&&binder33Xp(10,new Date())===20));
 await p.locator('.binder33-day[open] button').click();await settle(p);assert.equal(await p.evaluate(()=>showBinder33Day()),false);
 assert(await p.evaluate(()=>!sealedB33Receipt()));
 pass('événements protégés : deux verdicts prématurés rejetés, signature invalide rejetée, Journée du 33 intacte');
 assert.deepEqual(errors,[]);pass('aucune exception JavaScript des parcours exécutés');
 await ctx.close();await browser.close();console.log('TOTAL',results.length);
})().catch(async e=>{console.error('FAIL',e.name,e.message.split('\n')[0]);console.error('STACK',e.stack.split('\n').slice(-2).join('\n'));if(errors.length)console.error('Page errors count',errors.length);await browser?.close();process.exit(1)});
