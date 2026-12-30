'use strict';
// Synthetic persisted quest: presentation changes must preserve ISO answer tokens.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});try{
 const p=await b.newPage({viewport:{width:393,height:852},timezoneId:'Europe/Paris',reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.clock.setFixedTime(new Date('2026-12-30T19:00:00+01:00'));
 await p.goto('http://127.0.0.1:8765/');await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.ascension&&!document.querySelector('nav').inert);
 async function settle(){await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();});}
 await settle();
 const before=await p.evaluate(()=>{
  const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;
  const stage={id:'0',kind:'answer',text:'Laquelle des entrées 2026-11-22 et 2026-12-10 contient le plus de cartes ?',options:['2026-11-22','Égalité','2026-12-10'],answer:'2026-12-10',target:1};
  const model={id:'synthetic-french-dates',cadence:'daily',family:'Synthetic',difficulty:1,build:()=>({title:'Dates de certification',stages:[stage]})};
  const q=ascensionCore.open(a,'daily',[model],now,ascensionSnapshot(),()=>.4);ascensionMirror(a);savePlayerBookkeeping();page='player';render();return JSON.stringify(q);
 });await settle();
 for(const width of [320,393,430]){await p.setViewportSize({width,height:852});
  const panel=p.locator('.ascension-panel').filter({hasText:'Dates de certification'});
  assert.match(await panel.innerText(),/22\/11\/2026 et 10\/12\/2026/);
  assert.deepEqual(await panel.locator('[data-a-action=answer]').allTextContents(),['22/11/2026','Égalité','10/12/2026']);
  assert.deepEqual(await panel.locator('[data-a-action=answer]').evaluateAll(bs=>bs.map(b=>b.dataset.aValue)),['2026-11-22','Égalité','2026-12-10']);
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
 assert.equal(await p.evaluate(()=>JSON.stringify(ascensionStore().quests.daily)),before);
 await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.ascension&&!document.querySelector('nav').inert);await settle();await p.evaluate(()=>{page='player';render();});await settle();
 assert.equal(await p.evaluate(()=>JSON.stringify(ascensionStore().quests.daily)),before);
 await p.locator('.ascension-panel [data-a-value="2026-12-10"]').click();
 assert(await p.evaluate(()=>ascensionStore().quests.daily.done&&!ascensionStore().quests.daily.failed));
 assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.answerMistakes||0),0);
 const checks=await p.evaluate(()=>{
  const same=(a,b)=>a===b,must=(x)=>{if(!x)throw Error('Date presentation regression');};
  must(same(ascensionDisplayDates('Du 2024-02-29 au 2027-01-01.'),'Du 29/02/2024 au 01/01/2027.'));
  for(const x of ['2026-02-29','2026-13-01','REF-2026-11-22','X2026-11-22','2026-11-22T09:00:00Z'])must(same(ascensionDisplayDates(x),x));
  const identity='Carte 2026-11-22 · REF-2026-11-22 · TCG · Set';must(ascensionOptionLabel(identity).includes('REF-2026-11-22'));
  must(same(ascensionOptionLabel('2026-11-22 : '+identity),'22/11/2026 : '+identity));
  must(ascensionQuestionMarkup('L’extrait du 2026-11-22 a perdu une de ces inscriptions : A · 033 · TCG ; B · 034 · TCG. Retrouvez la troisième inscription attestée.').html.includes('22/11/2026'));
  const options=['2026-11-22 : A · 033 · TCG','2026-12-10 : A · 033 · TCG','2026-11-22 : B · 034 · TCG','2026-12-10 : B · 034 · TCG'];
  const stage={kind:'multi',text:'Rattachez les deux inscriptions à leur journée véritable.',options},before=JSON.stringify(stage),view=ascensionLinkView(stage,()=>''),shell=document.createElement('div');shell.innerHTML=view.controls;
  must(JSON.stringify(stage)===before);must(shell.textContent.includes('22/11/2026'));must(shell.textContent.includes('10/12/2026'));must(shell.querySelector('[data-a-choice]').dataset.aChoice===options[0]);
  return true;
 });assert(checks);assert.deepEqual(errors,[]);
 console.log('PASS French questions/options at 320/393/430px, persisted ISO quest, correct answer after reload, associations, leap dates and unchanged card references');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
