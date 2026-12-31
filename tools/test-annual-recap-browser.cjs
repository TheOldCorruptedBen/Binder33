const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE||chromium.executablePath(),headless:true,args:['--no-sandbox']});
try {
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.clock.setFixedTime(new Date('2026-12-31T17:00:00Z'));
await page.goto(process.env.B33_TEST_URL||'http://127.0.0.1:8765');
await page.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&typeof annualSnapshot==='function'&&!document.querySelector('nav').inert);
const result=await page.evaluate(()=>{
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 const make=(id,props={})=>({id,name:'Carte '+id,ref:'033-'+id,tcg:'Magic: The Gathering',set:'Test',lang:'FR',type:'Standard',rarity:'C',illustrator:'Artiste A',publisher:'Maison A',year:2000,colors:['Bleu'],origin:'gift',donor:'Faust',...props});
 state.cards=[make(1),make(2,{lang:'JP',publisher:'Maison B'}),make(3,{lang:'EN',illustrator:'Artiste B'}),make(4,{lang:'DE'}),make(5,{lang:'ES'}),make(6)];
 state.journal.entries=[{id:1,kind:'foundation',count:2,day:'2026-11-14'},
 {id:2,kind:'acquisitions',day:'2026-12-30',cards:state.cards.slice(2,4).map(c=>({...c,at:'2026-12-30T12:00:00Z'}))},
 {id:3,kind:'acquisitions',day:'2026-12-31',cards:[state.cards[4]]},
 {id:4,kind:'acquisitions',day:'2027-01-02',cards:[state.cards[5]]}];
 state.capsules={archives:{discoveries:{sealed:true,cards:structuredClone(state.cards.slice(0,2))}}};
 invalidateStatsPeriods();
 const before=JSON.stringify(state),edition=annualSnapshot(2026,new Date('2026-12-31T17:00:00Z'));
 const old=structuredClone(edition);delete old.revision;
 old.data.cards=old.data.cards.filter(c=>!c.archive&&c.key!=='5');old.capturedAt='2026-12-30T23:00:00Z';
 const repaired=annualRefreshEdition(old);
 window.testEdition=edition;window.testRepaired=repaired;
 const next=annualData(2027,new Date('2027-12-31T17:00:00Z'));
 return {total:edition.data.cards.length,archives:edition.data.cards.filter(c=>c.archive).length,
 companions:edition.data.dimensions.companions,archiveDays:edition.data.cards.filter(c=>c.archive).map(c=>c.day),
 peak:edition.slides.find(s=>s.id==='peak'),cross:edition.slides.find(s=>s.id==='cross'),credits:edition.slides.find(s=>s.id==='credits'),
 repaired:repaired.data.cards.map(c=>c.key),next:next.cards.map(c=>c.key),unchanged:before===JSON.stringify(state),
 idempotent:JSON.stringify(annualRefreshEdition(repaired))===JSON.stringify(repaired)};
});
assert.equal(result.total,5);assert.equal(result.archives,2);assert.equal(result.companions[0].count,5);assert.deepEqual(result.archiveDays,['','']);
assert.equal(result.peak.value,2);assert.equal(result.cross.rows.length,5);assert.equal(result.credits.rows.length,2);
assert.equal(new Set(result.repaired).size,4);assert(!result.repaired.includes('5'));assert.deepEqual(result.next,['6']);assert(result.unchanged&&result.idempotent);
console.log('PASS archives 2026, compagnons, langues, éditeurs, dates inconnues, capture historique, année suivante, aucune mutation');
await page.evaluate(()=>openAnnual(testRepaired));
for(const width of [320,390,430]) {
 await page.setViewportSize({width,height:844});
 const length=await page.evaluate(()=>testRepaired.slides.length);
 for(let i=0;i<length;i++) {
  const layout=await page.locator('.annual-scene').evaluate(el=>({overflow:el.scrollWidth>el.clientWidth+1,svg:!!el.querySelector('svg'),client:el.clientWidth,scroll:el.scrollWidth,html:el.innerHTML.slice(0,160)}));
  assert(!layout.overflow&&layout.svg,JSON.stringify({width,i,...layout}));
  assert(await page.locator('.annual-close').isVisible());
  if(i<length-1)await page.locator('[data-annual-next]').click();
 }
 await page.evaluate(()=>document.querySelector('.annual').close());
 await page.waitForFunction(()=>!document.querySelector('.annual'));
 await page.evaluate(()=>openAnnual(testRepaired));
}
await page.locator('[data-annual-next]').click();
await page.waitForTimeout(1400);
await page.screenshot({path:'/tmp/b33-annual-mobile.png'});
await page.locator('[data-annual-share]').click();
await page.locator('[data-png]').click();
await page.waitForFunction(()=>!document.querySelector('.annual-file').hidden);
const exported=await page.evaluate(async()=>{
 const blob=await fetch(document.querySelector('.annual-file a').href).then(r=>r.blob());
 const image=await createImageBitmap(blob);return {size:blob.size,width:image.width,height:image.height};
});
assert(exported.size>10000);assert.equal(exported.width,1080);assert.equal(exported.height,1920);
await page.evaluate(async()=>{
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const slide=testRepaired.slides.find(s=>s.id==='cross');const art=new Image();art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(annualArtSVG(slide,testRepaired.theme));await art.decode();canvas.annualArt=art;annualStoryFrame(canvas,testRepaired,slide,1);window.storyImage=canvas.toDataURL();
});
const fs=require('node:fs');fs.writeFileSync('/tmp/b33-annual-story.png',Buffer.from((await page.evaluate(()=>storyImage)).split(',')[1],'base64'));
assert.deepEqual(errors,[]);console.log('PASS 320/390/430 px, navigation, SVG, export PNG 1080×1920, aucune exception');
} finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
