'use strict';
// Synthetic saves only. Exercise the real daily DOM, persistence and reward ledger.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const key='binder33-v2',at='2026-12-18T10:00:00+01:00',errors=[];
async function settle(p){for(let i=0;i<8;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]')){d.querySelector('button[aria-label="Fermer"],button')?.click();if(d.open)d.close();}});await p.waitForTimeout(70);}}
async function boot(b,url,raw){const ctx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});if(raw)await ctx.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw)},{key,raw});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date(at));await p.goto(url);await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake&&!document.querySelector('nav').inert,{},{timeout:20000});await settle(p);return {p,ctx};}
async function install(p,multiple=false){await p.evaluate(multiple=>{
 const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;
 const stage={kind:'answer',text:'Dans quelle poche (1 à 12) se trouve Carte fictive · 033 · Univers fictif · Extension fictive selon l’ordre historique par pages de douze ?',answer:'9',options:['6','8','9','7'],target:1};
 const model={id:'synthetic-daily-attempts',cadence:'daily',family:'Synthetic',difficulty:1,build:()=>({title:'Archives de certification',stages:[{...stage,id:'a'},...(multiple?[{...stage,id:'b',after:['a']}]:[])]})};
 if(!ascensionCore.open(a,'daily',[model],now,ascensionSnapshot(),()=>.4))throw Error('Synthetic fixture missing');ascensionMirror(a);savePlayerBookkeeping();page='player';render();
},multiple);await settle(p);}
async function reload(p){await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.ascension&&!document.querySelector('nav').inert);await settle(p);await p.evaluate(()=>{page='player';render()});await settle(p);}
(async()=>{const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});try{
 const old=await boot(b,'http://127.0.0.1:8766/');await install(old.p);
 const raw=await old.p.evaluate(()=>JSON.stringify(state));await old.ctx.close();
 const {p,ctx}=await boot(b,'http://127.0.0.1:8765/',raw);await p.evaluate(()=>{page='player';render()});await settle(p);
 const initial=JSON.parse(raw),actual=await p.evaluate(()=>({version:binderRelease,count:binderDevelopmentCount,cards:state.cards,bonus:state.rpg.bonus,q:ascensionStore().quests.daily,archive:ascensionStore().archive,receipts:ascensionStore().receipts}));
 assert.equal(actual.version,'3.14.12');assert.equal(actual.count,462);assert.deepEqual(actual.cards,initial.cards);assert.equal(actual.bonus,initial.rpg.bonus);assert.deepEqual(actual.q,initial.rpg.ascension.quests.daily);assert.deepEqual(actual.archive,initial.rpg.ascension.archive);assert.deepEqual(actual.receipts,initial.rpg.ascension.receipts);
 let panel=p.locator('.ascension-panel').first();assert.equal(await panel.locator('.rpg-check').count(),0);assert.match(await panel.locator('.ascension-attempts').innerText(),/100 %/);
 assert.equal(await panel.locator('[data-a-action=answer]').count(),4);assert(await panel.locator('.ascension-stage').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await panel.screenshot({path:process.env.B33_SCREEN_DIR+'/daily-policy-initial.png'});
 const stale=await panel.locator('[data-a-value="6"]').elementHandle();await stale.click();assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.answerMistakes),1);assert.match(await panel.locator('.ascension-attempts-last').innerText(),/50 %/);
 await stale.evaluate(e=>e.click());assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.answerMistakes),1);
 await reload(p);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.answerMistakes),1);assert.match(await panel.locator('.ascension-attempts-last').innerText(),/Dernière tentative/);
 await panel.screenshot({path:process.env.B33_SCREEN_DIR+'/daily-policy-last-attempt.png'});
 await p.clock.setFixedTime(new Date(Date.parse(at)+10000));await panel.locator('[data-a-value="8"]').click();
 const failure=await p.evaluate(()=>({q:ascensionStore().quests.daily,bonus:state.rpg.bonus,sanctions:ascensionStore().sanctions}));assert(failure.q.done&&failure.q.failed);assert.equal(failure.q.answerMistakes,2);assert.equal(failure.q.xpEarned,0);assert.equal(failure.bonus,initial.rpg.bonus);assert.deepEqual(failure.sanctions,initial.rpg.ascension.sanctions);
 assert.match(await panel.locator('.ascension-result').innerText(),/Quête échouée/);assert.equal(await panel.locator('[data-a-action]').count(),0);assert.equal(await panel.locator('.rpg-quest-next time').count(),1);
 await reload(p);assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.answerMistakes),2);assert.equal(await p.evaluate(()=>{const q=ascensionStore().quests.daily;return ascensionEvent('answer',{quest:q.id,stage:q.stages[0].id,value:'9'})}),false);assert.equal(await p.evaluate(()=>state.rpg.bonus),failure.bonus);
 console.log('PASS old save, no bullet, first error, detached click, reload, second error, no third attempt and no XP');
 // A newly issued quest has its own budget. A first-try success earns its full reward.
 await p.clock.setFixedTime(new Date(Date.parse(at)+20000));await install(p);await panel.locator('[data-a-value="9"]').click();await settle(p);const perfect=await p.evaluate(()=>({q:ascensionStore().quests.daily,bonus:state.rpg.bonus}));assert.equal(perfect.q.xpEarned,15);assert.equal(perfect.bonus,failure.bonus+15);
 await p.clock.setFixedTime(new Date(Date.parse(at)+30000));await install(p);await panel.locator('[data-a-value="6"]').click();await p.clock.setFixedTime(new Date(Date.parse(at)+40000));await panel.locator('[data-a-value="9"]').click();await settle(p);const half=await p.evaluate(()=>({q:ascensionStore().quests.daily,bonus:state.rpg.bonus}));assert.equal(half.q.xpEarned,7.5);assert.equal(half.bonus,perfect.bonus+7.5);await reload(p);assert.equal(await p.evaluate(()=>state.rpg.bonus),half.bonus);
 console.log('PASS full XP without error and exact half XP after one error; no duplicate reward after reload');
 // Errors on different questions consume the same daily budget.
 await p.clock.setFixedTime(new Date(Date.parse(at)+50000));await install(p,true);await panel.locator('[data-a-stage="a"][data-a-value="6"]').click();await p.clock.setFixedTime(new Date(Date.parse(at)+60000));await panel.locator('[data-a-stage="a"][data-a-value="9"]').click();assert.match(await panel.locator('.ascension-attempts-last').innerText(),/50 %/);await p.clock.setFixedTime(new Date(Date.parse(at)+70000));await panel.locator('[data-a-stage="b"][data-a-value="6"]').click();assert(await p.evaluate(()=>ascensionStore().quests.daily.failed));assert.equal(await p.evaluate(()=>state.rpg.bonus),half.bonus);
 console.log('PASS one mistake budget across daily stages');
 await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:20000});await reload(p);await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);await ctx.setOffline(true);await reload(p);assert.equal(await p.evaluate(()=>binderRelease),'3.14.12');assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.answerMistakes),2);assert.equal(await p.evaluate(()=>state.rpg.bonus),half.bonus);assert.deepEqual(errors,[]);await ctx.close();console.log('PASS offline version, failed state and XP ledger preserved');
}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
