'use strict';
// Synthetic fixture: archive appearance only, no private saves or reveal data.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const date='2026-12-19T13:00:00+01:00',key='binder33-v2';
const oldURL=process.env.B33_BASE_URL||'http://127.0.0.1:8766/';
const newURL=process.env.B33_TEST_URL||'http://127.0.0.1:8765/';
const screens=process.env.B33_SCREEN_DIR||'/tmp';
const errors=[];
async function settle(p){
 for(let i=0;i<8;i++){
  await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]:not(#editor)')){d.querySelector('button[aria-label="Fermer"],button')?.click();if(d.open)d.close();}});
  await p.waitForTimeout(70);
 }
}
async function boot(b,url,raw,reducedMotion='reduce',width=393){
 const ctx=await b.newContext({viewport:{width,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion});
 if(raw)await ctx.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw)},{key,raw});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.clock.setFixedTime(new Date(date));await p.goto(url);
 await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('nav').inert,{},{timeout:20000});
 await settle(p);return {p,ctx};
}
async function openArchive(p){
 await p.evaluate(()=>{page='player';render()});await settle(p);
 const fold=p.locator('[data-stat-fold="artifacts"]');
 if(!(await fold.evaluate(x=>x.open)))await fold.locator('summary').first().click();
 await fold.locator('[data-artifact-tab="broken"]').click();
 return fold;
}
const snapshot=p=>p.evaluate(()=>({cards:state.cards,bonus:state.rpg.bonus,artifacts:state.rpg.artifacts,ascension:state.rpg.ascension,archive:state.journal}));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
 try{
  const {p:old,ctx:original}=await boot(b,oldURL);
  await old.evaluate(()=>{
   const obtainedAt='2026-12-05T10:00:00Z',brokenAt='2026-12-17';
   const oldEntry=id=>({quantity:2,obtainedAt,brokenAt,fractureShown:true,history:{name:artifactDefinitions[id].name,description:'Historique fictif conservé',art:id}});
   state.rpg.artifacts={hourglass:oldEntry('hourglass'),seal:oldEntry('seal'),archive:{quantity:1,obtainedAt,usedAt:0},future_fixture:{quantity:0,obtainedAt,brokenAt,fractureShown:true,definition:{name:'Vestige fictif',description:'Test',art:'trace'},history:{name:'Vestige fictif',description:'Historique fictif conservé',art:'trace'}}};
   save(true,true);
  });
  const raw=await old.evaluate(()=>JSON.stringify(state));
  const baseline=await snapshot(old);
  const oldActive=await old.evaluate(()=>{showBrokenArtifacts=false;return artifactPanel()});
  const oldCeremony=await old.evaluate(()=>brokenArtifactIcon('hourglass'));
  const oldFold=await openArchive(old);assert.equal(await oldFold.locator('.artifact-fractured-icon').count(),3);
  await oldFold.screenshot({path:path.join(screens,'vestiges-avant.png')});
  await original.close();
  const {p,ctx}=await boot(b,newURL,raw);
  assert.equal(await p.evaluate(()=>binderRelease),'3.14.3');
  assert.equal(await p.evaluate(()=>binderDevelopmentCount),453);
  assert.equal(await p.locator('.app-version').first().textContent(),'v3.14.3 · Les Voies de l’Ascension');
  const current=await snapshot(p);
  assert.deepEqual(current.artifacts,baseline.artifacts);
  assert.deepEqual(current.cards,baseline.cards);
  assert.equal(current.bonus,baseline.bonus);
  assert.deepEqual(current.ascension,baseline.ascension);
  assert.equal(await p.evaluate(()=>{showBrokenArtifacts=false;return artifactPanel()}),oldActive);
  assert.equal(await p.evaluate(()=>brokenArtifactIcon('hourglass')),oldCeremony);
  const fold=await openArchive(p);
  assert.equal(await fold.locator('.artifact-corrupted-icon').count(),3);
  assert.equal(await fold.locator('.artifact-fractured-icon').count(),0);
  assert.equal(await fold.locator('.artifact-corrupted-icon svg').count(),9);
  assert.equal(await fold.locator('.artifact-card button').count(),0);
  assert.equal(await fold.locator('.artifact-corrupted-red').first().evaluate(x=>getComputedStyle(x).animationName),'none');
  assert.equal(await fold.locator('.artifact-corrupted-cyan').first().evaluate(x=>getComputedStyle(x).animationName),'none');
  const card=fold.locator('[data-artifact-card="hourglass"]');
  await card.locator('summary').click();assert(await card.evaluate(x=>x.open));
  assert.match(await card.innerText(),/Historique fictif conservé/);
  assert.match(await card.innerText(),/Brisé le/);await card.locator('summary').click();
  await fold.screenshot({path:path.join(screens,'vestiges-apres.png')});
  await fold.locator('[data-artifact-tab="active"]').click();
  assert.equal(await fold.locator('.artifact-corrupted-icon').count(),0);
  assert.equal(await fold.locator('[data-artifact-card="archive"]').count(),1);
  assert.deepEqual((await snapshot(p)).artifacts,baseline.artifacts);
  console.log('PASS migration, active artefacts, historical data, archive accordion, original ceremony, reduced motion');
  await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:30000});
  await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert&&!!navigator.serviceWorker.controller,{},{timeout:30000});await settle(p);
  await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>!document.querySelector('nav').inert&&typeof binderRelease!=='undefined',{},{timeout:30000});await settle(p);
  const offline=await openArchive(p);assert.equal(await offline.locator('.artifact-corrupted-icon').count(),3);
  assert.deepEqual((await snapshot(p)).artifacts,baseline.artifacts);await ctx.close();
  console.log('PASS cache PWA et rechargement hors connexion');
  const {p:mobile,ctx:mctx}=await boot(b,newURL,raw,'no-preference',320);const narrow=await openArchive(mobile);
  assert.equal(await narrow.locator('.artifact-corrupted-red').first().evaluate(x=>getComputedStyle(x).animationName),'vestige-red');
  assert.equal(await narrow.locator('.artifact-corrupted-cyan').first().evaluate(x=>getComputedStyle(x).animationName),'vestige-cyan');
  assert.ok(await narrow.evaluate(x=>x.scrollWidth<=x.clientWidth));
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const bounds=await narrow.locator('.artifact-corrupted-icon').first().boundingBox();assert(bounds.width>35&&bounds.height>35);
  await narrow.screenshot({path:path.join(screens,'vestiges-mobile.png')});await mctx.close();
  assert.deepEqual(errors,[]);console.log('PASS mobile 320px, animation chromatique limitée à l’icône, aucune erreur JavaScript');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
