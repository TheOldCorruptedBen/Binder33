'use strict';
// Run with a private backup path in an isolated local server, never publish the backup.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{performance}=require('node:perf_hooks');
const URLS={base:'http://127.0.0.1:8766/',candidate:'http://127.0.0.1:8765/'};
const input=process.env.B33_TEST_BACKUP;
if(!input)throw Error('Provide private B33_TEST_BACKUP');
const raw=fs.readFileSync(input,'utf8'),backup=JSON.parse(raw);
let browser,errors=[];
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
async function load(url,raw,when){
 const ctx=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});
 await ctx.addInitScript(s=>{if(!localStorage.getItem('binder33-v2'))localStorage.setItem('binder33-v2',s)},raw);
 const p=await ctx.newPage();p.on('pageerror',()=>errors.push('pageerror'));p.on('dialog',d=>d.accept());
 await p.clock.setFixedTime(new Date(when));const start=performance.now();await p.goto(url);await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('body > nav').inert,{},{timeout:20000});return {ctx,p,boot:performance.now()-start};
}
async function settle(p){for(let i=0;i<8;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of [...document.querySelectorAll('dialog[open]:not(#editor)')]){if(d.classList.contains('rpg-intro')||d.classList.contains('b33-achievement-ceremony'))d.querySelector('button')?.click();else d.close();}});await p.waitForTimeout(100);}}
async function snap(p){return p.evaluate(()=>JSON.stringify(state));}
async function perf(p){
 const results={};
 for(const target of ['collection','stats','journal','player']){const values=await p.evaluate(target=>{const t=[];for(let i=0;i<7;i++){const alt=target==='collection'?'journal':'collection';page=alt;render();const start=performance.now();page=target;render();t.push(performance.now()-start)}return t},target);results[target]=Math.round(median(values)*10)/10;}
 return results;
}
(async()=>{
 browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
 const time='2026-12-16T19:00:00Z',base=await load(URLS.base,raw,time);await settle(base.p);
 const baseRaw=await snap(base.p),stable=JSON.parse(baseRaw);
 assert.equal(backup.cards.length,stable.cards.length);assert.deepEqual(backup.cards.map(x=>x.id),stable.cards.map(x=>x.id));
 console.log('PASS stable reload of actual backup',stable.cards.length,'cards');
 const after=await load(URLS.candidate,baseRaw,time);await settle(after.p);const newState=JSON.parse(await snap(after.p));
 for(const k of ['cards','nextId','achievements','explorations','shopLocations','treasureHistory','prestigeReferences'])assert.deepEqual(newState[k],stable[k],k);
 assert.equal(newState.rpg.bonus,stable.rpg.bonus);
 for(const k of ['daily','weekly','monthly'])assert.deepEqual(newState.rpg.quests[k],stable.rpg.quests[k],k);
 assert.deepEqual(newState.rpg.artifacts,stable.rpg.artifacts);
 assert.deepEqual(newState.rpg.dailyStreak,stable.rpg.dailyStreak);
 assert(stable.journal.entries.every(old=>newState.journal.entries.some(e=>JSON.stringify(e)===JSON.stringify(old))));
 console.log('PASS real backup migration: cards, XP, artifacts, streak, achievements, adventures, journal history');
 // Test storage restart on a candidate instance with real data.
 await after.p.clock.setFixedTime(new Date('2026-12-17T10:00:00Z'));await after.p.evaluate(()=>{syncRpgState();render()});await settle(after.p);
 const migrated=JSON.parse(await snap(after.p));assert.deepEqual(migrated.cards,stable.cards);assert.equal(migrated.rpg.quests.daily.kind,'ascension');
 for(const [id,entry] of Object.entries(stable.rpg.artifacts||{})){const next=migrated.rpg.artifacts[id];assert(next);assert.equal(next.quantity,entry.quantity);assert.equal(next.uses,entry.uses);assert.equal(next.obtainedAt,entry.obtainedAt);}
 await after.p.reload();await after.p.waitForFunction(()=>!document.querySelector('body > nav').inert);await settle(after.p);const reopened=JSON.parse(await snap(after.p));
 assert.equal(reopened.rpg.bonus,migrated.rpg.bonus);assert.deepEqual(reopened.cards,migrated.cards);assert.equal(reopened.rpg.ascension.releaseAt,migrated.rpg.ascension.releaseAt);
 console.log('PASS real backup renewal and reload without re-credit or card changes');
 await after.p.waitForFunction(async()=>!!navigator.serviceWorker.controller&&(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:20000});
 await after.ctx.setOffline(true);await after.p.reload();await after.p.waitForFunction(()=>!document.querySelector('body > nav').inert,{},{timeout:20000});await settle(after.p);
 const offline=JSON.parse(await snap(after.p));assert.deepEqual(offline.cards,reopened.cards);assert.equal(offline.rpg.bonus,reopened.rpg.bonus);assert.equal(offline.rpg.ascension.releaseAt,reopened.rpg.ascension.releaseAt);assert.equal(offline.rpg.ascension.quests.daily.id,reopened.rpg.ascension.quests.daily.id);
 await after.ctx.setOffline(false);console.log('PASS active Ascension PWA offline reload with real backup');

 // Use real collection data to assess catalog feasibility, without displaying instance content.
 const feasibility=await after.p.evaluate(()=>{const s=ascensionSnapshot();const result={};for(const c of ['daily','weekly','monthly','urgent']){const models=ascensionModels.filter(m=>m.cadence===c);let count=0;for(const m of models){for(let i=0;i<24;i++){let b=m.build(s,Date.now(),Math.random);if(b?.stages?.length){count++;break}}}result[c]=[count,models.length]}return result});
 console.log('Actual backup feasibility without declared availability',JSON.stringify(feasibility));
 await base.p.clock.setFixedTime(new Date('2027-01-02T11:00:00Z'));await base.p.evaluate(()=>{syncRpgState();render()});await settle(base.p);
 await after.p.clock.setFixedTime(new Date('2027-01-02T11:00:00Z'));await after.p.evaluate(()=>{syncRpgState();render()});await settle(after.p);
 const baseNav=await perf(base.p),candidateNav=await perf(after.p);
 console.log('Navigation median local Chromium, ms',JSON.stringify({base:baseNav,candidate:candidateNav}));
 async function quiz(p){const data=[];for(let i=0;i<5;i++){await settle(p);await p.evaluate(()=>openBinderQuiz());const button=p.locator('[data-quiz-start]').first();await button.waitFor({state:'visible'});const start=performance.now();await button.click();await p.locator('[data-quiz-option],[data-quiz-order-item]').first().waitFor({state:'visible'});data.push(performance.now()-start);await p.locator('[data-quiz-close]').first().click();}return Math.round(median(data));}
 const baseQuiz=await quiz(base.p),candidateQuiz=await quiz(after.p);
 console.log('Quiz start until first interactive choice, median local Chromium, ms',JSON.stringify({base:baseQuiz,candidate:candidateQuiz}));

 const baseBoot=[],candidateBoot=[];for(let i=0;i<3;i++){for(const [url,arr] of [[URLS.base,baseBoot],[URLS.candidate,candidateBoot]]){const x=await load(url,baseRaw,'2027-01-02T11:00:00Z');arr.push(Math.round(x.boot));await x.ctx.close()}}
 console.log('Boot median local Chromium, ms',JSON.stringify({base:median(baseBoot),candidate:median(candidateBoot)}));
 assert.equal(errors.length,0);console.log('PASS no page exceptions');
 await base.ctx.close();await after.ctx.close();await browser.close();
})().catch(async e=>{console.error('FAIL',e.name,e.message.split('\n')[0]);console.error(e.stack.split('\n').slice(-2).join('\n'));console.error('Page errors count',errors.length);await browser?.close();process.exit(1)});
