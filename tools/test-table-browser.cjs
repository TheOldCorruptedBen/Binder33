'use strict';const fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright');
(async()=>{const root=path.resolve(__dirname,'..'),server=http.createServer((q,s)=>{let f=path.join(root,new URL(q.url,'http://localhost').pathname);if(f===root+'/')f+='index.html';try{s.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.webp')?'image/webp':f.endsWith('.html')?'text/html':'application/json');s.end(fs.readFileSync(f))}catch{s.statusCode=404;s.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,args:['--no-sandbox']});try{const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addLocatorHandler(p.locator('.daily-echo'),async()=>{await p.locator('.daily-echo button').first().click();});p.on('dialog',d=>d.accept());await p.addLocatorHandler(p.locator('dialog.rpg-modal[open]').first(),async()=>{await p.evaluate(()=>document.querySelector('dialog.rpg-modal[open]')?.close());});await p.clock.setFixedTime(new Date('2026-12-27T02:15:00+01:00'));await p.goto('http://127.0.0.1:'+server.address().port);await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);async function settle(){await p.waitForTimeout(100);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();});}await settle();await p.waitForTimeout(1800);await settle();await p.evaluate(()=>navigateBinder('collection'));await settle();const preserved=await p.evaluate(()=>JSON.stringify({cards:state.cards,quests:state.rpg.quests,asc:state.rpg.ascension,classQuest:state.rpg.classQuest,bonus:state.rpg.bonus}));await p.evaluate(()=>passageGo('passage'));assert.equal(await p.locator('[data-pg-module="charisma"]').count(),1);await p.locator('[data-pg-open="charisma"]').click();assert.equal(await p.locator('[data-pg-start]:enabled').count(),1);await p.locator('[data-pg-level="0"]').click();assert.equal(await p.locator('.tb-carousel').count(),0);assert.equal(await p.evaluate(()=>passageRun('charisma').state.coins),6);
for(const w of [320,393,430,800]){await p.setViewportSize({width:w,height:932});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}await p.setViewportSize({width:393,height:852});await p.screenshot({path:'/tmp/table-welcome.png',fullPage:true});
async function response(text){await p.locator('[data-tb-choice]').filter({hasText:text}).first().click();}async function close(){await p.locator('[data-tb-close]').click();await p.waitForSelector('.tb-dialog',{state:'detached'});}
async function talk(){
 const before=await p.evaluate(()=>{const r=passageRun('charisma'),m=r.state.members[r.state.focus];return {score:m.score,turn:m.turn,coins:r.state.coins,started:m.started,done:m.done};});
 const button=p.locator('.tb-slide:not([inert]) [data-tb-talk]');if(!before.started)assert.equal(await button.innerText(),'Saluer');await button.click();
 if(await p.locator('[data-tb-greeting]').count()){
  assert.equal(await p.locator('[data-tb-choice]').count(),1);assert.equal(await p.locator('[data-tb-result]').count(),0);
  assert.deepEqual(await p.evaluate(()=>{const r=passageRun('charisma'),m=r.state.members[r.state.focus];return {score:m.score,turn:m.turn,coins:r.state.coins};}),{score:before.score,turn:before.turn,coins:before.coins});
  const lines=await p.evaluate(()=>{const r=passageRun('charisma');return tableGreetingPools[r.definition.members[r.state.focus].id];});assert(lines.includes((await p.locator('[data-tb-greeting]').innerText()).slice(2,-2)));
  await response('Faire connaissance');
 }
}
await p.locator('[data-tb-round]').click();assert.equal(await p.evaluate(()=>passageRun('charisma').state.coins),6);await close();await p.locator('[data-tb-round]').click();await response('Payer');assert.equal(await p.evaluate(()=>passageRun('charisma').state.coins),4);await response('Rencontrer');await p.waitForSelector('.tb-dialog',{state:'detached'});assert.equal(await p.locator('.tb-carousel').count(),1);await p.waitForFunction(()=>[...document.querySelectorAll('.tb-carousel img')].every(im=>im.complete&&im.naturalWidth));for(const w of [320,393,430,800]){await p.setViewportSize({width:w,height:932});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}await p.setViewportSize({width:393,height:852});
// Portrait states are presentation only and restore the original run unchanged.
const portraitRun=await p.evaluate(()=>JSON.stringify(passageRun('charisma')));
for(const status of ['recruited','refused','ongoing']){
 await p.evaluate(status=>{const r=structuredClone(passageRun('charisma')),m=r.state.members[0];m.passed=status==='recruited';m.done=status!=='ongoing';m.started=true;passageSaveRun('charisma',r);renderTable();},status);
 assert.equal(await p.locator('.tb-recruit-seal').count(),status==='recruited'?1:0);
 assert.equal(await p.locator('.tb-slide:not([inert]) .tb-portrait').evaluate(e=>getComputedStyle(e).filter),status==='refused'?'grayscale(1)':'none');
 const candidateId=await p.evaluate(()=>passageRun('charisma').definition.members[0].id);assert.equal(await p.locator('.tb-slide:not([inert]) .tb-portrait').getAttribute('src'),'mastery-art/guest-'+candidateId+(status==='refused'?'-negative':'')+'.webp');
 if(status==='recruited')await p.waitForFunction(()=>document.querySelector('.tb-recruit-seal').naturalWidth===128);
}
await p.evaluate(raw=>{passageSaveRun('charisma',JSON.parse(raw));renderTable();},portraitRun);
// Compact gauges, smooth native carousel, exact/overflow recap and restored saves.
assert.equal(await p.locator('.tb-slide:not([inert]) .tb-adhesion span').count(),5);assert.equal(await p.locator('.tb-slide:not([inert]) .tb-conversation span').count(),4);
await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>renderTable());const scrollTop=await p.evaluate(()=>binderDocumentScroller().scrollTop);
await p.locator('[data-tb-next]').click();await p.waitForFunction(()=>passageRun('charisma').state.focus===1);assert.equal(await p.locator('.tb-slide:not([inert])').getAttribute('data-tb-slide'),'1');assert.equal(await p.evaluate(()=>binderDocumentScroller().scrollTop),scrollTop);
await p.evaluate(()=>{const t=document.querySelector('[data-tb-track]');t.scrollTo({left:0,behavior:'instant'});});await p.waitForFunction(()=>passageRun('charisma').state.focus===0);
// Real browser touch input over the portrait, not programmatic scrolling.
const touch=await ctx.newCDPSession(p);
async function swipePortrait(direction){
 await p.locator('.tb-slide:not([inert]) .tb-portrait').scrollIntoViewIfNeeded();
 const rect=await p.locator('.tb-slide:not([inert]) .tb-portrait').boundingBox(),y=rect.y+Math.min(rect.height/2,120),start=direction<0?rect.x+rect.width-15:rect.x+15,end=direction<0?rect.x+15:rect.x+rect.width-15;
 const before=await p.evaluate(()=>binderDocumentScroller().scrollTop);
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:start,y}]});
 for(let j=1;j<=16;j++){await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start+(end-start)*j/16,y}]});await p.waitForTimeout(20);}
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});return before;
}
const touchTop=await swipePortrait(-1);await p.waitForFunction(()=>passageRun('charisma').state.focus===1,{},{timeout:2500});assert(Math.abs(await p.evaluate(()=>binderDocumentScroller().scrollTop)-touchTop)<2);
await swipePortrait(1);await p.waitForFunction(()=>passageRun('charisma').state.focus===0,{},{timeout:2500});
const verticalRect=await p.locator('.tb-slide:not([inert]) .tb-portrait').boundingBox(),vx=verticalRect.x+verticalRect.width/2,vy=Math.min(700,verticalRect.y+180),beforeVertical=await p.evaluate(()=>binderDocumentScroller().scrollTop);
await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:vx,y:vy}]});for(let j=1;j<=12;j++){await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:vx,y:vy-j*10}]});await p.waitForTimeout(20);}await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(300);assert(await p.evaluate(()=>binderDocumentScroller().scrollTop)>beforeVertical+30,'vertical scroll remains available');assert.equal(await p.evaluate(()=>passageRun('charisma').state.focus),0);
await p.emulateMedia({reducedMotion:'reduce'});const recapOriginal=await p.evaluate(()=>JSON.stringify(passageRun('charisma')));
for(const points of [[2,2,1],[2,2,2]]){
 await p.evaluate(({points,raw})=>{const r=JSON.parse(raw),m=r.state.members[0];m.passed=m.done=true;m.score=5;m.history=points.map(points=>({attempt:m.attempt,points}));passageSaveRun('charisma',r);renderTable();},{points,raw:recapOriginal});
 assert.equal(await p.locator('.tb-recap-slot').count(),1);assert.equal(await p.locator('.tb-recap-slot img').count(),1);assert.equal(await p.locator('.tb-recap-circuit').count(),points[2]===2?1:0);const recapId=await p.evaluate(()=>passageRun('charisma').definition.members[0].id);assert.equal(await p.locator('.tb-recap-slot img').getAttribute('src'),'mastery-art/guest-'+recapId+(points[2]===2?'-positive':'')+'.webp');assert.equal(await p.locator('.tb-portrait-frame .tb-recap-circuit').count(),0);
}
await p.evaluate(raw=>{passageSaveRun('charisma',JSON.parse(raw));renderTable();},recapOriginal);
assert.equal(await p.locator('.tb-recap-slot.is-empty').count(),1);await p.waitForFunction(()=>[...document.querySelectorAll('.tb-recap-slot.is-empty img')].every(im=>im.complete&&im.naturalWidth===64));await p.screenshot({path:'/tmp/table-progress-preview.png',fullPage:true});
for(let level=0;level<4;level++){
 await p.evaluate(level=>{const r=B33Table.create(level,passageRun('charisma').seed);r.state.paid=true;passageSaveRun('charisma',r);renderTable();},level);
 assert.equal(await p.locator('.tb-recap-slot.is-empty').count(),[1,3,5,8][level]);
 for(const width of [320,393,430,800]){await p.setViewportSize({width,height:932});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'recap overflow '+width);}
}
await p.evaluate(raw=>{passageSaveRun('charisma',JSON.parse(raw));renderTable();},recapOriginal);await p.setViewportSize({width:393,height:852});
// Six distinct random greetings per character, independent from the run.
const pools=await p.evaluate(()=>Object.fromEntries(Object.entries(tableGreetingPools).map(([id,lines])=>[id,{size:lines.length,draws:Array.from({length:6},()=>passageLine('traveler-'+id,'intro',false))}])));
assert.equal(Object.keys(pools).length,12);for(const pool of Object.values(pools)){assert.equal(pool.size,6);assert.equal(new Set(pool.draws).size,6);assert(pool.draws.every(Boolean));}
const greetingRun=await p.evaluate(()=>JSON.stringify(passageRun('charisma')));
await p.locator('.tb-slide:not([inert]) [data-tb-talk]').click();assert.equal(await p.locator('[data-tb-greeting]').count(),1);assert.equal(await p.evaluate(()=>passageRun('charisma').state.members[0].turn),0);await close();assert.equal(await p.locator('.tb-slide:not([inert]) [data-tb-talk]').innerText(),'Reprendre');
await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle();await talk();assert.equal(await p.locator('[data-tb-greeting]').count(),0);assert.equal(await p.locator('[data-tb-choice]').count(),4);await close();
await p.evaluate(raw=>{passageSaveRun('charisma',JSON.parse(raw));renderTable();},greetingRun);
console.log('PASS 72 greetings, first Saluer, free greeting, resume after reload and shuffled pools');
// Every character and response score selects the correct expression, then resets.
const reactionOriginal=await p.evaluate(()=>JSON.stringify(passageRun('charisma')));
const castIds=await p.evaluate(()=>B33Table.cast.map(n=>n.id));
for(const id of castIds)for(const score of [-1,0,1,2]){
 await p.evaluate(({id,raw})=>{const r=B33Table.reset(JSON.parse(raw));r.state.paid=true;r.definition.members[0].id=id;for(const scene of r.definition.members[0].scenes)scene.choices.forEach((c,j)=>c.score=j-1);passageSaveRun('charisma',r);renderTable();}, {id,raw:reactionOriginal});
 await talk();assert.equal(await p.locator('[data-tb-result]').count(),0);
 await p.locator('[data-tb-choice="'+(score+1)+'"]').click();
 assert.equal(await p.locator('[data-tb-result]').innerText(),score>0?'+'+score:String(score));
 const mood=score===-1?'negative':score===2?'positive':'neutral',suffix=mood==='neutral'?'':'-'+mood;
 assert.equal(await p.locator('.tb-dialog .ma-scene-art>img').getAttribute('src'),'mastery-art/guest-'+id+suffix+'.webp');
 await p.waitForFunction(()=>{const im=document.querySelector('.tb-dialog .ma-scene-art>img');return im.complete&&im.naturalWidth===384&&im.naturalHeight===384&&getComputedStyle(im).objectFit==='cover';});
 await response('Continuer');assert.equal(await p.locator('[data-tb-result]').count(),0);assert.equal(await p.locator('.tb-dialog .ma-scene-art>img').getAttribute('data-expression'),'neutral');await p.waitForFunction(()=>{const im=document.querySelector('.tb-dialog .ma-scene-art>img');return im.complete&&im.naturalWidth===384&&im.naturalHeight===384;});await close();
}
await p.evaluate(raw=>{passageSaveRun('charisma',JSON.parse(raw));renderTable();},reactionOriginal);
console.log('PASS 48 reactions: all characters, signed scores, loaded portraits and reset at next question');
// Deliberate failure followed by a paid retry, retaining the transcript.
await talk();for(let t=0;t<4;t++){const choice=await p.evaluate(()=>{const r=passageRun('charisma'),m=r.state.members[0];return r.definition.members[0].scenes[m.turn].choices.findIndex(c=>c.score===-1);});await p.locator('[data-tb-choice="'+choice+'"]').click();await response(t===3?'Retour':'Continuer');}await p.waitForSelector('.tb-dialog',{state:'detached'});assert.equal(await p.evaluate(()=>passageRun('charisma').state.members[0].done),true);await talk();assert.equal(await p.evaluate(()=>passageRun('charisma').state.coins),4);await response('Retenter');assert.equal(await p.evaluate(()=>passageRun('charisma').state.coins),3);await close();const saved=await p.evaluate(()=>JSON.stringify(passageRun('charisma')));await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle();assert.equal(await p.evaluate(()=>JSON.stringify(passageRun('charisma'))),saved);await talk();
for(let t=0;t<3;t++){const choice=await p.evaluate(()=>{const r=passageRun('charisma'),m=r.state.members[0];return r.definition.members[0].scenes[m.turn].choices.findIndex(c=>c.score===2);});await p.locator('[data-tb-choice="'+choice+'"]').click();assert.equal(await p.locator('.ma-scene-panel').evaluate(e=>e.scrollTop),0);await response(t===2?'Retour':'Continuer');}await p.waitForSelector('.tb-dialog',{state:'detached'});assert.equal(await p.locator('.pg-victory').count(),1);assert.equal(await p.locator('.tb-carousel,[data-tb-talk]').count(),0);assert.equal(await p.evaluate(()=>passageBook('charisma').wins[0]),1);await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle();assert.equal(await p.evaluate(()=>passageBook('charisma').wins[0]),1);
// Reset restores the identical party, keeps seen counters and prevents duplicate wins.
await p.evaluate(()=>{const r=passageRun('charisma');passageSaveRun('charisma',B33Table.reset(r));renderTable();});assert.equal(await p.evaluate(()=>passageRun('charisma').state.coins),6);assert(await p.evaluate(()=>passageRun('charisma').counted));await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller&&typeof state!=='undefined'&&state?.rpg?.awake);await settle();await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle();assert.equal(await p.locator('[data-tb-round]').count(),1);assert.equal(await p.evaluate(()=>JSON.stringify({cards:state.cards,quests:state.rpg.quests,asc:state.rpg.ascension,classQuest:state.rpg.classQuest,bonus:state.rpg.bonus})),preserved);assert.deepEqual(errors,[]);await ctx.close();console.log('PASS Table mobile : coûts confirmés, carrousel, 4 formats, échec/reprise payante, reprise après rechargement, victoire immédiate unique, reset, hors connexion et préservation de la progression.');}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1)});
