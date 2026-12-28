'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
const http=require('node:http'),path=require('node:path'),root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://local').pathname));const resolved=file===root+'/'?path.join(root,'index.html'):file;if(!resolved.startsWith(root+'/')){res.writeHead(403).end();return}fs.readFile(resolved,(err,data)=>{if(err){res.writeHead(404).end();return}res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp'})[path.extname(resolved)]||'application/octet-stream');res.end(data)});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.B33_TEST_URL||'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
try{for(const width of [393,1280]){
const ctx=await browser.newContext({viewport:{width,height:932},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(url);
await p.waitForFunction(()=>typeof state!=='undefined'&&state&&!document.querySelector('body>nav').inert);
for(let i=0;i<10;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]'))d.close();});await p.waitForTimeout(100);}
const results=await p.evaluate(async()=>{
const before=JSON.stringify(state),countries=await loadShopMap(),es=await loadShopSpainBoundaries(),fr=await loadShopFranceBoundaries(),de=await loadShopGermanyBoundaries();
if(!es?.regions.length||!es?.provinces.length||!es?.communeGrid.length)throw Error('Missing Spanish boundaries');
const row=(country,lon,lat,name)=>({name,cards:[{}],location:{city:name,country,lon,lat}}),madrid=row('ES',-3.7038,40.4168,'Madrid'),tenerife=row('ES',-16.25,28.46,'Tenerife'),paris=row('FR',2.35,48.86,'Paris'),berlin=row('DE',13.4,52.52,'Berlin');
const mainland=shopMapGeometry(countries,[madrid],null,false,null,es),islands=shopMapGeometry(countries,[madrid,tenerife],null,false,null,es),mixed=shopMapGeometry(countries,[madrid,paris,berlin],fr,true,de,es);
if((mainland.paths.match(/<path/g)||[]).length!==5)throw Error('Canaries visible without shop / Balearics missing');
if((islands.paths.match(/<path/g)||[]).length!==countries.ES[1].length)throw Error('Canaries not restored');
if(!mainland.communeTiles.every(t=>!t.url.match(/_-?9\.json/)))throw Error('Canary tile without shop');
if(islands.communeTiles.length<=mainland.communeTiles.length)throw Error('Canary tiles missing');
if(mixed.regions.length<=mainland.regions.length||!mixed.paris||mixed.communeTiles.length<=mainland.communeTiles.length)throw Error('Existing countries lost');
// Render through the normal map loader with isolated rows; do not touch the collection.
window.spainFixture=[madrid];window.spainOriginalModel=chroniclePeriodModel;window.spainOriginalLocation=shopLocation;
chroniclePeriodModel=()=>({shops:window.spainFixture});shopLocation=name=>window.spainFixture.find(r=>r.name===name)?.location;page='shop-map';await renderShopMap();
if(JSON.stringify(state)!==before)throw Error('Map changed stored data');
window.spainBefore=before;
return {regions:es.regions.length,provinces:es.provinces.length,tiles:es.communeGrid.length,span:mainland.spanKm};
});
assert(results.regions>0);await p.locator('.shop-map-svg').waitFor();
assert.equal(await p.locator('.shop-map-admin-regions').getAttribute('display'),'inline');
for(let i=0;i<3;i++)await p.locator('#shop-map-plus').click();
assert.equal(await p.locator('.shop-map-admin-departments').getAttribute('display'),'inline');
// A shop pin zooms to the city and loads its municipal tile.
await p.locator('#shop-map-reset').click();await p.locator('[data-map-group]').first().click();
await p.waitForFunction(()=>document.querySelector('.shop-map-admin-communes path')?.getAttribute('d')?.length>20);
assert.match(await p.locator('#shop-map-details').innerText(),/Madrid/);
assert.equal(await p.evaluate(()=>JSON.stringify(state)===window.spainBefore),true);
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
if(width===393)await p.locator('.shop-map-svg').screenshot({path:'/tmp/b33-spain-madrid.png'});
await ctx.setOffline(true);await p.evaluate(()=>renderShopMap());await p.locator('[data-map-group]').first().click();await p.waitForFunction(()=>document.querySelector('.shop-map-admin-communes path')?.getAttribute('d')?.length>20);await ctx.setOffline(false);
await p.locator('#shop-map-reset').click();
if(width===393)await p.locator('.shop-map-svg').screenshot({path:'/tmp/b33-spain-overview.png'});
await p.evaluate(async()=>{window.spainFixture.push({name:'Tenerife',cards:[{}],location:{city:'Tenerife',country:'ES',lon:-16.25,lat:28.46}});await renderShopMap()});
assert.equal(await p.locator('.shop-map-outlines path').count(),12);
assert.equal(await p.evaluate(()=>JSON.stringify(state)===window.spainBefore),true);
assert.deepEqual(errors,[]);
console.log('PASS',width,results,'progressive layers, municipal tile, Canary auto framing, immutable collection');await ctx.close();
}}finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
