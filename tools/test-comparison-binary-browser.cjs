'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date('2026-12-23T12:00:00+01:00'));await p.goto('http://127.0.0.1:8765/');
  await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.ascension&&!document.querySelector('nav').inert);
  async function settle(){for(let i=0;i<8;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]')){d.querySelector('button')?.click();if(d.open)d.close();}});await p.waitForTimeout(70);}}
  await settle();
  async function install(binary){await p.evaluate(binary=>{
   const a=ascensionStore(),now=Date.now();a.history.daily=[];delete a.quests.daily;
   const x=binary?{kind:'answer',text:'Question fictive ?',options:['Oui','Non'],answer:'Oui'}:{kind:'answer',text:'Les effectifs de Disney Lorcana (22) et Topps Football (2) sont-ils strictement égaux ?',options:['Oui','Non'],answer:'Non'};
   const model={id:binary?'synthetic-binary':'d-quick-truth-test',cadence:'daily',family:'Test',difficulty:1,build:()=>({title:'Test',stages:[x]})};
   ascensionCore.open(a,'daily',[model],now,{},()=>.4);ascensionHydrate(a.quests.daily,now);ascensionMirror(a);savePlayerBookkeeping();page='player';render();
  },binary);await settle();}
  await install(false);const panel=p.locator('.ascension-panel').first();
  assert.equal(await panel.locator('[data-a-action=answer]').count(),3);const text=await panel.innerText();assert(!text.includes('(22)'));assert(!text.includes('(2)'));assert(text.includes('Autant de cartes dans les deux'));assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await panel.locator('[data-a-value="Disney Lorcana"]').click();assert.equal(await p.evaluate(()=>ascensionStore().quests.daily.xpEarned),15);
  await install(true);assert.match(await panel.locator('.ascension-attempts').innerText(),/une seule tentative/);const bonus=await p.evaluate(()=>state.rpg.bonus);await panel.locator('[data-a-value="Non"]').click();assert.match(await panel.innerText(),/Une réponse incorrecte/);assert.equal(await panel.locator('[data-a-action]').count(),0);assert.equal(await p.evaluate(()=>state.rpg.bonus),bonus);
  await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.ascension&&!document.querySelector('nav').inert);await settle();assert(await p.evaluate(()=>ascensionStore().quests.daily.failed));assert.equal(await p.evaluate(()=>state.rpg.bonus),bonus);
  await p.evaluate(()=>{page='player';render()});await p.screenshot({path:process.env.B33_SCREEN_DIR+'/binary-failure.png'});assert.deepEqual(errors,[]);await ctx.close();
  console.log('PASS mobile comparison repair, three buttons, no quantity leak, correct reward, binary failure UI, persistence, no XP and no JS error');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
