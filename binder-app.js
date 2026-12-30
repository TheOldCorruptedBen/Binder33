// Single public version after the System awakening.
const binderRelease = '3.21.4';
const binderDevelopmentCount = 523;
const binderEra = 'Les Voies de l’Ascension';
function binderVersion() { return binderRelease; }
const fields={ref:'Référence',name:'Nom',rarity:'Rareté',type:'Type',tcg:'TCG',publisher:'Éditeur',illustrator:'Illustrateur',set:'Set',lang:'Langue',notes:'Notes'}, keys=['tcg','set','rarity','type','lang','publisher','illustrator'];const optionalCardLists=new Set(['publisher','illustrator']);let state,page='collection',query='',sort='binder',filters={},currentPage=1,pageSize=33;const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(), ordered=a=>[...new Set(a)].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true,sensitivity:'base'}));
let savedBinderState;
function persistBinderSnapshot(snapshot){
 binderAssertWriter();
 localStorage.setItem(binderStorageKey,snapshot);
}
function persistBinderMetadata(){
 const snapshot=JSON.stringify(state);
 if(snapshot===savedBinderState)return;
 persistBinderSnapshot(snapshot);
 if(binderLifecycle?.binder===state&&binderLifecycle.snapshot===savedBinderState)binderLifecycle.snapshot=snapshot;
 savedBinderState=snapshot;
}

function setPrestigeReferenceTier(kind,universeId,nativeId,expectedTier,tier){
 binderAssertWriter();
 if(checkBinderStorage())throw new Error('La collection a changé. Rechargez la dernière sauvegarde.');
 if(!prestigeReferenceKinds.includes(kind)||
    (tier!==null&&!prestigeReferenceTiers[kind].some(level=>level.tier===tier))){
  throw new Error('Palier de Prestige invalide.');
 }
 const row=state.prestigeReferences?.[kind].associations.find(item=>item.universeId===universeId&&item.nativeId===nativeId);
 if(!row||row.tier!==expectedTier)throw new Error('Cette association a changé. Rouvrez le palier.');
 if(row.tier===tier)return;
 const previousTier=row.tier, capsules=state.capsules, celestialLedger=structuredClone(state.constellations), oldAchievements=[...state.achievements];
 row.tier=tier;
 prestigeReferenceRevision++;
 try{
  prestigeRefreshOpenCapsule();
  constellationSync();
  persistBinderMetadata();
 }catch(error){
  row.tier=previousTier;
  state.capsules=capsules;
  state.constellations=celestialLedger;state.achievements=oldAchievements;
  prestigeReferenceRevision++;
  throw error;
 }
 companionRouteData=null;
 binderRouteRevision++;
 invalidateStatsPeriods();
}

function save(quietProgression=false, preserveArchives=false, playerOnly=false){
 binderAssertWriter();
 try{
  saveBinderState(quietProgression,preserveArchives,playerOnly);
 }catch(error){
  if(savedBinderState){
   state=JSON.parse(savedBinderState);
   binderLifecycle=null;
   invalidateSetIndex();
   invalidateStatsPeriods();
   journalDiscoveryKey='';
   treasureTrackingBinder=null;
  }
  binderStorageMessage('La dernière modification n’a pas été enregistrée. Les données déjà confirmées sont conservées.',true);
  throw error;
 }
}

function saveBinderState(quietProgression, preserveArchives, playerOnly){
 if(checkBinderStorage())throw new Error('La collection a changé dans un autre onglet.');
 // These callers persist only player bookkeeping. They cannot change the
 // acquisitions, archive or reference data used by the statistical models.
 if(playerOnly&&binderLifecycle?.binder===state&&binderLifecycle.clock===binderLifecycleClock()){
  persistBinderMetadata();
  return;
 }
 if(state.tcgIdentities)prestigeReferenceSync(state);
 const capsules=state.capsules;
 const rollbackKey=binderDiscoveryBackupKey;
 const hadRollback=localStorage.getItem(rollbackKey)!==null;
 journalDiscoveriesSync(preserveArchives);
 const previousTreasureHistory=state.treasureHistory;
 treasureCaptureSave();
 constellationSync();
 let snapshot=JSON.stringify(state);
 if(snapshot===savedBinderState)return;
 try{
  persistBinderSnapshot(snapshot);
 }catch(error){
  try{
   if(error.name!=='QuotaExceededError'||state.capsules===capsules)throw error;
   state.capsules=capsules;
   journalDiscoveryKey='';
   if(!hadRollback)localStorage.removeItem(rollbackKey);
   snapshot=JSON.stringify(state);
   persistBinderSnapshot(snapshot);
  }catch(failure){
   if(previousTreasureHistory===undefined)delete state.treasureHistory;
   else state.treasureHistory=previousTreasureHistory;
   treasureTrackingBinder=null;
   throw failure;
  }
 }
 savedBinderState=snapshot;
 binderRouteRevision++;
 prestigeHistoryRevision++;
 invalidateStatsPeriods();
 savedProgression(quietProgression===true);
}
function savePlayerBookkeeping(){save(false,false,true)}
function checkBinderStorage(){
 const stale=localStorage.getItem(binderStorageKey)!==savedBinderState;
 const notice=$('#binder-storage-notice');
 notice.hidden=!stale;
 return stale;
}
$('#binder-storage-refresh').onclick=()=>{
 if(document.querySelector('dialog[open]'))return;
 location.reload();
};
window.addEventListener('storage',event=>{
 if(event.storageArea===localStorage&&(event.key===binderStorageKey||event.key===null))checkBinderStorage();
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&savedBinderState!==undefined)checkBinderStorage();
});
function defaultFinish(t){let n=norm(t);return n.includes('reverse')?'#529DFF':n.includes('holo')||n.includes('foil')?'#B56CFF':n.includes('altern')?'#EAB54D':n.includes('promo')?'#F58B45':'#A3A3A3'}function finishColor(t){let v=state.finishColors?.[norm(t)];return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:defaultFinish(t)}function finishShines(type){
 return Array.isArray(state.finishShineTypes)&&state.finishShineTypes.includes(norm(type));
}
function setFinishShine(type,enabled){
 const types=Array.isArray(state.finishShineTypes)?state.finishShineTypes:[];
 const key=norm(type);
 state.finishShineTypes=enabled?[...new Set([...types,key])]:types.filter(value=>value!==key);
}
function cardDetailSuffix(card){
 return card.cardDetail?'<span class="card-name-detail"> ['+esc(card.cardDetail)+']</span>':'';
}
function quizCardName(card){
 return '<strong>'+esc(card.name)+cardDetailSuffix(card)+(card.firstEdition===true?' '+firstEditionBadge(card):'')+'</strong>';
}
function firstEditionBadge(card){
 return card.firstEdition===true?'<span class="finish-badge first-edition-badge" title="Première édition" aria-label="Première édition">1<sup>st</sup></span>':'';
}
function finishBadge(t,cardId){
 const shines=cardId!==undefined&&finishShines(t);
 const delay=cardId===null?0:Math.abs(cardId*337)%1200;
 return `<span class="finish-badge${shines?' finish-shine':''}" style="--finish:${finishColor(t)}${shines?';--shine-delay:'+delay+'ms':''}">${shines?'<span class="finish-shine-label">'+esc(t)+'</span>':esc(t)}</span>`;
}
let finishShineObserver;
function observeFinishShine(container){
 finishShineObserver?.disconnect();
 finishShineObserver=null;
 const badges=container?.querySelectorAll('.finish-shine');
 if(!badges?.length||!('IntersectionObserver' in window))return;
 finishShineObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('is-visible',entry.isIntersecting&&entry.intersectionRatio>0);
 });
 badges.forEach(badge=>finishShineObserver.observe(badge));
}
function syncFinishShineVisibility(){
 document.documentElement.classList.toggle('finish-shine-paused',document.hidden);
}
document.addEventListener('visibilitychange',syncFinishShineVisibility);
syncFinishShineVisibility();
function rarityShort(v){return state.rarityAliases?.[v]||v}function flags(l){return state.flags[l]||({FR:'🇫🇷',EN:'🇬🇧',JP:'🇯🇵',JA:'🇯🇵',KO:'🇰🇷',DE:'🇩🇪',ES:'🇪🇸',IT:'🇮🇹',PT:'🇵🇹',ZH:'🇨🇳',CN:'🇨🇳',US:'🇺🇸'}[String(l).toUpperCase()]||l)}function duplicate(c){return state.cards.find(x=>x.id!==c.id&&(x.firstEdition===true)===(c.firstEdition===true)&&['tcg','set','ref','lang','type'].every(k=>cardFieldKey(x,k)===cardFieldKey(c,k)))}function options(k){return ordered(state.lists[k]||[])}
function setFamilyFor(tcg,set){return (state.setFamilies||[]).find(f=>tcgCanonical(f.tcg)===tcgCanonical(tcg)&&f.members.some(n=>norm(n)===norm(set)))}
function setAbbr(tcg,set){
 const family=setFamilyFor(tcg,set),rules=state.setAbbreviations||[];
 if(family?.abbr)return family.abbr;
 const world=tcgCanonical(tcg);
 return rules.find(row=>row.abbr&&tcgCanonical(row.tcg)===world&&
  (family?family.members.some(name=>norm(name)===norm(row.set)):norm(row.set)===norm(set)))?.abbr||'';
}
function setDisplay(tcg,set){const a=setAbbr(tcg,set);return set+(a?' ['+a+']':'')}
function referenceAliases(k){state.referenceAliases=state.referenceAliases||{};return state.referenceAliases[k]||(state.referenceAliases[k]={})}
function resolveReference(k,v){return resolveReferenceIn(state,k,v)}
function resolveReferenceIn(binder,k,v){const a=binder.referenceAliases?.[k]||{};let value=v;const seen=new Set();while(Object.hasOwn(a,value)&&typeof a[value]==='string'&&a[value]&&!seen.has(value)){seen.add(value);value=a[value]}return value}
function rememberReference(k,oldName,newName){const a=referenceAliases(k);for(const [alias,target] of Object.entries(a))if(resolveReference(k,target)===oldName)a[alias]=newName;a[oldName]=newName;delete a[newName]}
function cardReferenceValue(key,entered,tcg){
 if(key==='set')return setInputValue(tcg,entered);
 const names=options(key),resolved=resolveReference(key,entered);
 if(key==='tcg')return names.find(name=>tcgCanonical(name)===tcgCanonical(resolved))||entered;
 if(key==='rarity'){
  if(names.includes(entered))return entered;
  if(names.includes(resolved))return resolved;
 }
 return names.find(name=>norm(name)===norm(resolved))||entered;
}
function setFamilySuggestion(tcg,set){const t=tcgCanonical(tcg),v=norm(set);if(!t||!v)return null;const code=String(set).match(/\b[A-Z]{1,6}[- ]?\d{1,3}\b/i)?.[0]?.replace(/[- ]/g,'').toLowerCase();if(!code)return null;const groups=(state.setFamilies||[]).filter(f=>tcgCanonical(f.tcg)===t&&[f.name,...f.members,...(state.setAbbreviations||[]).filter(a=>tcgCanonical(a.tcg)===t&&f.members.includes(a.set)).map(a=>a.abbr)].some(n=>String(n).replace(/[- ]/g,'').toLowerCase()===code));return groups.length===1?groups[0]:null}
function setGroupKey(tcg,set){
 const name=resolveSetName(tcg,set),family=setFamilyFor(tcg,name);
 return family?tcgCanonical(tcg)+'|group:'+family.id:setEditionKey(tcg,name);
}
function referenceMatch(k,v,term,tcg){
 if(k==='set'){
  const entry=setEntry(tcg,v);
  return [v,setAbbr(tcg,v),...(entry?.aliases||[])].some(label=>norm(label).includes(norm(term)));
 }
 return norm(v).includes(norm(term))||Object.entries(state.referenceAliases?.[k]||{})
  .some(([alias,target])=>resolveReference(k,target)===v&&norm(alias).includes(norm(term)));
}
function select(k,v){
 if(k==='set')return '<option value="">Tous</option>'+setChoices(v,filters.tcg);
 return `<option value="">Tous</option>`+options(k).map(x=>`<option ${x===v?'selected':''}>${esc(k==='rarity'&&rarityFull(x)!==x?rarityFull(x)+' ('+rarityShort(x)+')':x)}</option>`).join('');
}
const defaultCardPalette={Rouge:'#ef4444',Vert:'#22c55e',Bleu:'#3b82f6',Violet:'#9333ea',Noir:'#111111',Orange:'#f97316',Jaune:'#eab308',Blanc:'#FFFFFF',Gris:'#9CA3AF','Bleu pétrole':'#00515A'};
const reservedCardColors=new Set(['sans','creme',...Object.keys(defaultCardPalette).map(norm)]);
const cardColorHex=/^#[0-9a-f]{6}$/i;
let customCardColors, cachedCardPalette=defaultCardPalette;
function cardPalette(){
 const colors=state?.customCardColors;
 if(colors===customCardColors)return cachedCardPalette;
 const palette={__proto__:null,...defaultCardPalette};
 const used=new Set(reservedCardColors);
 if(Array.isArray(colors))for(const entry of colors){
  const name=typeof entry?.name==='string'?entry.name.trim():'';
  const key=norm(name);
  if(!key||used.has(key)||typeof entry.hex!=='string'||!cardColorHex.test(entry.hex))continue;
  used.add(key);
  palette[name]=entry.hex;
 }
 customCardColors=colors;
 cachedCardPalette=palette;
 return palette;
}
function colorNames(){return ['Sans',...Object.keys(cardPalette())]}
function cardColors(c){
 const palette=cardPalette();
 const colors=Array.isArray(c?.colors)?c.colors:[];
 return [...new Set(colors.map(v=>v==='Crème'?'Gris':v).filter(v=>Object.hasOwn(palette,v)))].slice(0,2);
}
function colorSquare(a){const palette=cardPalette();if(!a.length)return '<span class="card-color" style="background:#555;border-color:#aaa" title="Sans couleur" aria-label="Sans couleur"></span>';let bg=a.length===2?`linear-gradient(135deg,${palette[a[0]]} 50%,${palette[a[1]]} 50%)`:palette[a[0]];return `<span class="card-color" style="background:${bg}" title="${esc(a.join(' / '))}" aria-label="${esc(a.join(' / '))}"></span>`}function statButton(k,x,label,v,extra=''){return `<button class="stat-link" data-stat-key="${esc(k)}" data-stat-value="${esc(x)}"><span>${label}</span><strong>${v}</strong>${extra}</button>`}
function statIconHourglass(){return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M5 3h14M5 21h14M7 3v4c0 3 5 5 5 5s5-2 5-5V3M7 21v-4c0-3 5-5 5-5s5 2 5 5v4"/><path d="M10 8h4M10 17h4"/></svg>`;}function statIconStar(){return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/></svg>`;}
const openStatSections=new Set();function statFold(id,title,summary,body){return `<details class="stat-panel stat-fold" data-stat-fold="${id}" ${openStatSections.has(id)?'open':''}><summary><span>${esc(title)}<small>${esc(summary)}</small></span></summary><div>${body}</div></details>`;}
function colorDistribution(cards){
 const counts=new Map();
 for(const card of cards){
  const colors=cardColors(card);
  for(const name of colors.length?colors:['Sans']) counts.set(name,(counts.get(name)||0)+1);
 }
 return statRankedRows(colorNames().filter(n=>counts.has(n)).map(n=>[n,counts.get(n)]));
}
function stats220Row(label,n,i,opts={}){
 const tag=opts.fold?'summary':opts.filter?'button':'div';
 const attrs=opts.filter?` type="button" data-stat-key="${esc(opts.filter)}" data-stat-value="${esc(opts.value)}"`:'';
 return `<${tag} class="stat-rank${opts.gauge?' viz-gauged':''}"${attrs}><span class="stat-rank-index">${i==null?'':i+'.'}</span>
  <span class="stat-rank-main">${opts.prefix||''}${esc(label)}${opts.sub?`<small>${esc(opts.sub)}</small>`:''}</span>
  <span class="stat-rank-count">${n}</span>${opts.fold?'<span class="stat-rank-arrow">⌄</span>':''}${opts.gauge||''}</${tag}>`;
}
function statFieldRows(cards,k){
 const counts=new Map();
 for(const card of cards){
  if(!card[k]) continue;
  const value=k==='set'?setGroupKey(card.tcg,card.set):card[k];
  counts.set(value,(counts.get(value)||0)+1);
 }
 return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
}
const personalOrigins=['purchase','bulk','booster','trade_shop','trade_nomad'];
const shopOrigins=['purchase','bulk','booster','trade_shop'];
const tradeOrigins=['trade_shop','trade_nomad'];
const isTrade=card=>tradeOrigins.includes(card?.origin);
const originStatDefs=[['gift','Compagnons','#e74c4c'],['anonymous','Dons anonymes','#dbdbdb'],['purchase','Achats','#e9b949'],['bulk','Fouilles','#638bd8'],['booster','Boosters','#52ad8b'],['trade','Trades','#b58ae8'],['unknown','Non renseignée','#777777']];
function anonymousGift(card){return card?.origin==='gift'&&!norm(card.donor)}
function reservedCompanion(name){return ['anonyme','don anonyme'].includes(norm(name))}
function originStatKey(card){
 if(card.origin==='gift')return anonymousGift(card)?'anonymous':'gift';
 if(isTrade(card))return 'trade';
 return personalOrigins.includes(card.origin)?card.origin:'unknown';
}
function originRows(cards){
 const counts=Object.fromEntries(originStatDefs.map(([key])=>[key,0]));
 for(const card of cards)counts[originStatKey(card)]++;
 return originStatDefs.map(([k,label,color])=>({k,label,color,n:counts[k]}));
}
function originPct(n,total){if(!total)return '0';const pct=100*n/total;if(pct>0&&pct<0.01)return '< 0,01';return statsDisplayNumber(2).format(pct);}
function expeditionRows(cards){
 const rows=originRows(cards);
 return [{k:'personal',label:'Explorateur',color:'#638bd8',n:rows.filter(r=>[...personalOrigins,'trade'].includes(r.k)).reduce((sum,r)=>sum+r.n,0)},...rows.filter(r=>['gift','anonymous','unknown'].includes(r.k))];
}
const originLabels={bulk:'Trouvée en fouillant le bulk',purchase:'Achetée',booster:'Trouvée dans un booster',gift:'Offerte',trade_shop:'Trade de comptoir',trade_nomad:'Trade nomade'};
function shopNames(){return ordered([...(Array.isArray(state.shopNames)?state.shopNames:[]),...state.cards.filter(c=>shopOrigins.includes(c.origin)).map(c=>c.shop).filter(Boolean)])}
function shopRows(cards=state.cards){const m=new Map();for(const c of cards){if(!shopOrigins.includes(c.origin)||!c.shop)continue;const key=norm(c.shop);if(!m.has(key))m.set(key,{name:c.shop,cards:[]});m.get(key).cards.push(c)}return [...m.values()].sort((a,b)=>b.cards.length-a.cards.length||a.name.localeCompare(b.name,'fr'))}
const shopMapRegions={'Africa':'Afrique','Asia':'Asie','Europe':'Europe','North America':'Amérique du Nord','South America':'Amérique du Sud','Oceania':'Océanie','Americas':'Amériques'};
const shopCountryNames=new Intl.DisplayNames(['fr'],{type:'region'});
let binderDataDigests;
async function fetchBinderData(path){
 if(navigator.serviceWorker?.controller)return fetch(path);
 // The initial document can still be uncontrolled after a successful install.
 const root=new URL('./',document.baseURI),url=new URL(path,root);
 const relative=url.pathname.slice(root.pathname.length);
 binderDataDigests??=JSON.parse(document.getElementById('binder-data-digests').textContent);
 const integrity=binderDataDigests[relative];
 if(!integrity||url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return fetch(path);
 const key=new URL(url);
 key.searchParams.set('b33-integrity',integrity);
 if('caches' in globalThis){
  const cached=await caches.match(key).catch(()=>null);
  if(cached)return cached;
 }
 const response=await fetch(url,{integrity});
 if(response.ok&&relative.startsWith('shop-map-')&&relative.endsWith('.json.gz')&&'caches' in globalThis){
  const shared='binder33-release-v1:'+encodeURIComponent(root.pathname)+':first:maps';
  try{
   const cache=await caches.open(shared);
   await cache.put(key,response.clone());
  }catch(error){console.warn(error);}
 }
 return response;
}
let shopMapData, shopMapRegion;
function loadShopMap(){
 return shopMapData??=fetchBinderData('./shop-map-countries.json').then(response=>{
  if(!response.ok)throw Error('Carte indisponible');
  return response.json();
 }).catch(error=>{shopMapData=null;throw error});
}
let shopFranceBoundaries;
function loadShopFranceBoundaries(){
 return shopFranceBoundaries??=fetchBinderData('./shop-map-france.json').then(response=>{
  if(!response.ok)throw Error('Limites indisponibles');
  return response.json();
 }).catch(()=>{shopFranceBoundaries=null;return null});
}
const shopGermanyMapFolder='./shop-map-germany/';
const shopGermanyCredit=' · Limites allemandes VG250 © <a href="https://www.bkg.bund.de">BKG</a> (2026) <a href="https://www.govdata.de/dl-de/by-2-0">dl-de/by-2-0</a> (données modifiées), <a href="https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf">sources</a>';
function loadShopMapGzip(url){
 return fetchBinderData(url).then(response=>{
  if(!response.ok||!response.body)throw Error('Limites indisponibles');
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
 });
}
let shopGermanyBoundaries;
function loadShopGermanyBoundaries(){
 return shopGermanyBoundaries??=loadShopMapGzip(shopGermanyMapFolder+'boundaries.json.gz')
  .catch(()=>{shopGermanyBoundaries=null;return null});
}
const shopSpainMapFolder='./shop-map-spain/';
const shopSpainCredit=' · Limites espagnoles <a href="https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units/local-administrative-units">Eurostat/GISCO 2024</a> · © EuroGeographics pour les limites administratives (données simplifiées)';
let shopSpainBoundaries;
function loadShopSpainBoundaries(){
 return shopSpainBoundaries??=loadShopMapGzip(shopSpainMapFolder+'boundaries.json.gz')
  .catch(()=>{shopSpainBoundaries=null;return null});
}
function shopMapIsCanary([lon,lat]){return lon>=-19&&lon<=-13&&lat>=27&&lat<=30;}
// Metropolitan commune boundaries, IGN ADMIN EXPRESS COG 2018 (Licence Ouverte).
const shopCommuneGrid=[[-1,14],[-1,15],[-1,16],[-2,15],[-2,16],[0,14],[0,15],[0,16],[0,17],[1,14],[1,15],[1,16],[2,13],[2,14],[2,15],[2,16],[3,13],[3,14]];
const shopCommuneCache=new Map();
function loadShopCommuneTile(url){
 if(!shopCommuneCache.has(url)){
  const request=loadShopMapGzip(url).catch(()=>{
   shopCommuneCache.delete(url);
   return [];
  });
  shopCommuneCache.set(url,request);
 }
 return shopCommuneCache.get(url);
}
function bindShopCommuneLayer(layer,tiles){
 let key='',revision=0;
 return (visible,zoom,x,y,width,height)=>{
  const shown=visible?tiles.filter(tile=>tile.right*zoom+x>=0&&tile.left*zoom+x<=width&&tile.bottom*zoom+y>=0&&tile.top*zoom+y<=height):[];
  const next=shown.map(tile=>tile.url).join(',');
  layer.setAttribute('display',next?'inline':'none');
  if(next===key)return;
  key=next;
  const pending=++revision;
  if(!next){layer.replaceChildren();return}
  Promise.all(shown.map(tile=>loadShopCommuneTile(tile.url))).then(data=>{
   if(pending!==revision||!layer.isConnected)return;
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',data.flatMap((lines,index)=>lines.map(line=>
    'M'+line.map(([lon,lat])=>shown[index].place([lon/10000,lat/10000]).join(' ')).join(' L')
   )).join(' '));
   layer.replaceChildren(path);
  });
 };
}
function shopLocation(name){
 const location=state.shopLocations?.['shop:'+norm(name)];
 return location&&typeof location.city==='string'&&/^[A-Z]{2}$/.test(location.country)&&
  Number.isFinite(location.lat)&&Math.abs(location.lat)<=90&&Number.isFinite(location.lon)&&Math.abs(location.lon)<=180?location:null;
}
function setShopLocation(name,location){
 if(!state.shopLocations||typeof state.shopLocations!=='object'||Array.isArray(state.shopLocations))state.shopLocations={};
 const key='shop:'+norm(name);
 if(location)state.shopLocations[key]=location;
 else delete state.shopLocations[key];
}
function moveShopLocation(from,to){
 if(norm(from)===norm(to))return;
 const location=shopLocation(to)||shopLocation(from);
 setShopLocation(from,null);
 if(location)setShopLocation(to,location);
}
async function renderShopMap(context=statsTemporalContext()){
 const root=$('#view');
 root.innerHTML='<button type="button" id="shop-map-back">‹ Statistiques</button><h2>Carte des échoppes</h2><section id="shop-map-content" aria-label="Origine des cartes"></section>';
 $('#shop-map-back').onclick=()=>returnToStats('chronicles','#shop-map-open');
 const content=$('#shop-map-content');
 content.dataset.period=chroniclePeriodKey(context);
 const rows=chroniclePeriodModel(context).shops.filter(row=>row.cards.length).map(row=>({...row,location:shopLocation(row.name)}));
 const located=rows.filter(row=>row.location);
 if(!located.length){
  content.innerHTML=`<p class="muted">${context.mode==='monthly'?'Aucune Échoppe localisée parmi les acquisitions documentées du mois.':'Aucune Échoppe localisée parmi les cartes de la collection.'}</p>`;
  return;
 }
 content.textContent='Chargement de la carte…';
 try{
  const countries=await loadShopMap();
  if(!content.isConnected)return;
  const mapped=located.filter(row=>Object.hasOwn(countries,row.location.country));
  const missing=rows.length-mapped.length;
  const regions=[...new Set(mapped.map(row=>countries[row.location.country][0]))];
  if(!regions.includes(shopMapRegion))shopMapRegion=regions.includes('Europe')?'Europe':regions[0];
  const shown=mapped.filter(row=>countries[row.location.country][0]===shopMapRegion);
  const regionButtons=regions.map(region=>`<button type="button" data-map-region="${esc(region)}" aria-pressed="${region===shopMapRegion}">${esc(shopMapRegions[region]||region)}</button>`).join('');
  const france=shown.some(row=>row.location.country==='FR');
  const germany=shown.some(row=>row.location.country==='DE');
  const spain=shown.some(row=>row.location.country==='ES');
  const [boundaries,germanBoundaries,spanishBoundaries]=await Promise.all([
   france?loadShopFranceBoundaries():null,
   germany?loadShopGermanyBoundaries():null,
   spain?loadShopSpainBoundaries():null
  ]);
  if(!content.isConnected)return;
  const map=shown.length?shopMapGeometry(countries,shown,boundaries,france,germanBoundaries,spanishBoundaries):null;
  content.innerHTML=`${regions.length>1?'<div class="shop-map-regions" role="group" aria-label="Région">'+regionButtons+'</div>':''}
   ${map?`<div class="shop-map-controls"><button type="button" id="shop-map-minus" aria-label="Dézoomer">−</button><button type="button" id="shop-map-plus" aria-label="Zoomer">+</button><button type="button" id="shop-map-reset">Recentrer</button></div>
   <svg class="shop-map-svg" viewBox="0 0 600 420" role="group" aria-label="Échoppes en ${esc(shopMapRegions[shopMapRegion]||shopMapRegion)}"><g class="shop-map-geography" aria-hidden="true"><g class="shop-map-neighbors">${map.neighbors}</g><g class="shop-map-admin shop-map-admin-communes" display="none"></g><g class="shop-map-admin shop-map-admin-paris" display="none">${map.paris}</g><g class="shop-map-admin shop-map-admin-regions" display="none">${map.regions}</g><g class="shop-map-admin shop-map-admin-departments" display="none">${map.departments}</g><g class="shop-map-outlines">${map.paths}</g></g><g class="shop-map-markers"></g></svg>`:''}<div id="shop-map-details" aria-live="polite"></div>
   <p class="muted">${missing?missing+' '+(missing===1?'échoppe reste à localiser':'échoppes restent à localiser')+'. ':''}<small class="chronicle-map-credits">Contours Natural Earth · Villes GeoNames${boundaries?' · Limites françaises IGN ADMIN EXPRESS COG 2018 (Licence Ouverte)':''}${france?' · Arrondissements Ville de Paris':''}${germanBoundaries?shopGermanyCredit:''}${spanishBoundaries?shopSpainCredit:''}</small></p>`;
  content.querySelectorAll('[data-map-region]').forEach(button=>button.onclick=async()=>{
   shopMapRegion=button.dataset.mapRegion;
   await renderShopMap(context);
   $('#shop-map-content [aria-pressed="true"]')?.focus();
  });
  if(map)bindShopMapInteraction(content,map,shown);
 }catch{
  if(!content.isConnected)return;
  content.innerHTML='<p>La carte est momentanément indisponible.</p><button type="button">Réessayer</button>';
  content.querySelector('button').onclick=renderShopMap;
 }
}
// Natural Earth map units share vertices along land borders. Follow the
// adjoining coastline or boundary only where it branches away from explored land.
function shopMapNeighborPaths(countries,explored,shapes,place){
 const exploredVertices=new Set(shapes.flat().map(String));
 const branches=new Set();
 const paths=[];
 for(const [code,[,rings]] of Object.entries(countries)){
  if(explored.has(code))continue;
  for(const ring of rings){
   const points=ring.slice(0,-1);
   const touches=points.map(point=>exploredVertices.has(String(point)));
   if(!touches.some(Boolean))continue;
   for(let index=0;index<points.length;index++){
    if(!touches[index])continue;
    for(const direction of [-1,1]){
     const next=(index+direction+points.length)%points.length;
     if(touches[next])continue;
     const key=points[index]+'>'+points[next];
     if(branches.has(key))continue;
     const start=place(points[index]).map(Number);
     const projected=[start];
     let remaining=32;
     for(let i=next;!touches[i]&&remaining>0;i=(i+direction+points.length)%points.length){
      const target=place(points[i],points[index]).map(Number);
      const [x,y]=projected.at(-1),dx=target[0]-x,dy=target[1]-y;
      const length=Math.hypot(dx,dy);
      if(!length)continue;
      const ratio=Math.min(1,remaining/length);
      projected.push([x+dx*ratio,y+dy*ratio]);
      remaining-=length;
     }
     const end=projected.at(-1);
     if(remaining>0||Math.hypot(end[0]-start[0],end[1]-start[1])<4)continue;
     branches.add(key);
     const id='shop-map-neighbor-'+paths.length;
     paths.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${start[0]}" y1="${start[1]}" x2="${end[0]}" y2="${end[1]}"><stop stop-color="#aa5957" stop-opacity=".7"/><stop offset="1" stop-color="#aa5957" stop-opacity="0"/></linearGradient><path data-neighbor="${esc(code)}" stroke="url(#${id})" d="M${projected.map(point=>point.map(n=>n.toFixed(2)).join(' ')).join(' L')}"/>`);
    }
   }
  }
 }
 return paths.join('');
}
// Arrondissement outlines from https://opendata.paris.fr/explore/dataset/arrondissements/
const shopParisArrondissements=[[[2.36469,48.88437],[2.36837,48.8841],[2.36879,48.88389],[2.369,48.88345],[2.36922,48.88321],[2.37018,48.88274],[2.37028,48.87799],[2.37699,48.87206],[2.37289,48.87056],[2.36964,48.86957],[2.36761,48.86883],[2.36552,48.8682],[2.36383,48.8675],[2.36326,48.86784],[2.35638,48.86885],[2.34788,48.8707],[2.34791,48.87402],[2.34825,48.87579],[2.34911,48.87748],[2.34929,48.87905],[2.34986,48.88063],[2.34959,48.88349],[2.34951,48.88373],[2.3593,48.88443],[2.36469,48.88437]],[[2.3658,48.88554],[2.36469,48.88437],[2.3593,48.88443],[2.34951,48.88373],[2.347,48.88343],[2.33982,48.88202],[2.3372,48.88242],[2.33244,48.88385],[2.32944,48.88455],[2.32814,48.88371],[2.32743,48.88352],[2.32559,48.8875],[2.33015,48.90104],[2.37029,48.90186],[2.37017,48.90162],[2.37017,48.90143],[2.37039,48.89663],[2.37179,48.89541],[2.37052,48.89464],[2.37002,48.89403],[2.36831,48.89008],[2.36758,48.88865],[2.36679,48.88664],[2.3658,48.88554]],[[2.33978,48.88203],[2.347,48.88343],[2.34951,48.88373],[2.34959,48.88349],[2.34986,48.88063],[2.34929,48.87905],[2.34911,48.87748],[2.34825,48.87579],[2.34791,48.87402],[2.34788,48.8707],[2.34004,48.87198],[2.32584,48.86956],[2.32675,48.87314],[2.32705,48.87374],[2.32658,48.87558],[2.32685,48.87563],[2.32718,48.88348],[2.32814,48.88371],[2.32944,48.88455],[2.33244,48.88385],[2.3372,48.88242],[2.33978,48.88203]],[[2.39624,48.85415],[2.39844,48.85133],[2.39926,48.84884],[2.39912,48.8481],[2.39592,48.84838],[2.38378,48.85021],[2.38012,48.85045],[2.37882,48.85063],[2.37355,48.85193],[2.37189,48.85242],[2.3713,48.85268],[2.37032,48.85326],[2.36914,48.85316],[2.36677,48.86302],[2.36425,48.86725],[2.36383,48.8675],[2.36552,48.8682],[2.36761,48.86883],[2.36964,48.86957],[2.37289,48.87056],[2.37699,48.87206],[2.37798,48.87109],[2.38308,48.86718],[2.38346,48.86645],[2.3873,48.86309],[2.38752,48.86276],[2.38958,48.85853],[2.39227,48.85769],[2.39444,48.85657],[2.39507,48.85564],[2.39624,48.85415]],[[2.33381,48.84061],[2.33673,48.83965],[2.33974,48.83885],[2.34207,48.83836],[2.34159,48.83481],[2.34114,48.83249],[2.34135,48.8294],[2.34157,48.82853],[2.34163,48.82788],[2.34169,48.82604],[2.34144,48.82367],[2.34173,48.82269],[2.34204,48.82209],[2.34268,48.82119],[2.34388,48.82036],[2.34463,48.81954],[2.3441,48.81763],[2.34397,48.81577],[2.34308,48.81609],[2.34171,48.81634],[2.33373,48.81676],[2.33175,48.81704],[2.33237,48.81822],[2.3012,48.82515],[2.3085,48.83108],[2.31993,48.84052],[2.32137,48.83978],[2.32184,48.84017],[2.32149,48.84101],[2.32471,48.84362],[2.33381,48.84061]],[[2.36851,48.85573],[2.36914,48.85316],[2.3665,48.84737],[2.36443,48.84614],[2.36249,48.84762],[2.35982,48.84918],[2.35917,48.84948],[2.35371,48.85122],[2.35252,48.85139],[2.34991,48.85204],[2.34682,48.85334],[2.34459,48.85405],[2.3459,48.85531],[2.34705,48.85708],[2.34756,48.85735],[2.35016,48.86199],[2.35334,48.86127],[2.3569,48.86007],[2.35937,48.85832],[2.36175,48.85725],[2.36445,48.85641],[2.36851,48.85573]],[[2.36443,48.84614],[2.36603,48.84493],[2.36495,48.84427],[2.36479,48.84396],[2.36182,48.83996],[2.35182,48.83678],[2.347,48.83732],[2.33974,48.83885],[2.33673,48.83965],[2.33679,48.8407],[2.33712,48.84076],[2.3373,48.84093],[2.34084,48.84735],[2.34268,48.85036],[2.34428,48.85375],[2.34459,48.85405],[2.34682,48.85334],[2.34991,48.85204],[2.35252,48.85139],[2.35371,48.85122],[2.35917,48.84948],[2.35982,48.84918],[2.36249,48.84762],[2.36443,48.84614]],[[2.35152,48.86443],[2.35095,48.86341],[2.33066,48.86819],[2.32997,48.86851],[2.32801,48.86992],[2.34004,48.87198],[2.34788,48.8707],[2.35426,48.86933],[2.35152,48.86443]],[[2.32584,48.86956],[2.32516,48.86945],[2.32532,48.86901],[2.32357,48.86649],[2.3209,48.86306],[2.31854,48.86378],[2.30159,48.86347],[2.30152,48.86452],[2.3002,48.86506],[2.2999,48.86533],[2.29891,48.86856],[2.29753,48.87093],[2.29504,48.87378],[2.29816,48.87808],[2.30914,48.88042],[2.31666,48.88133],[2.32718,48.88348],[2.32685,48.87563],[2.32658,48.87558],[2.32705,48.87374],[2.32675,48.87314],[2.32584,48.86956]],[[2.41277,48.87547],[2.41363,48.87254],[2.41401,48.8689],[2.41386,48.86408],[2.41409,48.86231],[2.41643,48.84879],[2.41599,48.84661],[2.39912,48.8481],[2.39926,48.84884],[2.39843,48.85135],[2.39507,48.85564],[2.39444,48.85657],[2.39227,48.85769],[2.38958,48.85853],[2.38752,48.86276],[2.3873,48.86309],[2.38346,48.86645],[2.38308,48.86718],[2.37798,48.87109],[2.37699,48.87206],[2.38059,48.87301],[2.38257,48.8734],[2.38496,48.87376],[2.38677,48.8746],[2.38855,48.87479],[2.38978,48.87534],[2.3904,48.87545],[2.39177,48.87546],[2.39533,48.87525],[2.3973,48.87543],[2.39893,48.87548],[2.40253,48.876],[2.40597,48.87701],[2.40694,48.87722],[2.40837,48.87772],[2.41082,48.87842],[2.4125,48.87638],[2.41277,48.87547]],[[2.34459,48.85405],[2.34428,48.85375],[2.34268,48.85036],[2.34084,48.84735],[2.3373,48.84093],[2.33712,48.84076],[2.33679,48.8407],[2.33673,48.83965],[2.3202,48.84511],[2.31915,48.84551],[2.31657,48.84682],[2.31936,48.84785],[2.32414,48.85023],[2.32664,48.85126],[2.32719,48.85163],[2.32842,48.85182],[2.32931,48.85261],[2.33046,48.85446],[2.33084,48.8552],[2.33327,48.85826],[2.33245,48.85851],[2.33291,48.85935],[2.33755,48.85839],[2.34086,48.85656],[2.34286,48.85486],[2.34459,48.85405]],[[2.29932,48.85217],[2.30088,48.85118],[2.30096,48.85123],[2.30734,48.84714],[2.30804,48.84739],[2.31053,48.84799],[2.31373,48.84593],[2.31657,48.84682],[2.31915,48.84551],[2.32471,48.84362],[2.32149,48.84101],[2.32184,48.84017],[2.32137,48.83978],[2.31993,48.84052],[2.3085,48.83108],[2.3012,48.82515],[2.29222,48.82714],[2.28332,48.83088],[2.27903,48.83246],[2.27551,48.82959],[2.27274,48.82793],[2.26783,48.82784],[2.26763,48.82796],[2.26732,48.83149],[2.26761,48.83172],[2.26957,48.83282],[2.27004,48.833],[2.26785,48.83456],[2.2673,48.83465],[2.26296,48.8339],[2.26517,48.83617],[2.26759,48.83852],[2.26978,48.84087],[2.27571,48.84696],[2.27955,48.85006],[2.28811,48.85612],[2.28894,48.85746],[2.28984,48.85824],[2.29932,48.85217]],[[2.29517,48.87396],[2.29504,48.87378],[2.29493,48.87381],[2.2798,48.87865],[2.27996,48.8787],[2.28091,48.88288],[2.28566,48.88657],[2.29154,48.88945],[2.29506,48.88987],[2.29869,48.89177],[2.3075,48.89594],[2.31227,48.89774],[2.31852,48.89963],[2.32039,48.90076],[2.33015,48.90104],[2.32559,48.8875],[2.32743,48.88352],[2.31666,48.88133],[2.30914,48.88042],[2.29816,48.87808],[2.29517,48.87396]],[[2.41388,48.83357],[2.41555,48.83367],[2.41699,48.83395],[2.41887,48.83452],[2.42225,48.83569],[2.42164,48.83677],[2.42129,48.83826],[2.42086,48.83962],[2.42042,48.8405],[2.41986,48.84107],[2.41957,48.84153],[2.41942,48.84248],[2.41953,48.84269],[2.41988,48.84304],[2.41988,48.84343],[2.422,48.84445],[2.42211,48.8445],[2.42252,48.84425],[2.42287,48.84388],[2.4237,48.84269],[2.42444,48.84203],[2.4248,48.8419],[2.42474,48.84177],[2.43364,48.84099],[2.43368,48.84119],[2.43719,48.84089],[2.43794,48.84457],[2.44051,48.84435],[2.44062,48.84489],[2.44081,48.84487],[2.44087,48.8452],[2.44069,48.84521],[2.44077,48.84592],[2.44653,48.84575],[2.44641,48.84493],[2.44938,48.84464],[2.45807,48.84345],[2.46081,48.84293],[2.46238,48.8425],[2.46348,48.84208],[2.46431,48.84167],[2.46566,48.84074],[2.46652,48.83997],[2.46724,48.83908],[2.46937,48.83706],[2.46976,48.83645],[2.46971,48.83556],[2.46953,48.83495],[2.46935,48.83454],[2.46903,48.83409],[2.46843,48.83357],[2.46635,48.83247],[2.46555,48.83169],[2.46516,48.831],[2.46462,48.82924],[2.46452,48.82861],[2.46461,48.82763],[2.46509,48.82754],[2.46523,48.82767],[2.46618,48.82733],[2.46576,48.82628],[2.46536,48.825],[2.46515,48.82499],[2.46525,48.8245],[2.46472,48.82328],[2.46291,48.8202],[2.46264,48.81934],[2.46252,48.81927],[2.4628,48.81903],[2.45977,48.81754],[2.4592,48.81733],[2.45925,48.81724],[2.45863,48.81701],[2.45715,48.81702],[2.45327,48.81724],[2.45083,48.81781],[2.44964,48.81796],[2.44762,48.81803],[2.44214,48.81798],[2.4398,48.81837],[2.43735,48.81822],[2.43747,48.8191],[2.43696,48.81937],[2.43609,48.81959],[2.43513,48.81965],[2.4345,48.81937],[2.43432,48.81939],[2.43418,48.81928],[2.4343,48.82016],[2.43248,48.82142],[2.43289,48.82169],[2.43262,48.8219],[2.43219,48.82162],[2.43037,48.82288],[2.43069,48.82323],[2.42984,48.82354],[2.42797,48.82399],[2.426,48.82423],[2.42442,48.82427],[2.42007,48.82414],[2.41902,48.8243],[2.41734,48.8247],[2.41635,48.82483],[2.41284,48.8248],[2.41163,48.82491],[2.41061,48.82509],[2.40959,48.82543],[2.40863,48.8259],[2.40754,48.82658],[2.40474,48.82863],[2.4039,48.82908],[2.40249,48.82965],[2.39572,48.82773],[2.39435,48.82751],[2.39026,48.82573],[2.38693,48.82806],[2.38442,48.83021],[2.37893,48.83449],[2.37708,48.83601],[2.37309,48.83967],[2.36443,48.84614],[2.3665,48.84737],[2.36913,48.85315],[2.37028,48.85326],[2.37189,48.85242],[2.37355,48.85193],[2.37882,48.85063],[2.38012,48.85045],[2.38378,48.85021],[2.39592,48.84838],[2.41599,48.84661],[2.41569,48.84511],[2.41351,48.83788],[2.4123,48.83462],[2.41122,48.83386],[2.41279,48.83363],[2.41388,48.83357]],[[2.27427,48.87837],[2.27749,48.87796],[2.2798,48.87865],[2.29504,48.87378],[2.29753,48.87093],[2.29891,48.86856],[2.2999,48.86533],[2.3002,48.86506],[2.30152,48.86452],[2.30159,48.86347],[2.30048,48.86342],[2.29895,48.86322],[2.29743,48.86285],[2.29637,48.86251],[2.2942,48.86152],[2.29178,48.85978],[2.28913,48.85766],[2.28885,48.85734],[2.28811,48.85612],[2.27955,48.85006],[2.27571,48.84696],[2.26978,48.84087],[2.26759,48.83852],[2.26517,48.83617],[2.26296,48.8339],[2.25515,48.83481],[2.25165,48.83891],[2.25122,48.8429],[2.25254,48.84558],[2.25066,48.84563],[2.24246,48.84773],[2.24008,48.84978],[2.23936,48.8501],[2.22415,48.85344],[2.22408,48.85396],[2.22414,48.85505],[2.22433,48.85595],[2.22498,48.85782],[2.22575,48.85971],[2.22729,48.86257],[2.22825,48.86516],[2.22865,48.86576],[2.23062,48.86799],[2.23212,48.86955],[2.23739,48.87102],[2.23949,48.87152],[2.24045,48.87188],[2.24118,48.87237],[2.24335,48.87412],[2.24562,48.87636],[2.25482,48.87408],[2.25506,48.87415],[2.25541,48.87426],[2.25841,48.8801],[2.25887,48.88028],[2.27427,48.87837]],[[2.38943,48.90122],[2.39071,48.90098],[2.39552,48.89826],[2.39777,48.89461],[2.39862,48.89135],[2.39919,48.88823],[2.39921,48.88542],[2.40011,48.88381],[2.40149,48.88262],[2.40463,48.88123],[2.40934,48.88026],[2.41084,48.87842],[2.40837,48.87772],[2.40694,48.87722],[2.40597,48.87701],[2.40253,48.876],[2.39893,48.87548],[2.3973,48.87543],[2.39533,48.87525],[2.39177,48.87546],[2.3904,48.87545],[2.38978,48.87534],[2.38855,48.87479],[2.38677,48.8746],[2.38496,48.87376],[2.38257,48.8734],[2.38059,48.87301],[2.37699,48.87206],[2.37028,48.87799],[2.37018,48.88274],[2.36922,48.88321],[2.369,48.88345],[2.36879,48.88389],[2.36837,48.8841],[2.36469,48.88437],[2.36679,48.88664],[2.36758,48.88865],[2.36831,48.89008],[2.37002,48.89403],[2.37052,48.89464],[2.37179,48.89541],[2.37039,48.89663],[2.37017,48.90143],[2.37021,48.90172],[2.37029,48.90186],[2.38444,48.90216],[2.38943,48.90122]],[[2.37491,48.83801],[2.37708,48.83601],[2.37893,48.83449],[2.38442,48.83021],[2.38693,48.82806],[2.39026,48.82573],[2.38882,48.82501],[2.38152,48.82241],[2.38077,48.8217],[2.36869,48.81773],[2.3634,48.81606],[2.35591,48.81597],[2.3524,48.81853],[2.34692,48.81586],[2.34443,48.81611],[2.3445,48.81558],[2.34397,48.81577],[2.3441,48.81763],[2.34463,48.81954],[2.34388,48.82036],[2.34268,48.82119],[2.34204,48.82209],[2.34173,48.82269],[2.34144,48.82367],[2.34169,48.82604],[2.34163,48.82788],[2.34157,48.82853],[2.34135,48.8294],[2.34114,48.83249],[2.34159,48.83481],[2.34207,48.83836],[2.347,48.83732],[2.35182,48.83678],[2.36182,48.83996],[2.36479,48.84396],[2.36495,48.84427],[2.36603,48.84493],[2.37309,48.83967],[2.37491,48.83801]],[[2.30088,48.85118],[2.28984,48.85824],[2.29195,48.85991],[2.29432,48.86159],[2.29637,48.86251],[2.29743,48.86285],[2.29895,48.86322],[2.30048,48.86342],[2.30173,48.86348],[2.31847,48.86378],[2.3261,48.86148],[2.3299,48.86013],[2.33291,48.85935],[2.33245,48.85851],[2.33327,48.85826],[2.33084,48.8552],[2.33046,48.85446],[2.32931,48.85261],[2.32842,48.85182],[2.32719,48.85163],[2.32664,48.85126],[2.32414,48.85023],[2.31908,48.84773],[2.3161,48.84666],[2.31373,48.84593],[2.31053,48.84799],[2.30804,48.84739],[2.30734,48.84714],[2.30096,48.85123],[2.30088,48.85118]],[[2.32801,48.86992],[2.32997,48.86851],[2.33066,48.86819],[2.35095,48.8634],[2.34756,48.85735],[2.34705,48.85708],[2.3459,48.85531],[2.34459,48.85405],[2.34286,48.85486],[2.34086,48.85656],[2.33755,48.85839],[2.33291,48.85935],[2.3299,48.86013],[2.3261,48.86148],[2.3209,48.86306],[2.32357,48.86649],[2.32532,48.86901],[2.32516,48.86945],[2.32801,48.86992]],[[2.36383,48.8675],[2.36425,48.86725],[2.36674,48.8631],[2.36851,48.85573],[2.36445,48.85641],[2.36175,48.85725],[2.35937,48.85832],[2.3569,48.86007],[2.35334,48.86127],[2.35016,48.86199],[2.35426,48.86933],[2.35638,48.86885],[2.36326,48.86784],[2.36383,48.8675]]];
function shopMapGeometry(countries,rows,boundaries,france,germanBoundaries,spanishBoundaries){
 const explored=new Set(rows.map(row=>row.location.country));
 const canaries=rows.some(row=>row.location.country==='ES'&&shopMapIsCanary([row.location.lon,row.location.lat]));
 const showSpanishLine=line=>canaries||!line.every(shopMapIsCanary);
 const shapes=[...explored].flatMap(code=>countries[code][1].filter(ring=>code!=='ES'||showSpanishLine(ring)));
 // Use one longitude window for all shapes and pins in the region, including across the date line.
 const longitudes=[...shapes.flatMap(ring=>ring.map(point=>point[0])),...rows.map(row=>row.location.lon)].sort((a,b)=>a-b);
 let cut=longitudes[0], largestGap=cut+360-longitudes.at(-1);
 for(let i=1;i<longitudes.length;i++){
  const gap=longitudes[i]-longitudes[i-1];
  if(gap>largestGap){largestGap=gap;cut=longitudes[i]}
 }
 const points=[...shapes.flat(),...rows.map(({location})=>[location.lon,location.lat])];
 const latitudes=points.map(point=>point[1]);
 const factor=Math.max(.2,Math.cos((Math.min(...latitudes)+Math.max(...latitudes))*Math.PI/360));
 const project=([lon,lat])=>[(lon<cut?lon+360:lon)*factor,-lat];
 const projected=points.map(project);
 const xs=projected.map(point=>point[0]),ys=projected.map(point=>point[1]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const scale=Math.min(544/Math.max(.01,maxX-minX),364/Math.max(.01,maxY-minY));
 const place=(point,reference)=>{
  const [x,y]=project(point);
  const longitude=reference===undefined?x:x+Math.round((reference-x)/(360*factor))*360*factor;
  return [(300+(longitude-(minX+maxX)/2)*scale).toFixed(2),(210+(y-(minY+maxY)/2)*scale).toFixed(2)];
 };
 const paths=shapes.map(ring=>'<path d="M'+ring.map(point=>place(point).join(' ')).join(' L')+' Z"/>').join('');
 const franceReference=project([2,47])[0];
 const placeFrance=point=>place(point,franceReference);
 const germanyReference=project([10,51])[0];
 const placeGermany=point=>place(point,germanyReference);
 const spainReference=project([-3,40])[0];
 const placeSpain=point=>place(point,spainReference);
 const linePath=(line,projectLine)=>'M'+line.map(point=>projectLine(point).join(' ')).join(' L');
 const frenchLines=rings=>rings.map(line=>'<path d="'+linePath(line,placeFrance)+'"/>').join('');
 const germanLines=rings=>rings?.length?'<path d="'+rings.map(line=>linePath(line,placeGermany)).join(' ')+'"/>':'';
 const spanishLines=rings=>(rings||[]).filter(showSpanishLine).map(line=>'<path d="'+linePath(line,placeSpain)+'"/>').join('');
 const tiles=(grid,folder,projectTile)=>grid.map(([col,row])=>{
  const [left,top]=projectTile([col*3,(row+1)*3]).map(Number);
  const [right,bottom]=projectTile([(col+1)*3,row*3]).map(Number);
  return {url:folder+col+'_'+row+'.json.gz',left,top,right,bottom,place:projectTile};
 });
 const communeTiles=[
  ...(france?tiles(shopCommuneGrid,'./shop-map-communes/',placeFrance):[]),
  ...tiles(germanBoundaries?.communeGrid||[],shopGermanyMapFolder,placeGermany),
  ...tiles((spanishBoundaries?.communeGrid||[]).filter(([col,row])=>canaries||row>=10),shopSpainMapFolder,placeSpain)
 ];
 const parisBounds=france?[[2.19,48.93],[2.48,48.80]].map(point=>placeFrance(point).map(Number)):null;
 const neighbors=shopMapNeighborPaths(countries,explored,shapes,(point,anchor)=>place(point,anchor?project(anchor)[0]:undefined));
 const regions=frenchLines(boundaries?.regions||[])+germanLines(germanBoundaries?.regions)+spanishLines(spanishBoundaries?.regions);
 const departments=frenchLines(boundaries?.departments||[])+germanLines(germanBoundaries?.districts)+spanishLines(spanishBoundaries?.provinces);
 return {paths,neighbors,regions,departments,paris:france?frenchLines(shopParisArrondissements):'',communeTiles,parisBounds,spanKm:600/(scale*factor)*111*Math.cos(47*Math.PI/180),points:rows.map(({location})=>place([location.lon,location.lat]).map(Number))};
}
const shopMapPinWidth=16,shopMapPinHeight=22,shopMapPinMargin=4,shopMapHitPadding=2;
const shopMapPinSpacingX=shopMapPinWidth+shopMapPinMargin;
const shopMapPinSpacingY=shopMapPinHeight+shopMapPinMargin;

function shopMapMarkerLayout(points,scale){
 const groups=[],seeds=new Map();
 const cellKey=(col,row)=>col+','+row;
 // Work in CSS pixels. A translation of the camera does not change the layout.
 points.forEach(([px,py],index)=>{
  const x=px*scale,y=py*scale;
  const col=Math.floor(x/shopMapPinSpacingX),row=Math.floor(y/shopMapPinSpacingY);
  let group;
  for(let dy=-1;dy<=1;dy++){
   for(let dx=-1;dx<=1;dx++){
    for(const candidate of seeds.get(cellKey(col+dx,row+dy))||[]){
     if(group&&group.indices[0]<candidate.indices[0])continue;
     // Every pair of pins in a group must be close, even along a chain.
     if(Math.max(candidate.right,x)-Math.min(candidate.left,x)>=shopMapPinSpacingX||
        Math.max(candidate.bottom,y)-Math.min(candidate.top,y)>=shopMapPinSpacingY)continue;
     group=candidate;
    }
   }
  }
  if(group){
   group.left=Math.min(group.left,x);
   group.right=Math.max(group.right,x);
   group.top=Math.min(group.top,y);
   group.bottom=Math.max(group.bottom,y);
   group.indices.push(index);
  }else{
   group={left:x,right:x,top:y,bottom:y,indices:[index]};
   groups.push(group);
   const key=cellKey(col,row);
   if(!seeds.has(key))seeds.set(key,[]);
   seeds.get(key).push(group);
  }
 });

 const pinHit={x:-shopMapPinWidth/2-shopMapHitPadding,y:-shopMapPinHeight-shopMapHitPadding,
  width:shopMapPinSpacingX,height:shopMapPinSpacingY};
 // Individual pins are obstacles. Use the same grid to look them up when placing a badge.
 const badges=new Map(),badgeAnchors=new Map(),placed=[];
 function visitCells(left,top,right,bottom,visit){
  for(let row=Math.floor(top/shopMapPinSpacingY);row<=Math.floor(bottom/shopMapPinSpacingY);row++){
   for(let col=Math.floor(left/shopMapPinSpacingX);col<=Math.floor(right/shopMapPinSpacingX);col++){
    if(visit(cellKey(col,row)))return true;
   }
  }
  return false;
 }
 function blocked(x,y,hit){
  const left=x+hit.x,right=left+hit.width,top=y+hit.y,bottom=top+hit.height;
  const rx=pinHit.width/2;
  return visitCells(left,top,right,bottom,key=>badges.get(key)?.some(badge=>
   left<badge.right&&right>badge.left&&top<badge.bottom&&bottom>badge.top))||
   visitCells(left-rx,top-pinHit.y-pinHit.height,right+rx,bottom-pinHit.y,key=>
    seeds.get(key)?.some(pin=>pin.indices.length===1&&
     left<pin.left+rx&&right>pin.left-rx&&top<pin.top+pinHit.y+pinHit.height&&bottom>pin.top+pinHit.y));
 }
 const directions=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]];
 function freeSpot(centerX,centerY,hit,limit){
  if(!blocked(centerX,centerY,hit))return [centerX,centerY];
  for(let offset=4;offset<=limit;offset+=4){
   for(const [dx,dy] of directions){
    const distance=dx&&dy?offset*Math.SQRT1_2:offset;
    const x=centerX+dx*distance,y=centerY+dy*distance;
    if(!blocked(x,y,hit))return [x,y];
   }
  }
  return null;
 }
 function badgeWidth(count){return Math.max(34,String(count).length*8+18)}
 const pending=[];
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 for(const group of groups){
  if(group.indices.length===1){
   group.x=group.left;
   group.y=group.top;
   group.hit=pinHit;
   placed.push(group);
   continue;
  }
  group.centerX=(group.left+group.right)/2;
  group.centerY=(group.top+group.bottom-shopMapPinHeight)/2;
  left=Math.min(left,group.centerX);
  top=Math.min(top,group.centerY);
  right=Math.max(right,group.centerX);
  bottom=Math.max(bottom,group.centerY);
  pending.push(group);
 }
 // Place central badges first, where finding space is hardest in a dense view.
 const midX=(left+right)/2,midY=(top+bottom)/2;
 const distance=group=>Math.max(Math.abs(group.centerX-midX),Math.abs(group.centerY-midY));
 pending.sort((a,b)=>distance(a)-distance(b));
 for(const group of pending){
  const capsuleWidth=badgeWidth(group.indices.length);
  const halfWidth=capsuleWidth/2+0.7+shopMapHitPadding,halfHeight=10+0.7+shopMapHitPadding;
  const hit={x:-halfWidth,y:-halfHeight,width:2*halfWidth,height:2*halfHeight};
  const {centerX,centerY}=group;
  const local=freeSpot(centerX,centerY,hit,24);
  if(!local){
   // In a dense area two badges may need the same space. Combine them only
   // near the original anchor of the first badge, without growing by propagation.
   const nearX=halfWidth*1.5,nearY=halfHeight*1.5;
   let nearby;
   visitCells(centerX-nearX,centerY-nearY,centerX+nearX,centerY+nearY,key=>
    nearby=badgeAnchors.get(key)?.find(badge=>
     Math.abs(badge.centerX-centerX)<nearX&&Math.abs(badge.centerY-centerY)<nearY&&
     badgeWidth(badge.indices.length+group.indices.length)===badge.capsuleWidth));
   if(nearby){
    for(const index of group.indices)nearby.indices.push(index);
    nearby.left=Math.min(nearby.left,group.left);
    nearby.right=Math.max(nearby.right,group.right);
    nearby.top=Math.min(nearby.top,group.top);
    nearby.bottom=Math.max(nearby.bottom,group.bottom);
    continue;
   }
  }
  const [x,y]=local||freeSpot(centerX,centerY,hit,Infinity);
  const bounds={left:x-halfWidth,right:x+halfWidth,top:y-halfHeight,bottom:y+halfHeight};
  visitCells(bounds.left,bounds.top,bounds.right,bounds.bottom,key=>{
   if(!badges.has(key))badges.set(key,[]);
   badges.get(key).push(bounds);
  });
  const badge={...group,indices:group.indices.slice(),x,y,hit,capsuleWidth};
  const key=cellKey(Math.floor(centerX/shopMapPinSpacingX),Math.floor(centerY/shopMapPinSpacingY));
  if(!badgeAnchors.has(key))badgeAnchors.set(key,[]);
  badgeAnchors.get(key).push(badge);
  placed.push(badge);
 }
 for(const group of placed)group.key=group.indices.join(',');
 return placed.sort((a,b)=>a.indices[0]-b.indices[0]);
}

function bindShopMapInteraction(content,{points,spanKm,communeTiles,parisBounds},rows){
 const svg=content.querySelector('.shop-map-svg');
 const geography=svg.querySelector('.shop-map-geography');
 const regions=svg.querySelector('.shop-map-admin-regions');
 const departments=svg.querySelector('.shop-map-admin-departments');
 const paris=svg.querySelector('.shop-map-admin-paris');
 const drawCommunes=bindShopCommuneLayer(svg.querySelector('.shop-map-admin-communes'),communeTiles);
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const markers=svg.querySelector('.shop-map-markers');
 const details=content.querySelector('#shop-map-details');
 const zoomIn=content.querySelector('#shop-map-plus');
 const zoomOut=content.querySelector('#shop-map-minus');
 const reset=content.querySelector('#shop-map-reset');
 const width=600,height=420,standardZoom=64,parisZoom=standardZoom*2;
 function zoomLimit(px,py){
  if(parisBounds){
   const [[left,top],[right,bottom]]=parisBounds;
   if(px>=left&&px<=right&&py>=top&&py<=bottom)return parisZoom;
  }
  return standardZoom;
 }
 let zoom=1,x=0,y=0,selected=null,frame=0;
 let pixelsPerUnit=svg.getScreenCTM()?.a||1,layoutScale=0,groups=[];
 const nodes=new Map(),settledLayouts=new Map();
 const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
 function drawMarkers(preview=false){
  const scale=zoom*pixelsPerUnit;
  const relayout=scale!==layoutScale;
  if(relayout){
   groups=settledLayouts.get(scale)||shopMapMarkerLayout(points,scale);
   layoutScale=scale;
  }
  if(!preview&&!settledLayouts.has(scale)){
   settledLayouts.set(scale,groups);
   if(settledLayouts.size>4)settledLayouts.delete(settledLayouts.keys().next().value);
  }
  markers.setAttribute('transform',`translate(${x} ${y}) scale(${1/pixelsPerUnit})`);
  const left=-x*pixelsPerUnit,top=-y*pixelsPerUnit;
  const right=left+width*pixelsPerUnit,bottom=top+height*pixelsPerUnit;
  const visible=new Set();
  groups.forEach((group,i)=>{
   const {x:mx,y:my,indices,capsuleWidth,hit,key}=group;
   if(mx+hit.x+shopMapHitPadding>=right||mx+hit.x+hit.width-shopMapHitPadding<=left||
      my+hit.y+shopMapHitPadding>=bottom||my+hit.y+hit.height-shopMapHitPadding<=top)return;
   visible.add(key);
   let pin=nodes.get(key);
   if(!pin){
    const count=indices.length,row=rows[indices[0]];
    const label=count>1?count+' échoppes':row.name+' · '+row.location.city;
    const symbol=count>1
     ?`<rect class="shop-map-capsule" x="${-capsuleWidth/2}" y="-10" width="${capsuleWidth}" height="20" rx="10"/><text class="shop-map-count" y="0.36em">${count}</text>`
     :'<path class="shop-map-pin" d="M0 0C-2-4-8-9-8-14a8 8 0 0 1 16 0C8-9 2-4 0 0Z"/><circle class="shop-map-pin-center" cy="-14" r="3"/>';
    pin=document.createElementNS(svg.namespaceURI,'g');
    pin.setAttribute('tabindex','0');
    pin.setAttribute('role','button');
    pin.setAttribute('aria-label',label);
    pin.innerHTML=`<rect x="${hit.x}" y="${hit.y}" width="${hit.width}" height="${hit.height}" fill="transparent"/><g class="shop-map-symbol">${symbol}</g>`;
    pin.setAttribute('transform',`translate(${mx} ${my})`);
    pin.setAttribute('aria-pressed',String(indices.includes(selected)));
    nodes.set(key,pin);
    markers.append(pin);
   }else if(relayout){
    pin.setAttribute('transform',`translate(${mx} ${my})`);
   }
   if(pin.dataset.mapGroup!==String(i))pin.dataset.mapGroup=i;
  });
  for(const [key,pin] of nodes){
   if(visible.has(key))continue;
   pin.remove();
   nodes.delete(key);
  }
 }
 function draw(preview=false){
  geography.setAttribute('transform',`translate(${x} ${y}) scale(${zoom})`);
  const visibleKm=spanKm/zoom;
  regions.setAttribute('display',visibleKm>260||zoom===1?'inline':'none');
  departments.setAttribute('display',zoom>1&&visibleKm<=260?'inline':'none');
  const closeup=zoom>1&&visibleKm<=60;
  paris.setAttribute('display',closeup?'inline':'none');
  drawCommunes(closeup,zoom,x,y,width,height);
  drawMarkers(preview);
  zoomIn.disabled=zoom>=zoomLimit((width/2-x)/zoom,(height/2-y)/zoom);
  zoomOut.disabled=reset.disabled=zoom===1;
 }
 function setCamera(next,left,top,preview=false){
  zoom=clamp(next,1,parisZoom);
  x=clamp(left,width*(1-zoom),0);
  y=clamp(top,height*(1-zoom),0);
  draw(preview);
 }
 function stopMotion(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;
 }
 function animateCamera(next,px,py,sx,sy,done){
  stopMotion();
  const target=clamp(next,1,zoomLimit(px,py));
  const left=clamp(sx-px*target,width*(1-target),0);
  const top=clamp(sy-py*target,height*(1-target),0);
  if(reducedMotion.matches||(target===zoom&&left===x&&top===y)){
   setCamera(target,left,top);
   done?.();
   return;
  }
  const fromZoom=zoom,fromX=x,fromY=y,start=performance.now();
  const centerX=(width/2-fromX)/fromZoom,centerY=(height/2-fromY)/fromZoom;
  const targetX=(width/2-left)/target,targetY=(height/2-top)/target;
  const duration=clamp(250+Math.abs(Math.log2(target/fromZoom))*28,250,430);
  function step(now){
   if(!svg.isConnected){frame=0;return}
   const t=clamp((now-start)/duration,0,1),ease=t*t*(3-2*t);
   if(t<1){
    const scale=fromZoom*(target/fromZoom)**ease;
    setCamera(scale,width/2-(centerX+(targetX-centerX)*ease)*scale,height/2-(centerY+(targetY-centerY)*ease)*scale,true);
    frame=requestAnimationFrame(step);
   }else{
    frame=0;
    setCamera(target,left,top);
    done?.();
   }
  }
  frame=requestAnimationFrame(step);
 }
 function zoomAt(next){
  animateCamera(next,(width/2-x)/zoom,(height/2-y)/zoom,width/2,height/2);
 }
 function clearSelection(){
  selected=null;
  details.replaceChildren();
  markers.querySelectorAll('[aria-pressed="true"]').forEach(pin=>pin.setAttribute('aria-pressed','false'));
 }
 function activate(index,keyboard){
  const group=groups[index];
  if(!group)return;
  const scale=zoom*pixelsPerUnit;
  const centerX=(group.left+group.right)/(2*scale);
  const centerY=(group.top+group.bottom)/(2*scale);
  const maxZoom=zoomLimit(centerX,centerY);
  const separation=zoom/Math.max(
   (group.right-group.left)/shopMapPinSpacingX,(group.bottom-group.top)/shopMapPinSpacingY);
  clearSelection();
  const next=group.indices.length>1?Math.max(zoom,Math.min(Math.max(zoom*1.05,separation*1.05),maxZoom)):maxZoom;
  animateCamera(next,centerX,centerY,width/2,height/2,()=>showSelection(group,keyboard));
 }
 function showSelection(group,keyboard){
  selected=group.indices[0];
  markers.querySelectorAll('[data-map-group]').forEach(pin=>pin.setAttribute('aria-pressed',String(groups[Number(pin.dataset.mapGroup)].indices.includes(selected))));
  details.innerHTML=`<section class="stat-panel" tabindex="-1">${group.indices.map(i=>{
   const {name,cards,location}=rows[i];
   return `<p><strong>${esc(name)}</strong> • ${cards.length} ${cards.length===1?'carte':'cartes'}<br><small>${esc(location.city)} • ${esc(shopCountryNames.of(location.country))}</small></p>`;
  }).join('')}</section>`;
  if(keyboard)details.firstElementChild.focus({preventScroll:true});
 }
 zoomIn.onclick=()=>zoomAt(zoom*2);
 zoomOut.onclick=()=>zoomAt(zoom/2);
 const recenter=()=>{clearSelection();animateCamera(1,width/2,height/2,width/2,height/2)};
 reset.onclick=recenter;
 const pointers=new Map();
 let dragged=false;
 function position(event){
  const rect=svg.getBoundingClientRect();
  return [(event.clientX-rect.left)*width/rect.width,(event.clientY-rect.top)*height/rect.height];
 }
 function metrics(){
  const [a,b]=pointers.values();
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,1];
 }
 svg.onpointerdown=event=>{
  if(event.button!==0||pointers.size===2)return;
  if(!pointers.size){dragged=false;stopMotion()}
  pointers.set(event.pointerId,position(event));
  if(pointers.size===2)dragged=true;
 };
 svg.onpointermove=event=>{
  if(!pointers.has(event.pointerId))return;
  const [beforeX,beforeY,beforeDistance]=metrics();
  const next=position(event),previous=pointers.get(event.pointerId);
  if(!dragged&&Math.hypot(next[0]-previous[0],next[1]-previous[1])<5)return;
  dragged=true;
  if(!svg.hasPointerCapture(event.pointerId))svg.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,next);
  const [afterX,afterY,afterDistance]=metrics();
  const px=(beforeX-x)/zoom,py=(beforeY-y)/zoom;
  // Panning away from Paris preserves the current scale until the user zooms out.
  const limit=Math.max(zoom,zoomLimit(px,py));
  const scale=clamp(zoom*afterDistance/beforeDistance,1,limit);
  setCamera(scale,afterX-px*scale,afterY-py*scale,pointers.size>1);
 };
 const release=event=>pointers.delete(event.pointerId);
 svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=release;
 svg.onpointerleave=event=>{if(!svg.hasPointerCapture(event.pointerId))release(event)};
 svg.onclick=event=>{
  const pin=event.target.closest('[data-map-group]');
  if(dragged)return;
  if(pin)activate(Number(pin.dataset.mapGroup),false);
  else recenter();
 };
 svg.onkeydown=event=>{
  const pin=event.target.closest('[data-map-group]');
  if(pin&&(event.key==='Enter'||event.key===' ')){event.preventDefault();activate(Number(pin.dataset.mapGroup),true)}
 };
 draw();
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(()=>{
   if(!svg.isConnected){observer.disconnect();return}
   const scale=svg.getScreenCTM()?.a;
   if(scale&&scale!==pixelsPerUnit){
    pixelsPerUnit=scale;
    drawMarkers();
   }
  });
  observer.observe(svg);
 }
}
function bindShopLocation(pane){
 const q=id=>pane.querySelector('#'+id);
 const field=q('shop-location'),country=q('shop-country'),city=q('shop-city'),address=q('shop-address');
 const status=q('shop-location-status'),matches=q('shop-city-matches'),search=q('shop-city-search');
 const saveButton=q('shop-location-save');
 let results=[],revision=0,countriesReady=false;
 function clearResults(){
  revision++;
  results=[];
  matches.hidden=true;
 }
 function redrawLocation(){
  const name=q('shop-choice').value;
  const location=shopLocation(name);
  clearResults();
  field.disabled=!name;
  country.value=location?.country||'';
  city.value=location?.city||'';
  address.value=location?.address||'';
  q('shop-location-clear').hidden=!location;
  status.textContent=location?`Repère actuel · ${location.city}, ${shopCountryNames.of(location.country)}`:'';
 }
 async function loadCountries(){
  if(countriesReady)return;
  try{
   const countries=await loadShopMap();
   if(!pane.isConnected||countriesReady)return;
   const codes=Object.keys(countries).sort((a,b)=>shopCountryNames.of(a).localeCompare(shopCountryNames.of(b),'fr'));
   country.replaceChildren(new Option('Choisir un pays',''),...codes.map(code=>new Option(shopCountryNames.of(code),code)));
   country.value=shopLocation(q('shop-choice').value)?.country||'';
   countriesReady=true;
   search.disabled=false;
  }catch{
   status.textContent='Liste des pays indisponible. Rouvre la section pour réessayer.';
  }
 }
 q('shop-location-panel').ontoggle=()=>{if(q('shop-location-panel').open)loadCountries()};
 q('shop-choice').addEventListener('change',redrawLocation);
 for(const input of [country,city])input.addEventListener('input',()=>{clearResults();status.textContent=''});
 search.onclick=async()=>{
  const name=q('shop-choice').value,code=country.value,query=city.value.trim();
  if(!name||!code||query.length<2){status.textContent='Indique un pays et une ville.';return}
  clearResults();
  const request=revision;
  status.textContent='Recherche de la ville…';
  try{
   const params=new URLSearchParams({name:query,countryCode:code,language:'fr',count:'12'});
   const response=await fetch('https://geocoding-api.open-meteo.com/v1/search?'+params,{signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error('Recherche indisponible');
   const data=await response.json();
   if(!pane.isConnected||request!==revision)return;
   results=(data.results||[]).filter(row=>row.country_code===code&&Number.isFinite(row.latitude)&&Number.isFinite(row.longitude));
   q('shop-city-result').replaceChildren(...results.map((row,i)=>new Option([...new Set([row.name,row.admin2,row.admin1].filter(Boolean))].join(' · '),String(i))));
   matches.hidden=!results.length;
   status.textContent=results.length?'Choisis la ville à placer sur la carte.':'Aucune ville trouvée. Essaie le nom local ou le code postal.';
  }catch{
   if(pane.isConnected&&request===revision)status.textContent='Recherche indisponible. Réessaie avec une connexion Internet.';
  }
 };
 saveButton.onclick=()=>{
  const name=q('shop-choice').value,match=results[Number(q('shop-city-result').value)],existing=shopLocation(name);
  const street=address.value.trim();
  if(!name)return;
  if(match)setShopLocation(name,{country:match.country_code,city:match.name,lat:match.latitude,lon:match.longitude,address:street});
  else if(existing&&existing.city===city.value.trim()&&existing.country===country.value)setShopLocation(name,{...existing,address:street});
  else{status.textContent='Recherche et sélectionne une ville avant d’enregistrer.';return}
  save();
  redrawLocation();
  status.textContent+=' · Enregistré';
 };
 q('shop-location-clear').onclick=()=>{
  const name=q('shop-choice').value;
  if(!name||!confirm('Retirer la localisation de « '+name+' » ?'))return;
  setShopLocation(name,null);
  save();
  redrawLocation();
 };
 redrawLocation();
}

function donorNames(){return [...new Set([...(Array.isArray(state.donorNames)?state.donorNames:[]),...state.cards.flatMap(c=>[c.donor,c.boosterChooser]).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,'fr'))}
function contributorCounts(){const m=new Map();state.cards.filter(c=>c.origin==='gift'&&!anonymousGift(c)).forEach(c=>m.set(c.donor,(m.get(c.donor)||0)+1));return [...m].sort((a,b)=>b[1]-a[1]||(a[0]===state.companions?.leader?-1:b[0]===state.companions?.leader?1:a[0].localeCompare(b[0],'fr')));} function guideCounts(){const m=new Map();for(const c of state.cards)if(c.origin==='booster'&&c.boosterChooser)m.set(c.boosterChooser,(m.get(c.boosterChooser)||0)+1);return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'))}


const tcgSeed={"version": 1, "games": [{"name": "7th Sea CCG", "aliases": []}, {"name": "Akora TCG", "aliases": []}, {"name": "Altered", "aliases": ["Altered TCG"]}, {"name": "Avatar: The Last Airbender TCG", "aliases": []}, {"name": "Bakugan TCG", "aliases": ["Bakugan"]}, {"name": "Battle Spirits", "aliases": []}, {"name": "Battle Spirits Saga", "aliases": []}, {"name": "Beyblade TCG", "aliases": []}, {"name": "Bleach TCG", "aliases": []}, {"name": "Build Divide", "aliases": ["Build Divide TCG"]}, {"name": "Cardcaptor Sakura TCG", "aliases": []}, {"name": "Cardfight!! Vanguard", "aliases": ["Cardfight Vanguard", "Vanguard"]}, {"name": "ChaosTCG", "aliases": ["Chaos TCG"]}, {"name": "Chaotic", "aliases": ["Chaotic TCG"]}, {"name": "CookieRun: Braverse", "aliases": ["Cookie Run Braverse"]}, {"name": "Cyberpunk TCG", "aliases": ["Cyberpunk"]}, {"name": "Digimon Card Game", "aliases": ["Digimon"]}, {"name": "Digimon Digi-Battle", "aliases": []}, {"name": "Digimon Fusion TCG", "aliases": []}, {"name": "Dinosaur King TCG", "aliases": []}, {"name": "Disney Lorcana", "aliases": ["Lorcana"]}, {"name": "Draconis 8", "aliases": []}, {"name": "Dragon Ball Super Card Game", "aliases": ["Dragon Ball Super Masters", "DBS Masters"]}, {"name": "Dragon Ball Super Card Game Fusion World", "aliases": ["Dragon Ball Fusion World", "Fusion World"]}, {"name": "Dragon Ball Z CCG", "aliases": []}, {"name": "Dragon Ball Z TCG", "aliases": []}, {"name": "Dreamland", "aliases": ["Dreamland TCG"]}, {"name": "Duel Masters", "aliases": []}, {"name": "Elestrals", "aliases": []}, {"name": "Fabled-S", "aliases": []}, {"name": "Final Fantasy Trading Card Game", "aliases": ["Final Fantasy TCG", "FFTCG"]}, {"name": "Flesh and Blood", "aliases": ["FaB"]}, {"name": "Force of Will", "aliases": []}, {"name": "Fullmetal Alchemist TCG", "aliases": []}, {"name": "Future Card Buddyfight", "aliases": ["Buddyfight"]}, {"name": "Genesis: Battle of Champions", "aliases": []}, {"name": "Godzilla Card Game", "aliases": []}, {"name": "Grand Archive", "aliases": ["Grand Archive TCG"]}, {"name": "Gundam Card Game", "aliases": ["Gundam"]}, {"name": "Harry Potter TCG", "aliases": []}, {"name": "Hecatomb", "aliases": []}, {"name": "Hololive Official Card Game", "aliases": ["Hololive"]}, {"name": "Inuyasha TCG", "aliases": []}, {"name": "Kryptik TCG", "aliases": []}, {"name": "Legend of the Five Rings CCG", "aliases": ["L5R"]}, {"name": "Lycée Overture", "aliases": ["Lycee Overture"]}, {"name": "Magi-Nation Duel", "aliases": []}, {"name": "Magic: The Gathering", "aliases": ["Magic", "MTG"]}, {"name": "Marvel OverPower", "aliases": ["OverPower"]}, {"name": "MegaMan NT Warrior TCG", "aliases": []}, {"name": "MetaZoo", "aliases": ["MetaZoo TCG"]}, {"name": "Middle-earth CCG", "aliases": []}, {"name": "Monster Collection", "aliases": []}, {"name": "My Little Pony CCG", "aliases": []}, {"name": "Naruto CCG", "aliases": ["Naruto TCG"]}, {"name": "Naruto Kayou", "aliases": ["Kayou Naruto"]}, {"name": "Naruto Mythos", "aliases": ["Naruto Mythos TCG"]}, {"name": "Neopets Battledome TCG", "aliases": []}, {"name": "Neopets TCG", "aliases": []}, {"name": "Nostalgix", "aliases": []}, {"name": "One Piece Card Game", "aliases": ["One Piece", "One Piece TCG"]}, {"name": "One Piece CCG (2005)", "aliases": []}, {"name": "Pokémon", "aliases": ["Pokemon", "Pokémon TCG"]}, {"name": "Precious Memories", "aliases": []}, {"name": "Rage CCG", "aliases": []}, {"name": "Rebirth for You", "aliases": []}, {"name": "Redakai", "aliases": []}, {"name": "Riftbound", "aliases": ["Riftbound TCG"]}, {"name": "Sailor Moon CCG", "aliases": []}, {"name": "Shadowverse: Evolve", "aliases": ["Shadowverse Evolve"]}, {"name": "Sorcery: Contested Realm", "aliases": ["Sorcery"]}, {"name": "SpongeBob SquarePants TCG", "aliases": []}, {"name": "Star Trek CCG", "aliases": []}, {"name": "Star Wars CCG", "aliases": []}, {"name": "Star Wars: Destiny", "aliases": []}, {"name": "Star Wars: Unlimited", "aliases": ["Star Wars Unlimited", "SWU"]}, {"name": "The Lord of the Rings TCG", "aliases": ["LOTR TCG"]}, {"name": "The Simpsons TCG", "aliases": []}, {"name": "The Spoils", "aliases": []}, {"name": "Transformers TCG", "aliases": []}, {"name": "Union Arena", "aliases": ["Union Arena TCG"]}, {"name": "Universus", "aliases": ["UniVersus", "UFS"]}, {"name": "Vampire: The Eternal Struggle", "aliases": ["VTES"]}, {"name": "VS System", "aliases": ["Vs. System"]}, {"name": "Warhammer 40,000 CCG", "aliases": []}, {"name": "Warhammer Champions", "aliases": []}, {"name": "Warlord: Saga of the Storm", "aliases": []}, {"name": "Weiss Schwarz", "aliases": ["Weiß Schwarz"]}, {"name": "Wixoss", "aliases": []}, {"name": "World of Warcraft TCG", "aliases": ["WoW TCG"]}, {"name": "Yu-Gi-Oh!", "aliases": ["Yu-Gi-Oh", "Yugioh"]}, {"name": "Z/X", "aliases": ["Zillions of Enemy X"]}]};
const tcgCacheKey='binder33-tcg-catalog-v1';
let tcgCatalog=tcgSeed, unexploredCurrent='', tcgChecked=false;
function validCatalog(d){return d&&Array.isArray(d.games)&&d.games.length>0&&d.games.every(g=>g&&typeof g.name==='string'&&g.name.trim()&&Array.isArray(g.aliases)&&g.aliases.every(a=>typeof a==='string'));}
try{const c=JSON.parse(localStorage.getItem(tcgCacheKey));if(validCatalog(c?.data))tcgCatalog=c.data}catch{}
function tcgKey(v){return norm(v).replace(/[^a-z0-9]/g,'');}
// Persist identity separately from display names and editable search aliases.
const legacyTcgAliases={
 'Pokémon':['Pokémon Trading Card Game','PKMN'],
 'One Piece Card Game':['OnePiece','OPTCG','OP'],
 'Riftbound':['Riftbound: League of Legends','Riftbound League of Legends Trading Card Game'],
 'Magic: The Gathering':['Magic TCG','MTG TCG'],
 'Disney Lorcana':['Lorcana TCG','Disney Lorcana TCG'],
 'World of Warcraft TCG':['World of Warcraft Trading Card Game'],
 'Yu-Gi-Oh!':['Yu-Gi-Oh! Trading Card Game']
};
const builtInTcgIds=new Map(tcgSeed.games.flatMap(g=>{
 const id='tcg:'+tcgKey(g.name);
 return [g.name,...g.aliases,...(legacyTcgAliases[g.name]||[])].map(label=>[tcgKey(label),id]);
}));
function savedTcgId(label){
 const key=norm(label),ids=state.tcgIdentities;
 return ids&&Object.hasOwn(ids,key)?ids[key]:'';
}
function tcgCanonical(label){return tcgCanonicalIn(state,label)}
function tcgCanonicalIn(binder,label){
 const key=norm(label);
 if(!key)return '';
 const ids=binder.tcgIdentities;
 const registered=ids&&Object.hasOwn(ids,key)?ids[key]:'';
 return registered||builtInTcgIds.get(key.replace(/[^a-z0-9]/g,''))||'legacy-tcg:'+key;
}
function registerTcg(label,id){
 const key=norm(label);
 if(!key)return '';
 const known=savedTcgId(label);
 if(known&&!id)return known;
 const previous=tcgCanonical(label);
 const identity=id||builtInTcgIds.get(tcgKey(label))||'local-tcg:'+(state.nextTcgIdentity=(state.nextTcgIdentity||0)+1);
 if(!known&&previous.startsWith('legacy-tcg:'))prestigeReferenceMergeUniverses(state,previous,identity);
 Object.defineProperty(state.tcgIdentities,key,{value:identity,writable:true,enumerable:true,configurable:true});
 tcgLabelIndex=null;
 return identity;
}
function migrateTcgIdentities(){
 if(state.tcgIdentities)return;
 state.tcgIdentities={};
 const aliases=Object.keys(state.referenceAliases?.tcg||{});
 const labels=[...options('tcg'),...state.cards.map(c=>c.tcg),...aliases.map(a=>resolveReference('tcg',a))];
 for(const label of new Set(labels)){
  const prior=aliases.filter(a=>norm(resolveReference('tcg',a))===norm(label));
  const known=builtInTcgIds.get(tcgKey(label))||prior.map(a=>builtInTcgIds.get(tcgKey(a))).find(Boolean);
  const id=registerTcg(label,known);
  for(const name of prior)if(!savedTcgId(name))registerTcg(name,id);
 }
 for(const label of state.journal?.seenTCG||[])registerTcg(label);
 for(const entry of state.journal?.entries||[]){
  if(entry.kind==='tcg')registerTcg(entry.name);
  for(const card of entry.cards||[])if(card.tcg)registerTcg(card.tcg);
 }
}
let tcgLabelIndex;
function tcgLabel(id,fallback=''){
 const names=state.lists.tcg,identities=state.tcgIdentities;
 if(!tcgLabelIndex||tcgLabelIndex.names!==names||tcgLabelIndex.count!==names?.length||tcgLabelIndex.identities!==identities){
  const labels=new Map();
  for(const label of options('tcg')){
   const key=tcgCanonical(label);
   if(!labels.has(key))labels.set(key,label);
  }
  tcgLabelIndex={names,identities,count:names?.length,labels};
 }
 return tcgLabelIndex.labels.get(id)||fallback;
}
function cardFieldKey(card,field){return field==='tcg'?tcgCanonical(card.tcg):norm(card[field]);}
function countTcg(cards,id){return cards.filter(card=>tcgCanonical(card.tcg)===id).length;}
function tcgCounts(cards){
 const counts=new Map();
 for(const card of cards){
  const id=tcgCanonical(card.tcg);
  if(!id)continue;
  if(!counts.has(id))counts.set(id,[tcgLabel(id,card.tcg),0]);
  counts.get(id)[1]++;
 }
 return [...counts.values()];
}
function unexploredInfo(){const owned=new Set(state.cards.map(c=>tcgCanonical(c.tcg||'')).filter(Boolean));return {count:owned.size,missing:tcgCatalog.games.filter(g=>!owned.has(tcgCanonical(g.name))).map(g=>g.name)};}
function unexploredText(rotate=false){const {count,missing}=unexploredInfo();if(!missing.length){unexploredCurrent='';return 'Toutes les terres connues ont été explorées.';}if(rotate||!missing.includes(unexploredCurrent)){const choices=missing.filter(n=>n!==unexploredCurrent);const pool=choices.length?choices:missing;unexploredCurrent=pool[Math.floor(Math.random()*pool.length)];}return `« Parmi les ${count} ${(count)===1?'monde déjà recensé':'mondes déjà recensés'} au cours de votre expédition, aucune trace de ${unexploredCurrent} n’a encore été découverte. Peut-être est-il temps d’explorer de nouveaux horizons… »`;}
async function refreshTcgCatalog(){if(tcgChecked)return;tcgChecked=true;try{const c=JSON.parse(localStorage.getItem(tcgCacheKey));if(validCatalog(c?.data)&&Date.now()-c.checkedAt<7*86400000)return;}catch{}try{const r=await fetchBinderData('tcg-list.json');if(!r.ok)return;const d=await r.json();if(!validCatalog(d))return;tcgCatalog=d;try{localStorage.setItem(tcgCacheKey,JSON.stringify({data:d,checkedAt:Date.now()}))}catch{}travelUnexploredUpdate();}catch{}}

function trioKey(c){return JSON.stringify(['tcg','ref'].map(k=>cardFieldKey(c,k)))}
function trioRefParts(ref){const m=norm(ref).match(/^([a-z]+)\s+(\d+\s*\/\s*\d+)$/i);return m?{prefix:m[1],number:m[2].replace(/\s/g,'')}:null}
function trioPrefixClose(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++d>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return d+(a.length-i)+(b.length-j)<=1}
function trioBucket(world,ref,parts){
 return JSON.stringify([world,Boolean(parts),parts?.number??ref]);
}

const illustratorWorkCache=new WeakMap();
function groupIllustratorWorks(cards){
 const identities=JSON.stringify(state.tcgIdentities);
 let cached=illustratorWorkCache.get(cards);
 if(cached?.binder!==state||cached.identities!==identities||cached.rows.length!==cards.length||
    !cards.every((card,i)=>{
     const row=cached.rows[i];
     return card===row[0]&&card.tcg===row[1]&&card.ref===row[2];
    })){
  const worlds=new Map(), buckets=new Map(), groups=[];
  for(const card of cards){
   const ref=norm(card.ref);
   if(!ref||!norm(card.tcg)) continue;
   if(!worlds.has(card.tcg)) worlds.set(card.tcg,tcgCanonical(card.tcg));
   const parts=trioRefParts(ref), key=trioBucket(worlds.get(card.tcg),ref,parts);
   if(!buckets.has(key)) buckets.set(key,[]);
   const bucket=buckets.get(key);
   // Exact matches with the first card take precedence within a candidate
   // group. Otherwise every distinct prefix already in that group must match.
   let group=bucket.find(item=>item.ref===ref||
    parts&&[...item.prefixes].every(prefix=>trioPrefixClose(prefix,parts.prefix)));
   if(!group){
    group={ref,prefixes:new Set(),cards:[]};
    bucket.push(group);
    groups.push(group.cards);
   }
   if(parts) group.prefixes.add(parts.prefix);
   group.cards.push(card);
  }
  cached={binder:state,identities,groups,rows:cards.map(card=>[card,card.tcg,card.ref])};
  illustratorWorkCache.set(cards,cached);
 }
 return cached.groups.map(group=>group.slice());
}

function validTrioReviews(reviews){
 if(reviews===undefined)return true;
 if(!Array.isArray(reviews))return false;
 const ids=new Set(),assigned=new Set();
 return reviews.every(row=>{
  if(!row||typeof row.id!=='string'||!row.id||ids.has(row.id)||typeof row.original!=='boolean'||
    !Array.isArray(row.members)||!Array.isArray(row.excluded))return false;
  ids.add(row.id);
  const excludes=new Set();
  for(const card of row.excluded){
   if(!card||!Number.isInteger(card.id)||excludes.has(card.id)||
     !['name','ref','tcg','set','lang','type'].every(k=>typeof card[k]==='string'))return false;
   excludes.add(card.id);
  }
  return row.members.every(id=>{
   if(!Number.isInteger(id)||excludes.has(id)||assigned.has(id))return false;
   assigned.add(id);
   return true;
  });
 });
}
function trioPrintKey(card){
 return trioKey(card);
}
function trioVariantKey(card){
 return JSON.stringify([norm(card.lang),norm(card.type),setEditionKey(card.tcg,card.set)]);
}
function trioVariants(cards){
 const variants=new Map();
 for(const card of cards){
  const key=trioVariantKey(card);
  if(!variants.has(key))variants.set(key,card);
 }
 return [...variants.values()];
}

function treasureIdentityRules(){
 return JSON.stringify([state.tcgIdentities,state.referenceAliases?.tcg,state.setRegistry]);
}
const trioRowsCache=new WeakMap();
function trioRows(cards,reviews=state.trioReviews||[]){
 const rules=reviews.length?treasureIdentityRules()+JSON.stringify(reviews):treasureIdentityRules();
 const cached=trioRowsCache.get(cards);
 if(cached?.binder===state&&cached.rules===rules&&
    cached.inputs.length===cards.length&&cards.every((card,i)=>{
     const [item,id,name,detail,tcg,set,ref,lang,type]=cached.inputs[i];
     return card===item&&card.id===id&&card.name===name&&card.cardDetail===detail&&
      card.tcg===tcg&&card.set===set&&card.ref===ref&&card.lang===lang&&card.type===type;
    }))return cached.rows;
 const buckets=new Map();
 for(const card of cards){
  if(!norm(card.tcg)||!norm(card.ref))continue;
  const key=trioPrintKey(card);
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(card);
 }
 const membersById=new Map(),rows=[];
 for(const bucket of buckets.values()){
  for(const members of refletIdentityGroups(bucket)){
   const ids=members.map(card=>card.id).filter(Number.isInteger);
   const id=ids.length?Math.min(...ids):members[0].annualKey;
   const row={id:'auto:'+id,original:true,members,excluded:[],reviewIds:[]};
   for(const id of ids)membersById.set(id,row);
   rows.push(row);
  }
 }
 const live=reviews.length?new Set(cards.map(card=>card.id)):null;
 for(const review of reviews){
  if(!review.original)continue;
  const row=review.members.map(id=>membersById.get(id)).find(Boolean)??
   review.excluded.map(card=>membersById.get(card.id)).find(Boolean);
  if(!row){
   if(review.excluded.length)rows.push({...review,members:[],cards:[],reviewIds:[review.id]});
   continue;
  }
  if(!row.reviewIds.length)row.id=review.id;
  row.reviewIds.push(review.id);
  for(const excluded of review.excluded){
   if(!live.has(excluded.id)||membersById.get(excluded.id)===row)row.excluded.push(excluded);
  }
 }
 for(const row of rows){
  const excluded=new Set(row.excluded.map(card=>card.id));
  row.members=row.members.filter(card=>!excluded.has(card.id));
  row.cards=trioVariants(row.members);
 }
 trioRowsCache.set(cards,{binder:state,rules,rows,
  inputs:cards.map(card=>[card,card.id,card.name,card.cardDetail,card.tcg,card.set,card.ref,card.lang,card.type])});
 return rows;
}
function detectTrios(cards,minimum=3){
 return trioRows(cards,[]).map(row=>row.cards).filter(group=>group.length>=minimum);
}
function trioGroups(cards,minimum=3){
 return trioRows(cards).map(row=>row.cards).filter(group=>group.length>=minimum);
}
function reviseTrio(rows,reviews,groupId,cardId,restore){
 const row=rows.find(item=>item.id===groupId);
 const live=state.cards.find(card=>card.id===cardId);
 const card=restore?row?.excluded.find(card=>card.id===cardId):row?.members.find(card=>card.id===cardId);
 if(!card||!live)return null;
 const next=structuredClone(reviews);
 if(restore){
  for(const review of next.filter(item=>row.reviewIds.includes(item.id))){
   review.excluded=review.excluded.filter(card=>card.id!==cardId);
  }
  return {reviews:next,groupId};
 }
 let target=next.find(item=>item.id===groupId);
 if(!target){
  target={id:'review:'+crypto.randomUUID(),original:true,members:[],excluded:[]};
  next.push(target);
 }
 const assigned=new Set(next.filter(review=>review!==target).flatMap(review=>review.members));
 target.members=[...new Set([...target.members,...row.members.map(card=>card.id)])]
  .filter(id=>id!==cardId&&!assigned.has(id));
 target.excluded.push({id:cardId,...Object.fromEntries(['name','ref','tcg','set','lang','type'].map(key=>[key,String(live[key]??'')]))});
 return {reviews:next,groupId:target.id};
}

function syncTrioMembership(){
 const reviews=state.trioReviews||[];
 if(!reviews.length)return;
 const rows=trioRows(state.cards);
 const assigned=new Set(reviews.flatMap(review=>review.members));
 for(const review of reviews){
  const row=rows.find(item=>item.id===review.id);
  if(!row)continue;
  for(const card of row.members){
   if(assigned.has(card.id))continue;
   review.members.push(card.id);
   assigned.add(card.id);
  }
 }
}
function cardMatchHint(card){
  if(!['tcg','ref','lang'].every(key=>norm(card[key])))return null;
  const exact=norm(card.type)&&norm(card.set)&&duplicate(card);
  if(exact){
    const {binder,page,slot}=memoryLocation(state.cards.indexOf(exact)+1);
    return {kind:'duplicate',message:'Cette version est déjà dans le Binder',detail:`Classeur ${binder} · page ${page} · emplacement ${slot}`};
  }
  const id=card.id??state.nextId;
  const draft={...card,id};
  const cards=[...state.cards.filter(other=>other.id!==id),draft];
  const row=trioRows(cards).find(row=>row.members.includes(draft));
  const versions=trioVariants((row?.members||[]).filter(other=>other!==draft));
  if(!versions.length)return null;
  const count=versions.length===1?'1 version déjà dans le Binder':`${versions.length} versions déjà dans le Binder`;
  const message=norm(card.type)&&norm(card.set)?'Nouvelle variante · '+count:count;
  const detail=[...new Set(versions.map(other=>[other.lang,other.type].filter(Boolean).join(' · ')).filter(Boolean))].join(' / ');
  return {kind:'related',message,detail};
}
function bindCardMatchHint(editedCard){
  const notice=$('#card-match');
  const message=notice.querySelector('strong');
  const detail=notice.querySelector('small');
  $('#f-first-edition').addEventListener('change',update);
  const fields=['name','tcg','set','ref','lang','type'].map(key=>[key,$('#f-'+key)]);
  function update(){
    const draft=Object.fromEntries(fields.map(([key,input])=>[key,input.value]));
    const hint=cardMatchHint({...draft,firstEdition:$('#f-first-edition').checked,id:editedCard?.id});
    notice.hidden=!hint;
    if(!hint)return;
    notice.dataset.match=hint.kind;
    message.textContent=hint.message;
    detail.textContent=hint.detail;
    detail.hidden=!hint.detail;
  }
  for(const [key,input] of fields){
    input.addEventListener('input',update);
    $('#choices-'+key)?.addEventListener('click',update);
  }
  update();
}
function cardCredits(card,field){
  const primary=typeof card[field]==='string'?card[field].trim():'';
  const extra=card[field+'Secondary'];
  const secondary=typeof extra==='string'?extra.trim():'';
  return [primary,norm(primary)===norm(secondary)?'':secondary].filter(Boolean);
}
function setCardCredits(card,field,names){
  const [primary='',secondary='']=[...new Map(names.filter(Boolean).map(name=>[norm(name),name])).values()];
  card[field]=primary;
  if(secondary)card[field+'Secondary']=secondary;
  else delete card[field+'Secondary'];
}
function cardIllustrators(card){
  return card.illustratorUncredited===true?[]:cardCredits(card,'illustrator');
}
function setCardIllustrators(card,names){
  setCardCredits(card,'illustrator',names);
}
function cardPublishers(card){
  return card.selfPublished===true?[]:cardCredits(card,'publisher');
}
function cardNeedsPublisher(card){
  return card.selfPublished!==true&&!cardPublishers(card).length;
}
function illustratorIsStudio(name){
  return Array.isArray(state.illustratorStudios)&&state.illustratorStudios.includes(norm(name));
}
function setIllustratorStudio(name,enabled){
  const key=norm(name);
  const studios=new Set(Array.isArray(state.illustratorStudios)?state.illustratorStudios:[]);
  if(enabled)studios.add(key);
  else studios.delete(key);
  state.illustratorStudios=[...studios];
}
function illustratorRows(cards,withWorks=true){
  const byName=new Map();
  for(const card of cards){
    for(const name of cardIllustrators(card)){
      const key=norm(name);
      if(!byName.has(key))byName.set(key,{name,cards:[]});
      byName.get(key).cards.push(card);
    }
  }
  const rows=[...byName.values()];
  if(withWorks)for(const row of rows)row.works=groupIllustratorWorks(row.cards);
  return rows;
}
const illustratorCreditLabels={
  named:'Crédit renseigné',
  uncredited:'Aucun crédit indiqué',
  pending:'Crédit à renseigner'
};
function illustratorCreditStatus(card){
  if(card.illustratorUncredited===true)return 'uncredited';
  return cardIllustrators(card).length?'named':'pending';
}
const collectionCreditIcons={
  tcg:'<rect x="7" y="4" width="13" height="16" rx="2"/><path d="M4 7v11a5 5 0 0 0 5 5h8m-3.5-15 3 4-3 4-3-4z"/>',
  publisher:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1m-3 3v3"/>',
  illustrator:'<path d="m9 13 9.4-9.4a2.1 2.1 0 0 1 3 3L12 16m-3-3 3 3m0 0c0 3-2 5-5 5H3c1.8-1.6 1.3-3.7 2.6-5.4A4.3 4.3 0 0 1 9 14"/>'
};
function collectionCredit(field,value){
  if(!String(value??'').trim())return '';
  return `<small class="collection-credit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${collectionCreditIcons[field]}</svg><span>${esc(value)}</span></small>`;
}
function collectionCardMetadata(card,hidden=new Set()){
  const details=[
    hidden.has('ref')?'':card.ref,
    hidden.has('set')||!card.set?'':hidden.has('tcg')?card.set:setDisplay(card.tcg,card.set),
    hidden.has('year')||hidden.has('month')?'':setDate(card)
  ].filter(Boolean).map(esc).join(' · ');
  return `${details?`<small>${details}</small>`:''}
    ${hidden.has('tcg')?'':collectionCredit('tcg',card.tcg)}
    ${hidden.has('publisher')?'':collectionCredit('publisher',cardPublishers(card).join(' · '))}
    ${hidden.has('illustrator')?'':collectionCredit('illustrator',cardIllustrators(card).join(' · '))}
    ${card.origin==='booster'&&card.boosterChooser?`<small>Booster choisi par ${esc(card.boosterChooser)}</small>`:''}`;
}
function bindSecondCredit(field,checkbox){
  const primary=$('#f-'+field);
  const secondary=$('#f-'+field+'-secondary');
  const wrap=$('#f-'+field+'-secondary-wrap');
  const add=$('#f-'+field+'-add');
  let expanded=Boolean(secondary.value);
  function update(){
    const uncredited=!!checkbox?.checked;
    primary.disabled=uncredited;
    wrap.hidden=uncredited||!expanded;
    secondary.disabled=wrap.hidden;
    add.hidden=!wrap.hidden;
    add.disabled=uncredited;
    if(primary.disabled)$('#choices-'+field).replaceChildren();
    if(secondary.disabled)$('#choices-'+field+'-secondary').replaceChildren();
  }
  add.onclick=()=>{expanded=true;update();secondary.focus()};
  $('#f-'+field+'-remove').onclick=()=>{
    secondary.value='';
    expanded=false;
    update();
    add.focus();
  };
  checkbox?.addEventListener('change',update);
  update();
}
function secondCreditField(field,label,value){
  return `<div id="f-${field}-secondary-wrap" hidden>
<label for="f-${field}-secondary">Deuxième ${label}</label>
<div class="illustrator-field"><input id="f-${field}-secondary" autocomplete="off" value="${esc(value??'')}"><button type="button" id="f-${field}-remove" aria-label="Retirer le deuxième ${label}">−</button></div>
<div class="choices" id="choices-${field}-secondary"></div>
</div>`;
}
function bindIllustratorSearch(){
  const link=$('#illustrator-search');
  const name=$('#f-name');
  const ref=$('#f-ref');
  function update(){
    const title=name.value.trim(), reference=ref.value.trim();
    if(title&&reference){
      link.href='https://www.google.com/search?'+new URLSearchParams({q:`${title} ${reference} illustrateur`});
      link.removeAttribute('aria-disabled');
    }else{
      link.removeAttribute('href');
      link.setAttribute('aria-disabled','true');
    }
  }
  name.addEventListener('input',update);
  ref.addEventListener('input',update);
  update();
}
function trioDisplayRefs(group){const refs=[...new Set(group.map(c=>String(c.ref||'').trim()).filter(Boolean))];if(refs.length<=1)return refs[0]||'';const parts=refs.map(trioRefParts);if(parts.every(Boolean)&&parts.every(p=>p.number===parts[0].number)){const prefixes=[...new Set(parts.map(p=>p.prefix.toUpperCase()))];return prefixes.join('/')+' '+parts[0].number}return refs.join(' · ')}
const trioCheckIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/></svg>';
function trioMark(count){
 const label=count>=4?'Trio sublimé':'Trio';
 return `<span class="trio-mark" role="img" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="7" r="3"/><circle cx="7" cy="16" r="3"/><circle cx="17" cy="16" r="3"/>${count>=4?'<circle cx="12" cy="13" r="1"/>':''}</svg></span>`;
}
function showTrioReview(selectedId){
 const dialog=$('#trio-review');
 const rows=trioRows(state.cards);
 const visible=rows.filter(row=>row.cards.length>=3||row.excluded.length);
 const live=new Map(state.cards.map(card=>[card.id,card]));
 const open=new Set([...dialog.querySelectorAll('details[open]')].map(section=>section.dataset.trioReview));
 if(selectedId)open.add(selectedId);
 const cardHtml=(card,excluded)=>{
  const present=live.has(card.id);
  const label=excluded?'Réintégrer':'Exclure';
  return `<div class="row"><div><strong>${esc(card.name)}</strong><small>${[card.ref,setDisplay(card.tcg,card.set),card.lang,card.type].map(esc).join(' · ')}</small></div>
   ${present?`<button type="button" ${excluded?'':'class="danger"'} data-trio-card="${card.id}" data-trio-restore="${excluded}" aria-label="${label} ${esc(card.name)} · ${esc(card.lang)} · ${esc(card.type)}">${label}</button>`:'<small>Carte supprimée</small>'}</div>`;
 };
 dialog.innerHTML=`<h2 id="trio-review-title">Vérifier les Trios</h2>
  <p class="muted">Les exclusions s’appliquent au regroupement sélectionné. Un regroupement compte comme Trio à partir de trois variantes de langue ou de type.</p>
  <p role="status" id="trio-review-status" hidden></p>
  ${visible.map(row=>{
   const first=row.cards[0]||row.excluded[0];
   return `<details class="stat-panel stat-fold" data-trio-review="${esc(row.id)}" ${open.has(row.id)?'open':''}>
    <summary><span>${esc(first.name)} · ${esc(first.tcg)} · ${esc(trioDisplayRefs(row.cards)||first.ref)}
     <small>${row.cards.length} variante(s) · ${row.members.length} carte(s) · ${row.excluded.length} exclusion(s)</small></span></summary>
    <div>${row.members.map(card=>cardHtml(card,false)).join('')}
    ${row.excluded.length?'<h3>Cartes exclues</h3>'+row.excluded.map(card=>cardHtml(live.get(card.id)||card,true)).join(''):''}</div></details>`;
  }).join('')||'<p class="muted">Aucun Trio ni exclusion à vérifier.</p>'}
  <form method="dialog"><button type="submit">Fermer</button></form>`;
 if(!dialog.open){dialog.addEventListener('close',()=>$('#trio-review-open')?.focus(),{once:true});dialog.showModal()}
 dialog.querySelectorAll('[data-trio-card]').forEach(button=>button.onclick=()=>{
  const restore=button.dataset.trioRestore==='true';
  const id=Number(button.dataset.trioCard);
  const change=reviseTrio(rows,state.trioReviews||[],button.closest('details').dataset.trioReview,id,restore);
  if(!change)return;
  const source=rows.find(row=>row.id!==change.groupId&&row.cards.length>=3&&row.cards.some(card=>card.id===id));
  if(restore&&source&&!confirm('Cette carte appartient aussi au regroupement « '+source.cards[0].name+' ». La déplacer vers le regroupement sélectionné ?'))return;
  const previous=structuredClone(state);
  try{
   treasureBeginOperation('review');
   state.trioReviews=change.reviews;
   const relocked=reconcileTrioAchievements(previous.trioReviews||[]);
   if(relocked.has(state.collectorTitle))state.collectorTitle='';
   save();
   achievementQueue=achievementQueue.filter(a=>!relocked.has(a.id));
  }catch{
   state=previous;
   const status=$('#trio-review-status');
   status.hidden=false;
   status.textContent='La modification n’a pas pu être enregistrée. Réessayez après avoir actualisé le Binder.';
   return;
  }
  render();
  showTrioReview(change.groupId);
  const section=[...dialog.querySelectorAll('details')].find(item=>item.dataset.trioReview===change.groupId);
  (section?.querySelector('summary')||dialog.querySelector('form button')).focus();
  const status=$('#trio-review-status');
  status.hidden=false;
  status.textContent=restore?'Carte réintégrée.':'Carte exclue de ce regroupement.';
 });
}

function refletNameKey(value){
 return String(value??'').normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC')
  .trim().replace(/\s+/gu,' ').toLocaleLowerCase('fr');
}
function refletDetailKey(value){
 const key=refletNameKey(value);
 return /\p{L}/u.test(key)?key:'';
}
function refletNameIdentity(card){
 const {name,translation}=binderCardNameParts(card.name);
 const detail=refletDetailKey(card.cardDetail);
 const original=refletNameKey(name)||detail;
 const labels=[...translation.matchAll(/\[([^\[\]]+)\]/gu)];
 const alias=labels.length===1?refletDetailKey(labels[0][1]):'';
 // Keep a Latin title intact. An inline detail on it needs corroboration
 // from a recorded detail or name before it can connect other identities.
 const inline=!translation&&String(name).match(/^[^\[\]]+\[([^\[\]]+)\]\s*$/u);
 return {original,detail,alias,inline:inline?refletDetailKey(inline[1]):''};
}
function refletSameRecordedName(a,b){
 const previous=refletNameIdentity(a),current=refletNameIdentity(b);
 const recorded=identity=>[identity.original,identity.detail,identity.alias].filter(Boolean);
 const left=recorded(previous),right=recorded(current);
 return left.some(key=>right.includes(key)||key===current.inline)||right.includes(previous.inline);
}
function refletScript(name){
 if(/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(name))return 'japanese';
 if(/\p{Script=Hangul}/u.test(name))return 'hangul';
 if(/\p{Script=Han}/u.test(name))return 'han';
 if(/\p{Script=Cyrillic}/u.test(name))return 'cyrillic';
 if(/\p{Script=Greek}/u.test(name))return 'greek';
 if(/\p{Script=Arabic}/u.test(name))return 'arabic';
 return /\p{Script=Latin}/u.test(name)?'latin':'other';
}
function refletIdentityGroups(cards){
 const originals=new Map(),claims=new Map(),positions=new Map();
 for(const card of cards){
  const {original,detail,alias,inline}=refletNameIdentity(card);
  if(!original||!tcgCanonical(card.tcg))continue;
  positions.set(card,positions.size);
  if(!originals.has(original))originals.set(original,{name:original,cards:[]});
  const group=originals.get(original);
  group.cards.push(card);
  for(const [key,source] of [[detail,'detail'],[alias,'alias'],[inline,'inline']]){
   if(!key||key===original)continue;
   if(!claims.has(key))claims.set(key,{groups:new Set(),details:false,aliases:false});
   const claim=claims.get(key);
   claim.groups.add(group);
   if(source==='detail')claim.details=true;
   if(source==='alias')claim.aliases=true;
  }
 }
 const candidates=new Map();
 for(const [key,claim] of claims){
  const anchor=originals.get(key);
  if(!anchor&&!claim.details&&!claim.aliases)continue;
  const groups=[...(anchor?[anchor]:[]),...claim.groups];
  if(groups.length<2)continue;
  if(!claim.details&&!anchor&&new Set(groups.map(group=>refletScript(group.name))).size!==groups.length)continue;
  candidates.set(JSON.stringify(groups.map(group=>group.name).sort()),groups);
 }
 // Discard overlapping proposals instead of following chains of aliases.
 const usage=new Map();
 for(const groups of candidates.values())for(const group of groups)usage.set(group,(usage.get(group)||0)+1);
 const merged=new Map();
 for(const groups of candidates.values()){
  if(groups.some(group=>usage.get(group)>1))continue;
  const members=groups.flatMap(group=>group.cards).sort((a,b)=>positions.get(a)-positions.get(b));
  for(const group of groups)merged.set(group,members);
 }
 return [...new Set([...originals.values()].map(group=>merged.get(group)||group.cards))];
}
const refletGroupsCache=new WeakMap();
function refletGroups(cards){
 const cached=refletGroupsCache.get(cards),identityKey=JSON.stringify(state.tcgIdentities);
 if(cached?.binder===state&&cached.identityKey===identityKey&&cached.inputs.length===cards.length&&
    cards.every((card,i)=>{
     const [item,name,detail,tcg,ref]=cached.inputs[i];
     return card===item&&card.name===name&&card.cardDetail===detail&&card.tcg===tcg&&card.ref===ref;
    }))return cached.groups;
 const ordinary=[],multiverse=[],convergences=[];
 for(const group of refletIdentityGroups(cards)){
  const byTcg=new Map();
  for(const card of group){
   const world=tcgCanonical(card.tcg);
   if(!byTcg.has(world))byTcg.set(world,{refs:new Set(),cards:[]});
   const scoped=byTcg.get(world),ref=norm(card.ref);
   if(ref){
    scoped.refs.add(ref);
    scoped.cards.push(card);
   }
  }
  for(const scoped of byTcg.values())if(scoped.refs.size>=2)ordinary.push(scoped.cards);
  if(byTcg.size>=2)multiverse.push(group);
  if(byTcg.size>=3)convergences.push({cards:group,worlds:byTcg.size});
 }
 const groups={ordinary,multiverse,convergences};
 refletGroupsCache.set(cards,{binder:state,identityKey,groups,
  inputs:cards.map(card=>[card,card.name,card.cardDetail,card.tcg,card.ref])});
 return groups;
}
function nexusIcon(index,viewBox='0 0 24 24'){
 const id='nexus-gradient-'+index;
 const colors=['#58dcd3','#74adff','#bb91ff','#ff9cca','#f5cf77'];
 const stops=colors.map((color,i)=>`<stop offset="${i*25}%" stop-color="${color}" style="animation-delay:-${i*1.2}s"/>`).join('');
 return `<svg class="nexus-icon" viewBox="${viewBox}" role="img" aria-label="Nexus">
  <title>Nexus</title>
  <defs><linearGradient id="${id}" x2="100%" y2="100%">${stops}</linearGradient></defs>
  <g fill="none" stroke="url(#${id})" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
   <path d="M12 6v3m-6 8 3.5-2.5m8.5 2.5-3.5-2.5M12 9l4 4-4 4-4-4z"/>
   <circle cx="12" cy="3.5" r="2.5"/><circle cx="4" cy="18.5" r="2.5"/><circle cx="20" cy="18.5" r="2.5"/>
  </g>
 </svg>`;
}
let statsSection='', statsHomeScroll=0, statsDestinationScroll=0;
function statsKnowledgeIcon(){
 return '<svg class="b33-knowledge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+rpgStatIcons.Intelligence+'</svg>';
}
const statsChapters=[
 ['worlds','Les Mondes Explorés',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.5 6-5 1 2-5z"/></svg>',
  worldsAtlas],
 ['companions','Les Compagnons de Route',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/></svg>',
  companionRouteMarkup],
 ['treasures','Les Trésors de l’Expédition',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l5 7-11 12L1 10zM1 10h22M6 3l3 7 3 12 3-12 3-7"/></svg>',
  treasuresGallery],
 ['artisans','Les Artisans des Mondes',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19 7-7 3-8-8 3-7 7-2 6 6-2zM14 10l-4 4M4 21h16"/></svg>',
  artisanOverview],
 ['time','Les Échos du Temps',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14M5 21h14M7 3v4c0 3 5 5 5 5s5-2 5-5V3M7 21v-4c0-3 5-5 5-5s5 2 5 5v4"/></svg>',
  timeEchoes],
 ['chronicles','Les Chroniques de l’Expédition',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1zM12 6v15"/></svg>',
  chronicleOverview],
 ['knowledge','Les Archives du Savoir',statsKnowledgeIcon,binderQuizKnowledgeStats]
];

// Keep each visited chapter at most once, for the current visit only.
let statsVisit;
function releaseStatsVisit(){
 if(!statsVisit)return;
 statsVisit=null;
 showStatsHome(null);
 atlasObserver?.disconnect();
 companionObserver?.disconnect();
 treasureObserver?.disconnect();
 artisanObserver?.disconnect();
 echoObserver?.disconnect();
 chronicleObserver?.disconnect();
 atlasObserver=companionObserver=treasureObserver=artisanObserver=echoObserver=chronicleObserver=null;
 queueMicrotask(()=>watchStatVisuals(null));
}

function showStatsSection(section,context=statsTemporalContext()){
 statsSection=section;
 binderCommitRoute();
 const root=$('#view');
 const {panels,scroll,keepAll}=statsVisit;
 const previous=root.querySelector(':scope > [data-stats-section]:not([hidden])');
 let panel=panels.get(section);
 if(keepAll){
  if(!panel){mountStatsPanel(section,context);panel=panels.get(section);}
  for(const [key,element] of panels)element.hidden=key!==section;
 }else if(previous!==panel||!panel){
  if(previous){
   previous.querySelector('[data-atlas-animate="guardians"]')?.classList.remove('echo-running');
   previous.remove();
  }
  if(panel)root.append(panel);
  else mountStatsPanel(section,context);
 }
 if(section==='knowledge')companionBindArcadeReturn();
 syncStatsTemporalHeader(context);
 for(const [element,{left,top}] of scroll.get(panels.get(section))||[]){
  if(element.isConnected){element.scrollLeft=left;element.scrollTop=top;}
  else scroll.get(panels.get(section)).delete(element);
 }
 showStatsHome(section===''?panels.get(''):null);
 watchWorldsAtlas(section==='worlds'?panels.get(section):null);
 watchCompanionRoute(section==='companions'?panels.get(section):null);
 watchTreasuresGallery(section==='treasures'?panels.get(section):null);
 watchArtisans(section==='artisans'?panels.get(section):null);
 watchTimeEchoes(section==='time'?panels.get(section):null);
 watchChronicles(section==='chronicles'?panels.get(section):null);
 watchStatVisuals(panels.get(section));
 systemFragmentSchedule();
}
let constellationReturnTop=0;
function openStatsSection(section){
 if(rpgSanctionScreen('stats')){releaseStatsVisit();return;}
 companionArcadeReturn=null;
 document.querySelector('[data-arcade-return]')?.remove();
 if(section==='worlds'){
  resetWorldsAtlasVisit();
  statsVisit.panels.get(section)?.querySelectorAll('.atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
 }
 if(section==='artisans'){
  resetArtisanVisit();
  const panel=statsVisit.panels.get(section);
  panel?.querySelectorAll('.atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
  if(panel)artisanShowProfile(panel);
 }
 if(section==='time'){
  echoVisits.clear();
  statsVisit.panels.get(section)?.querySelectorAll('.atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
 }
 if(section==='treasures'){
  treasureSeen.clear();
  statsVisit.panels.get(section)?.querySelectorAll('.atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
 }
 if(section==='chronicles'){
  chronicleRegistry=false;
  chronicleSelected='';
  const panel=statsVisit.panels.get(section);
  if(panel)chronicleShow(panel);
  chronicleSeen.clear();
  panel?.querySelectorAll('.atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
 }
 if(section==='companions'){companionSeen.clear();companionReturn=null;}
 const scroller=binderDocumentScroller();
 statsHomeScroll=scroller.scrollTop;
 showStatsSection(section);
 $('[data-stats-section]:not([hidden]) :is(h2,h3)').focus({preventScroll:true});
 scroller.scrollTop=0;
}
function closeStatsSection(){
 const section=statsSection;
 if(section==='constellations'){if(binderBackTo('#/statistiques/tresors',()=>{showStatsSection('treasures');binderDocumentScroller().scrollTop=constellationReturnTop;}))return;showStatsSection('treasures');binderDocumentScroller().scrollTop=constellationReturnTop;return;}
 if(section==='knowledge'&&companionBackFromArcade())return;
 if(section==='companions'&&companionSelected){companionBack();return;}
 if(section==='artisans'&&(artisanProfileKey||artisanRegistryKind)){artisanBack();return;}
 if(section==='chronicles'&&(chronicleSelected||chronicleRegistry)){chronicleBack();return;}
 if(binderBackTo('#/statistiques',closeStatsSection))return;
 showStatsSection('');
 $(`[data-stats-open="${section}"]`)?.focus({preventScroll:true});
 binderDocumentScroller().scrollTop=statsHomeScroll;
}
function openStatsDestination(destination){
 const scroller=binderDocumentScroller();
 statsDestinationScroll=scroller.scrollTop;
 if(destination==='shop-map')shopMapRegion=null;
 page=destination;
 render();
 scroller.scrollTop=0;
}
function returnToStats(section,focus){
 page='stats';
 statsSection=section;
 render();
 $(focus)?.focus({preventScroll:true});
 binderDocumentScroller().scrollTop=statsDestinationScroll;
}
function showStatsFragmentHints(root){
 root.querySelectorAll('[data-stats-open]').forEach(button=>{
  const fragment=root.querySelector(`[data-stats-section="${button.dataset.statsOpen}"] .b33-fragment`);
  if(!fragment)return;
  const hint=document.createElement('span');
  hint.className='stats-section-fragment-hint';
  hint.setAttribute('aria-label','Fragment présent dans cette section');
  hint.innerHTML=fragment.innerHTML;
  button.lastElementChild.before(hint);
 });
}
function openStatsCollection(button){
 if(button.closest('.worlds-atlas'))return atlasOpenCollection(button);
 const {statKey:key,statValue:value}=button.dataset;
 const fromCompanions=button.closest('.companions-route');
 if(fromCompanions)companionReturn={top:binderDocumentScroller().scrollTop,selected:companionSelected,key,value};
 filters=key==='set'?{setGroup:value}:{[key]:value};
 if(fromCompanions&&key==='donor')filters.origin='gift';
 query='';
 currentPage=1;
 page='collection';
 render();
 binderDocumentScroller().scrollTop=0;
}
const statsChapterClasses={
 worlds:'worlds-atlas',companions:'companions-route',treasures:'treasures-gallery',
 artisans:'artisans-worlds',time:'time-echoes',chronicles:'chronicles-view'
};

function statsPanelMarkup(section,context){
 if(section==='constellations')return '<div data-stats-section="constellations"><button type="button" data-stats-back>‹ Les Trésors de l’Expédition</button><h2 class="stat-chapter" tabindex="-1">Registre des Constellations</h2>'+constellationRegistry()+'</div>';
 if(!section){
  const model=statsHomePeriodModel(context);
  const home=curiosityPanel(context)+statsHomeCollectionMarkup(model)+statsHomePhysicalMarkup(context)+statsHomePrestigeMarkup(context);
  return `<div class="b33-stats-home" data-stats-section="" data-home-period="${esc(statsHomePeriodKey(context))}"><h2>Statistiques</h2>${home}<div class="b33-stats-doors">${statsHomeLinks(model)}</div></div>`;
 }
 const [key,title,icon,content]=statsChapters.find(row=>row[0]===section);
 const profile=key==='companions'&&statsSection==='companions'&&companionSelected;
 return `<div data-stats-section="${key}" class="${statsChapterClasses[key]||''}">
  <button type="button" data-stats-back>‹ ${profile?'Compagnons de Route':'Statistiques'}</button>
  ${key==='knowledge'?'':`<h2 class="stat-chapter" tabindex="-1" ${profile?'hidden':''}>${icon}<span>${title}</span></h2>`}
  ${content(context)}
 </div>`;
}

function bindStatsPanel(panel){
 const section=panel.dataset.statsSection;
 statsVisit.panels.set(section,panel);
 const positions=new Map();
 statsVisit.scroll.set(panel,positions);
 panel.addEventListener('scroll',event=>{
  const element=event.target;
  if(!element.isConnected)return;
  if(element.scrollLeft||element.scrollTop){
   positions.set(element,{left:element.scrollLeft,top:element.scrollTop});
  }else positions.delete(element);
 },{capture:true,passive:true});
 for(const button of panel.querySelectorAll('[data-stats-open]')){
  button.onclick=event=>presentBinderDestination(event,()=>openStatsSection(button.dataset.statsOpen));
 }
 const back=panel.querySelector('[data-stats-back]');
 if(back)back.onclick=event=>presentBinderDestination(event,closeStatsSection);
 for(const details of panel.querySelectorAll('[data-stat-fold]')){
  details.ontoggle=()=>{
   if(details.open)openStatSections.add(details.dataset.statFold);
   else openStatSections.delete(details.dataset.statFold);
  };
 }
 switch(section){
  case '': bindStatsPhysical(panel); bindCuriosityPanel(panel); break;
  case 'worlds': bindWorldsAtlas(panel); break;
  case 'companions': bindCompanionRoute(panel); break;
  case 'treasures': bindTreasurePeriod(panel); break;
  case 'constellations': constellationBindRegistry(panel); break;
  case 'artisans': bindArtisans(panel); break;
  case 'time': bindTimeEchoes(panel); break;
  case 'chronicles': bindChronicles(panel); break;
  case 'knowledge': bindKnowledge(panel.querySelector('.b33-knowledge')); arcadeBind(); break;
 }
 for(const button of panel.querySelectorAll('[data-stat-key]:not([data-echo-source],[data-chronicle-source])')){
  if(section!=='worlds')button.onclick=()=>openStatsCollection(button);
 }
}

function mountStatsPanel(section,context){
 const root=$('#view');
 root.insertAdjacentHTML('beforeend',statsPanelMarkup(section,context));
 const panel=root.lastElementChild;
 bindStatsPanel(panel);
 if(section==='artisans')artisanShowProfile(panel);
 if(section==='chronicles')chronicleShow(panel);
}

// A search in progress uses the ordered list of surfaces from the full
// layout. Keep that layout for the search so assignments stay identical.
function statsNeedsFragmentLayout(){
 const daily=state.rpg?.quests?.daily;
 if(daily?.kind==='explore'&&!daily.done&&daily.period===rpgPeriod('daily')&&
    (daily.targets||[daily.target]).includes('stats')&&!daily.visited?.includes('stats'))return true;
 const action=questAction();
 if(!action||questActionKind(action.task)!=='fragments')return false;
 const day=rpgPeriod('daily');
 return action.task.fragments.some(fragment=>fragment.page==='stats'&&!fragment.found&&(!fragment.gate||day>=fragment.gate));
}

function renderStats(){
 const root=$('#view'),context=statsTemporalContext();
 statsVisit={panels:new Map(),scroll:new WeakMap(),keepAll:statsNeedsFragmentLayout()};
 root.replaceChildren();
 if(statsVisit.keepAll){
  root.innerHTML=['',...statsChapters.map(([key])=>key)].map(section=>statsPanelMarkup(section,context)).join('');
  for(const panel of root.children)bindStatsPanel(panel);
  rpgPlaceFragment();
  questRenderAction();
  showStatsFragmentHints(root);
  if(statsSection==='artisans')artisanShowProfile(statsVisit.panels.get('artisans'));
  if(statsSection==='chronicles')chronicleShow(statsVisit.panels.get('chronicles'));
 }else{
  mountStatsPanel(statsSection,context);
  questRenderAction();
 }
 showStatsSection(statsSection,context);
}

let binderDestinationFrame=0, binderDestinationSource;
function cancelBinderDestinationPresentation(){
 if(!binderDestinationFrame)return;
 cancelAnimationFrame(binderDestinationFrame);
 binderDestinationFrame=0;
 binderDestinationSource=undefined;
 const root=$('#view');
 root.inert=false;
 root.removeAttribute('aria-busy');
 $('#binder-destination-progress').hidden=true;
}
function presentBinderDestination(event,action){
 cancelBinderDestinationPresentation();
 if(!event.isTrusted||document.hidden){action();return;}
 const root=$('#view'),focused=document.activeElement;
 root.inert=true;
 root.setAttribute('aria-busy','true');
 $('#binder-destination-progress').hidden=false;
 binderDestinationSource={page,statsSection};
 binderDestinationFrame=requestAnimationFrame(()=>{
  binderDestinationFrame=requestAnimationFrame(()=>{
   cancelBinderDestinationPresentation();
   action();
   if(document.activeElement===document.body&&focused?.isConnected&&!focused.disabled){
    focused.focus({preventScroll:true});
   }
  });
 });
}
function registerLegendRarity(){
 if(state.legendRarityRegistered)return;
 const rarities=state.lists.rarity||[];
 if(!rarities.some(name=>norm(name)==='legende'))state.lists.rarity=ordered([...rarities,'Légende']);
 state.legendRarityRegistered=true;
}
let binderLifecycle;
function binderLifecycleClock(now=new Date()){
 return [journalDay(now),rpgPeriod('daily',now),masteryDay(now),questPeriod('weekly',now),questPeriod('monthly',now)].join('|');
}

function syncBinderLifecycle(){
 const clock=binderLifecycleClock();
 if(binderLifecycle?.binder===state&&binderLifecycle.snapshot===savedBinderState&&binderLifecycle.clock===clock&&!dailyQuestReady())return;
 if(checkBinderStorage())return;
 registerLegendRarity();
 migrateTcgIdentities();
 migrateSetRegistry();
 if(!state.prestigeReferences)prestigeReferenceSync(state);
 for(const card of state.cards){
  if(Array.isArray(card.colors)&&card.colors.includes('Crème'))card.colors=[...new Set(card.colors.map(color=>color==='Crème'?'Gris':color))];
 }
 publisherInit();
 illustratorInit();
 timeInit();
 journalInit();
 constellationSync();
 journalSyncEraEntries();
 seasonSync();
 prestigeBeforeRender();
 adventReleaseJournal();
 memorySync();
 migrateAchievementNames();
 companionSync();
 syncRpgState();
 passageMigrateSentiers();
 syncArtifacts();
 migrateAdventCollectorTitle();
 checkAchievements();
 questRefresh();
 if(state.rpg?.awake){
  rpgQuest('daily');
  rpgQuest('weekly');
  rpgQuest('monthly');
  regularizeTreasureQuestQuestions();
  rpgWeeklySync();
  rpgMonthlySync(null);
 }
 classProgressionSync();
 syncRpgRank();
 annualQuizBaseline();
 annualPlayerState();
 updateCapsule();
 binderLifecycle={binder:state,snapshot:savedBinderState,clock};
}

function render(){
 syncBinderLifecycle();
 renderBinderDestination();
}

function renderBinderDestination(){
 document.body.classList.toggle('mastery-adventure-page',page==='mastery-adventure');
 document.body.classList.toggle('passage-page',['passage','passage-trade','passage-archives','passage-trade-select','passage-archives-select','passage-dossier','passage-dossier-select','passage-table','passage-table-select','passage-sentiers','passage-sentiers-select'].includes(page));
 // A refresh of the current view can occur between the two frames.
 // Preserve the click unless a different route has superseded it.
 if(binderDestinationSource&&(binderDestinationSource.page!==page||binderDestinationSource.statsSection!==statsSection)){
  cancelBinderDestinationPresentation();
 }
 binderCommitRoute();
 if(page!=='collection'&&atlasCollectionScope)atlasRestoreCollectionPreferences();
 if(page!=='stats'||rpgSanctionActive('stats'))syncStatsTemporalHeader();
 if(page!=='journal')journalReleaseChronicleMotion();
 if(page!=='achievements')releaseAchievementHall();
 if(page!=='stats'||rpgSanctionActive('stats')){
  releaseStatsVisit();
  if(page!=='stats')statsSection='';
 }
 observeFinishShine();
 exBanner();
 ascensionGlobalBanner();
 renderCollectorTitle();
 syncRpgNavigation();passageDailyBadge();
 showBinder33Day();
 document.querySelectorAll('nav button').forEach(b=>{const current=b.dataset.page===(page==='shop-map'?'stats':['ascension-register','mastery-adventure','passage','passage-trade','passage-archives','passage-trade-select','passage-archives-select','passage-dossier','passage-dossier-select','passage-table','passage-table-select','passage-sentiers','passage-sentiers-select'].includes(page)?'player':page);b.classList.toggle('active',current);if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});if(ascensionUrgentNeedsPrompt()||state.rpg?.urgent?.kind!=='ascensionUrgent'&&['pending','quiz','passed','failed'].includes(state.rpg?.urgent?.status)&&!state.rpg.urgent.resultShown)queueMicrotask(rpgUrgentPrompt);if(['passage','passage-trade','passage-archives','passage-trade-select','passage-archives-select','passage-dossier','passage-dossier-select','passage-table','passage-table-select','passage-sentiers','passage-sentiers-select'].includes(page)){if(rpgSanctionScreen('player'))return;if(page==='passage')renderPassage();else if(page.endsWith('-select'))renderPassageSelection();else renderPassageGame();return;}if(page==='player'){if(rpgSanctionScreen('player'))return;renderPlayer();return}if(page==='mastery-adventure'){if(rpgSanctionScreen('player'))return;renderMasteryAdventure();return}if(page==='ascension-register'){if(rpgSanctionScreen('player'))return;renderAscensionRegister();return}if(state.rpg?.awake&&['collection','stats','journal'].includes(page)&&!rpgSanctionActive(page==='stats'?'stats':page)){rpgTrackVisit(page)}if(page!=='stats'&&page!=='journal')queueMicrotask(()=>{rpgPlaceFragment();if(page!=='collection'&&page!=='stats')questRenderAction()});if(page==='shop-map'){if(rpgSanctionScreen('stats'))return;renderShopMap();return}if(page==='journal'){if(rpgSanctionScreen('journal'))return;renderJournal();return}if(page==='achievements'){renderAchievements();return}if(page==='collection'){ const hunting=!!questSearchRequest(); $('#view').innerHTML=`<div class="row"><div><small>MA COLLECTION</small><h2>${state.cards.length} ${(state.cards.length)===1?'carte':'cartes'}</h2></div><button class="primary" id="add" ${rpgSanctionActive('add')?'disabled title="ACCÈS REFUSÉ : ajout de carte temporairement interdit"':''} aria-label="Poursuivre l’expédition : ajouter une carte"><svg class="expedition-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 13C6 13 4 8 7 5C9 3 11 4 12 5C14 2 19 4 19 8C19 11 16 13 12 13Z"/><path d="M7 5C7 9 11 11 15 9C18 7 15 4 12 5C9 6 11 9 13 8"/><path d="M12 13V22M12 18C8 18 5 16 5 14C9 14 12 16 12 18M12 20C16 20 19 17 19 15C15 15 12 18 12 20"/></svg><span>Poursuivre…</span></button></div><div class="collection-search"><input id="search" placeholder="Nom, référence…" value="${esc(hunting?'':query)}" ${hunting?'disabled':''}><button type="button" id="search-clear" aria-label="Effacer la recherche" ${!hunting&&query?"":"hidden"}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="row collection-sort"><select id="sort" ${hunting?'disabled':''}><option value="binder">Ordre Binder</option><option value="prestigeDesc">Prestige : décroissant</option><option value="prestigeAsc">Prestige : croissant</option><option value="yearAsc">Année : ancienne → récente</option><option value="yearDesc">Année : récente → ancienne</option>${['name','tcg','ref','rarity','set','lang','type'].map(k=>`<option value="${k}">${fields[k]}</option>`).join('')}</select><button id="filter" ${hunting?'disabled':''}>Filtres<span id="filter-dot" hidden aria-label="Filtres actifs"></span></button></div><div id="active-filter" class="active-filter"></div><div id="filters" class="hidden"><label for="prestige-min">Prestige minimum</label><input id="prestige-min" data-filter="prestigeMin" type="number" min="0" step="any" value="${esc(filters.prestigeMin||'')}"><label for="prestige-max">Prestige maximum</label><input id="prestige-max" data-filter="prestigeMax" type="number" min="0" step="any" value="${esc(filters.prestigeMax||'')}">${keys.map(k=>`<label>${fields[k]}</label><select data-filter="${k}">${select(k,filters[k])}</select>`).join('')}<label for="filter-condition">État de conservation</label><select id="filter-condition" data-filter="condition">${cardConditionOptions(filters.condition||'',true)}</select><label>Famille de raretés</label><select data-filter="rarityFamily"><option value="">Toutes</option>${rarityFamilies().map(f=>`<option value="${esc(f.id)}" ${filters.rarityFamily===f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select><label>Année de sortie</label><select data-filter="year"><option value="">Toutes</option>${[...years(state.cards),'unknown'].map(y=>`<option value="${y}" ${filters.year===String(y)?'selected':''}>${y==='unknown'?'Non renseignée':y}</option>`).join('')}</select><label>Origine</label><select data-filter="origin"><option value="">Toutes</option>${[['personal','L’Explorateur'],...originStatDefs].map(([k,label])=>`<option value="${k}" ${filters.origin===k?'selected':''}>${label}</option>`).join('')}</select><label>Contributeur</label><select data-filter="donor"><option value="">Tous</option>${donorNames().map(n=>`<option value="${esc(n)}" ${filters.donor===n?'selected':''}>${esc(n)}</option>`).join('')}</select><label>Vestiges du Passé</label><select data-filter="vestige"><option value="">Toutes</option><option value="yes" ${filters.vestige==='yes'?'selected':''}>Vestiges uniquement</option></select><label>Reliques légendaires</label><select data-filter="relic"><option value="">Toutes</option><option value="yes" ${filters.relic==='yes'?'selected':''}>Reliques uniquement</option></select><label>Couleur de la carte</label><select data-filter="color"><option value="">Toutes</option>${colorNames().map(n=>`<option ${filters.color===n?'selected':''} value="${esc(n)}">${esc(n)}</option>`).join('')}</select></div><div class="row" style="margin:16px 0 4px"><small id="range"></small></div><div id="pagination-top" class="binder-pagination"></div><div id="cards"></div><button type="button" id="add-next" hidden aria-label="Pour celle qui vient maintenant : ajouter une carte"><svg class="expedition-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 13C6 13 4 8 7 5C9 3 11 4 12 5C14 2 19 4 19 8C19 11 16 13 12 13Z"/><path d="M7 5C7 9 11 11 15 9C18 7 15 4 12 5C9 6 11 9 13 8"/><path d="M12 13V22M12 18C8 18 5 16 5 14C9 14 12 16 12 18M12 20C16 20 19 17 19 15C15 15 12 18 12 20"/></svg><span>Pour celle qui vient maintenant…</span></button><div id="pagination" class="binder-pagination"></div>`;$('#sort').value=hunting?'binder':sort;$('#add').disabled||=hunting;$('#sort').onchange=e=>{sort=e.target.value;currentPage=1;list()};$('#search').oninput=e=>{query=e.target.value;$('#search-clear').hidden=!query;currentPage=1;list()};$('#search-clear').onclick=()=>{const input=$('#search');input.value='';input.blur();input.dispatchEvent(new Event('input',{bubbles:true}));};$('#add').onclick=()=>edit();$('#add-next').onclick=()=>edit();$('#filter').onclick=()=>$('#filters').classList.toggle('hidden');document.querySelectorAll('[data-filter]').forEach(e=>e.onchange=()=>{filters[e.dataset.filter]=e.value;if(e.dataset.filter==='tcg'){const choices=$('[data-filter="set"]');choices.innerHTML=select('set',filters.set);if(!choices.value)delete filters.set}currentPage=1;list()});list()}else if(page==='stats'){if(rpgSanctionScreen('stats'))return;renderStats()}else settingsV2()}
function renderPagination(pages){
 const go=value=>{const n=Number(value);if(!Number.isInteger(n)||n<1||n>pages||n===currentPage){document.querySelectorAll('.binder-page-number').forEach(e=>e.value=currentPage);return;}const scroller=binderDocumentScroller();if(document.activeElement?.matches('.binder-page-number'))document.activeElement.blur();scroller.scrollTop=0;currentPage=n;list();scroller.scrollTop=0;requestAnimationFrame(()=>{if(page==='collection'&&currentPage===n){scroller.scrollTop=0;}});};
 for(const id of ['pagination-top','pagination']){const el=document.getElementById(id);el.hidden=pages<=1;el.innerHTML=pages<=1?'':`<button type="button" data-page-target="1" aria-label="Première page" ${currentPage===1?'disabled':''}>«</button><button type="button" data-page-target="${currentPage-1}" aria-label="Page précédente" ${currentPage===1?'disabled':''}>‹</button><form class="binder-page-form"><input class="binder-page-number" type="text" inputmode="numeric" enterkeyhint="go" pattern="[0-9]+" aria-label="Numéro de page" value="${currentPage}" style="width:${Math.max(2,String(pages).length)+1}ch"><small>/ ${pages}</small></form><button type="button" data-page-target="${currentPage+1}" aria-label="Page suivante" ${currentPage===pages?'disabled':''}>›</button><button type="button" data-page-target="${pages}" aria-label="Dernière page" ${currentPage===pages?'disabled':''}>»</button>`;if(pages<=1)continue;el.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.pageTarget));const form=el.querySelector('form'),input=form.querySelector('input');form.onsubmit=e=>{e.preventDefault();const value=input.value.trim();input.blur();go(value);};input.onfocus=()=>input.select();}
}
const collectionOriginIcons=new Map([
  ['trade','<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>'],
  ['trade_shop','<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>'],
  ['trade_nomad','<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>'],
  ['gift','<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8C3 8 7 0 12 8c5-8 9 0 0 0Z"/>'],
  ['purchase','<path d="M2 4h3l2.6 11h11.9l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>'],
  ['booster','<path d="m6 3 2 1 2-1 2 1 2-1 2 1 2-1v18l-2-1-2 1-2-1-2 1-2-1-2 1ZM6 7h12M6 17h12m-7-4 2-3m-1 4 2-3"/>'],
  ['bulk','<rect x="3" y="6" width="14" height="16" rx="2"/><path d="M7 3a2 2 0 0 1 2-1h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2"/>']
]);
function isTournamentBooster(card){
  return card?.origin==='booster'&&card.tournamentBooster===true;
}
function collectionOriginIcon(card){
  const icon=collectionOriginIcons.get(card.origin);
  if(!icon)return '';
  const tournament=isTournamentBooster(card);
  const label=tournament?'Booster gagné en tournoi':anonymousGift(card)?'Don anonyme':originLabels[card.origin]+(card.origin==='gift'?' par '+card.donor:card.origin==='trade_nomad'&&card.donor?' avec '+card.donor:'');
  const artwork=tournament
    ? `<g transform="translate(0 5) scale(.79)">${icon}</g><path d="M18 1c0 3.3 1.7 5 5 5-3.3 0-5 1.7-5 5 0-3.3-1.7-5-5-5 3.3 0 5-1.7 5-5Z" fill="currentColor" stroke="none"/>`
    : icon;
  return `<span class="binder-origin" title="${esc(label)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${esc(label)}">${artwork}</svg></span>`;
}
let collectionNavigationIds=[];
function collectionQuestEntry(card,positions,trioSizes,hidden){
 const trio=trioSizes.get(card.id);
 const vestige=card.vestige?`<span class="vestige-mark" title="Vestige du Passé" aria-label="Vestige du Passé">${statIconHourglass()}</span>`:'';
 return `<article data-id="${card.id}"><div class="collection-heading"><span class="card-title">
  ${hidden.has('color')?'':colorSquare(cardColors(card))}
  <strong>${hidden.has('name')?'Carte':esc(card.name)+cardDetailSuffix(card)}</strong>
  ${hidden.has('type')?'':firstEditionBadge(card)+finishBadge(card.type,card.id)}
  ${trio?trioMark(trio):''}${card.relic?'<span class="relic-mark" title="Relique légendaire">✦</span>':''}${vestige}
 </span><small class="binder-position">#${positions.get(card.id)}${collectionOriginIcon(card)}</small></div>
 <div class="collection-details"><div>${collectionCardMetadata(card,hidden)}</div>
  ${hidden.has('rarity')?'':`<span class="muted" title="${esc(rarityFull(card.rarity))}">${esc(rarityShort(card.rarity))}</span>`}
  ${hidden.has('lang')?'':`<span>${esc(flags(card.lang))}</span>`}<span class="muted">›</span>
 </div></article>`;
}
function list(){
const request=questSearchRequest();
const hidden=questSearchFields(request);
document.querySelector('.atlas-collection-context')?.remove();
if(atlasCollectionScope&&!request){
 $('#active-filter').insertAdjacentHTML('beforebegin',atlasCollectionBadge());
 $('#atlas-collection-back').onclick=()=>document.querySelector('nav [data-page="stats"]').click();
}
const [searchQuery,searchFilters,cardSort]=request?['',{},'binder']:[query,filters,sort];
const detail=request?null:prestigeDetailsFor();
const listPrestige=detail?card=>detail(card).total:null;
const trios=trioRows(state.cards).filter(row=>row.cards.length>=3);
const activeTrio=trios.find(row=>row.id===searchFilters.trio);
const trioSizes=new Map(trios.flatMap(row=>row.members.map(card=>[card.id,row.cards.length])));
const hasFilters=Object.values(searchFilters).some(Boolean);$('#filter-dot').hidden=!hasFilters;const active=$('#active-filter');if(active){active.innerHTML=Object.entries(searchFilters).filter(([k,v])=>v).map(([k,v])=>`<button type="button" data-clear-filter="${k}">${esc(k==='prestigeMin'?'Prestige ≥ '+v:k==='prestigeMax'?'Prestige ≤ '+v:k==='origin'?(v==='personal'?'L’Explorateur':originStatDefs.find(r=>r[0]===v)?.[1]||v):k==='set'?(setEntries().find(entry=>entry.id===v)?.name||v):k==='trio'?'Trio : '+(activeTrio?.cards[0].name||'Carte'):k==='condition'?'État : '+(cardConditionNames[v]||'Non renseigné'):k==='rarityFamily'?rarityLabel(v):k==='illustratorStatus'?illustratorCreditLabels[v]:k==='releaseMonth'?echoMonthLabel(v):k==='relic'?'Reliques légendaires':k==='vestige'?'Vestiges du Passé':k==='color'&&v==='Sans'?'Sans couleur':v)} ×</button>`).join('')+(hasFilters?'<button type="button" class="clear-all-filters" id="clear-all-filters">Tout effacer</button>':'');active.querySelectorAll('[data-clear-filter]').forEach(b=>b.onclick=()=>{const wasOpen=!$('#filters').classList.contains('hidden');delete filters[b.dataset.clearFilter];currentPage=1;render();if(wasOpen)$('#filters').classList.remove('hidden')});const clear=$('#clear-all-filters');if(clear)clear.onclick=()=>{const wasOpen=!$('#filters').classList.contains('hidden');filters={};currentPage=1;render();if(wasOpen)$('#filters').classList.remove('hidden')};}let positions=new Map(state.cards.map((c,i)=>[c.id,i+1]));let a=state.cards.filter(c=>(request||!atlasCollectionScope||atlasCollectionScope.ids.has(String(c.id)))&&(!searchFilters.prestigeMin||listPrestige(c)>=Number(searchFilters.prestigeMin))&&(!searchFilters.prestigeMax||listPrestige(c)<=Number(searchFilters.prestigeMax))&&([c.name,c.cardDetail,c.ref,c.tcg,...cardPublishers(c),...cardIllustrators(c)].some(v=>norm(v).includes(norm(searchQuery)))||referenceMatch('set',c.set,searchQuery,c.tcg))&&(!searchFilters.year||(searchFilters.year==='unknown'?!validYear(c.year):String(c.year)===searchFilters.year))&&(!searchFilters.condition||(searchFilters.condition==='unknown'?!cardCondition(c):cardCondition(c)===searchFilters.condition))&&keys.every(k=>!searchFilters[k]||(k==='publisher'?(searchFilters[k]==='__independent__'?!cardPublishers(c).length:cardPublishers(c).includes(searchFilters[k])):(k==='tcg'?tcgCanonical(c.tcg)===tcgCanonical(searchFilters[k]):k==='set'?setEditionKey(c.tcg,c.set)===searchFilters[k]:k==='illustrator'?cardIllustrators(c).includes(searchFilters[k]):c[k]===searchFilters[k])))&&(!searchFilters.setGroup||setGroupKey(c.tcg,c.set)===searchFilters.setGroup)&&(!searchFilters.shop||(renownEligible(c)&&norm(c.shop)===norm(searchFilters.shop)))&&(!searchFilters.releaseMonth||echoMonthMatches(c,searchFilters.releaseMonth))&&(!searchFilters.illustratorStatus||illustratorCreditStatus(c)===searchFilters.illustratorStatus)&&(!searchFilters.rarityFamily||rarityKey(c.rarity)===searchFilters.rarityFamily)&&(!searchFilters.origin||(searchFilters.origin==='personal'?personalOrigins.includes(c.origin):originStatKey(c)===searchFilters.origin))&&(!searchFilters.boosterChooser||(c.origin==='booster'&&c.boosterChooser===searchFilters.boosterChooser))&&(!searchFilters.donor||(c.origin==='gift'&&c.donor===searchFilters.donor))&&(!searchFilters.trio||activeTrio?.cards.includes(c))&&(!searchFilters.relic||c.relic===true)&&(!searchFilters.vestige||c.vestige===true)&&(!searchFilters.color||(searchFilters.color==='Sans'?!cardColors(c).length:cardColors(c).includes(searchFilters.color))));a.sort((a,b)=>cardSort==='prestigeAsc'?listPrestige(a)-listPrestige(b)||a.id-b.id:cardSort==='prestigeDesc'?listPrestige(b)-listPrestige(a)||a.id-b.id:cardSort==='binder'?positions.get(a.id)-positions.get(b.id):cardSort==='yearAsc'||cardSort==='yearDesc'?yearCompare(a,b,cardSort):String(a[cardSort]).localeCompare(String(b[cardSort]),'fr',{numeric:true,sensitivity:'base'})||a.id-b.id);collectionNavigationIds=a.map(c=>c.id);let total=a.length,pages=Math.max(1,Math.ceil(total/pageSize));currentPage=Math.min(Math.max(1,currentPage),pages);let start=(currentPage-1)*pageSize;$('#range').textContent=total?`Cartes ${start+1} à ${Math.min(start+pageSize,total)} sur ${total}`:'0 carte';renderPagination(pages);$('#add-next').hidden=!!request||!!atlasCollectionScope||!(cardSort==='binder'&&!hasFilters&&!norm(searchQuery)&&currentPage===pages);const visible=a.slice(start,start+pageSize),container=$('#cards');
const evidence=request?null:binderCardEvidence();
const jewels=request||!visible.length?null:binderCardJewels(atlasCollectionScope?.month);
container.innerHTML=visible.map(c=>request?collectionQuestEntry(c,positions,trioSizes,hidden):
 binderCardEntry(c,{position:positions.get(c.id),trio:trioSizes.get(c.id),evidence,jewel:jewels?.get(String(c.id)),prestige:detail(c)})).join('')||'<p class="muted">Aucune carte.</p>';
observeFinishShine(container);
const visibleById=new Map(visible.map(card=>[String(card.id),card]));
container.onclick=event=>{
 if(event.target.closest('.binder-card-format')){binderCardFormatInfo();return;}
 if(event.target.closest('a,[data-prestige-card]'))return;
 const article=event.target.closest('article[data-id]');
 if(!article||!container.contains(article))return;
 const card=visibleById.get(article.dataset.id);
 if(!card)return;
 if(request)questSearchCard(card,request);
 else edit(card,{},collectionNavigationIds);
};if(activeQuestAction&&page==='collection')questRenderAction()}
function bindCardColorCreation(drawColors,assist=null){
 const nameInput=$('#new-card-color-name');
 const hexInput=$('#new-card-color-hex');
 const status=$('#card-color-status');
 function showStatus(message,error=false){
  status.hidden=false;
  status.textContent=message;
  status.classList.toggle('danger',error);
 }
 function addColor(){
  const name=nameInput.value.trim(),key=norm(name),hex=hexInput.value;
  if(!key){showStatus('Indique un nom pour la couleur.',true);nameInput.focus();return}
  if(reservedCardColors.has(key)||(assist?Object.keys(scribePalette(assist)):colorNames()).some(color=>norm(color)===key)){
   showStatus('Ce nom de couleur est déjà utilisé.',true);
   nameInput.focus();
   return;
  }
  if(!cardColorHex.test(hex)){showStatus('Choisis une teinte valide.',true);return}
  if(assist){
   assist.staged.push({name,hex});
   nameInput.value='';
   drawColors();
   assist.refresh?.();scribeSaveDraft(assist);
   showStatus('« '+name+' » sera ajoutée à la palette lors de la validation de la carte.');
   return;
  }
  const previous=state.customCardColors;
  state.customCardColors=[...(Array.isArray(previous)?previous:[]),{name,hex}];
  try{save()}catch{
   if(previous===undefined)delete state.customCardColors;
   else state.customCardColors=previous;
   showStatus('La couleur n’a pas pu être enregistrée.',true);
   return;
  }
  nameInput.value='';
  drawColors();
  showStatus('« '+name+' » est disponible dans la palette.');
 }
 $('#add-card-color').onclick=addColor;
 nameInput.onkeydown=event=>{
  if(event.key!=='Enter'||event.isComposing)return;
  event.preventDefault();
  addColor();
 };
}

function edit(c,carry={},navigationIds=null,integrityIssues=null,assist=null){if(!c&&rpgSanctionActive('add')){rpgNotice('ACCÈS REFUSÉ','Le Système interdit temporairement l’ajout de cartes.');return}const initialExploration=c?null:exActive();const initialOrigin=c?.origin??(initialExploration?'purchase':'');const initialShop=c?.shop??initialExploration?.activeShop??'';let selected=assist?scribeInitialColors(assist):cardColors(c||carry),colorsEdited=false;let d=$('#editor');d.innerHTML=`<div class="row"><h2>${c?'Modifier':'Nouvelle carte'}</h2><button id="close">×</button></div>${c&&navigationIds?.includes(c.id)?`<div class="card-navigation"><button type="button" id="card-prev" aria-label="Carte précédente" ${navigationIds.indexOf(c.id)===0?'disabled':''}>‹</button><span>Carte ${navigationIds.indexOf(c.id)+1} sur ${navigationIds.length}</span><button type="button" id="card-next" aria-label="Carte suivante" ${navigationIds.indexOf(c.id)===navigationIds.length-1?'disabled':''}>›</button></div>`:''}<form id="form">${c?`<label>Exploration d’origine</label><select id="f-exploration"><option value="">Aucune</option>${exList().map(e=>`<option value="${e.id}" ${c.explorationId===e.id?'selected':''}>${esc(exTitle(e))}</option>`).join('')}</select>`:exActive()?`<p style="color:#ef4444">${esc(exTitle(exActive()))}</p>`:''}<label for="f-position">Position dans le binder</label><input id="f-position" type="number" inputmode="numeric" min="1" max="${state.cards.length+(c?0:1)}" step="1" required value="${c?state.cards.findIndex(y=>y.id===c.id)+1:state.cards.length+1}"><small>Les autres cartes se décalent automatiquement.</small>${['tcg','set','publisher','name','ref','rarity','type','lang','illustrator','notes'].map(k=>`<label for="f-${k}">${fields[k]}</label>${k==='name'?'<div class="card-name-field">':optionalCardLists.has(k)?'<div class="illustrator-field">':''}${k==='notes'?`<textarea id="f-${k}">${esc(c?.[k]||'')}</textarea>`:`<input id="f-${k}" autocomplete="off" ${k==='name'||k==='ref'?'required':''} value="${esc(c?.[k]??carry[k]??'')}">${k==='name'?`<label class="relic-check first-edition-option"><input id="f-first-edition" type="checkbox" ${c?.firstEdition===true?'checked':''} aria-label="Première édition"><span>1<sup>st</sup></span></label></div><label for="f-card-detail">Détail (facultatif)</label><input id="f-card-detail" value="${esc(c?.cardDetail||'')}">`:''}${k==='illustrator'?'<a id="illustrator-search" class="google-search" target="_blank" rel="noopener noreferrer" aria-label="Rechercher l’illustrateur sur Google (nouvel onglet)" title="Rechercher l’illustrateur sur Google"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></a>':''}${optionalCardLists.has(k)?`<button type="button" id="f-${k}-add" aria-label="Ajouter un deuxième ${fields[k].toLowerCase()}" aria-controls="f-${k}-secondary-wrap">+</button></div>`:''}${k==='illustrator'?`<label class="illustrator-uncredited-option"><input type="checkbox" id="f-illustrator-uncredited" ${c?.illustratorUncredited===true?'checked':''}> Aucun crédit indiqué</label>`:''}${keys.includes(k)?`<div class="choices" id="choices-${k}"></div>`:''}${optionalCardLists.has(k)?secondCreditField(k,fields[k].toLowerCase(),c?.[k+'Secondary']??carry[k+'Secondary']):''}${k==='publisher'?'<label class="illustrator-uncredited-option"><input type="checkbox" id="f-self-published" '+(c?.selfPublished===true?'checked':'')+'> Auto-édition</label>':''}${k==='ref'?'<div role="status"><div class="card-match" id="card-match" hidden><strong></strong><small></small></div></div>':''}`}`).join('')}<label for="f-year">Année de sortie (facultative)</label><input id="f-year" type="number" min="1800" max="9999" step="1" value="${esc(c?.year||'')}"><label for="f-month">Mois de sortie du set (facultatif)</label><select id="f-month"><option value="">Mois inconnu</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${Number(c?.month)===i+1?'selected':''}>${monthText(i+1)}</option>`).join('')}</select>${integrityIssues||c?.releaseDate||assist?.row.releaseDate||assist?.draft.fields?.['release-date']?'<label for="f-release-date">Date de sortie exacte (facultative)</label><input id="f-release-date" type="date" min="1800-01-01" max="9999-12-31" value="'+esc(c?.releaseDate||'')+'">':''}<label for="f-origin">Comment cette carte est-elle arrivée jusqu’à vous ?</label><select id="f-origin"><option value="">Non renseigné</option>${Object.entries(originLabels).map(([k,v])=>`<option value="${k}" ${initialOrigin===k?'selected':''}>${v}</option>`).join('')}</select><small id="trade-origin-hint" hidden></small><label id="anonymous-gift-wrap" class="relic-check" hidden><input type="checkbox" id="f-anonymous-gift" ${anonymousGift(c)?'checked':''}> Don anonyme</label><div id="donor-wrap" hidden><label for="f-donor">Offerte par</label><input id="f-donor" autocomplete="off" value="${esc(c?.donor||'')}"><div class="choices" id="donor-choices"></div></div><div id="chooser-wrap" ${c?.origin==='booster'?'':'hidden'}><label class="relic-check" style="color:#bbb"><input type="checkbox" id="f-tournament-booster" ${isTournamentBooster(c)?'checked':''}> Booster gagné en tournoi</label><label for="f-chooser">Qui a choisi le booster ?</label><input id="f-chooser" autocomplete="off" value="${esc(c?.boosterChooser||'')}" placeholder="Nom du compagnon (facultatif)"><div class="choices" id="chooser-choices"></div><small>Un compagnon a peut-être guidé le destin de cette découverte.</small></div><div id="shop-wrap" ${shopOrigins.includes(initialOrigin)?'':'hidden'}><label for="f-shop">Échoppe (facultatif)</label><input id="f-shop" autocomplete="off" value="${esc(initialShop)}" placeholder="Boutique ou vendeur"><div class="choices" id="shop-choices"></div></div>${initialExploration?'<button type="button" id="card-active-shop">Changer l’échoppe active</button>':''}<div id="arrival-note-wrap" hidden><label for="f-arrival-note">Raison de son arrivée dans l’Expédition (facultatif)</label><textarea id="f-arrival-note"></textarea></div><label>Couleur de la carte (2 maximum)</label><div id="cardColors" class="color-choices"></div><details class="settings-accordion settings-subaccordion"><summary>Ajouter une couleur</summary><div class="settings-body"><label for="new-card-color-name">Nom de la couleur</label><input id="new-card-color-name" type="text"><label for="new-card-color-hex">Teinte</label><input id="new-card-color-hex" type="color" value="#3b82f6"><button type="button" id="add-card-color">Ajouter à la palette</button><p id="card-color-status" role="status" hidden></p></div></details><label class="relic-check" style="color:#bbb"><input type="checkbox" id="f-tcc" ${c?.tcc===true?'checked':''}> TCC (carte de collection uniquement)</label><label class="relic-check" title="Carte possédée au moins 10 ans avant la création de Binder 33"><input type="checkbox" id="f-vestige" ${c?.vestige===true?'checked':''}> Vestige du Passé</label><small>Carte possédée au moins dix ans avant la création du Binder. Aucun objectif ni XP.</small><label class="relic-check"><input type="checkbox" id="f-relic" ${c?.relic?'checked':''}> Relique légendaire</label><div id="relic-story-wrap" ${c?.relic?'':'hidden'}><label for="f-relic-story">Histoire de la relique (facultatif)</label><textarea id="f-relic-story">${esc(c?.relicStory||'')}</textarea></div><p id="error" class="danger"></p><button class="primary" type="submit">Enregistrer</button> ${!c?'<button type="button" id="more">Enregistrer + autre</button>':'<button type="button" class="danger" id="delete">Supprimer</button>'}</form>`;const oversizeInput=document.createElement('label');oversizeInput.className='relic-check';oversizeInput.innerHTML='<input type="checkbox" id="f-oversize" '+(c?.oversize===true?'checked':'')+'> Oversize (4 poches)';$('#f-type').after(oversizeInput);
const conditionField=document.createElement('div');
conditionField.className='card-condition-field';
conditionField.innerHTML=`<label for="f-condition">État de conservation (facultatif)</label><select id="f-condition">${cardConditionOptions(cardCondition(c))}</select>`;
oversizeInput.after(conditionField);if(c&&state.cards.at(-1)!==c)oversizeInput.querySelector('input').disabled=true;if(assist)scribeFill(assist,d);$('#f-relic').onchange=()=>{$('#relic-story-wrap').hidden=!$('#f-relic').checked};const anonymousInput=$('#f-anonymous-gift');
function syncGiftFields(){
 const gift=$('#f-origin').value==='gift',trade=$('#f-origin').value==='trade_nomad';
 $('#anonymous-gift-wrap').hidden=!gift;
 $('#donor-wrap').hidden=!(trade||gift&&!anonymousInput.checked);
 $('#donor-wrap label').textContent=trade?'Compagnon associé à l’échange (facultatif)':'Offerte par';
 $('#f-donor').placeholder=trade?'Laisser vide pour un échange de passage':'';
 const comptoir=$('#f-origin').value==='trade_shop';
 $('#f-shop').required=comptoir;
 document.querySelector('label[for="f-shop"]').textContent=comptoir?'Échoppe':'Échoppe (facultatif)';
 const hint=$('#trade-origin-hint');hint.hidden=!(trade||comptoir);
 hint.textContent=comptoir?'Carte acquise avec un avoir obtenu en échange de cartes.':trade?'Carte obtenue en échange avec une personne. L’association à un compagnon est facultative.':'';
 $('#f-donor').disabled=$('#donor-wrap').hidden;
 if($('#f-donor').disabled)$('#donor-choices').replaceChildren();
 arrivalNoteVisibility();
}
anonymousInput.onchange=syncGiftFields;
$('#f-origin').onchange=()=>{syncGiftFields();$('#chooser-wrap').hidden=$('#f-origin').value!=='booster';$('#shop-wrap').hidden=!shopOrigins.includes($('#f-origin').value)};const shopInput=$('#f-shop'),shopChoices=$('#shop-choices');if(initialExploration)$('#card-active-shop').onclick=explorationChangeShop;function suggestShops(){shopChoices.innerHTML=shopNames().filter(n=>norm(n).includes(norm(shopInput.value))).map(n=>`<button type="button" data-name="${esc(n)}">${esc(n)}</button>`).join('');shopChoices.querySelectorAll('button').forEach(b=>b.onclick=()=>{shopInput.value=b.dataset.name;shopChoices.innerHTML=''})}shopInput.onfocus=suggestShops;shopInput.oninput=suggestShops;const donorInput=$('#f-donor'),donorChoices=$('#donor-choices');function suggestDonors(){donorChoices.innerHTML=donorNames().filter(n=>norm(n).includes(norm(donorInput.value))).map(n=>`<button type="button" data-name="${esc(n)}">${esc(n)}</button>`).join('');donorChoices.querySelectorAll('button').forEach(b=>b.onclick=()=>{donorInput.value=b.dataset.name;donorChoices.innerHTML=''})}donorInput.onfocus=suggestDonors;donorInput.oninput=suggestDonors;const chooserInput=$('#f-chooser'),chooserChoices=$('#chooser-choices');function suggestChoosers(){chooserChoices.innerHTML=donorNames().filter(n=>norm(n).includes(norm(chooserInput.value))).map(n=>`<button type="button" data-name="${esc(n)}">${esc(n)}</button>`).join('');chooserChoices.querySelectorAll('button').forEach(b=>b.onclick=()=>{chooserInput.value=b.dataset.name;chooserChoices.innerHTML=''})}chooserInput.onfocus=suggestChoosers;chooserInput.oninput=suggestChoosers;function arrivalNoteVisibility(){const origin=$('#f-origin').value,name=((origin==='gift'&&!anonymousInput.checked||origin==='trade_nomad')?donorInput.value:origin==='booster'?chooserInput.value:'').trim();$('#arrival-note-wrap').hidden=!name||state.journal.entries.some(e=>e.kind==='companion-arrival'&&norm(e.name)===norm(name));}$('#form').addEventListener('input',arrivalNoteVisibility);syncGiftFields();$('#form').addEventListener('change',arrivalNoteVisibility);$('#form').addEventListener('click',arrivalNoteVisibility);arrivalNoteVisibility();if(assist){$('#f-origin').onchange();$('#f-relic').onchange()}function drawColors(){let box=$('#cardColors');box.innerHTML=(assist?['Sans',...Object.keys(scribePalette(assist))]:colorNames()).map(n=>`<button type="button" data-color="${esc(n)}" aria-pressed="${n==='Sans'?!selected.length:selected.includes(n)}">${n==='Sans'?'<span class="card-color" style="display:grid;place-items:center">∅</span>':assist?'<span class="card-color" style="background:'+esc(scribePalette(assist)[n])+'"></span>':colorSquare([n])}${esc(n)}</button>`).join('');box.querySelectorAll('button').forEach(b=>b.onclick=()=>{let n=b.dataset.color;if(n==='Sans')selected=[];else if(selected.includes(n))selected=selected.filter(v=>v!==n);else if(selected.length<2)selected.push(n);else return;colorsEdited=true;drawColors()})}drawColors();bindCardColorCreation(drawColors,assist);if(!d.open)if(!d.open)d.showModal();$('#close').onclick=()=>d.close();[...keys,'illustrator-secondary','publisher-secondary'].forEach(field=>{const k=field.replace(/-secondary$/,'');let input=$('#f-'+field),box=$('#choices-'+field);function suggest(){let v=input.value;const tcg=cardReferenceValue('tcg',$('#f-tcg').value);const names=k==='set'?setNamesFor(tcg):options(k);box.innerHTML=names.filter(x=>referenceMatch(k,x,v,$('#f-tcg').value)).map(x=>`<button type="button" data-value="${esc(x)}">${esc(k==='set'?setDisplay($('#f-tcg').value,x):x)}</button>`).join('')+(v.trim()&&!(k==='set'?names.some(x=>norm(x)===norm(setInputValue(tcg,v))):names.some(x=>norm(x)===norm(v)||norm(resolveReference(k,v))===norm(x)))?`<small>Nouvelle valeur : ${esc(v)}</small>`:'');box.querySelectorAll('button').forEach(b=>b.onclick=()=>{input.value=b.dataset.value;box.innerHTML='';if(k==='tcg'||k==='set')suggestPublisher();if(['tcg','set','lang'].includes(k))suggestYear();if(field==='publisher')publisherManual=true})}input.onfocus=suggest;input.oninput=()=>{suggest();if(k==='tcg'||k==='set')suggestPublisher();if(['tcg','set','lang'].includes(k))suggestYear();if(field==='publisher')publisherManual=true}});bindCardMatchHint(c);
bindIllustratorSearch();
if(c&&page==='collection')d.querySelector('#form').insertAdjacentHTML('beforebegin',binderCardLocationDetails(c));
const selfPublishedInput=$('#f-self-published');
bindSecondCredit('illustrator',$('#f-illustrator-uncredited'));
bindSecondCredit('publisher',selfPublishedInput);
const releaseInput=$('#f-release-date');
if(releaseInput)releaseInput.onchange=()=>{
 const exact=releaseInput.value;
 if(!exact||!prestigeValidDate(exact))return;
 $('#f-year').value=exact.slice(0,4);
 $('#f-month').value=String(Number(exact.slice(5,7)));
};
if(c&&(integrityIssues?.some(issue=>issue.field==='acquisitionDate')||c.acquisitionDate)&&
 !binderAcquisitionChronology().find(row=>row.card===c)?.archive){
 $('#f-origin').labels[0].insertAdjacentHTML('beforebegin',
  '<label for="f-acquisition-date">Date d’acquisition vérifiée</label><input id="f-acquisition-date" type="date" min="1800-01-01" max="'+journalDay()+
  '" value="'+esc(c.acquisitionDate||'')+'"><small>Date consignée sur la fiche. Le Journal conserve la trace d’origine.</small>');
}
const acquisitionInput=$('#f-acquisition-date');
if(integrityIssues){
 $('#f-position').readOnly=true;
 $('#f-position').nextElementSibling.hidden=true;
 bindIntegrityEditor($('#form'),integrityIssues);
}
const setAcronymHint=document.createElement('small');
setAcronymHint.className='muted';
setAcronymHint.setAttribute('aria-live','polite');
$('#choices-set').after(setAcronymHint);
const acronymStatuses=setAcronymStatuses();
function updateSetAcronymHint(){
 const t=$('#f-tcg').value,name=$('#f-set').value;
 const world=tcgCanonical(t),entry=setEntry(t,name,true);
 let status=acronymStatuses.get(entry?.id);
 if(!entry&&world&&norm(name)){
  const matches=setEntries().filter(candidate=>tcgCanonical(candidate.tcg)===world&&
   norm(acronymStatuses.get(candidate.id)?.codes[0])===norm(name));
  if(matches.length===1)status=acronymStatuses.get(matches[0].id);
 }
 setAcronymHint.textContent=status?.conflict?'Acronyme à vérifier dans les Réglages':
  status?.status==='filled'?'Acronyme · '+status.codes[0]:
  status?.status==='absent'?'Absence d’acronyme déclarée':status?'Acronyme à renseigner':'';
 setAcronymHint.hidden=!status;
}
for(const field of ['set','tcg']){
 $('#f-'+field).addEventListener('input',updateSetAcronymHint);
 $('#choices-'+field).addEventListener('click',()=>queueMicrotask(updateSetAcronymHint));
}
updateSetAcronymHint();
const rarityInput=$('#f-rarity');const rarityHint=document.createElement('small');rarityHint.style.display='block';rarityInput.after(rarityHint);function updateRarityHint(){const v=rarityInput.value.trim();const full=rarityFull(v);rarityHint.textContent=full&&full!==v?'Nom affiché : '+full:'';}rarityInput.addEventListener('input',updateRarityHint);$('#choices-rarity').addEventListener('click',()=>updateRarityHint());updateRarityHint();let publisherManual=!!c||!!carry.publisher||!!assist;let lastPublisherSuggestion='';function suggestPublisher(){if(publisherManual||selfPublishedInput.checked)return;const el=$('#f-publisher');if(el.value&&el.value!==lastPublisherSuggestion)return;lastPublisherSuggestion=publisherSuggestion($('#f-tcg').value,setInputValue($('#f-tcg').value,$('#f-set').value));el.value=lastPublisherSuggestion;}selfPublishedInput.addEventListener('change',suggestPublisher);suggestPublisher();let yearManual=!!c||!!assist;function suggestYear(){if(!yearManual){$('#f-year').value=yearSuggestion($('#f-tcg').value,setInputValue($('#f-tcg').value,$('#f-set').value),$('#f-lang').value);$('#f-month').value=monthSuggestion($('#f-tcg').value,setInputValue($('#f-tcg').value,$('#f-set').value),$('#f-lang').value);}}$('#f-year').oninput=$('#f-month').onchange=()=>yearManual=true;suggestYear();
const nonConditionFormSnapshot=()=>JSON.stringify({
 fields:[...d.querySelectorAll('#form input,#form select,#form textarea')].filter(el=>el.id!=='f-condition').map(el=>[el.id,el.type==='checkbox'?el.checked:el.value]),colors:selected
});
const initialNonConditionForm=c?nonConditionFormSnapshot():null;
function commit(more){
 // A conservation-only correction can also be made on an incomplete legacy card.
 // Do not normalize its other fields, rewrite acquisitions or trigger a new acquisition.
 if(c&&!integrityIssues&&cardCondition(c)!==$('#f-condition').value&&nonConditionFormSnapshot()===initialNonConditionForm){
  if(checkBinderStorage()||!state.cards.includes(c)){ $('#error').textContent='La collection a changé. Rouvre la fiche.';return; }
  const corrected={...c};
  if(cardCondition({condition:$('#f-condition').value}))corrected.condition=$('#f-condition').value;
  else delete corrected.condition;
  state.cards=state.cards.map(card=>card===c?corrected:card);
  try{prestigeRefreshOpenCapsule();save(true,true)}catch{
   if(savedBinderState)state=JSON.parse(savedBinderState);
   binderLifecycle=null;invalidateSetIndex();invalidateStatsPeriods();journalDiscoveryKey='';treasureTrackingBinder=null;
   $('#error').textContent='L’état n’a pas été enregistré. Rouvre la fiche avant de réessayer.';return;
  }
  render();d.close();return;
 }
 if(assist&&!scribeSame(assist))return;if(!c&&!assist&&state.rpg?.awake){rpgQuest('daily');rpgQuest('weekly');rpgQuest('monthly')}if(!c&&rpgSanctionActive('add')){rpgNotice('ACCÈS REFUSÉ','Ajout de carte interdit pendant la sanction.');return}let position=Number($('#f-position').value);if(!Number.isInteger(position)||position<1||position>state.cards.length+(c?0:1)){$('#error').textContent='Position invalide.';return}let y=$('#f-year').value;if(y&&!validYear(y)){$('#error').textContent='Année invalide.';return}let m=$('#f-month').value;if(m&&!validMonth(m)){$('#error').textContent='Mois invalide.';return}if(m&&!y){$('#error').textContent='Renseigne une année avant le mois.';return}
const exact=releaseInput?.value;
if(exact&&(!prestigeValidDate(exact)||!validYear(exact.slice(0,4))||y&&exact.slice(0,4)!==y||m&&Number(exact.slice(5,7))!==Number(m))){
 $('#error').textContent='La date de sortie exacte doit correspondre à l’année et au mois indiqués.';
 return;
}
let x={...c,year:y,month:m,firstEdition:$('#f-first-edition').checked,cardDetail:$('#f-card-detail').value.trim(),id:c?.id??state.nextId,colors:[...selected],origin:$('#f-origin').value,shop:shopOrigins.includes($('#f-origin').value)?(shopNames().find(n=>norm(n)===norm(shopInput.value.trim()))||shopInput.value.trim()):'',donor:'',boosterChooser:'',tournamentBooster:$('#f-origin').value==='booster'&&$('#f-tournament-booster').checked,tcc:$('#f-tcc').checked,vestige:$('#f-vestige').checked,relic:$('#f-relic').checked,relicStory:$('#f-relic').checked?$('#f-relic-story').value.trim():''};
if($('#f-oversize').checked)x.oversize=true;else delete x.oversize;
if(cardCondition({condition:$('#f-condition').value}))x.condition=$('#f-condition').value;else delete x.condition;
const physicalError=constellationValidatePosition(state.cards,x,position,c);if(physicalError){$('#error').textContent=physicalError;return;}
if(selfPublishedInput.checked)x.selfPublished=true;
else delete x.selfPublished;
if(releaseInput){
 if(exact)x.releaseDate=exact;
 else delete x.releaseDate;
}
if(acquisitionInput){
 const date=acquisitionInput.value;
 if(date){
  if(date.length!==10||!prestigeValidDate(date)||!validYear(date.slice(0,4))||date>journalDay()){
   $('#error').textContent='La date d’acquisition vérifiée est invalide.';
   return;
  }
  x.acquisitionDate=date;
 }else delete x.acquisitionDate;
}
if(integrityIssues&&!colorsEdited){
 if(Object.hasOwn(c,'colors'))x.colors=c.colors;
 else delete x.colors;
}
if(x.origin==='trade_shop'&&!x.shop){$('#error').textContent='Indiquez le nom de l’échoppe pour ce Trade de comptoir.';return;}
if(x.origin==='trade_nomad'){const n=donorInput.value.trim();if(n&&reservedCompanion(n)){$('#error').textContent='Indiquez un compagnon ou laissez ce champ vide.';return;}x.donor=donorNames().find(v=>norm(v)===norm(n))||n;}
if(x.origin==='gift'&&!anonymousInput.checked){
 const n=donorInput.value.trim(),existing=donorNames().find(v=>norm(v)===norm(n));
 if(!n||(!existing&&reservedCompanion(n))){
  $('#error').textContent='Sélectionnez un compagnon ou cochez « Don anonyme ».';
  return;
 }
 x.donor=existing||n;
}if(x.origin==='booster'){let n=chooserInput.value.trim();const existing=donorNames().find(v=>norm(v)===norm(n));if(!existing&&reservedCompanion(n)){$('#error').textContent='Indiquez le nom d’un compagnon.';return}x.boosterChooser=existing||n;}Object.keys(fields).forEach(k=>x[k]=$('#f-'+k).value.trim());x.illustratorUncredited=$('#f-illustrator-uncredited').checked;x.illustratorSecondary=$('#f-illustrator-secondary').value.trim();x.publisherSecondary=$('#f-publisher-secondary').value.trim();if(!x.name||!x.ref||keys.some(k=>!optionalCardLists.has(k)&&!x[k])){$('#error').textContent='Renseigne tous les champs sauf Éditeur, Illustrateur et Notes.';return}keys.forEach(k=>{if(k!=='publisher'||!x.selfPublished)x[k]=cardReferenceValue(k,x[k],x.tcg)});setCardIllustrators(x,cardIllustrators(x).map(name=>cardReferenceValue('illustrator',name,x.tcg)));if(!x.selfPublished)setCardCredits(x,'publisher',cardPublishers(x).map(name=>cardReferenceValue('publisher',name,x.tcg)));let dup=duplicate(x);if(dup){$('#error').textContent='Cette carte est déjà dans ton Binder : '+dup.name;if(assist)assist.skip.hidden=false;return}if(assist&&!scribeConfirm(assist,x))return;if(assist&&state.rpg?.awake){rpgQuest('daily');rpgQuest('weekly');rpgQuest('monthly')}if(c?.integrityUnavailable)retainIntegrityDeclarations(c,x);const priorPrestige=c?null:prestigeAcquisitionState(x);let prestigeNotices=[];const masteryAtAcquisition=!c&&classMasteryInProgress();const acquiredAt=treasureBeginOperation(c?'edit':'acquisition',x,c);registerTcg(x.tcg);const possibleFamily=!c&&!setEntry(x.tcg,x.set)?setFamilySuggestion(x.tcg,x.set):null;if(possibleFamily&&confirm('Le set « '+x.set+' » semble correspondre à « '+possibleFamily.name+' ».\nLe rattacher à ce regroupement ?')){if(scribeFamilyCompatible(assist,possibleFamily,x.tcg))possibleFamily.members.push(x.set)}registerSet(x.tcg,x.set);if(assist)scribeApplyReference(assist,x);keys.forEach(k=>{if((k!=='publisher'||!x.selfPublished)&&x[k]&&!state.lists[k].includes(x[k]))state.lists[k].push(x[k])});for(const field of optionalCardLists){const credit=x[field+'Secondary'];if((field!=='publisher'||!x.selfPublished)&&credit&&!state.lists[field].includes(credit))state.lists[field].push(credit);}if(x.shop){state.shopNames=shopNames();if(!state.shopNames.some(n=>norm(n)===norm(x.shop)))state.shopNames.push(x.shop)}if(x.donor){state.donorNames=donorNames();if(!state.donorNames.includes(x.donor))state.donorNames.push(x.donor)}const priorTrio=!c?trioRows(state.cards):[], priorOccupancy=!c?binderOccupancy(state.cards):null;let ultimate=false;if(c){x.explorationId=Number($('#f-exploration').value)||null;state.cards=state.cards.filter(y=>y.id!==c.id);}else state.nextId++;state.cards.splice(position-1,0,x);if(!c){const after=trioRows(state.cards).find(row=>row.cards.includes(x));ultimate=after?.cards.length===4&&priorTrio.some(row=>row.cards.length===3&&row.cards.every(card=>after.cards.includes(card)));syncTrioMembership()}if(yearManual)learnReleaseDate(x);if(!c){const ex=exActive();if(ex)x.explorationId=ex.id;}if(!c){
 if(isBinder33Day(acquiredAt))x.binder33Xp=true;
 classMasteryAcquired(x);
 journalAcquisition(x,acquiredAt);
 ascensionEvent('acquire',{id:'card:'+String(x.id),eligible:true,attributes:x},acquiredAt.getTime(),false);
 prestigeNotices=prestigeAcquired(x,acquiredAt,priorPrestige);
}if(x.vestige&&!c?.vestige){journalInit();journalAdd('vestige',{cardId:x.id,name:x.name,ref:x.ref,tcg:x.tcg});}else if(c?.vestige&&!x.vestige){state.journal.entries=state.journal.entries.filter(e=>!(e.kind==='vestige'&&e.cardId===x.id));}if(c)for(const e of state.journal.entries)if(e.kind==='acquisitions')for(const j of e.cards||[])if(j.id===x.id){j.explorationId=x.explorationId??null;j.boosterChooser=x.boosterChooser;if(c.origin!==x.origin||norm(c.donor)!==norm(x.donor)){j.origin=x.origin;j.donor=x.donor}};if(x.boosterChooser){state.donorNames=donorNames();}companionArrivalSync();const arrivalName=companionArrivalName(x),arrivalNote=$('#f-arrival-note').value.trim();if(arrivalName&&arrivalNote&&!$('#arrival-note-wrap').hidden){const arrival=state.journal.entries.find(e=>e.kind==='companion-arrival'&&norm(e.name)===norm(arrivalName));if(arrival&&!arrival.note)arrival.note=arrivalNote;}state.binderOrderVersion=1;
const celestialOperation=!c&&position===state.cards.length?{id:String(x.id),rows:new Map()}:null;
try{if(assist)scribeMarkSaved(assist);constellationAcquisition=celestialOperation;if(c&&(cardCondition(c)!==cardCondition(x)||c.oversize!==x.oversize))prestigeRefreshOpenCapsule();save()}catch(error){
 constellationAcquisition=null;
 state=JSON.parse(savedBinderState);
 invalidateSetIndex();
 invalidateStatsPeriods();
 journalDiscoveryKey='';
 treasureTrackingBinder=null;
  if(assist&&!scribeSame(assist)){d.close();render();scribeSchedule(true);return;}
 $('#error').textContent=checkBinderStorage()
  ?'La collection a changé dans un autre onglet. Fermez la fiche et chargez la dernière sauvegarde avant de réessayer.'
  :'La carte n’a pas été enregistrée. Libérez de l’espace ou exportez une sauvegarde avant de réessayer.';
 return;
}
constellationAcquisition=null;
if(prestigeNotices.length)queueAchievementNotices(prestigeNotices);if(!c)queueMicrotask(achievementNoticeVisibility);
const physicalMilestone=!c?binderMilestone(priorOccupancy,binderOccupancy(state.cards),memoryLocation(state.cards.length).binder):null;if(!c)archivePending++;if(state.rpg?.awake){rpgWeeklySync();rpgMonthlySync(null)}render();if(more)edit(null,{...Object.fromEntries(keys.filter(k=>!optionalCardLists.has(k)).map(k=>[k,x[k]])),colors:x.colors});else d.close();if(!c){archiveAnimation(ultimate,masteryAtAcquisition);playBinderCelebration(physicalMilestone);if(celestialOperation)constellationNotify([...celestialOperation.rows.values()])}if(assist)scribeSchedule(true)}$('#form').onsubmit=e=>{e.preventDefault();if(!assist){commit(false);return}if(assist.busy||!scribeSame(assist)||!scribeSaveDraft(assist))return;assist.busy=true;try{commit(false)}catch(error){scribeRecover(assist,d,error)}finally{assist.busy=false}};if(c&&navigationIds?.includes(c.id)){const snapshot=()=>JSON.stringify({fields:[...d.querySelectorAll('#form input,#form select,#form textarea')].map(el=>[el.id,el.type==='checkbox'?el.checked:el.value]),colors:selected});const initial=snapshot();const move=delta=>{const i=navigationIds.indexOf(c.id),next=state.cards.find(card=>card.id===navigationIds[i+delta]);if(!next)return;const proceed=()=>{edit(next,{},navigationIds);d.scrollTop=0};if(snapshot()===initial){proceed();return}if(confirm('Des modifications ne sont pas enregistrées.\nOK : enregistrer avant de changer de carte.\nAnnuler : autres options.')){d.querySelector('#form').requestSubmit();if(!d.open)proceed();return}if(confirm('Ignorer les modifications et passer à la carte suivante ?\nOK : ignorer.\nAnnuler : rester sur cette carte.'))proceed()};const prev=d.querySelector('#card-prev'),next=d.querySelector('#card-next');if(prev)prev.onclick=()=>move(-1);if(next)next.onclick=()=>move(1)};if(c)$('#form').prepend(document.createRange().createContextualFragment(prestigeBadge(c)));if(c)$('#delete').onclick=()=>{let q=$('#deleteConfirm');q.innerHTML=`<h2 id="deleteTitle">Supprimer cette carte ?</h2><p>${esc(c.name)}</p><small>${esc(c.ref)} · ${esc(c.tcg)}</small><p>Cette action est définitive. Tes exploits déjà débloqués seront conservés.</p><div class="delete-actions"><button id="cancelDelete" autofocus>Annuler</button><button id="confirmDelete" class="confirm-danger">Supprimer</button></div>`;q.showModal();$('#cancelDelete').onclick=()=>q.close();$('#confirmDelete').onclick=()=>{treasureBeginOperation('correction');state.cards=state.cards.filter(x=>x.id!==c.id);save();q.close();d.close();render()}};else if(assist){scribeBindEditor(assist,d,()=>selected);$('#more').disabled=true;}else $('#more').onclick=()=>commit(true)}
function updateCapsule(quietProgression=false, preserveArchives=false){
 const month=journalDay().slice(0,7);
 state.capsules ||= {};
 if(state.capsules[month]?.discoveries?.sealed){save(quietProgression,preserveArchives);return}
 const rarity=Object.create(null);
 for(const card of state.cards) if(card.rarity){
  const name=rarityLabel(rarityKey(card.rarity));
  rarity[name]=(rarity[name]||0)+1;
 }
 const colors=colorDistribution(state.cards);
 const palette=cardPalette();
 const occupancy=binderOccupancy(state.cards);
 const fullPages=[...occupancy.keys()].reduce((total,binder)=>total+binderProgress(occupancy,binder).fullPages,0);
 const previous=state.capsules[month];
 const discoveries=previous?.discoveries;
 const content={
  ...(discoveries?{discoveries}:{}),month,cards:state.cards.length,fullPages,tcg:tcgCounts(state.cards),
  sets:statFieldRows(state.cards,'set').length,publisherCount:publisherRows(state.cards).length,
  rarity:Object.entries(rarity),colors,colorPalette:Object.fromEntries(colors.filter(([name])=>name!=='Sans').map(([name])=>[name,palette[name]])),
  donors:contributorCounts(),companionsRoute:companionRouteCapsule(),treasures:treasureCapsule(),constellations:constellationCapsuleFacts(month),artisans:artisanCapsule(),timeEchoes:echoCapsule(),chronicles:chronicleCapsule(),earned:state.achievements.length,title:collectorTitles[state.collectorTitle]||'',
  prestige:{...prestigeSnapshot(state.cards),monthlyJewel:prestigeMonthlyJewel(month)},
  languages:statFieldRows(state.cards,'lang'),
  types:statFieldRows(state.cards,'type'),origins:originRows(state.cards).filter(row=>row.n).map(row=>[row.label,row.n])
 };
 // Keep the original timestamp when the monthly snapshot has the same content.
 if(previous){
  const {at,...recorded}=previous;
  if(JSON.stringify(recorded)!==JSON.stringify(content)&&!discoveries?.sealed)state.capsules[month]={...content,at:new Date().toISOString()};
 }else state.capsules[month]={...content,at:new Date().toISOString()};
 save(quietProgression,preserveArchives);
}
function journalCapsules(){
 return Object.values(state.capsules||{}).filter(c=>/^\d{4}-(0[1-9]|1[0-2])$/.test(c?.month)).sort((a,b)=>b.month.localeCompare(a.month));
}
function donorSettings(){return `<section class="section"><h3>Compagnons</h3><select id="old-donor">${donorNames().map(n=>`<option>${esc(n)}</option>`).join('')}</select><label>Nouveau nom ou valeur à fusionner</label><input id="new-donor" value="${esc(donorNames()[0]||'')}"><label>Fusionner vers un compagnon existant</label><select id="target-donor"><option value="">Choisir une destination</option>${donorNames().map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select><div class="row"><button id="merge-donor">Renommer / fusionner</button><button id="remove-donor">Supprimer</button></div></section>`}
// Confort de renommage : le nom existant est prêt à corriger.
document.addEventListener('focusin',e=>{if(e.target.matches('#tcg-v2-rename,#sv-name,#rv-rename,#tv-name,#lv-name,#pv-name,#iv-name,#cv-name,#shop-name,#new-donor'))e.target.select()},true);
document.addEventListener('change',e=>{if(e.target.id==='old-donor'){const field=document.getElementById('new-donor');if(field)field.value=e.target.value}},true);
const settingsOpen=new Set();function settingsAccordion(label,id,nodes){const d=document.createElement('details');d.className='settings-accordion';d.open=settingsOpen.has(id);const h=document.createElement('summary');h.textContent=label;d.append(h);const body=document.createElement('div');body.className='settings-body';d.append(body);nodes.forEach(n=>body.append(n));d.addEventListener('toggle',()=>{if(d.open)settingsOpen.add(id);else settingsOpen.delete(id)});return d}function organizeSettings(){const v=$('#view'),nodes=[...v.children],title=nodes[1],exp=nodes[2],imp=nodes[3],heading=nodes[4],sections=nodes.slice(5),byKey={};title.querySelector('h3')?.remove();heading.remove();keys.forEach((k,i)=>{byKey[k]=sections[i];byKey[k]?.querySelector('h3')?.remove()});const donor=sections[keys.length];donor?.querySelector('h3')?.remove();const panel=(name,id,items)=>settingsAccordion(name,id,items.filter(Boolean));const panes={tcg:panel('1. TCG','tcg',[byKey.tcg]),set:panel('2. Sets','set',[byKey.set]),rarity:panel('3. Raretés','rarity',[byKey.rarity]),type:panel('4. Types','type',[byKey.type]),lang:panel('5. Langues','lang',[byKey.lang]),illustrator:panel('6. Illustrateurs','illustrator',[byKey.illustrator]),donor:panel('7. Compagnons','donor',[donor]),progress:panel('8. Progression','progress',[title]),publisher:panel('9. Éditeurs','publisher',[byKey.publisher]),backup:panel('10. Sauvegarde et maintenance','backup',[exp,imp])};const audit=document.createElement('section');audit.innerHTML='<button id="auditAchievements">Vérifier les exploits</button>';panes.progress.querySelector('.settings-body').append(audit);v.append(...Object.values(panes));audit.querySelector('button').onclick=auditAchievements}
function organizeExtraSettings(){const v=$('#view'),mapping={'Liaisons de raretés':'3. Raretés','Éditeurs : associations':'1. TCG','Dates de sortie : associations':'2. Sets','Sets : abréviations':'2. Sets'};for(const node of [...v.children]){if(!node.matches?.('details.settings-accordion'))continue;const label=mapping[node.querySelector(':scope > summary')?.textContent];if(!label)continue;const parent=[...v.children].find(e=>e.querySelector(':scope > summary')?.textContent===label);parent?.querySelector('.settings-body')?.append(node)}}
function changeSettingsReference(buttonId, choiceId, value, merge, message, mutate, filterKeys=[], source){
 const button=$('#'+buttonId);
 if(button.disabled)return;
 button.disabled=true;
 try{
  if(!confirm(message))return;
  let previous;
  const previousSave=savedBinderState;
  const pane=button.closest('#view > details');
  const section=button.closest('details').querySelector(':scope > summary').textContent;
  try{
   if(checkBinderStorage())throw new Error('La collection a changé dans un autre onglet. Recharge la dernière sauvegarde.');
   previous=structuredClone(state);
   mutate();
   updateCapsule(true,true);
  }catch(error){
   if(savedBinderState===previousSave){
    if(previous)state=previous;
    invalidateSetIndex();
    invalidateStatsPeriods();
    console.error(error);
    alert('Modification impossible. '+(error.name==='QuotaExceededError'?'Le stockage local est plein.':error.message));
    return;
   }
   console.error(error);
  }
  for(const key of filterKeys)if(filters[key]===source)filters[key]=value;
  if(filterKeys.includes('rarity')&&filters.rarityFamily==='raw:'+source)filters.rarityFamily=rarityKey(value);
  try{
   settingsV2();
   const updatedPane=$('#'+pane.id);
   updatedPane.open=true;
   const choice=$('#'+choiceId);
   choice.value=value;
   choice.dispatchEvent(new Event('change'));
   const fold=[...updatedPane.querySelectorAll('details')].find(item=>item.querySelector(':scope > summary')?.textContent===section);
   if(fold)fold.open=true;
   if(choiceId==='shop-choice')exBanner();
  }catch(error){
   console.error(error);
   alert('Modification enregistrée. Recharge l’application pour actualiser les paramètres.');
   return;
  }
  alert(merge?'Fusion enregistrée.':'Renommage enregistré.');
 }finally{
  button.disabled=false;
 }
}
function settingsRenameCollision(key,names,source,target){
 if(names.some(name=>name!==source&&norm(name)===norm(target)))return true;
 return Object.keys(state.referenceAliases?.[key]||{}).some(alias=>
  norm(alias)===norm(target)&&resolveReference(key,alias)!==source);
}
function settingsV2(){
 const v=$('#view');
 v.innerHTML='<h2>Paramètres</h2><p class="muted">Nouvelle gestion des paramètres · reconstruction section par section.</p><details class="settings-accordion" id="tcg-v2"><summary>TCG</summary><div class="settings-body"><label for="tcg-v2-choice">Choisir un TCG</label><select id="tcg-v2-choice"></select><label for="tcg-v2-rename">Renommer</label><input id="tcg-v2-rename" placeholder="Nouveau nom du TCG"><button id="tcg-v2-rename-btn">Renommer</button><label for="tcg-v2-merge">Fusionner avec</label><select id="tcg-v2-merge"></select><button id="tcg-v2-merge-btn">Fusionner</button><h3>Alias connus</h3><div id="tcg-v2-aliases"></div><label for="tcg-v2-alias-input">Ajouter un alias</label><input id="tcg-v2-alias-input" placeholder="Nom alternatif"><button id="tcg-v2-alias-add">Ajouter</button></div></details>';
 const choice=$('#tcg-v2-choice'),merge=$('#tcg-v2-merge'),name=$('#tcg-v2-rename'),input=$('#tcg-v2-alias-input'),aliasBox=$('#tcg-v2-aliases');
 const names=()=>options('tcg');
 function seedAliases(tcg){return (typeof tcgSeed!=='undefined'?tcgSeed.games:[]).find(g=>norm(g.name)===norm(tcg))?.aliases||[]}
 function aliasEntries(tcg){
   const map=state.referenceAliases?.tcg||{};
   const hidden=state.hiddenTcgSeedAliases||{};
   const stored=Object.keys(map).filter(a=>resolveReference('tcg',a)===tcg&&norm(a)!==norm(tcg));
   const seed=seedAliases(tcg).filter(a=>!hidden[tcg]?.includes(a)&&!Object.keys(map).some(k=>norm(k)===norm(a)&&resolveReference('tcg',k)!==tcg));
   return [...new Set([...stored,...seed])].sort((a,b)=>a.localeCompare(b,'fr'));
 }
 function refresh(preferred){
   const current=preferred||choice.value;
   choice.innerHTML=names().map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');
   if(names().includes(current))choice.value=current;
   const tcg=choice.value;
   merge.innerHTML='<option value="">Choisir un autre TCG</option>'+names().filter(t=>t!==tcg).map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');
   name.value=tcg;input.value='';
   const aliases=aliasEntries(tcg);
   aliasBox.innerHTML=aliases.length?aliases.map((a,i)=>'<div class="row" style="align-items:center;justify-content:space-between;padding:6px 0"><span>'+esc(a)+'</span><button type="button" data-alias-remove="'+i+'" aria-label="Retirer l’alias '+esc(a)+'">×</button></div>').join(''):'<p class="muted">Aucun alias enregistré.</p>';
   aliasBox.querySelectorAll('[data-alias-remove]').forEach(b=>b.onclick=()=>{
     const alias=aliasEntries(choice.value)[Number(b.dataset.aliasRemove)];
     if(!alias||!confirm('Retirer l’alias « '+alias+' » ?'))return;
     delete referenceAliases('tcg')[alias];
     state.hiddenTcgSeedAliases=state.hiddenTcgSeedAliases||{};
     const hidden=state.hiddenTcgSeedAliases[choice.value]||[];
     state.hiddenTcgSeedAliases[choice.value]=[...new Set([...hidden,alias])];
     save();refresh(choice.value);
   });
 }
 choice.onchange=()=>refresh(choice.value);
 function change(destination,isMerge){
   const source=choice.value;
   destination=destination.trim();
   if(!source||!destination||source===destination){alert('Choisis deux noms différents.');return}
   const existing=isMerge?names().find(t=>t===destination):names().find(t=>t!==source&&norm(t)===norm(destination));
   if(isMerge&&(!existing||norm(existing)===norm(source))){alert('Choisis un TCG existant pour la fusion.');return}
   if(!isMerge&&existing){alert('Ce nom existe déjà. Utilise Fusionner.');return}
   if(!isMerge&&((savedTcgId(destination)&&savedTcgId(destination)!==tcgCanonical(source))||Object.keys(state.referenceAliases?.tcg||{}).some(a=>norm(a)===norm(destination)&&tcgCanonical(resolveReference('tcg',a))!==tcgCanonical(source)))){alert('Ce nom est déjà utilisé comme alias.');return}
   const target=isMerge?existing:destination;
   const builtInTarget=builtInTcgIds.get(tcgKey(target));
   if(!isMerge&&builtInTarget&&builtInTarget!==tcgCanonical(source)){alert('Ce nom est associé à un autre TCG.');return}
   const sourceIdentity=tcgCanonical(source);
   const belongs=record=>tcgCanonical(resolveReference('tcg',record.tcg))===sourceIdentity;
   const count=state.cards.filter(belongs).length;
   const cards=state.cards.map(c=>belongs(c)?{...c,tcg:target}:c);
   if(isMerge){
     const seen=new Set();
     const sourceId=tcgCanonical(source),targetId=tcgCanonical(target);
     for(const c of state.cards){
       const id=tcgCanonical(c.tcg);
       if(id!==sourceId&&id!==targetId)continue;
       const signature=JSON.stringify([...['set','ref','lang','type'].map(k=>norm(c[k])),c.firstEdition===true]);
       if(seen.has(signature)){alert('Opération impossible : elle créerait des cartes en doublon.');return}
       seen.add(signature);
     }
   }
   if(isMerge&&setEntries().some(entry=>tcgCanonical(entry.tcg)===tcgCanonical(source)&&[entry.name,...entry.aliases].some(value=>setEntry(target,value,true)))){
     alert('Les deux TCG ont des sets ou alias homonymes. Renomme les sets concernés avant de fusionner ces TCG.');return;
   }
   changeSettingsReference(isMerge?'tcg-v2-merge-btn':'tcg-v2-rename-btn','tcg-v2-choice',target,isMerge,
    (isMerge?'Fusionner':'Renommer')+' « '+source+' » vers « '+target+' » ?\n'+count+' carte(s) seront modifiée(s).',()=>{
     const priorAliases=aliasEntries(source);
     const relatedRules=[...(state.setAbbreviations||[]),...(state.setFamilies||[]),...setEntries(),
      ...state.publisherRules,...state.yearRules].filter(belongs);
     const sourceId=registerTcg(source,tcgCanonical(source));
     const targetId=isMerge?registerTcg(target):sourceId;
     if(isMerge){
       prestigeReferenceMergeUniverses(state,sourceId,targetId);
       for(const label of Object.keys(state.tcgIdentities)){
         if(savedTcgId(label)===sourceId)registerTcg(label,targetId);
       }
     }
     if(state.sheetsExcludedTcgId===sourceId)state.sheetsExcludedTcgId=targetId;
     registerTcg(target,targetId);
     state.cards=cards;
     for(const rule of relatedRules)rule.tcg=target;
     rememberReference('tcg',source,target);
     const map=referenceAliases('tcg');
     for(const alias of priorAliases)if(norm(alias)!==norm(target))map[alias]=target;
     invalidateSetIndex();
     journalRenameTCG(source,target);
     state.lists.tcg=ordered([...new Set(names().map(t=>t===source?target:t))]);
     if(source!==target&&state.hiddenTcgSeedAliases?.[source]){state.hiddenTcgSeedAliases[target]=[...new Set([...(state.hiddenTcgSeedAliases[target]||[]),...state.hiddenTcgSeedAliases[source]])];delete state.hiddenTcgSeedAliases[source]}
   },['tcg'],source);
 }
 $('#tcg-v2-rename-btn').onclick=()=>change(name.value,false);
 $('#tcg-v2-merge-btn').onclick=()=>change(merge.value,true);
 $('#tcg-v2-alias-add').onclick=()=>{
   const tcg=choice.value,alias=input.value.trim();
   if(!tcg||!alias)return;
   if(names().some(n=>norm(n)===norm(alias))){alert('Ce nom existe déjà comme TCG.');return}
   if(Object.keys(state.referenceAliases?.tcg||{}).some(a=>norm(a)===norm(alias)&&resolveReference('tcg',a)!==tcg)){alert('Cet alias est déjà associé à un autre TCG.');return}
   referenceAliases('tcg')[alias]=tcg;
   state.hiddenTcgSeedAliases=state.hiddenTcgSeedAliases||{};
   state.hiddenTcgSeedAliases[tcg]=(state.hiddenTcgSeedAliases[tcg]||[]).filter(a=>norm(a)!==norm(alias));
   save();refresh(tcg);
 };
 refresh();bindSetsV2();organizeSettingsV2();bindRaritiesV2();bindTypesV2();bindCardColorSettings();bindLanguagesV2();bindPublishersV2();bindIllustratorsV2();bindCompanionsV2();bindShopsV2();scribePanel();bindBackupV2();bindProgressV2();bindBinderIntegrity(bindPrestigeSettings(v));
}

function bindSetsV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='sets-v2';
 pane.innerHTML='<summary>Sets</summary><div class="settings-body"><div class="row"><label for="sv-acronym-filter">Filtrer les sets</label><select id="sv-acronym-filter" style="width:auto;max-width:100%"><option value="all">Tous</option><option value="missing">À renseigner</option><option value="absent">Sans acronyme</option></select></div><label for="sv-set">Choisir un set</label><select id="sv-set" aria-describedby="sv-acronym-legend"></select><small class="muted" id="sv-acronym-legend">[?] À renseigner · [—] Pas d’acronyme</small><label>TCG lié</label><select id="sv-tcg"></select><button id="sv-tcg-save">Enregistrer le TCG</button><label for="sv-abbr">Acronyme</label><input id="sv-abbr" placeholder="Ex. OP18"><label class="relic-check"><input id="sv-no-acronym" type="checkbox"> Pas d’acronyme</label><small id="sv-abbr-conflict" class="muted" role="status" hidden></small><button id="sv-abbr-save">Enregistrer l’acronyme</button><label>Renommer</label><input id="sv-name" placeholder="Nouveau nom du set"><button id="sv-rename">Renommer</button><label>Fusionner avec</label><select id="sv-merge"></select><button id="sv-merge-save">Fusionner</button><h3>Regrouper</h3><p class="muted">Les noms restent distincts sur les cartes. Un regroupement compte pour un set dans les statistiques.</p><div id="sv-group-current"></div><div id="sv-group-choices"></div><button id="sv-group-add">+ Ajouter un set</button><label>Nom du regroupement</label><input id="sv-group-name" placeholder="Ex. OP18"><button id="sv-group-save">Enregistrer le regroupement</button><h3>Date de sortie</h3><label>Langue</label><select id="sv-lang"></select><label>Mois</label><select id="sv-month"></select><label>Année</label><input id="sv-year" type="number" min="1800" max="9999" placeholder="AAAA"><button id="sv-date-save">Enregistrer la date</button><h3>Éditeur associé</h3><label>Éditeur</label><select id="sv-publisher"></select><button id="sv-publisher-save">Enregistrer l’éditeur</button><h3>Alias connus</h3><div id="sv-aliases"></div><label>Ajouter un alias</label><input id="sv-alias-input" placeholder="Nom alternatif"><button id="sv-alias-add">Ajouter</button></div>';
 $('#view').append(pane);
 const create=document.createElement('section');create.className='section';create.innerHTML='<h3>Créer un regroupement à l’avance</h3><p class="muted">Prépare les noms du même set avant d’ajouter les cartes. Un seul set sera compté pour les succès.</p><label>TCG</label><select id="sv-create-tcg"></select><label for="sv-create-name">Nom du regroupement</label><input id="sv-create-name"><label for="sv-create-abbr">Acronyme (facultatif)</label><input id="sv-create-abbr" placeholder="Ex. OP18"><label class="relic-check"><input id="sv-create-no-acronym" type="checkbox"> Pas d’acronyme</label><div id="sv-create-members"></div><button id="sv-create-add">+ Ajouter un nom de set</button><p><button id="sv-create-save">Créer le regroupement</button></p>';pane.querySelector('.settings-body').prepend(create);
 const ce=id=>$('#sv-create-'+id);
 ce('no-acronym').onchange=()=>{ce('abbr').disabled=ce('no-acronym').checked};
 const standalone=document.createElement('section');
 standalone.innerHTML='<label for="sv-new-tcg">TCG du nouveau set</label><select id="sv-new-tcg"></select><label for="sv-new-name">Nom du nouveau set</label><input id="sv-new-name"><button id="sv-create-single" type="button">Créer le set</button>';
 const addTcg=standalone.querySelector('#sv-new-tcg');
 addTcg.innerHTML='<option value="">Choisir un TCG</option>'+options('tcg').map(t=>'<option>'+esc(t)+'</option>').join('');
 standalone.querySelector('button').onclick=()=>{
  const t=addTcg.value,name=standalone.querySelector('input').value.trim();
  if(!t||!name)return alert('Choisis un TCG et indique un nom de set.');
  if(setEntry(t,name,true))return alert('Ce nom existe déjà pour ce TCG.');
  const entry=registerSet(t,name);syncSetList();save();standalone.querySelector('input').value='';setSelect(entry.id);
 };
 pane.querySelector('.settings-body').append(standalone);
 ce('tcg').innerHTML=options('tcg').map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
 function addMember(){const row=document.createElement('div');row.className='row';row.innerHTML='<input class="sv-create-member" placeholder="Nom du set (FR, EN, JP…)" style="flex:1;min-width:0"><button type="button">×</button>';row.querySelector('button').onclick=()=>row.remove();ce('members').append(row)}
 addMember();addMember();ce('add').onclick=addMember;
 ce('save').onclick=()=>{
  const t=ce('tcg').value,label=ce('name').value.trim();
  const members=[...ce('members').querySelectorAll('input')].map(e=>resolveSetName(t,e.value.trim())).filter(Boolean);
  const families=state.setFamilies||[];
  if(!t||!label||members.length<2||new Set(members.map(norm)).size!==members.length){
   alert('Choisis un TCG, un nom et au moins deux noms de sets différents.');return;
  }
  if(families.some(f=>tcgCanonical(f.tcg)===tcgCanonical(t)&&(norm(f.name)===norm(label)||f.members.some(n=>members.some(member=>norm(n)===norm(member)))))){
   alert('Un regroupement ou un membre existe déjà pour ce TCG.');return;
  }
  const value=setAcronymEditorValue(ce('abbr'),ce('no-acronym'));
  if(!value)return;
  const inherited=combineSetAcronyms(t,members);
  if(inherited.conflict||inherited.abbr&&(value.absent||value.abbr&&norm(value.abbr)!==norm(inherited.abbr))||
     inherited.absent&&value.abbr){
   alert('Ces sets ont des indications d’acronyme incompatibles. Vérifie-les avant de les regrouper.');return;
  }
  if(!confirm('Créer le regroupement « '+label+' » avec '+members.length+' noms ?'))return;
  for(const name of members)registerSet(t,name);
  state.setFamilies=[...families,{id:'set:'+Date.now(),tcg:t,name:label,members}];
  syncSetAcronym(t,members,value.abbr||inherited.abbr,value.absent||inherited.absent);syncSetList();save();
  ce('name').value='';ce('abbr').value='';ce('no-acronym').checked=false;ce('abbr').disabled=false;ce('members').innerHTML='';addMember();addMember();
  setSelect(setEntry(t,members[0]).id);
 };
 const el=id=>$('#sv-'+id),entry=()=>setEntries().find(item=>item.id===el('set').value);
 const selected=()=>entry()?.name||'',tcg=()=>entry()?.tcg||'';
 const family=()=>setFamilyFor(tcg(),selected());
 const sameTCG=()=>setNamesFor(tcg());
 const aliasNames=()=>entry()?.aliases||[];
 let statuses;
 function setSelect(preferred=el('set').value){
  statuses=setAcronymStatuses();
  const choices=setChoices(preferred,'',statuses,el('acronym-filter').value);
  el('set').innerHTML=choices||'<option value="">Aucun set dans ce filtre</option>';
  el('set').disabled=!choices;
  el('set').dispatchEvent(new Event('change'));
 }
 pane.selectAcronymSet=id=>{el('acronym-filter').value='all';setSelect(id)};
 el('acronym-filter').onchange=()=>setSelect();
 el('no-acronym').onchange=()=>{el('abbr').disabled=el('no-acronym').checked};
 function drawGroup(count=1,chosen=[]){const available=sameTCG().filter(n=>n!==selected());el('group-choices').innerHTML=Array.from({length:count},(_,i)=>'<label>Set à regrouper '+(i+1)+'</label><select data-group-choice="'+i+'"><option value="">Choisir un set</option>'+available.map(n=>'<option value="'+esc(n)+'" '+(chosen[i]===n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>').join('')}
 function drawAliases(){const names=aliasNames();el('aliases').innerHTML=names.length?names.map((n,i)=>'<div class="row" style="justify-content:space-between;align-items:center;padding:5px 0"><span>'+esc(n)+'</span><button data-remove-set-alias="'+i+'">×</button></div>').join(''):'<p class="muted">Aucun alias enregistré.</p>';el('aliases').querySelectorAll('[data-remove-set-alias]').forEach(b=>b.onclick=()=>{const a=aliasNames()[Number(b.dataset.removeSetAlias)];if(!a||!confirm('Retirer cet alias ?'))return;entry().aliases=entry().aliases.filter(alias=>alias!==a);invalidateSetIndex();save();drawAliases()})}
 function showDate(){const rule=state.yearRules.find(r=>tcgCanonical(r.tcg)===tcgCanonical(tcg())&&norm(r.set)===norm(selected())&&norm(r.lang)===norm(el('lang').value));el('year').value=rule?.year||'';el('month').value=rule?.month||''}
 function show(){
  const name=selected();el('tcg').innerHTML='<option value="">Choisir un TCG</option>'+options('tcg').map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');el('tcg').value=tcgLabel(tcgCanonical(tcg()),tcg());
  const status=statuses.get(entry()?.id);
  el('abbr').value=setAbbr(tcg(),name)||status?.codes[0]||'';
  el('no-acronym').checked=status?.status==='absent';
  el('no-acronym').disabled=el('abbr-save').disabled=!tcg();
  el('abbr').disabled=!tcg()||el('no-acronym').checked;
  el('abbr-conflict').hidden=!status?.conflict;
  el('abbr-conflict').textContent=status?.conflict?'Indications contradictoires · '+
   [...status.codes,...(status.absent?['absence déclarée']:[])].join(' · '):'';
  el('name').value=name;
  el('merge').innerHTML='<option value="">Choisir un autre set du même TCG</option>'+sameTCG().filter(n=>n!==name).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  const f=family();el('group-current').innerHTML=f?'<p><strong>'+esc(f.name)+'</strong> : '+esc(f.members.join(' · '))+'</p><button id="sv-group-unlink">Délier ce regroupement</button>':'<p class="muted">Aucun regroupement.</p>';
  if(f)el('group-unlink').onclick=()=>{if(!confirm('Délier ce regroupement ? Aucune carte ne sera modifiée.')||!preserveSetFamilyAcronym(f))return;state.setFamilies=state.setFamilies.filter(x=>x!==f);save();show()};
  el('group-name').value=f?.name||'';
  drawGroup(Math.max(1,(f?.members.length||1)-1),f?.members.filter(n=>n!==name)||[]);
  el('lang').innerHTML='<option value="*">Toutes les langues</option>'+options('lang').map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('lang').value='*';showDate();
  el('publisher').innerHTML='<option value="">Utiliser celui du TCG</option>'+options('publisher').map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('publisher').value=state.publisherRules.find(r=>tcgCanonical(r.tcg)===tcgCanonical(tcg())&&norm(r.set)===norm(name))?.publisher||'';
  drawAliases();
 }
 el('set').onchange=show;
 el('tcg-save').onclick=()=>{
  const current=entry(),dest=el('tcg').value;
  if(!current||!dest||tcgCanonical(dest)===tcgCanonical(current.tcg))return;
  const {name,tcg:old}=current;
  if(family()){alert('Délie d’abord le regroupement existant.');return}
  if([name,...current.aliases].some(value=>setEntry(dest,value,true))){
   alert('Ce nom ou un alias est déjà utilisé par un set de ce TCG.');return;
  }
  const matches=c=>tcgCanonical(c.tcg)===tcgCanonical(old)&&norm(c.set)===norm(name);
  const affected=state.cards.filter(matches).length;
  if(!confirm('Associer « '+name+' » à « '+dest+' » ?\n'+affected+' carte(s) seront modifiée(s).'))return;
  state.cards=state.cards.map(card=>matches(card)?{...card,tcg:dest}:card);
  for(const rules of [state.setAbbreviations,state.yearRules,state.publisherRules]){
   for(const rule of rules||[])if(matches(rule))rule.tcg=dest;
  }
  current.tcg=dest;
  invalidateSetIndex();save(true);render();
 };
 el('abbr-save').onclick=()=>{
  const current=entry(),t=tcg();
  if(!current||!t)return;
  const value=setAcronymEditorValue(el('abbr'),el('no-acronym'));
  if(!value)return;
  const status=statuses.get(current.id);
  if(status.codes.length&&(!value.abbr||status.conflict)&&
     !confirm(value.abbr?'Remplacer les indications d’acronyme contradictoires par cet identifiant ?':
      'Supprimer l’acronyme existant pour cette extension et ses noms regroupés ?'))return;
  const members=family()?.members||[current.name];
  syncSetAcronym(t,members,value.abbr,value.absent);
  save();
  setSelect(current.id);
  $('#binder-integrity')?.refreshSetAcronyms?.();
 };
 function changeSet(dest,merge){
  const current=entry(),t=tcg(),src=selected();
  dest=dest.trim();
  if(!current||!t||!dest||src===dest)return alert('Choisis deux noms différents.');
  const target=setEntry(t,dest,true);
  if(merge&&(!target||target===current)){alert('Choisis un autre set du même TCG.');return}
  if(!merge&&target&&target!==current){alert('Ce nom existe déjà pour ce TCG. Utilise Fusionner.');return}
  if(merge)dest=target.name;
  const sourceFamily=family(),targetFamily=setFamilyFor(t,dest);
  const acronym=merge?combineSetAcronyms(t,[src,dest]):null;
  if(acronym?.conflict){alert('Les indications d’acronyme sont incompatibles. Vérifie-les avant la fusion.');return;}
  if(merge&&sourceFamily&&targetFamily&&sourceFamily!==targetFamily){alert('Les sets sont dans des regroupements distincts. Délie un regroupement avant de fusionner.');return}
  const belongs=record=>setEditionKey(record.tcg,record.set)===current.id;
  const affected=state.cards.filter(belongs);
  const proposed=state.cards.map(card=>belongs(card)?{...card,set:dest}:card);
  if(merge){
   const seen=new Set();
   for(const card of proposed.filter(card=>tcgCanonical(card.tcg)===tcgCanonical(t)&&norm(card.set)===norm(dest))){
    const key=JSON.stringify(['ref','lang','type'].map(k=>norm(card[k])).concat(card.firstEdition===true));
    if(seen.has(key)){alert('Opération impossible : doublon détecté.');return}
    seen.add(key);
   }
  }
  const retained=merge?target:current;
  changeSettingsReference(merge?'sv-merge-save':'sv-rename','sv-set',retained.id,merge,
   (merge?'Fusionner':'Renommer')+' « '+src+' » vers « '+dest+' » ?\n'+affected.length+' carte(s) seront modifiée(s).',()=>{
    state.cards=proposed;
    for(const rules of [state.setAbbreviations,state.yearRules,state.publisherRules]){
     for(const rule of [...(rules||[])]){
      if(!belongs(rule))continue;
      if(merge&&rules.some(other=>other!==rule&&tcgCanonical(other.tcg)===tcgCanonical(t)&&norm(other.set)===norm(dest)&&norm(other.lang)===norm(rule.lang))){
       rules.splice(rules.indexOf(rule),1);
      }else rule.set=dest;
     }
    }
    if(sourceFamily)sourceFamily.members=[...new Set(sourceFamily.members.map(n=>norm(n)===norm(src)?dest:n))];
    state.setFamilies=(state.setFamilies||[]).filter(f=>f.members.length>=2);
    retained.name=dest;
    retained.aliases=[...new Set([...retained.aliases,...current.aliases,src])].filter(alias=>norm(alias)!==norm(dest));
    if(merge)state.setRegistry=state.setRegistry.filter(item=>item!==current);
    invalidateSetIndex();
    if(acronym&&(acronym.abbr||acronym.absent))syncSetAcronym(t,setFamilyFor(t,dest)?.members||[dest],acronym.abbr,acronym.absent);
    syncSetList();
  },['set','setGroup'],current.id);
 }
 el('rename').onclick=()=>changeSet(el('name').value,false);
 el('merge-save').onclick=()=>changeSet(el('merge').value,true);
 el('group-add').onclick=()=>{const values=[...el('group-choices').querySelectorAll('select')].map(e=>e.value);drawGroup(values.length+1,values)};
 el('group-save').onclick=()=>{
  const name=selected(),t=tcg(),groupName=el('group-name').value.trim(),others=[...el('group-choices').querySelectorAll('select')].map(e=>e.value).filter(Boolean),members=[...new Set([name,...others])];
  if(!t||!setEntry(t,name)||!groupName||members.length<2){alert('Choisis un nom et au moins deux sets du même TCG.');return}
  if(members.some(n=>!setEntry(t,n))){alert('Tous les sets doivent appartenir au même TCG.');return}
  const previous=family(),conflict=(state.setFamilies||[]).find(f=>f!==previous&&tcgCanonical(f.tcg)===tcgCanonical(t)&&f.members.some(n=>members.some(member=>norm(n)===norm(member))));
  if(conflict){alert('Un set appartient déjà à un autre regroupement.');return}
  const acronym=combineSetAcronyms(t,members);
  if(acronym.conflict){alert('Les indications d’acronyme sont incompatibles. Vérifie-les avant de regrouper ces sets.');return;}
  if(previous&&!preserveSetFamilyAcronym(previous))return;
  state.setFamilies=(state.setFamilies||[]).filter(f=>f!==previous);
  state.setFamilies.push({id:previous?.id||'set:'+Date.now(),tcg:t,name:groupName,members});
  if(acronym.abbr||acronym.absent)syncSetAcronym(t,members,acronym.abbr,acronym.absent);
  save();setSelect();alert('Regroupement enregistré.');
 };
 el('month').innerHTML='<option value="">Mois inconnu</option>'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+monthText(i+1)+'</option>').join('');
 el('lang').onchange=showDate;
 el('date-save').onclick=()=>{const t=tcg(),name=selected(),lang=el('lang').value,year=el('year').value,month=el('month').value;if(!t||!setEntry(t,name)||!validYear(year)||month&&!validMonth(month)){alert('Choisis une année valide et enregistre le TCG lié.');return}state.yearRules=state.yearRules.filter(r=>!(tcgCanonical(r.tcg)===tcgCanonical(t)&&norm(r.set)===norm(name)&&r.lang===lang));state.yearRules.push({tcg:t,set:name,lang,year,month});save();alert('Date enregistrée. Les cartes existantes restent inchangées jusqu’à leur synchronisation.')};
 el('publisher-save').onclick=()=>{const t=tcg(),name=selected(),publisher=el('publisher').value;if(!t||!setEntry(t,name)){alert('Enregistre d’abord le TCG lié.');return}state.publisherRules=state.publisherRules.filter(r=>!(tcgCanonical(r.tcg)===tcgCanonical(t)&&norm(r.set)===norm(name)));if(publisher)state.publisherRules.push({tcg:t,set:name,publisher});save();alert('Éditeur associé enregistré.')};
 el('alias-add').onclick=()=>{
  const current=entry(),alias=el('alias-input').value.trim();
  if(!current?.tcg||!alias)return;
  if(setEntry(current.tcg,alias,true)){alert('Ce nom ou cet alias existe déjà pour ce TCG.');return}
  current.aliases.push(alias);invalidateSetIndex();el('alias-input').value='';save();drawAliases();
 };
 setSelect();
}


function bindRaritiesV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='rarities-v2';
 pane.innerHTML='<summary>Raretés</summary><div class="settings-body"><label for="rv-choice">Choisir une rareté</label><select id="rv-choice"></select><div id="rv-folds"></div></div>';
 $('#view').append(pane);
 const root=pane.querySelector('#rv-folds'),choice=pane.querySelector('#rv-choice');
 const sections=[
 ['Acronyme','<label for="rv-abbr">Acronyme affiché</label><input id="rv-abbr" placeholder="Ex. SR"><button id="rv-abbr-save">Enregistrer l’acronyme</button>'],
 ['Renommer','<label for="rv-rename">Nouveau nom</label><input id="rv-rename"><button id="rv-rename-save">Renommer</button>'],
 ['Fusionner','<p class="muted">Les cartes utilisant la rareté source seront réaffectées à la destination.</p><label for="rv-merge">Rareté de destination</label><select id="rv-merge"></select><button id="rv-merge-save">Fusionner</button>'],
 ['Regrouper les raretés','<p class="muted">Les cartes gardent leur rareté. Le regroupement compte pour une seule famille dans les statistiques et succès.</p><div id="rv-group-current"></div><label for="rv-group-name">Nom du regroupement</label><input id="rv-group-name" placeholder="Ex. Super Rare"><label for="rv-group-member">Ajouter une rareté existante</label><select id="rv-group-member"></select><button id="rv-group-add">Ajouter au regroupement</button><label for="rv-group-new">Ou créer une rareté dans ce regroupement</label><input id="rv-group-new" placeholder="Nouvelle rareté"><button id="rv-group-create">Créer et ajouter</button><button id="rv-group-unlink">Délier le regroupement</button>'],
 ['Modifier les regroupements','<p class="muted">Sélectionnez un regroupement pour voir et modifier ses raretés. La rareté native reste sur chaque carte.</p><label for="rv-family-choice">Regroupement</label><select id="rv-family-choice"></select><div id="rv-family-members"></div><label for="rv-family-add-choice">Ajouter une rareté existante</label><select id="rv-family-add-choice"></select><button type="button" id="rv-family-add">Ajouter la rareté</button><label for="rv-family-new">Ou créer une rareté</label><input id="rv-family-new" placeholder="Nom de la nouvelle rareté"><button type="button" id="rv-family-create">Créer et ajouter</button>'],
 ['Créer une rareté','<label for="rv-create">Nom de la nouvelle rareté</label><input id="rv-create"><label for="rv-create-abbr">Acronyme facultatif</label><input id="rv-create-abbr"><button id="rv-create-save">Créer la rareté</button>'],
 ['Alias connus','<div id="rv-aliases"></div><label for="rv-alias">Nouvel alias</label><input id="rv-alias"><button id="rv-alias-save">Ajouter cet alias</button>'],
 ['Supprimer une rareté','<p class="muted">Suppression autorisée uniquement si aucune carte ne possède cette rareté.</p><button id="rv-delete">Supprimer la rareté sélectionnée</button>']
 ];
 const bodies=new Map();
 for(const [title,html] of sections){const d=document.createElement('details');d.className='settings-accordion settings-subaccordion';const sum=document.createElement('summary');sum.textContent=title;d.append(sum);const body=document.createElement('div');body.className='settings-body';body.innerHTML=html;d.append(body);root.append(d);bodies.set(title,d)}
 const el=id=>pane.querySelector('#'+id),selected=()=>choice.value;
 const familyOf=rarityFamilyFor;
 const aliases=v=>Object.entries(state.referenceAliases?.rarity||{}).filter(([a])=>resolveReference('rarity',a)===v&&norm(a)!==norm(v)).map(([a])=>a);
 function redraw(preferred){
  const names=options('rarity'),current=preferred||selected();
  choice.innerHTML=names.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
  if(names.includes(current))choice.value=current;
  const v=selected(),family=familyOf(v);
  el('rv-abbr').value=state.rarityAliases?.[v]||'';
  el('rv-rename').value=v;
  el('rv-merge').innerHTML='<option value="">Choisir une destination</option>'+names.filter(n=>n!==v).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('rv-group-name').value=family?.name||'';
  el('rv-group-member').innerHTML='<option value="">Choisir une rareté</option>'+names.filter(n=>n!==v&&!familyOf(n)).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('rv-group-current').innerHTML=family?'<p><strong>'+esc(family.name)+'</strong></p>'+family.members.map(m=>'<div class="row" style="align-items:center;justify-content:space-between"><span>'+esc(m)+'</span><button type="button" data-rv-remove="'+esc(m)+'">Retirer</button></div>').join(''):'<p class="muted">Aucun regroupement pour cette rareté.</p>';
  el('rv-group-unlink').hidden=!family;
  el('rv-aliases').innerHTML=aliases(v).map(a=>'<div class="row" style="justify-content:space-between"><span>'+esc(a)+'</span><button type="button" data-rv-alias-remove="'+esc(a)+'">Retirer</button></div>').join('')||'<p class="muted">Aucun alias enregistré.</p>';
  pane.querySelectorAll('[data-rv-remove]').forEach(b=>b.onclick=()=>{const f=familyOf(v),member=b.dataset.rvRemove;if(!f||!confirm('Retirer « '+member+' » du regroupement ? Les cartes restent intactes.'))return;f.members=f.members.filter(n=>n!==member);if(f.prestigeReference===member)delete f.prestigeReference;state.rarityFamilies=rarityFamilies().filter(x=>x.members.length>=2);updateCapsule();redraw(v)});
  if(typeof redrawFamilies==='function')redrawFamilies();
  pane.querySelectorAll('[data-rv-alias-remove]').forEach(b=>b.onclick=()=>{delete referenceAliases('rarity')[b.dataset.rvAliasRemove];updateCapsule();redraw(v)});
 }
 function create(name,abbr){name=name.trim();if(!name)return alert('Saisis un nom de rareté.');if(options('rarity').some(n=>norm(n)===norm(name))||Object.keys(state.referenceAliases?.rarity||{}).some(n=>norm(n)===norm(name)))return alert('Cette rareté ou cet alias existe déjà.');state.lists.rarity=ordered([...options('rarity'),name]);if(abbr.trim()){state.rarityAliases=state.rarityAliases||{};state.rarityAliases[name]=abbr.trim()}return name}
 function join(name,isNew){
  const v=selected(),f=familyOf(v),label=(f?.name||el('rv-group-name').value.trim()),target=name.trim();
  if(!v||!target||!label)return alert('Choisis une rareté et renseigne le nom du regroupement.');
  if(target===v||f?.members.includes(target))return alert('Cette rareté appartient déjà au regroupement.');
  if(!isNew&&(!options('rarity').includes(target)||familyOf(target)))return alert('Choisis une rareté existante non regroupée.');
  if(isNew&&(options('rarity').some(n=>norm(n)===norm(target))||Object.keys(state.referenceAliases?.rarity||{}).some(n=>norm(n)===norm(target))))return alert('Cette rareté existe déjà.');
  if(rarityFamilies().some(g=>g!==f&&norm(g.name)===norm(label)))return alert('Ce nom de regroupement existe déjà.');
  if(!confirm((f?'Ajouter « '+target+' » au regroupement « '+label+' » ?':'Créer le regroupement « '+label+' » avec « '+v+' » et « '+target+' » ?')+'\nLes cartes resteront inchangées.'))return;
  if(isNew)create(target,'');
  if(f)f.members.push(target);else state.rarityFamilies=[...rarityFamilies(),{id:'family:'+Date.now(),name:label,members:[v,target]}];
  updateCapsule();redraw(v);
 }

 // Gestion directe des familles, sans passer par une rareté membre.
 const familyChoice=el('rv-family-choice');
 const currentFamily=()=>rarityFamilies().find(f=>f.id===familyChoice.value);
 function redrawFamilies(preferredId){
   const families=rarityFamilies(),chosen=preferredId||familyChoice.value;
   familyChoice.innerHTML='<option value="">Choisir un regroupement</option>'+families.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('');
   if(families.some(f=>f.id===chosen))familyChoice.value=chosen;
   const family=currentFamily(),members=el('rv-family-members'),available=options('rarity').filter(n=>!familyOf(n));
   members.innerHTML=family?'<p><strong>'+esc(family.name)+'</strong> · '+family.members.length+' rareté(s)</p>'+family.members.map(n=>'<div class="row" style="gap:8px;padding:7px 0;border-bottom:1px solid #333"><span style="overflow-wrap:anywhere;min-width:0">'+esc(n)+'</span><button type="button" data-family-remove="'+esc(n)+'">Retirer</button></div>').join(''):'<p class="muted">Choisissez un regroupement pour afficher ses raretés.</p>';
   el('rv-family-add-choice').innerHTML='<option value="">Choisir une rareté</option>'+available.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
   for(const id of ['rv-family-add-choice','rv-family-add','rv-family-new','rv-family-create'])el(id).disabled=!family;
   members.querySelectorAll('[data-family-remove]').forEach(b=>b.onclick=()=>{
     const f=currentFamily(),name=b.dataset.familyRemove;if(!f||!f.members.includes(name))return;
     const dissolves=f.members.length<=2;
     if(!confirm(dissolves?'Retirer « '+name+' » dissoudra le regroupement « '+f.name+' » (moins de deux raretés). Les cartes restent intactes. Continuer ?':'Retirer « '+name+' » du regroupement « '+f.name+' » ? Les cartes restent intactes.'))return;
     f.members=f.members.filter(n=>n!==name);
     if(f.prestigeReference===name)delete f.prestigeReference;
     if(f.members.length<2)state.rarityFamilies=rarityFamilies().filter(x=>x!==f);
     updateCapsule();redraw();redrawFamilies(f.members.length>=2?f.id:'');
   });
 }
 familyChoice.onchange=()=>redrawFamilies();
 el('rv-family-add').onclick=()=>{
   const f=currentFamily(),name=el('rv-family-add-choice').value;
   if(!f||!name||familyOf(name))return alert('Choisissez une rareté disponible.');
   if(!confirm('Ajouter « '+name+' » au regroupement « '+f.name+' » ?'))return;
   f.members.push(name);updateCapsule();redraw();redrawFamilies(f.id);
 };
 el('rv-family-create').onclick=()=>{
   const f=currentFamily(),name=el('rv-family-new').value.trim();
   if(!f)return;
   if(!name)return alert('Saisissez un nom de rareté.');
   if(!confirm('Créer « '+name+' » et l’ajouter à « '+f.name+' » ?'))return;
   if(!create(name,''))return;
   f.members.push(name);el('rv-family-new').value='';updateCapsule();redraw();redrawFamilies(f.id);
 };
 redrawFamilies();
 choice.onchange=()=>redraw();
 el('rv-abbr-save').onclick=()=>{const v=selected();if(!v)return;state.rarityAliases=state.rarityAliases||{};const a=el('rv-abbr').value.trim();if(a)state.rarityAliases[v]=a;else delete state.rarityAliases[v];updateCapsule();redraw(v)};
 function change(merge){
  const old=selected(),dest=merge?el('rv-merge').value:el('rv-rename').value.trim();
  if(!old||!dest||old===dest)return alert('Choisis deux noms différents.');
  const exists=options('rarity').includes(dest);
  if(merge&&!exists)return alert('Choisis une rareté de destination.');
  if(!merge&&settingsRenameCollision('rarity',options('rarity'),old,dest))return alert('Ce nom existe déjà. Utilise Fusionner si nécessaire.');
  const count=state.cards.filter(c=>c.rarity===old).length;
  changeSettingsReference(merge?'rv-merge-save':'rv-rename-save','rv-choice',dest,merge,
   (merge?'Fusionner':'Renommer')+' « '+old+' » vers « '+dest+' » ?\n'+count+' carte(s) seront modifiée(s).',()=>{
    prestigeReferenceRenameNative(state,'rarity',old,dest);
    prestigeRename('rarity',old,dest,merge);
    state.cards.forEach(c=>{if(c.rarity===old)c.rarity=dest});
    state.lists.rarity=ordered([...new Set(options('rarity').map(n=>n===old?dest:n))]);
    renameRarityFamily(old,dest);
    state.rarityAliases=state.rarityAliases||{};
    if(!state.rarityAliases[dest]&&state.rarityAliases[old])state.rarityAliases[dest]=state.rarityAliases[old];
    delete state.rarityAliases[old];
    rememberReference('rarity',old,dest);
  },['rarity'],old);
 }
 el('rv-rename-save').onclick=()=>change(false);
 el('rv-merge-save').onclick=()=>change(true);
 el('rv-group-add').onclick=()=>join(el('rv-group-member').value,false);
 el('rv-group-create').onclick=()=>join(el('rv-group-new').value,true);
 el('rv-group-unlink').onclick=()=>{const f=familyOf(selected());if(!f||!confirm('Délier ce regroupement ? Les cartes seront conservées.'))return;state.rarityFamilies=rarityFamilies().filter(x=>x!==f);updateCapsule();redraw()};
 el('rv-create-save').onclick=()=>{const name=el('rv-create').value.trim();if(!name)return;const made=create(name,el('rv-create-abbr').value);if(made){save();redraw(made);el('rv-create').value='';el('rv-create-abbr').value=''}};
 el('rv-alias-save').onclick=()=>{const v=selected(),alias=el('rv-alias').value.trim();if(!v||!alias)return;if(options('rarity').some(n=>norm(n)===norm(alias))||Object.keys(state.referenceAliases?.rarity||{}).some(n=>norm(n)===norm(alias)))return alert('Ce nom est déjà utilisé.');referenceAliases('rarity')[alias]=v;updateCapsule();el('rv-alias').value='';redraw(v)};
 el('rv-delete').onclick=()=>{const v=selected();if(!v)return;const count=state.cards.filter(c=>c.rarity===v).length;if(count)return alert('Suppression impossible : '+count+' carte(s) utilisent « '+v+' ».\nFusionne ou modifie ces cartes avant de supprimer la rareté.');if(!confirm('Supprimer définitivement « '+v+' » ? Les cartes ne seront pas modifiées.'))return;state.lists.rarity=options('rarity').filter(n=>n!==v);if(state.rarityAliases)delete state.rarityAliases[v];renameRarityFamily(v,'');if(state.referenceAliases?.rarity)for(const [a,t] of Object.entries(state.referenceAliases.rarity))if(a===v||t===v)delete state.referenceAliases.rarity[a];updateCapsule();redraw()};
 redraw();
}


function bindCardColorSettings(){
 const form=document.createElement('form');
 const palette=cardPalette();
 const names=ordered(Object.keys(palette).filter(name=>!Object.hasOwn(defaultCardPalette,name)));
 const pane=settingsAccordion('Couleurs des cartes','card-colors',[form]);
 $('#types-v2').after(pane);
 if(!names.length){
  form.innerHTML='<p class="muted">Les couleurs personnalisées ajoutées depuis une fiche de carte apparaîtront ici.</p>';
  return;
 }
 form.innerHTML=`<label for="card-color-choice">Couleur personnalisée</label>
  <select id="card-color-choice">${names.map(name=>'<option>'+esc(name)+'</option>').join('')}</select>
  <label for="card-color-picker">Teinte</label>
  <input id="card-color-picker" type="color">
  <label for="card-color-hex">Code hexadécimal</label>
  <input id="card-color-hex" maxlength="7" placeholder="#RRGGBB" autocapitalize="off" spellcheck="false">
  <button type="submit">Enregistrer la teinte</button>
  <p role="status" hidden></p>`;
 const choice=form.querySelector('select'),picker=form.querySelector('#card-color-picker');
 const hex=form.querySelector('#card-color-hex'),status=form.querySelector('[role=status]');
 function showStatus(message,error=false){
  status.textContent=message;
  status.hidden=!message;
  status.classList.toggle('danger',error);
 }
 function showColor(){
  hex.value=picker.value=cardPalette()[choice.value].toLowerCase();
  showStatus('');
 }
 choice.onchange=showColor;
 picker.oninput=()=>{hex.value=picker.value;showStatus('')};
 hex.oninput=()=>{
  if(cardColorHex.test(hex.value.trim()))picker.value=hex.value.trim();
  showStatus('');
 };
 form.onsubmit=event=>{
  event.preventDefault();
  const color=hex.value.trim().toLowerCase(),name=choice.value;
  if(!cardColorHex.test(color)){
   showStatus('Saisis un code valide au format #RRGGBB.',true);
   hex.focus();
   return;
  }
  const previous=state.customCardColors;
  const index=previous.findIndex(entry=>entry?.name?.trim?.()===name&&cardColorHex.test(entry.hex));
  if(index<0)return;
  state.customCardColors=previous.map((entry,i)=>i===index?{...entry,hex:color}:entry);
  try{save()}catch{
   state.customCardColors=previous;
   showStatus('La teinte n’a pas pu être enregistrée.',true);
   return;
  }
  showColor();
  showStatus('Teinte de « '+name+' » enregistrée.');
 };
 showColor();
}

function bindTypesV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='types-v2';
 pane.innerHTML='<summary>Types</summary><div class="settings-body"><label for="tv-choice">Choisir un type</label><select id="tv-choice"></select><div id="tv-folds"></div></div>';
 $('#view').append(pane);
 const choice=pane.querySelector('#tv-choice'),root=pane.querySelector('#tv-folds');
 const sections=[
 ['Couleur','<p class="muted">Couleur utilisée pour ce type dans le Binder.</p><label class="relic-check"><input type="checkbox" id="tv-shine"> Brillance</label><div id="tv-preview"></div><label for="tv-color">Choisir une couleur</label><input type="color" id="tv-color"><label for="tv-hex">Code HEX</label><input id="tv-hex" maxlength="7" placeholder="#A3A3A3"><button id="tv-color-save">Enregistrer la couleur</button><button id="tv-color-reset">Réinitialiser cette couleur</button>'],
 ['Renommer','<label for="tv-name">Nouveau nom</label><input id="tv-name"><button id="tv-rename">Renommer</button>'],
 ['Fusionner','<p class="muted">Les cartes du type source seront réaffectées au type choisi.</p><label for="tv-target">Type de destination</label><select id="tv-target"></select><button id="tv-merge">Fusionner</button>'],
 ['Créer un type','<label for="tv-new">Nom du nouveau type</label><input id="tv-new"><button id="tv-create">Créer le type</button>'],
 ['Alias connus','<div id="tv-aliases"></div><label for="tv-alias">Nouvel alias</label><input id="tv-alias"><button id="tv-alias-add">Ajouter un alias</button>'],
 ['Supprimer un type','<p class="muted">Un type utilisé par une carte ne peut pas être supprimé.</p><button id="tv-delete">Supprimer le type sélectionné</button>']
 ];
 for(const [title,html] of sections){const d=document.createElement('details');d.className='settings-accordion settings-subaccordion';const summary=document.createElement('summary');summary.textContent=title;d.append(summary);const body=document.createElement('div');body.className='settings-body';body.innerHTML=html;d.append(body);root.append(d)}
 const el=id=>pane.querySelector('#'+id),selected=()=>choice.value;
 const existing=name=>options('type').some(n=>norm(n)===norm(name));
 const aliasExists=name=>Object.keys(state.referenceAliases?.type||{}).some(n=>norm(n)===norm(name));
 const aliases=v=>Object.keys(state.referenceAliases?.type||{}).filter(a=>resolveReference('type',a)===v&&norm(a)!==norm(v));
 function redraw(preferred){
  const names=options('type'),v=preferred||selected();
  choice.innerHTML=names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  if(names.includes(v))choice.value=v;
  const current=selected(),color=finishColor(current);
  drawPreview();
  el('tv-color').value=color;el('tv-hex').value=color;el('tv-name').value=current;
  el('tv-target').innerHTML='<option value="">Choisir un type</option>'+names.filter(n=>n!==current).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('tv-aliases').innerHTML=aliases(current).map(a=>'<div class="row" style="justify-content:space-between;align-items:center"><span>'+esc(a)+'</span><button type="button" data-tv-remove="'+esc(a)+'">Retirer</button></div>').join('')||'<p class="muted">Aucun alias enregistré.</p>';
  pane.querySelectorAll('[data-tv-remove]').forEach(b=>b.onclick=()=>{delete referenceAliases('type')[b.dataset.tvRemove];save();redraw(current)});
 }
 function drawPreview(){
  const type=selected(),preview=el('tv-preview'),checkbox=el('tv-shine');
  checkbox.disabled=!type;
  checkbox.checked=finishShines(type);
  preview.innerHTML=type?finishBadge(type,null):'<p class="muted">Aucun type sélectionné.</p>';
  observeFinishShine(preview);
 }
 choice.onchange=()=>redraw();
 el('tv-shine').onchange=event=>{
  const type=selected();
  if(!type)return;
  setFinishShine(type,event.target.checked);
  save();
  drawPreview();
 };
 el('tv-color').oninput=()=>{el('tv-hex').value=el('tv-color').value};
 el('tv-hex').oninput=()=>{if(/^#[0-9a-f]{6}$/i.test(el('tv-hex').value))el('tv-color').value=el('tv-hex').value};
 el('tv-color-save').onclick=()=>{const v=selected(),hex=el('tv-hex').value.trim();if(!v||!/^#[0-9a-f]{6}$/i.test(hex))return alert('Choisis une couleur HEX valide (#RRGGBB).');state.finishColors=state.finishColors||{};state.finishColors[norm(v)]=hex;save();redraw(v)};
 el('tv-color-reset').onclick=()=>{const v=selected();if(!v||!confirm('Réinitialiser la couleur de « '+v+' » ?'))return;if(state.finishColors)delete state.finishColors[norm(v)];save();redraw(v)};
 el('tv-create').onclick=()=>{const n=el('tv-new').value.trim();if(!n)return alert('Indique un nom de type.');if(existing(n)||aliasExists(n))return alert('Ce type ou cet alias existe déjà.');state.lists.type=ordered([...options('type'),n]);save();redraw(n);el('tv-new').value=''};
 function change(merge){
  const old=selected(),target=merge?el('tv-target').value:el('tv-name').value.trim();if(!old||!target||old===target)return alert('Choisis deux types différents.');
  if(merge&&!existing(target))return alert('Choisis un type de destination.');
  if(!merge&&settingsRenameCollision('type',options('type'),old,target))return alert('Ce nom existe déjà. Utilise Fusionner si nécessaire.');
  const count=state.cards.filter(c=>c.type===old).length;
  changeSettingsReference(merge?'tv-merge':'tv-rename','tv-choice',target,merge,
   (merge?'Fusionner':'Renommer')+' « '+old+' » vers « '+target+' » ?\n'+count+' carte(s) seront modifiée(s).',()=>{
    prestigeReferenceRenameNative(state,'type',old,target);
    state.cards.forEach(c=>{if(c.type===old)c.type=target});
    state.lists.type=ordered([...new Set(options('type').map(n=>n===old?target:n))]);
    state.finishColors=state.finishColors||{};
    const oldColor=state.finishColors[norm(old)],newColor=state.finishColors[norm(target)];
    if(oldColor&&(!merge||!newColor))state.finishColors[norm(target)]=oldColor;
    if(norm(old)!==norm(target))delete state.finishColors[norm(old)];
    if(norm(old)!==norm(target)){
     if(finishShines(old))setFinishShine(target,true);
     setFinishShine(old,false);
    }
    prestigeRename('type',old,target,merge);
    rememberReference('type',old,target);
  },['type'],old);
 }
 el('tv-rename').onclick=()=>change(false);
 el('tv-merge').onclick=()=>change(true);
 el('tv-alias-add').onclick=()=>{const v=selected(),a=el('tv-alias').value.trim();if(!v||!a)return;if(existing(a)||aliasExists(a))return alert('Ce nom est déjà utilisé.');referenceAliases('type')[a]=v;save();el('tv-alias').value='';redraw(v)};
 el('tv-delete').onclick=()=>{const v=selected();if(!v)return;const count=state.cards.filter(c=>c.type===v).length;if(count)return alert('Suppression impossible : '+count+' carte(s) utilisent « '+v+' ».\nModifie ou fusionne ces cartes avant de supprimer ce type.');if(!confirm('Supprimer définitivement le type « '+v+' » ?'))return;state.lists.type=options('type').filter(n=>n!==v);if(state.finishColors)delete state.finishColors[norm(v)];setFinishShine(v,false);if(state.referenceAliases?.type)for(const [a,t] of Object.entries(state.referenceAliases.type))if(a===v||t===v)delete state.referenceAliases.type[a];save();redraw()};
 redraw();
}


function bindLanguagesV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='languages-v2';
 pane.innerHTML='<summary>Langues</summary><div class="settings-body"><label for="lv-choice">Choisir une langue</label><select id="lv-choice"></select><div id="lv-folds"></div></div>';
 $('#view').append(pane);
 const choice=pane.querySelector('#lv-choice'),root=pane.querySelector('#lv-folds');
 const sections=[
 ['Drapeau','<p class="muted">Personnalise le drapeau ou symbole affiché pour cette langue.</p><div id="lv-preview"></div><label for="lv-flag">Drapeau / emoji</label><input id="lv-flag" placeholder="🇫🇷"><button id="lv-flag-save">Enregistrer le drapeau</button><button id="lv-flag-reset">Réinitialiser le drapeau</button>'],
 ['Renommer','<label for="lv-name">Nouveau nom ou code</label><input id="lv-name"><button id="lv-rename">Renommer</button>'],
 ['Fusionner','<p class="muted">Les cartes utilisant la langue source seront réaffectées à la destination.</p><label for="lv-target">Langue de destination</label><select id="lv-target"></select><button id="lv-merge">Fusionner</button>'],
 ['Créer une langue','<label for="lv-new">Nom ou code de la nouvelle langue</label><input id="lv-new"><label for="lv-new-flag">Drapeau facultatif</label><input id="lv-new-flag" placeholder="🇫🇷"><button id="lv-create">Créer la langue</button>'],
 ['Alias connus','<div id="lv-aliases"></div><label for="lv-alias">Nouvel alias</label><input id="lv-alias"><button id="lv-alias-add">Ajouter un alias</button>'],
 ['Supprimer une langue','<p class="muted">Une langue utilisée par une carte ne peut pas être supprimée.</p><button id="lv-delete">Supprimer la langue sélectionnée</button>']
 ];
 for(const [title,html] of sections){const d=document.createElement('details');d.className='settings-accordion settings-subaccordion';const summary=document.createElement('summary');summary.textContent=title;d.append(summary);const body=document.createElement('div');body.className='settings-body';body.innerHTML=html;d.append(body);root.append(d)}
 const el=id=>pane.querySelector('#'+id),selected=()=>choice.value;
 const existing=name=>options('lang').some(n=>norm(n)===norm(name));
 const aliasExists=name=>Object.keys(state.referenceAliases?.lang||{}).some(n=>norm(n)===norm(name));
 const aliases=v=>Object.keys(state.referenceAliases?.lang||{}).filter(a=>resolveReference('lang',a)===v&&norm(a)!==norm(v));
 function redraw(preferred){
  const names=options('lang'),v=preferred||selected();
  choice.innerHTML=names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  if(names.includes(v))choice.value=v;
  const current=selected();
  el('lv-preview').textContent=current?flags(current)+' · '+current:'Aucune langue sélectionnée.';
  el('lv-flag').value=current?(state.flags?.[current]||''):'';
  el('lv-name').value=current;
  el('lv-target').innerHTML='<option value="">Choisir une langue</option>'+names.filter(n=>n!==current).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('lv-aliases').innerHTML=aliases(current).map(a=>'<div class="row" style="justify-content:space-between;align-items:center"><span>'+esc(a)+'</span><button type="button" data-lv-remove="'+esc(a)+'">Retirer</button></div>').join('')||'<p class="muted">Aucun alias enregistré.</p>';
  pane.querySelectorAll('[data-lv-remove]').forEach(b=>b.onclick=()=>{delete referenceAliases('lang')[b.dataset.lvRemove];save();redraw(current)});
 }
 choice.onchange=()=>redraw();
 el('lv-flag-save').onclick=()=>{const v=selected(),symbol=el('lv-flag').value.trim();if(!v||!symbol)return alert('Indique un drapeau ou un symbole.');state.flags=state.flags||{};state.flags[v]=symbol;save();redraw(v)};
 el('lv-flag-reset').onclick=()=>{const v=selected();if(!v||!confirm('Réinitialiser le drapeau de « '+v+' » ?'))return;if(state.flags)delete state.flags[v];save();redraw(v)};
 el('lv-create').onclick=()=>{const n=el('lv-new').value.trim();if(!n)return alert('Indique une langue.');if(existing(n)||aliasExists(n))return alert('Cette langue ou cet alias existe déjà.');state.lists.lang=ordered([...options('lang'),n]);const symbol=el('lv-new-flag').value.trim();if(symbol){state.flags=state.flags||{};state.flags[n]=symbol}save();redraw(n);el('lv-new').value='';el('lv-new-flag').value=''};
 function change(merge){
  const old=selected(),target=merge?el('lv-target').value:el('lv-name').value.trim();if(!old||!target||old===target)return alert('Choisis deux langues différentes.');
  if(merge&&!existing(target))return alert('Choisis une langue de destination.');
  if(!merge&&settingsRenameCollision('lang',options('lang'),old,target))return alert('Ce nom existe déjà. Utilise Fusionner si nécessaire.');
  const cards=state.cards.map(c=>c.lang===old?{...c,lang:target}:c);
  if(merge){
   const seen=new Set();
   for(const c of cards.filter(card=>norm(card.lang)===norm(target))){
    const key=JSON.stringify([tcgCanonical(c.tcg),setEditionKey(c.tcg,c.set),norm(c.ref),norm(c.type),c.firstEdition===true]);
    if(seen.has(key))return alert('Opération impossible : elle créerait des cartes en doublon.');
    seen.add(key);
   }
  }
  const count=state.cards.filter(c=>c.lang===old).length;
  changeSettingsReference(merge?'lv-merge':'lv-rename','lv-choice',target,merge,
   (merge?'Fusionner':'Renommer')+' « '+old+' » vers « '+target+' » ?\n'+count+' carte(s) seront modifiée(s).',()=>{
    state.cards=cards;
    state.lists.lang=ordered([...new Set(options('lang').map(n=>n===old?target:n))]);
    state.flags=state.flags||{};
    if(state.flags[old]&&(!merge||!state.flags[target]))state.flags[target]=state.flags[old];
    if(old!==target)delete state.flags[old];
    renameTimeRules('lang',old,target);
    const exploration=exActive();
    if(Array.isArray(exploration?.knownLanguages)){
     exploration.knownLanguages=[...new Set(exploration.knownLanguages.map(name=>norm(name)===norm(old)?norm(target):name))];
    }
    prestigeRename('lang',old,target,merge);
    rememberReference('lang',old,target);
  },['lang'],old);
 }
 el('lv-rename').onclick=()=>change(false);
 el('lv-merge').onclick=()=>change(true);
 el('lv-alias-add').onclick=()=>{const v=selected(),a=el('lv-alias').value.trim();if(!v||!a)return;if(existing(a)||aliasExists(a))return alert('Ce nom est déjà utilisé.');referenceAliases('lang')[a]=v;save();el('lv-alias').value='';redraw(v)};
 el('lv-delete').onclick=()=>{const v=selected();if(!v)return;const count=state.cards.filter(c=>c.lang===v).length;if(count)return alert('Suppression impossible : '+count+' carte(s) utilisent « '+v+' ».\nModifie ou fusionne ces cartes avant de supprimer cette langue.');if(!confirm('Supprimer définitivement la langue « '+v+' » ?'))return;state.lists.lang=options('lang').filter(n=>n!==v);if(state.flags)delete state.flags[v];if(state.referenceAliases?.lang)for(const [a,t] of Object.entries(state.referenceAliases.lang))if(a===v||t===v)delete state.referenceAliases.lang[a];save();redraw()};
 redraw();
}


function bindPublishersV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='publishers-v2';
 pane.innerHTML='<summary>Éditeurs</summary><div class="settings-body"><label for="pv-choice">Choisir un éditeur</label><select id="pv-choice"></select><div id="pv-folds"></div></div>';
 $('#view').append(pane);
 const choice=pane.querySelector('#pv-choice'),root=pane.querySelector('#pv-folds');
 const sections=[
 ['Renommer','<label for="pv-name">Nouveau nom</label><input id="pv-name"><button id="pv-rename">Renommer</button>'],
 ['Fusionner','<p class="muted">Les cartes et les associations de sets/TCG seront conservées.</p><label for="pv-target">Éditeur de destination</label><select id="pv-target"></select><button id="pv-merge">Fusionner</button>'],
 ['Créer un éditeur','<label for="pv-new">Nom du nouvel éditeur</label><input id="pv-new"><button id="pv-create">Créer l’éditeur</button>'],
 ['Alias connus','<div id="pv-aliases"></div><label for="pv-alias">Nouvel alias</label><input id="pv-alias"><button id="pv-alias-add">Ajouter un alias</button>'],
 ['Associations existantes','<p class="muted">Associations définies pour les TCG et les sets. Pour en ajouter, utilise « Éditeur associé » dans le bloc Sets.</p><div id="pv-rules"></div>'],
 ['Supprimer un éditeur','<p class="muted">Suppression bloquée si des cartes ou des associations utilisent cet éditeur.</p><button id="pv-delete">Supprimer l’éditeur sélectionné</button>']
 ];
 for(const [title,html] of sections){const d=document.createElement('details');d.className='settings-accordion settings-subaccordion';const summary=document.createElement('summary');summary.textContent=title;d.append(summary);const body=document.createElement('div');body.className='settings-body';body.innerHTML=html;d.append(body);root.append(d)}
 const el=id=>pane.querySelector('#'+id),selected=()=>choice.value;
 const existing=name=>options('publisher').some(n=>norm(n)===norm(name));
 const aliasExists=name=>Object.keys(state.referenceAliases?.publisher||{}).some(n=>norm(n)===norm(name));
 const aliases=v=>Object.keys(state.referenceAliases?.publisher||{}).filter(a=>resolveReference('publisher',a)===v&&norm(a)!==norm(v));
 function redraw(preferred){
  const names=options('publisher'),v=preferred||selected();
  choice.innerHTML=names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  if(names.includes(v))choice.value=v;
  const current=selected();el('pv-name').value=current;
  el('pv-target').innerHTML='<option value="">Choisir un éditeur</option>'+names.filter(n=>n!==current).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('pv-aliases').innerHTML=aliases(current).map(a=>'<div class="row" style="justify-content:space-between;align-items:center"><span>'+esc(a)+'</span><button type="button" data-pv-remove="'+esc(a)+'">Retirer</button></div>').join('')||'<p class="muted">Aucun alias enregistré.</p>';
  const rules=(state.publisherRules||[]).filter(r=>r.publisher===current);
  el('pv-rules').innerHTML=rules.map(r=>'<div class="section">'+esc(r.tcg||'Tous les TCG')+(r.set?' · '+esc(r.set):' · Tous les sets')+'</div>').join('')||'<p class="muted">Aucune association enregistrée.</p>';
  pane.querySelectorAll('[data-pv-remove]').forEach(b=>b.onclick=()=>{delete referenceAliases('publisher')[b.dataset.pvRemove];save();redraw(current)});
 }
 choice.onchange=()=>redraw();
 el('pv-create').onclick=()=>{const n=el('pv-new').value.trim();if(!n)return alert('Indique un nom d’éditeur.');if(existing(n)||aliasExists(n))return alert('Cet éditeur ou cet alias existe déjà.');state.lists.publisher=ordered([...options('publisher'),n]);save();redraw(n);el('pv-new').value=''};
 function change(merge){
  const old=selected(),target=merge?el('pv-target').value:el('pv-name').value.trim();if(!old||!target||old===target)return alert('Choisis deux noms différents.');
  if(merge&&!existing(target))return alert('Choisis un éditeur de destination.');
  if(!merge&&settingsRenameCollision('publisher',options('publisher'),old,target))return alert('Ce nom existe déjà. Utilise Fusionner si nécessaire.');
  const count=state.cards.filter(c=>cardPublishers(c).includes(old)).length,ruleCount=(state.publisherRules||[]).filter(r=>r.publisher===old).length;
  changeSettingsReference(merge?'pv-merge':'pv-rename','pv-choice',target,merge,
   (merge?'Fusionner':'Renommer')+' « '+old+' » vers « '+target+' » ?\n'+count+' carte(s) et '+ruleCount+' association(s) seront mises à jour.',()=>{
    for(const card of state.cards){
     const names=cardPublishers(card);
     if(names.includes(old))setCardCredits(card,'publisher',names.map(name=>name===old?target:name));
    }
    renamePublisherRules('publisher',old,target);
    state.lists.publisher=ordered([...new Set(options('publisher').map(n=>n===old?target:n))]);
    rememberReference('publisher',old,target);
  },['publisher'],old);
 }
 el('pv-rename').onclick=()=>change(false);
 el('pv-merge').onclick=()=>change(true);
 el('pv-alias-add').onclick=()=>{const v=selected(),a=el('pv-alias').value.trim();if(!v||!a)return;if(existing(a)||aliasExists(a))return alert('Ce nom est déjà utilisé.');referenceAliases('publisher')[a]=v;save();el('pv-alias').value='';redraw(v)};
 el('pv-delete').onclick=()=>{const v=selected();if(!v)return;const count=state.cards.filter(c=>cardPublishers(c).includes(v)).length,ruleCount=(state.publisherRules||[]).filter(r=>r.publisher===v).length;if(count||ruleCount)return alert('Suppression impossible : '+count+' carte(s) et '+ruleCount+' association(s) utilisent « '+v+' ».\nRenomme ou fusionne cet éditeur avant de le supprimer.');if(!confirm('Supprimer définitivement l’éditeur « '+v+' » ?'))return;state.lists.publisher=options('publisher').filter(n=>n!==v);if(state.referenceAliases?.publisher)for(const [a,t] of Object.entries(state.referenceAliases.publisher))if(a===v||t===v)delete state.referenceAliases.publisher[a];save();redraw()};
 redraw();
}


function bindIllustratorsV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='illustrators-v2';
 pane.innerHTML='<summary>Illustrateurs</summary><div class="settings-body"><label for="iv-choice">Choisir un illustrateur</label><select id="iv-choice"></select><p class="muted" id="iv-count"></p><label class="illustrator-uncredited-option"><input type="checkbox" id="iv-studio"> Studio</label><div id="iv-folds"></div></div>';
 $('#view').append(pane);
 const choice=pane.querySelector('#iv-choice'),root=pane.querySelector('#iv-folds');
 const sections=[
 ['Renommer','<label for="iv-name">Nouveau nom</label><input id="iv-name"><button id="iv-rename">Renommer</button>'],
 ['Fusionner','<p class="muted">Les cartes de cet illustrateur seront associées au nom de destination.</p><label for="iv-target">Illustrateur de destination</label><select id="iv-target"></select><button id="iv-merge">Fusionner</button>'],
 ['Créer un illustrateur','<label for="iv-new">Nom du nouvel illustrateur</label><input id="iv-new"><button id="iv-create">Créer l’illustrateur</button>'],
 ['Alias connus','<div id="iv-aliases"></div><label for="iv-alias">Nouvel alias</label><input id="iv-alias"><button id="iv-alias-add">Ajouter un alias</button>'],
 ['Supprimer un illustrateur','<p class="muted">Suppression impossible tant qu’une carte porte ce nom. Les cartes sans crédit restent gérées séparément.</p><button id="iv-delete">Supprimer l’illustrateur sélectionné</button>']
 ];
 for(const [title,html] of sections){const d=document.createElement('details');d.className='settings-accordion settings-subaccordion';const summary=document.createElement('summary');summary.textContent=title;d.append(summary);const body=document.createElement('div');body.className='settings-body';body.innerHTML=html;d.append(body);root.append(d)}
 const el=id=>pane.querySelector('#'+id),selected=()=>choice.value;
 const forbidden=n=>['aucun crédit','aucun credit','non renseigné','non renseigne'].includes(norm(n));
 const existing=n=>options('illustrator').some(v=>norm(v)===norm(n));
 const aliasExists=n=>Object.keys(state.referenceAliases?.illustrator||{}).some(v=>norm(v)===norm(n));
 const aliases=v=>Object.keys(state.referenceAliases?.illustrator||{}).filter(a=>resolveReference('illustrator',a)===v&&norm(a)!==norm(v));
 function redraw(preferred){
  const names=options('illustrator').filter(n=>!forbidden(n)),v=preferred||selected();
  choice.innerHTML=names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  if(names.includes(v))choice.value=v;
  const current=selected(),count=state.cards.filter(c=>cardIllustrators(c).includes(current)).length;
  el('iv-studio').disabled=!current;
  el('iv-studio').checked=illustratorIsStudio(current);
  el('iv-count').textContent=current?count+' carte'+(count===1?'':'s')+' associée'+(count===1?'':'s')+' à ce crédit.':'Aucun illustrateur sélectionné.';
  el('iv-name').value=current;
  el('iv-target').innerHTML='<option value="">Choisir un illustrateur</option>'+names.filter(n=>n!==current).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  el('iv-aliases').innerHTML=aliases(current).map(a=>'<div class="row" style="justify-content:space-between;align-items:center"><span>'+esc(a)+'</span><button type="button" data-iv-remove="'+esc(a)+'">Retirer</button></div>').join('')||'<p class="muted">Aucun alias enregistré.</p>';
  pane.querySelectorAll('[data-iv-remove]').forEach(b=>b.onclick=()=>{delete referenceAliases('illustrator')[b.dataset.ivRemove];save();redraw(current)});
 }
 choice.onchange=()=>redraw();
 el('iv-studio').onchange=()=>{const name=selected();if(name){setIllustratorStudio(name,el('iv-studio').checked);save()}};
 el('iv-create').onclick=()=>{const n=el('iv-new').value.trim();if(!n)return alert('Indique un nom d’illustrateur.');if(forbidden(n))return alert('« Aucun crédit » est un statut, pas un illustrateur.');if(existing(n)||aliasExists(n))return alert('Cet illustrateur ou cet alias existe déjà.');state.lists.illustrator=ordered([...options('illustrator'),n]);save();redraw(n);el('iv-new').value=''};
 function change(merge){
  const old=selected(),target=merge?el('iv-target').value:el('iv-name').value.trim();if(!old||!target||old===target)return alert('Choisis deux noms différents.');
  if(forbidden(target))return alert('« Aucun crédit » est un statut, pas un illustrateur.');
  if(merge&&!existing(target))return alert('Choisis un illustrateur de destination.');
  if(!merge&&settingsRenameCollision('illustrator',options('illustrator'),old,target))return alert('Ce nom existe déjà. Utilise Fusionner si nécessaire.');
  const count=state.cards.filter(c=>cardIllustrators(c).includes(old)).length;
  changeSettingsReference(merge?'iv-merge':'iv-rename','iv-choice',target,merge,
   (merge?'Fusionner':'Renommer')+' « '+old+' » vers « '+target+' » ?\n'+count+' carte(s) seront modifiée(s).',()=>{
    for(const card of state.cards){
      const names=cardIllustrators(card);
      if(names.includes(old))setCardIllustrators(card,names.map(name=>name===old?target:name));
    }
    if(norm(old)!==norm(target)){
     if(!merge&&illustratorIsStudio(old))setIllustratorStudio(target,true);
     setIllustratorStudio(old,false);
    }
    state.lists.illustrator=ordered([...new Set(options('illustrator').map(n=>n===old?target:n))]);
    rememberReference('illustrator',old,target);
  },['illustrator'],old);
 }
 el('iv-rename').onclick=()=>change(false);
 el('iv-merge').onclick=()=>change(true);
 el('iv-alias-add').onclick=()=>{const v=selected(),a=el('iv-alias').value.trim();if(!v||!a)return;if(forbidden(a))return alert('Ce libellé est réservé au statut des cartes sans crédit.');if(existing(a)||aliasExists(a))return alert('Ce nom est déjà utilisé.');referenceAliases('illustrator')[a]=v;save();el('iv-alias').value='';redraw(v)};
 el('iv-delete').onclick=()=>{const v=selected();if(!v)return;const count=state.cards.filter(c=>cardIllustrators(c).includes(v)).length;if(count)return alert('Suppression impossible : '+count+' carte(s) utilisent « '+v+' ».\nModifie ou fusionne ces cartes avant de supprimer cet illustrateur.');if(!confirm('Supprimer définitivement l’illustrateur « '+v+' » ?'))return;state.lists.illustrator=options('illustrator').filter(n=>n!==v);setIllustratorStudio(v,false);if(state.referenceAliases?.illustrator)for(const [a,t] of Object.entries(state.referenceAliases.illustrator))if(a===v||t===v)delete state.referenceAliases.illustrator[a];save();redraw()};
 redraw();
}


const companionErasureIcon='<svg class="erase-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m6 18 12-12"/></svg>';

function eraseCompanion(name){
 const match=value=>norm(value)===norm(name);
 const letters=[...norm(name)].map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\p{M}*').join('');
 const mentions=new RegExp('(^|[^\\p{L}\\p{N}_])'+letters+'(?=$|[^\\p{L}\\p{M}\\p{N}_])','giu');
 const redact=(object,keys)=>{
  for(const key of keys){
   const value=object[key];
   if(typeof value!=='string')continue;
   const normalized=value.normalize('NFD'),cleaned=normalized.replace(mentions,'$1');
   if(cleaned!==normalized)object[key]=cleaned.normalize('NFC');
  }
 };
 const detach=card=>{
  if(match(card.donor))card.donor='';
  if(match(card.boosterChooser))card.boosterChooser='';
 };

 // Work on a copy so a failed write cannot leave a partial erasure in memory.
 const previous=state;
 const next=structuredClone(state);
 next.cards.forEach(card=>{detach(card);redact(card,['notes','relicStory'])});
 if(next.donorNames)next.donorNames=next.donorNames.filter(n=>!match(n));
 if(next.arcadeScores)next.arcadeScores=next.arcadeScores.filter(p=>!match(p.name));
 for(const capsule of Object.values(next.capsules||{})){
  if(capsule.donors)capsule.donors=capsule.donors.filter(([n])=>!match(n));
 }
 for(const exploration of next.explorations||[]){
  exploration.people=(exploration.people||[]).filter(n=>!match(n));
  redact(exploration,['name','note']);
 }
 const companions=next.companions;
 companions.profiles=companions.profiles.filter(p=>!match(p.name));
 companions.reigns=companions.reigns.filter(r=>!match(r.name));
 next.journal.entries=next.journal.entries.filter(entry=>{
  if(entry.kind==='companion-arrival'&&match(entry.name))return false;
  if(entry.kind==='arc'&&match(entry.leader))delete entry.leader;
  if(entry.kind==='rivalry'){
   const from=match(entry.from),to=match(entry.to);
   if((from||to)&&!(entry.from&&!from)&&!(entry.to&&!to))return false;
   if(from){delete entry.from;delete entry.days}
   if(to){delete entry.to;delete entry.count}
  }
  for(const card of entry.cards||[]){detach(card);if(card.discovery)detach(card.discovery);redact(card,['notes','relicStory'])}
  redact(entry,['note']);
  return true;
 });
 state=next;
 try{
  for(const capsule of Object.values(next.capsules||{})){
   const period=capsule.discoveries;
   if(!period||!period.cards.some(card=>match(card.donor)||match(card.boosterChooser)))continue;
   period.cards.forEach(detach);
   period.summary=journalDiscoveryStats(period.cards,period.events);
  }
  if(match(companions.leader)){
   companions.leader=contributorCounts()[0]?.[0]??null;
   companions.since=companions.leader?new Date().toISOString():'';
  }
  const lost=achievements.filter((a,i)=>['illustrator-gifts','explore-f'].includes(a.id)&&
   next.achievements.includes(a.id)&&achievementChecks[i](next.cards)<a.goal);
  next.achievements=next.achievements.filter(id=>!lost.some(a=>a.id===id));
  next.journal.entries=next.journal.entries.filter(e=>e.kind!=='achievement'||!lost.some(a=>a.name===e.name));
  if(lost.some(a=>a.id===next.collectorTitle))next.collectorTitle='';
  save();
 }catch(error){
  state=previous;
  throw error;
 }
 currentCuriosity=null;
 if(match(filters.donor))delete filters.donor;
 if(match(filters.boosterChooser))delete filters.boosterChooser;
 if(match(query))query='';
 document.querySelectorAll('.daily-echo,.achievement-toast').forEach(node=>node.remove());
}

function openCompanionErasure(name){
 const dialog=$('#companion-erasure');
 const warning='Vous êtes sur le point de révoquer définitivement le statut d’un compagnon.<br>Son nom, ses exploits et toute mention de son existence seront effacés des Archives.<br>Les cartes demeureront. Le souvenir, lui, disparaîtra.<br>Cette procédure est irréversible.';
 const copy=[warning,'Souhaitez-vous confirmer l’effacement des références à ce compagnon ? Les cartes offertes seront conservées comme dons anonymes.','Saisissez BANNIR pour confirmer définitivement.'];
 function step(index){
  const final=index===2;
  dialog.innerHTML='<h2 id="erasure-title">'+companionErasureIcon+' Protocole d’effacement</h2><p><strong>'+
   esc(name)+'</strong></p><p>'+copy[index]+'</p>'+
   (final?'<label for="erasure-word">Mot de confirmation</label><input id="erasure-word" autocomplete="off" autocapitalize="off" spellcheck="false">':'')+
   '<p id="erasure-error" class="danger" role="alert" hidden></p><div class="row"><button id="erasure-cancel" type="button">Annuler</button>'+
   '<button class="primary" id="erasure-next" type="button" '+(final?'disabled':'')+'>'+
   ['Continuer','Confirmer l’effacement','Prononcer le bannissement'][index]+'</button></div>';
  const cancel=dialog.querySelector('#erasure-cancel'),next=dialog.querySelector('#erasure-next'),word=dialog.querySelector('#erasure-word');
  cancel.onclick=()=>dialog.close();
  if(word)word.oninput=()=>{next.disabled=word.value!=='BANNIR'};
  next.onclick=()=>{
   if(!final){step(index+1);return}
   if(word.value!=='BANNIR')return;
   try{eraseCompanion(name)}catch(error){
    const status=dialog.querySelector('#erasure-error');
    status.textContent='L’effacement n’a pas pu être enregistré.';
    status.hidden=false;
    return;
   }
   dialog.close();
   settingsV2();
   $('#companions-v2').open=true;
   exBanner();
  };
  if(!dialog.open)dialog.showModal();
  (word||cancel).focus();
 }
 dialog.onclose=()=>dialog.replaceChildren();
 step(0);
}

function bindCompanionsV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='companions-v2';
 pane.innerHTML='<summary>Compagnons</summary><div class="settings-body"><label for="cv-choice">Choisir un compagnon</label><select id="cv-choice"></select><div id="cv-folds"></div></div>';
 $('#view').append(pane);
 const choice=pane.querySelector('#cv-choice'),root=pane.querySelector('#cv-folds');
 const sections=[
 ['Renommer','<label for="cv-name">Nouveau nom</label><input id="cv-name"><button id="cv-rename">Renommer</button>'],
 ['Fusionner','<p class="muted">Les cartes, les boosters guidés et les hauts faits seront conservés.</p><label for="cv-target">Compagnon de destination</label><select id="cv-target"></select><button id="cv-merge">Fusionner</button>'],
 ['Créer un compagnon','<label for="cv-new">Nom du nouveau compagnon</label><input id="cv-new"><button id="cv-create">Créer le compagnon</button>'],
 ['Supprimer un compagnon','<p class="muted">Suppression bloquée si le compagnon apparaît dans les cartes, le journal ou les hauts faits.</p><button id="cv-delete">Supprimer le compagnon sélectionné</button>'],
 ['Bannissement','<button class="danger" id="cv-ban" type="button">'+companionErasureIcon+' Ouvrir le protocole d’effacement</button>']
 ];
 for(const [title,html] of sections){const d=document.createElement('details');d.className='settings-accordion settings-subaccordion';const summary=document.createElement('summary');summary.textContent=title;d.append(summary);const body=document.createElement('div');body.className='settings-body';body.innerHTML=html;d.append(body);root.append(d)}
 const el=id=>pane.querySelector('#'+id),selected=()=>choice.value;
 const names=()=>ordered([...donorNames(),...(state.companions?.profiles||[]).map(p=>p.name),...(state.companions?.reigns||[]).map(r=>r.name),state.companions?.leader,...(state.journal?.entries||[]).filter(e=>e.kind==='companion-arrival').map(e=>e.name),...arcadeRows().map(p=>p.name)].filter(Boolean));
 function redraw(preferred){
  const list=names(),v=preferred||selected();
  choice.innerHTML=list.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  if(list.includes(v))choice.value=v;
  const current=selected();el('cv-name').value=current;el('cv-ban').disabled=!current;
  el('cv-target').innerHTML='<option value="">Choisir un compagnon</option>'+list.filter(n=>n!==current).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
 }
 choice.onchange=()=>redraw();
 el('cv-create').onclick=()=>{const n=el('cv-new').value.trim();if(!n||reservedCompanion(n))return alert('Indiquez un nom de compagnon.');if(names().some(v=>norm(v)===norm(n)))return alert('Ce compagnon existe déjà.');state.donorNames=ordered([...(state.donorNames||[]),n]);save();redraw(n);el('cv-new').value=''};
 function change(merge){
  const old=selected(),target=merge?el('cv-target').value:el('cv-name').value.trim();if(!old||!target||old===target)return alert('Choisis deux noms différents.');
  if(merge&&!names().includes(target))return alert('Choisis un compagnon de destination.');
  if(!merge&&reservedCompanion(target))return alert('Indiquez un nom de compagnon.');
  if(!merge&&names().some(v=>v!==old&&norm(v)===norm(target)))return alert('Ce nom existe déjà. Utilise Fusionner si nécessaire.');
  changeSettingsReference(merge?'cv-merge':'cv-rename','cv-choice',target,merge,
   (merge?'Fusionner':'Renommer')+' « '+old+' » vers « '+target+' » ?\nLes cartes, les hauts faits et les événements liés seront mis à jour.',()=>{
    state.cards.forEach(c=>{if(c.donor===old)c.donor=target;if(c.boosterChooser===old)c.boosterChooser=target});
    for(const e of state.journal?.entries||[]){
     if(e.kind==='acquisitions')for(const c of e.cards||[]){if(c.donor===old)c.donor=target;if(c.boosterChooser===old)c.boosterChooser=target}
     if(e.kind==='companion-arrival'&&e.name===old)e.name=target;
    }
    companionRename(old,target,merge);
    state.donorNames=ordered([...(state.donorNames||[]).filter(n=>n!==old),target]);
  },['donor', 'boosterChooser'],old);
 }
 el('cv-rename').onclick=()=>change(false);
 el('cv-merge').onclick=()=>change(true);
 el('cv-ban').onclick=()=>{if(selected())openCompanionErasure(selected())};
 el('cv-delete').onclick=()=>{
  const v=selected();if(!v)return;
  const cards=state.cards.filter(c=>c.donor===v||c.boosterChooser===v).length;
  const journal=(state.journal?.entries||[]).some(e=>(e.kind==='companion-arrival'&&e.name===v)||(e.cards||[]).some(c=>c.donor===v||c.boosterChooser===v));
  const x=state.companions||{},honors=x.leader===v||(x.reigns||[]).some(r=>r.name===v)||(x.profiles||[]).some(p=>p.name===v&&p.earned?.length);
  if(cards||journal||honors||arcadeRows().some(p=>norm(p.name)===norm(v)))return alert('Suppression impossible : ce compagnon possède des contributions ou un historique. Renomme ou fusionne-le.');
  if(!confirm('Supprimer définitivement « '+v+' » ?'))return;
  state.donorNames=(state.donorNames||[]).filter(n=>n!==v);
  if(x.profiles)x.profiles=x.profiles.filter(p=>p.name!==v);
  save();redraw();
 };
 redraw();
}


function bindShopsV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='shops-v2';
 pane.innerHTML='<summary>Échoppes</summary><div class="settings-body"><label for="shop-choice">Choisir une Échoppe</label><select id="shop-choice"></select><p id="shop-count" class="muted"></p><details class="settings-accordion settings-subaccordion" id="shop-location-panel"><summary>Adresse et repère</summary><div class="settings-body"><fieldset id="shop-location"><label for="shop-country">Pays</label><select id="shop-country"><option value="">Choisir un pays</option></select><label for="shop-city">Ville ou code postal</label><input id="shop-city" maxlength="100"><button type="button" id="shop-city-search" disabled>Rechercher la ville</button><div id="shop-city-matches" hidden><label for="shop-city-result">Ville à placer</label><select id="shop-city-result"></select></div><label for="shop-address">Adresse postale (facultative)</label><input id="shop-address" maxlength="250"><p id="shop-location-status" class="muted" role="status"></p><button type="button" id="shop-location-save">Enregistrer</button> <button type="button" id="shop-location-clear" hidden>Retirer la localisation</button></fieldset></div></details><details class="settings-accordion settings-subaccordion"><summary>Renommer</summary><div class="settings-body"><label for="shop-name">Nouveau nom</label><input id="shop-name"><button type="button" id="shop-rename">Renommer</button></div></details><details class="settings-accordion settings-subaccordion"><summary>Fusionner</summary><div class="settings-body"><label for="shop-target">Échoppe de destination</label><select id="shop-target"></select><button type="button" id="shop-merge">Fusionner</button></div></details><details class="settings-accordion settings-subaccordion"><summary>Supprimer</summary><div class="settings-body"><p class="muted">Les cartes seront conservées, seul le nom de l’Échoppe sera retiré.</p><button type="button" id="shop-delete">Supprimer cette Échoppe</button></div></details></div>';
 $('#view').append(pane);const q=id=>pane.querySelector('#'+id);
 function redraw(selected){const names=shopNames();q('shop-choice').innerHTML=names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');if(selected&&names.includes(selected))q('shop-choice').value=selected;const name=q('shop-choice').value;q('shop-count').textContent=state.cards.filter(c=>norm(c.shop)===norm(name)&&shopOrigins.includes(c.origin)).length+' carte(s) associée(s)';q('shop-target').innerHTML=names.filter(n=>n!==name).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');q('shop-name').value=name}
 function changeShop(merge){
  const from=q('shop-choice').value,to=(merge?q('shop-target'):q('shop-name')).value.trim();
  if(!from||!to||from===to)return alert('Choisis deux noms différents.');
  if(!merge&&shopNames().some(name=>name!==from&&norm(name)===norm(to)))return alert('Cette Échoppe existe déjà. Utilise Fusionner.');
  changeSettingsReference(merge?'shop-merge':'shop-rename','shop-choice',to,merge,
   (merge?'Fusionner':'Renommer')+' « '+from+' » vers « '+to+' » ?',()=>{
      const match=name=>norm(name)===norm(from);
      moveShopLocation(from,to);
      renownRenameShop(from,to);
      for(const card of state.cards)if(match(card.shop))card.shop=to;
      for(const trip of exList()){
       if(match(trip.activeShop))trip.activeShop=to;
       if(Array.isArray(trip.shops))trip.shops=exUnique(trip.shops.map(name=>match(name)?to:name));
       if(Array.isArray(trip.knownShops))trip.knownShops=[...new Set(trip.knownShops.map(name=>match(name)?norm(to):name))];
      }
      state.shopNames=ordered([...shopNames().filter(name=>!match(name)&&norm(name)!==norm(to)),to]);
   },['shop'],from);
 }
 q('shop-choice').onchange=()=>redraw(q('shop-choice').value);
 q('shop-rename').onclick=()=>changeShop(false);
 q('shop-merge').onclick=()=>changeShop(true);
 q('shop-delete').onclick=()=>{const from=q('shop-choice').value;if(!from||!confirm('Supprimer « '+from+' » ? Les cartes seront conservées mais leur Échoppe effacée.'))return;setShopLocation(from,null);const trip=exActive();if(trip&&norm(trip.activeShop)===norm(from))delete trip.activeShop;state.cards.forEach(c=>{if(norm(c.shop)===norm(from))c.shop=''});state.shopNames=shopNames().filter(n=>norm(n)!==norm(from));save();render();const p=document.querySelector('#shops-v2');if(p)p.open=true};
 redraw();
 bindShopLocation(pane);
}

function bindBackupV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='backup-v2';
 const actionIcon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
 pane.innerHTML=`
  <summary>Sauvegarde et maintenance</summary>
  <div class="settings-body">
   <h3 class="backup-heading">Sauvegarde JSON</h3>
   <div class="backup-actions">
    <button id="export" type="button" aria-label="Exporter la sauvegarde JSON">${actionIcon('M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4')}Exporter</button>
    <button id="backup-import-button" type="button" aria-label="Importer une sauvegarde JSON">${actionIcon('M12 15V3m-4 4 4-4 4 4M4 16v4h16v-4')}Importer</button>
   </div>
   <input type="file" id="import" accept=".json,application/json" hidden>
   <p class="backup-file muted" role="status" hidden></p>
   <details class="settings-accordion backup-sheet">
    <summary><span class="backup-sheet-title">${actionIcon('M3 4h18v16H3zM3 9h18M3 14h18M10 9v11')}Export pour Google Sheets</span></summary>
    <div class="backup-sheet-body">
     <label for="sheet-scope">Cartes à exporter</label>
     <select id="sheet-scope"><option value="">Toute la collection</option></select>
     <label for="sheet-excluded-tcg">Exclure un TCG</label>
     <select id="sheet-excluded-tcg"><option value="">Aucun</option></select>
     <h4 id="sheet-fields-title" class="backup-heading">Colonnes à inclure</h4>
     <div id="sheet-fields" role="group" aria-labelledby="sheet-fields-title"></div>
     <button id="sheet-export" type="button">Télécharger le fichier .xlsx</button>
     <button id="sheet-csv" type="button">Télécharger le fichier .csv</button>
     <button id="sheet-csv-import" type="button">Importer un CSV ou un export Sheets</button>
     <input id="sheet-csv-file" type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" hidden>
    </div>
   </details>
  </div>`;
 $('#view').append(pane);
 const importInput=pane.querySelector('#import');
 const importStatus=pane.querySelector('.backup-file');
 pane.querySelector('#backup-import-button').onclick=()=>importInput.click();
 const sheetPanel=pane.querySelector('.backup-sheet');
 const sheetColumns=[['prestigeValue','Prestige'],['prestigeReference','Référence du Prestige'],['name','Nom'],['tcg','TCG'],['set','Set'],['ref','Référence'],['lang','Langue'],['rarity','Rareté'],['type','Type'],['publisher','Éditeur'],['year','Année'],['month','Mois de sortie'],['illustrator','Illustrateur'],['color','Couleur'],['shop','Échoppe'],['firstEdition','Première édition'],['cardDetail','Détail'],['releaseDate','Date de sortie exacte'],['acquisitionDate','Date d’acquisition vérifiée'],['integrityUnavailable','Informations indisponibles'],['selfPublished','Auto-édition'],['condition','État de conservation']];
 const sheetFields=sheetPanel.querySelector('#sheet-fields');
 sheetColumns.forEach(([key,label],i)=>{const lab=document.createElement('label');const input=document.createElement('input');input.type='checkbox';input.value=key;input.checked=(i>=2&&i<11)||key==='firstEdition'||key==='cardDetail'||key==='selfPublished';lab.append(input,document.createTextNode(label));sheetFields.append(lab)});
 const sheetScope=sheetPanel.querySelector('#sheet-scope');
 const excludedTcg=sheetPanel.querySelector('#sheet-excluded-tcg');
 const games=new Map();
 for(const label of ordered(state.cards.map(c=>c.tcg).filter(Boolean))){
  const id=tcgCanonical(label);
  if(!games.has(id))games.set(id,tcgLabel(id,label));
 }
 for(const [id,label] of games){
  const option=document.createElement('option');
  option.value=id;
  option.textContent=label;
  sheetScope.append(option.cloneNode(true));
  excludedTcg.append(option);
 }
 excludedTcg.value=games.has(state.sheetsExcludedTcgId)?state.sheetsExcludedTcgId:'';
 excludedTcg.onchange=()=>{
  state.sheetsExcludedTcgId=excludedTcg.value;
  save();
 };
 const getSheetRows=(raw=false)=>{
  const cols=[...sheetFields.querySelectorAll('input:checked')].map(input=>sheetColumns.find(c=>c[0]===input.value));
  if(!cols.length){alert('Sélectionnez au moins une colonne.');return}
  const cards=state.cards.filter(c=>{
   const id=tcgCanonical(c.tcg);
   const matchesScope=!sheetScope.value||id===sheetScope.value;
   return matchesScope&&(!excludedTcg.value||id!==excludedTcg.value);
  }).sort((a,b)=>['tcg','set','ref','name'].map(k=>String(a[k]||'').localeCompare(String(b[k]||''),'fr',{numeric:true,sensitivity:'base'})).find(n=>n!==0)||0);
  const value=prestigeValuesFor();
 return [cols.map(c=>c[1]),...cards.map(c=>cols.map(([k])=>k==='prestigeValue'?value(c):k==='condition'?(cardConditionNames[cardCondition(c)]||''):k==='firstEdition'?(c.firstEdition===true?'Oui':'Non'):k==='set'?(raw?c.set:setDisplay(c.tcg,c.set)):k==='color'?cardColors(c)[0]||'':k==='illustrator'?cardIllustrators(c).join(' · '):k==='publisher'?(raw?cardCredits(c,'publisher'):cardPublishers(c)).join(' · '):k==='selfPublished'?(c.selfPublished===true?'Oui':'Non'):k==='integrityUnavailable'?integrityUnavailable(c).join('|'):c[k]??''))];
 };
 prestigeBindCsv(sheetPanel,sheetColumns,getSheetRows);
 sheetPanel.querySelector('#sheet-export').onclick=()=>{
  const rows=getSheetRows();
  if(!rows)return;
  // Classeur XLSX autonome : cellules de texte explicites, sans bibliothèque externe.
  const xmlEscape=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch])).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'');
  const columnName=n=>{let out='';for(n++;n;n=Math.floor((n-1)/26))out=String.fromCharCode(65+(n-1)%26)+out;return out};
  const sheetXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
   '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetData>'+
   rows.map((row,ri)=>'<row r="'+(ri+1)+'">'+row.map((v,ci)=>'<c r="'+columnName(ci)+(ri+1)+'" t="inlineStr"'+(ri===0?' s="1"':'')+'><is><t xml:space="preserve">'+xmlEscape(v)+'</t></is></c>').join('')+'</row>').join('')+
   '</sheetData><autoFilter ref="A1:'+columnName(rows[0].length-1)+rows.length+'"/></worksheet>';
  const entries=[
   ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
   ['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
   ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Collection" sheetId="1" r:id="rId1"/></sheets></workbook>'],
   ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
   ['xl/styles.xml','<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font/><font><b/></font></fonts><fills count="1"><fill><patternFill patternType="none"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>'],
   ['xl/worksheets/sheet1.xml',sheetXml]
  ];
  const encoder=new TextEncoder(),chunks=[],central=[];let offset=0;
  const u16=n=>[n&255,(n>>>8)&255],u32=n=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];
  const crc32=bytes=>{let crc=-1;for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xEDB88320:0)}return (crc^-1)>>>0};
  for(const [name,content] of entries){
   const filename=encoder.encode(name),data=encoder.encode(content),crc=crc32(data);
   const local=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(filename.length),...u16(0),...filename]);
   chunks.push(local,data);
   central.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(filename.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset),...filename]));
   offset+=local.length+data.length;
  }
  const centralSize=central.reduce((n,x)=>n+x.length,0);
  const footer=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(entries.length),...u16(entries.length),...u32(centralSize),...u32(offset),...u16(0)]);
  const blob=new Blob([...chunks,...central,footer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const url=URL.createObjectURL(blob),link=document.createElement('a'),now=new Date(),pad=n=>String(n).padStart(2,'0');
  link.href=url;link.download='Binder33_Collection_'+now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate())+'.xlsx';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 pane.querySelector('#export').onclick=()=>{const now=new Date(),version=binderVersion(state.rpg?.awake),pad=n=>String(n).padStart(2,'0'),date=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`,time=`${pad(now.getHours())}h${pad(now.getMinutes())}m${pad(now.getSeconds())}`,backup={...state,exportMetadata:{appVersion:version,exportedAt:now.toISOString(),localDate:date,localTime:time,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone}};let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));a.download=`Binder33_v${version}_${date}_${time}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 importInput.onchange=async()=>{
  const file=importInput.files[0];
  if(!file)return;
  importInput.value='';
  importStatus.textContent=file.name;
  importStatus.hidden=false;
  try{let s=JSON.parse(await file.text());if(!Array.isArray(s.cards)||!s.lists||!s.flags||!Number.isInteger(s.nextId)||!validTrioReviews(s.trioReviews)||!keys.filter(k=>!optionalCardLists.has(k)).every(k=>Array.isArray(s.lists[k]))||!s.cards.every(c=>Number.isInteger(c.id)&&Object.keys(fields).every(k=>optionalCardLists.has(k)?(c[k]==null||typeof c[k]==='string'):typeof c[k]==='string')))throw Error();prestigeReferenceValidate(s);scribeValidateStored(s.scribeAcquisition);if(confirm('Remplacer la collection actuelle ?'+(scribeBatch()?' La file d’import assisté actuelle sera remplacée par celle de la sauvegarde.':''))){const protectedUrgent=state.rpg?.urgent;const protectedRpg=state.rpg;if(protectedRpg?.awake){const importedRpg=s.rpg;if(!importedRpg?.awake){s.rpg=structuredClone(protectedRpg)}else{const guarded=protectedUrgent&&(['pending','quiz'].includes(protectedUrgent.status)||protectedUrgent.sanction?.until>Date.now());if(guarded)s.rpg.urgent=structuredClone(protectedUrgent);s.rpg.urgentDraws={...(importedRpg.urgentDraws||{}),...(protectedRpg.urgentDraws||{})};s.rpg.awake=protectedRpg.awake;for(const key of ['artifacts','advent','adventTitleEquipped','artifactOrnament','artifactTruce','dailyExtension'])if(importedRpg[key]===undefined&&protectedRpg[key]!==undefined)s.rpg[key]=structuredClone(protectedRpg[key]);s.rpg.bonus=Math.max(Number(importedRpg.bonus)||0,Number(protectedRpg.bonus)||0);s.rpg.questArchive=[...(importedRpg.questArchive||[]),...(protectedRpg.questArchive||[])].filter((x,i,arr)=>arr.findIndex(y=>y.type===x.type&&y.quest?.period===x.quest?.period)===i)}}prestigeRestore(state,s);seasonRestore(state,s);sealedB33Restore(state,s);resetProgressionForImport();state=s;achievementReady=false;normalizeOrder();try{save();render()}finally{startProgressionTracking()}}}catch{alert('Sauvegarde invalide.')}
 };
}

function bindProgressV2(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='progress-v2';
 pane.innerHTML='<summary>Progression</summary><div class="settings-body">'+titleSettings()+'<p class="muted">Vérification des succès et de leur cohérence avec la collection et le journal.</p><button id="progress-audit" type="button">Vérifier les succès</button></div>';
 $('#view').append(pane);
 pane.querySelector('#progress-audit').onclick=auditAchievements;
 pane.querySelector('#collector-title-select').onchange=e=>{const id=e.target.value;if(id&&!availableTitles().some(a=>a.id===id))return;state.collectorTitle=id;delete state.rpg?.adventTitleEquipped;save();renderCollectorTitle()};
}

function organizeSettingsV2(){
 function fold(parent,title,children){
  const d=document.createElement('details');d.className='settings-accordion settings-subaccordion';
  const summary=document.createElement('summary');summary.textContent=title;d.append(summary);
  const body=document.createElement('div');body.className='settings-body';
  for(const n of children)body.append(n);d.append(body);parent.append(d);return d;
 }
 function organize(parent,groups){
  const nodes=[...parent.children],idx=id=>nodes.findIndex(n=>n.id===id);
  for(const [title,first,last] of groups){
   const start=idx(first),end=last?idx(last):nodes.length;
   if(start<0||end<start)throw Error('Paramètre manquant '+first);
   fold(parent,title,nodes.slice(start,end).filter(n=>!/^H[1-6]$/.test(n.tagName)));
  }
  [...parent.children].filter(n=>/^H[1-6]$/.test(n.tagName)).forEach(n=>n.remove());
 }
 const tcgBox=document.querySelector('#tcg-v2 .settings-body');
 if(tcgBox)organize(tcgBox,[['Renommer','tcg-v2-rename','tcg-v2-merge'],['Fusionner','tcg-v2-merge','tcg-v2-aliases'],['Alias connus','tcg-v2-aliases',null]]);
 const sets=document.querySelector('#sets-v2 .settings-body');if(!sets)return;
 const create=sets.querySelector('section');if(create)create.remove();
 const standalone=sets.querySelector('#sv-create-single').closest('section');standalone.remove();
 organize(sets,[['TCG lié','sv-tcg','sv-abbr'],['Acronyme','sv-abbr','sv-name'],['Renommer','sv-name','sv-merge'],['Fusionner','sv-merge','sv-group-current'],['Regrouper les sets','sv-group-current','sv-lang'],['Dates de sortie','sv-lang','sv-publisher'],['Éditeur associé','sv-publisher','sv-aliases'],['Alias connus','sv-aliases',null]]);
 if(create)fold(sets,'Créer un regroupement',[create]);
 fold(sets,'Créer un set',[standalone]);
 const deletion=document.createElement('section');deletion.className='section';
 deletion.innerHTML='<p class="muted">Supprime uniquement un set inutilisé. Si des cartes lui sont associées, la suppression est bloquée pour protéger la collection.</p><button type="button" id="sv-delete-set">Supprimer le set sélectionné</button>';
 fold(sets,'Supprimer un set',[deletion]);
 deletion.querySelector('#sv-delete-set').onclick=()=>{
  const current=setEntries().find(entry=>entry.id===$('#sv-set').value);
  const {name='',tcg=''}=current||{};
  if(!name){alert('Sélectionne un set à supprimer.');return}
  const affected=state.cards.filter(c=>norm(c.set)===norm(name)&&tcgCanonical(c.tcg)===tcgCanonical(tcg));
  if(affected.length){alert('Suppression impossible : « '+name+' » est utilisé par '+affected.length+' carte'+(affected.length>1?'s':'')+'.\n\nFusionne ce set ou modifie les cartes concernées avant de le supprimer. Aucune carte n’a été modifiée.');return}
  if(!confirm('Supprimer définitivement le set « '+name+' » du TCG « '+tcg+' » ?\n\nSes correspondances et son appartenance à un regroupement seront retirées. Les autres sets et cartes seront conservés.'))return;
  const family=setFamilyFor(tcg,name);
  if(family&&!preserveSetFamilyAcronym(family))return;
  state.setRegistry=state.setRegistry.filter(entry=>entry!==current);
  syncSetList();
  state.setAbbreviations=(state.setAbbreviations||[]).filter(r=>!(tcgCanonical(r.tcg)===tcgCanonical(tcg)&&norm(r.set)===norm(name)));
  for(const family of state.setFamilies||[])if(tcgCanonical(family.tcg)===tcgCanonical(tcg))family.members=family.members.filter(n=>norm(n)!==norm(name));
  state.setFamilies=(state.setFamilies||[]).filter(f=>f.members.length>=2);
  if(state.yearRules)state.yearRules=state.yearRules.filter(r=>!(tcgCanonical(r.tcg)===tcgCanonical(tcg)&&norm(r.set)===norm(name)));
  if(state.publisherRules)state.publisherRules=state.publisherRules.filter(r=>!(tcgCanonical(r.tcg)===tcgCanonical(tcg)&&norm(r.set)===norm(name)));
  save();render();const pane=document.querySelector('#sets-v2');if(pane)pane.open=true;alert('Set supprimé des paramètres. Aucune carte modifiée.');
 };

 const group=[...sets.querySelectorAll(':scope > details')].find(d=>d.querySelector(':scope > summary')?.textContent==='Regrouper les sets');
 const body=group.querySelector('.settings-body');
 const extra=document.createElement('section');extra.className='section';
 extra.innerHTML='<h4>Ajouter un set au regroupement</h4><p class="muted">Choisis un set existant ou crée un nouveau set. Les cartes ne seront pas modifiées.</p><label>Set existant</label><select id="sv-existing-member"></select><button type="button" id="sv-existing-member-save">Ajouter le set existant</button><label>Nouveau set</label><input id="sv-new-set-name" placeholder="Nom du nouveau set"><button type="button" id="sv-new-set-save">Créer et ajouter ce set</button>';
 body.append(extra);
 const getEntry=()=>setEntries().find(entry=>entry.id===$('#sv-set').value);
 const getSet=()=>getEntry()?.name||'';
 const getTcg=()=>getEntry()?.tcg||'';
 const getFamily=()=> (state.setFamilies||[]).find(f=>tcgCanonical(f.tcg)===tcgCanonical(getTcg())&&f.members.some(n=>norm(n)===norm(getSet())));
 const dropdown=extra.querySelector('#sv-existing-member');
 function draw(){
  const f=getFamily(),t=getTcg(),box=document.querySelector('#sv-group-current');
  dropdown.innerHTML='<option value="">Choisir un set existant</option>'+setNamesFor(t).filter(n=>n!==getSet()&&!setFamilyFor(t,n)).map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
  if(!f){box.innerHTML='<p class="muted">Aucun regroupement pour ce set. Tu peux en créer un avec les options ci-dessous.</p>';return}
  box.innerHTML='<p><strong>'+esc(f.name)+'</strong></p>'+f.members.map((n,i)=>'<div class="row" style="align-items:center;justify-content:space-between;gap:8px;padding:5px 0"><span style="overflow-wrap:anywhere">'+esc(n)+'</span><button type="button" data-remove-member="'+i+'">Retirer</button></div>').join('')+'<button type="button" id="sv-group-unlink">Délier ce regroupement</button>';
  box.querySelectorAll('[data-remove-member]').forEach(button=>button.onclick=()=>{
   const member=f.members[Number(button.dataset.removeMember)];
   if(!member||!confirm('Retirer « '+member+' » du regroupement « '+f.name+' » ?\nLe set et ses cartes restent conservés.'))return;
   if(!preserveSetFamilyAcronym(f))return;
   const id=getEntry()?.id;
   f.members=f.members.filter(n=>n!==member);
   if(f.members.length<2)state.setFamilies=state.setFamilies.filter(g=>g!==f);
   save();render();reopen(id);
  });
  box.querySelector('#sv-group-unlink').onclick=()=>{const id=getEntry()?.id;if(!confirm('Délier ce regroupement ? Les sets et cartes restent conservés.')||!preserveSetFamilyAcronym(f))return;state.setFamilies=state.setFamilies.filter(g=>g!==f);save();render();reopen()};
 }
 function reopen(preferred){
  const pane=document.querySelector('#sets-v2');if(!pane)return;pane.open=true;
  const choice=document.querySelector('#sv-set');
  if(preferred&&[...choice.options].some(o=>o.value===preferred))choice.value=preferred;
  choice.dispatchEvent(new Event('change'));
  const accordion=[...pane.querySelectorAll('details')].find(d=>d.querySelector(':scope > summary')?.textContent==='Regrouper les sets');
  if(accordion)accordion.open=true;
 }
 function attach(name,isNew){
  const existing=getFamily(),t=getTcg(),base=getSet();
  if(!base||!t||!setEntry(t,base)){alert('Sélectionne un set et son TCG lié.');return}
  if(!name){alert('Choisis ou saisis un nom de set.');return}
  if(norm(name)===norm(base)){alert('Choisis un nom différent du set sélectionné.');return}
  if(existing?.members.some(n=>norm(n)===norm(name))){alert('Ce set appartient déjà au regroupement.');return}
  if(setFamilyFor(t,name)){alert('Ce set appartient déjà à un autre regroupement.');return}
  if(isNew){
   if(setEntry(t,name,true)){alert('Ce nom existe déjà. Utilise le menu des sets existants.');return}
  }else if(!setEntry(t,name)){alert('Le set doit appartenir au même TCG.');return}
  const label=existing?.name||document.querySelector('#sv-group-name')?.value.trim()||'';
  if(!label){alert('Indique le nom du regroupement avant de créer ou rattacher le set.');return}
  const duplicate=(state.setFamilies||[]).some(g=>g!==existing&&tcgCanonical(g.tcg)===tcgCanonical(t)&&norm(g.name)===norm(label));
  if(duplicate){alert('Un regroupement porte déjà ce nom pour ce TCG.');return}
  if(!confirm((existing?'Rattacher':'Créer le regroupement « '+label+' » et y rattacher')+' « '+name+' »'+(existing?' au regroupement « '+label+' »':' avec « '+base+' »')+' ?'))return;
  const acronym=combineSetAcronyms(t,[base,name]);
  if(acronym.conflict){alert('Les indications d’acronyme sont incompatibles. Vérifie-les avant de rattacher le set.');return;}
  if(isNew){registerSet(t,name);syncSetList()}
  if(existing)existing.members.push(name);
  else state.setFamilies=[...(state.setFamilies||[]),{id:'set:'+Date.now(),tcg:t,name:label,members:[base,name]}];
  if(acronym.abbr||acronym.absent)syncSetAcronym(t,existing?.members||[base,name],acronym.abbr,acronym.absent);
  const id=getEntry()?.id;save();render();reopen(id);alert(existing?'Set ajouté au regroupement.':'Regroupement créé avec les deux sets. Aucune carte modifiée.');
 }
 extra.querySelector('#sv-existing-member-save').onclick=()=>attach(dropdown.value,false);
 extra.querySelector('#sv-new-set-save').onclick=()=>attach(extra.querySelector('#sv-new-set-name').value.trim(),true);
 const selector=document.querySelector('#sv-set'),oldSelect=selector.onchange;
 selector.onchange=()=>{oldSelect?.();draw()};
 draw();
}
document.querySelectorAll('nav button').forEach(button=>button.onclick=event=>{
 const navigate=()=>navigateBinder(button.dataset.page);
 if(button.dataset.page==='stats'||button.dataset.page==='collection')presentBinderDestination(event,navigate);
 else navigate();
});
function navigateBinder(destination){
 cancelBinderDestinationPresentation();
 if(destination!=='stats')companionArcadeReturn=null;
 if(destination!=='collection'&&questSearchRequest())activeQuestAction=null;
 if(destination==='stats'&&page==='stats'&&statsSection&&$('[data-stats-back]')&&!rpgSanctionActive('stats')){
  closeStatsSection();
  return;
 }
 if(destination==='stats'&&page==='journal'&&companionJournalReturn&&!rpgSanctionActive('stats')){
  companionReturnFromJournal();
  return;
 }
 if(destination!=='journal')companionJournalReturn=null;
 if(destination==='stats'&&chronicleReturn?.destination===page&&!rpgSanctionActive('stats')){
  returnToChronicles();
  return;
 }
 if(destination==='journal'&&page==='journal'&&journalSection!=='home'&&$('[data-journal-view]')){
  journalNavigate('home');
  return;
 }
 if(destination==='journal'&&page!=='journal'){
  journalSection='home';
  journalHomeScroll=0;
 }
 if(destination!=='collection'&&atlasCollectionScope?.chronicle)atlasRestoreCollectionPreferences();
 if(destination!==page)chronicleReturn=null;
 if(destination==='stats'&&page==='collection'&&!rpgSanctionActive('stats')){
  const target=artisanCollectionReturn?'artisans':echoReturn?'echos-du-temps':
   companionReturn?'compagnons':treasureReturn?'tresors':atlasReturn?'mondes':'';
  if(target&&binderBackTo('#/statistiques/'+target,()=>navigateBinder(destination)))return;
 }
 if(destination==='stats'&&page==='collection'&&artisanCollectionReturn&&!rpgSanctionActive('stats')){
  artisanReturnFromCollection();
  return;
 }
 if(destination==='stats'&&page==='collection'&&echoReturn&&!rpgSanctionActive('stats')){
  returnToTimeEchoes();
  return;
 }
 if(destination!=='collection'&&atlasCollectionScope?.echo)atlasRestoreCollectionPreferences();
 if(destination!=='collection')artisanCollectionReturn=null;
 if(destination==='stats'&&page==='collection'&&companionReturn&&!rpgSanctionActive('stats')){
  const {top,selected,key,value,label}=companionReturn;
  if(atlasCollectionScope?.companion)atlasRestoreCollectionPreferences();
  else companionReturn=null;
  page='stats';
  statsSection='companions';
  companionSelected=selected;
  render();
  [...document.querySelectorAll('.companions-route [data-stat-key],.companions-route [data-route-label]')].find(button=>
   label?button.dataset.routeLabel===label:button.dataset.statKey===key&&button.dataset.statValue===value)?.focus({preventScroll:true});
  binderDocumentScroller().scrollTop=top;
  return;
 }
 if(destination==='stats'&&page==='collection'&&treasureReturn&&!rpgSanctionActive('stats')){
  const {top,label,ids,fold}=treasureReturn;
  atlasRestoreCollectionPreferences();
  page='stats';statsSection='treasures';render();
  const source=[...document.querySelectorAll('.treasures-gallery [data-treasure-ids]')].find(button=>
   button.dataset.treasureLabel===label&&button.dataset.treasureIds===ids&&button.closest('[data-stat-fold]')?.dataset.statFold===fold);
  if(source){
   const details=source.closest('details');
   if(details&&!details.open)binderOpenFold(details);
   source.focus({preventScroll:true});
  }
  binderDocumentScroller().scrollTop=top;
  return;
 }
 if(destination==='stats'&&page==='collection'&&atlasReturn&&!rpgSanctionActive('stats')){
  const {top,left,key,value}=atlasReturn;
  atlasRestoreCollectionPreferences();
  page='stats';
  statsSection='worlds';
  render();
  const links=$('#view').querySelectorAll('.worlds-atlas [data-stat-key]');
  const source=[...links].find(button=>button.dataset.statKey===key&&button.dataset.statValue===value);
  source?.focus({preventScroll:true});
  const chart=source?.closest('.atlas-histogram-columns');
  if(chart&&left!==undefined)chart.scrollLeft=left;
  binderDocumentScroller().scrollTop=top;
  return;
 }
 if(destination===page)return;
 if(destination==='stats'){
  resetStatsHomeVisit();
  statsSection='';
  companionSelected='';
  companionReturn=null;
  resetArtisanVisit();
  resetTimeEchoes();
  chronicleSelected='';
  chronicleRegistry=false;
  chronicleSeen.clear();
  statsHomeScroll=0;
 }
 page=destination;
 render();
 if(destination==='stats'||destination==='journal')binderDocumentScroller().scrollTop=0;
}
function normalizeOrder(){
 if(state.binderOrderVersion===1)return;
 state.cards.sort((a,b)=>a.id-b.id);
 state.binderOrderVersion=1;
}
async function init(){
 try{
  savedBinderState=await binderLoadSnapshot();
  binderAssertWriter();
  state=JSON.parse(savedBinderState);
  if(!state){
   const response=await fetchBinderData('cards.json');
   if(!response.ok)throw new Error('Collection initiale indisponible');
   const cards=await response.json();
   state={cards,nextId:Math.max(0,...cards.map(c=>c.id))+1,
    lists:Object.fromEntries(keys.map(k=>[k,ordered(cards.map(c=>c[k]).filter(Boolean))])),
    flags:{FR:'🇫🇷',EN:'🇬🇧',JP:'🇯🇵',KO:'🇰🇷'}};
   save();
   await binderSealMigration();
   binderAssertWriter();
  }
  prestigeReferenceValidate(state);
  scribeValidateStored(state.scribeAcquisition);
  state.achievements??=[];
  await ascensionResolveRelease();
  normalizeOrder();
  systemCallCapture();
  rpgResetDailyOnce();
  save();
  const reading=binderStartRoute();
  render();
  if(ascensionOnOpen())render();
  binderRestoreReading(reading);
  startProgressionTracking();
  restoreAchievementNotices();
  restoreProgressionNotices();
  dailyEcho();
  achievementNoticeVisibility();
  document.querySelector('body > nav').inert=false;
  queueBinderWorker();
  void sealedB33Resume();
  scribeSchedule();
 }catch(error){
  state=undefined;
  $('#view').textContent='Impossible de charger la collection.';
  throw new Error(error.message||'Impossible de charger la collection.',{cause:error});
 }
}
const achievementColors=['#aaa','#52c878','#529dff','#b56cff','#eab54d','#ef4444'];
const achievements=[{"id":"a1","name":"Le départ de l’Expédition","desc":"Posséder 1 carte.","t":0,"goal":1,"secret":false},{"id":"a2","name":"Jamais deux sans trois","desc":"Posséder 3 cartes.","t":0,"goal":3,"secret":false},{"id":"a3","name":"Le chiffre du destin","desc":"Posséder 33 cartes.","t":1,"goal":33,"secret":false},{"id":"a4","name":"La onzième heure","desc":"Posséder 111 cartes.","t":2,"goal":111,"secret":false},{"id":"a5","name":"Les étoiles s’alignent","desc":"Posséder 333 cartes.","t":3,"goal":333,"secret":false},{"id":"a6","name":"La dernière ligne droite","desc":"Posséder 999 cartes.","t":4,"goal":999,"secret":false},{"id":"a7","name":"Au-delà des archives","desc":"Posséder 3333 cartes.","t":5,"goal":3333,"secret":false},{"id":"a8","name":"Trois portes, un destin","desc":"Posséder des cartes de 3 TCG différents.","t":1,"goal":3,"secret":false},{"id":"a9","name":"Le treizième monde","desc":"Posséder des cartes de 13 TCG différents.","t":2,"goal":13,"secret":false},{"id":"a10","name":"L’Atlas des impossibles","desc":"Posséder des cartes de 33 TCG différents.","t":3,"goal":33,"secret":false},{"id":"a11","name":"Les premières annales","desc":"Posséder des cartes de 3 sets différents.","t":1,"goal":3,"secret":false},{"id":"a12","name":"La bibliothèque d’Alexandrie","desc":"Posséder des cartes de 13 sets différents.","t":2,"goal":13,"secret":false},{"id":"a13","name":"Les archives du multivers","desc":"Posséder des cartes de 33 sets différents.","t":3,"goal":33,"secret":false},{"id":"a14","name":"La pierre de Rosette","desc":"Posséder des cartes de 3 langues différentes.","t":1,"goal":3,"secret":false},{"id":"a15","name":"Le monde sans sous-titres","desc":"Posséder des cartes de 6 langues différentes.","t":2,"goal":6,"secret":false},{"id":"a16","name":"Le tour du monde en neuf langues","desc":"Posséder des cartes de 9 langues différentes.","t":3,"goal":9,"secret":false},{"id":"a17","name":"Trois degrés de gloire","desc":"Posséder des cartes de 3 raretés différentes.","t":1,"goal":3,"secret":false},{"id":"a18","name":"L’échelle des élus","desc":"Posséder des cartes de 13 raretés différentes.","t":2,"goal":13,"secret":false},{"id":"a19","name":"Le cabinet des merveilles","desc":"Posséder des cartes de 33 raretés différentes.","t":3,"goal":33,"secret":false},{"id":"a20","name":"Les trois visages du papier","desc":"Posséder des cartes de 3 types différents.","t":1,"goal":3,"secret":false},{"id":"a21","name":"Le prisme aux six reflets","desc":"Posséder des cartes de 6 types différents.","t":2,"goal":6,"secret":false},{"id":"a22","name":"L’atelier des alchimistes","desc":"Posséder des cartes de 13 types différents.","t":3,"goal":13,"secret":false},{"id":"a23","name":"La première Triforce","desc":"Posséder 3 cartes partageant le même TCG.","t":0,"goal":3,"secret":false},{"id":"a24","name":"Un monde à part","desc":"Posséder 33 cartes partageant le même TCG.","t":2,"goal":33,"secret":false},{"id":"a25","name":"Le royaume aux 333 trésors","desc":"Posséder 333 cartes partageant le même TCG.","t":4,"goal":333,"secret":false},{"id":"a26","name":"Les trois mousquetaires","desc":"Posséder un Trio de trois variantes admissibles au moins.","t":0,"goal":1,"secret":false},{"id":"a27b","name":"Les terres d’un seul royaume","desc":"Posséder des cartes de 33 sets distincts dans un même TCG.","t":2,"goal":33,"secret":false},{"id":"a28b","name":"La mémoire des éditions","desc":"Posséder des cartes de 333 sets distincts, tous TCG confondus.","t":4,"goal":333,"secret":false},{"id":"a29","name":"Trois mots de passe","desc":"Posséder 3 cartes de la même langue.","t":0,"goal":3,"secret":false},{"id":"a30","name":"Parlez-vous 33 ?","desc":"Posséder 33 cartes de la même langue.","t":2,"goal":33,"secret":false},{"id":"a31","name":"La voix d’un empire","desc":"Posséder 333 cartes de la même langue.","t":4,"goal":333,"secret":false},{"id":"a32","name":"Trois fois le même trésor","desc":"Posséder 3 cartes de la même rareté.","t":0,"goal":3,"secret":false},{"id":"a33","name":"Le rang des 33","desc":"Posséder 33 cartes de la même rareté.","t":2,"goal":33,"secret":false},{"id":"a34","name":"L’ordre des égaux","desc":"Posséder 333 cartes de la même rareté.","t":4,"goal":333,"secret":false},{"id":"a35","name":"La triple empreinte","desc":"Posséder 3 cartes du même type.","t":0,"goal":3,"secret":false},{"id":"a36","name":"Les 33 reflets","desc":"Posséder 33 cartes du même type.","t":2,"goal":33,"secret":false},{"id":"a37","name":"La forge des 333","desc":"Posséder 333 cartes du même type.","t":4,"goal":333,"secret":false},{"id":"a38","name":"À toi de choisir !","desc":"Posséder 3 cartes Pokémon.","t":0,"goal":3,"secret":false},{"id":"a39","name":"Attrapez-les tous !","desc":"Posséder 33 cartes Pokémon.","t":2,"goal":33,"secret":false},{"id":"a40","name":"Les trois amiraux","desc":"Posséder 3 cartes One Piece.","t":0,"goal":3,"secret":false},{"id":"a41","name":"En route vers Laugh Tale","desc":"Posséder 33 cartes One Piece.","t":2,"goal":33,"secret":false},{"id":"a42","name":"Bienvenue au pays des rêves","desc":"Posséder 3 cartes Dreamland.","t":0,"goal":3,"secret":false},{"id":"a43b","name":"Les treize constellations","desc":"Posséder au moins 3 cartes dans chacun de 13 TCG différents.","t":2,"goal":13,"secret":false},{"id":"a44","name":"Trois voies vers le Nexus","desc":"Posséder 3 cartes Riftbound.","t":0,"goal":3,"secret":false},{"id":"a45","name":"La Faille est à nous","desc":"Posséder 33 cartes Riftbound.","t":2,"goal":33,"secret":false},{"id":"a46","name":"Trois terrains, un sort","desc":"Posséder 3 cartes Magic.","t":0,"goal":3,"secret":false},{"id":"a47","name":"L’étincelle du Planeswalker","desc":"Posséder 33 cartes Magic.","t":2,"goal":33,"secret":false},{"id":"a48","name":"Il était une fois trois encres","desc":"Posséder 3 cartes Lorcana.","t":0,"goal":3,"secret":false},{"id":"a49","name":"La quête du Lore","desc":"Posséder 33 cartes Lorcana.","t":2,"goal":33,"secret":false},{"id":"a50","name":"Le pouvoir du monochrome","desc":"Posséder 3 cartes de la même couleur.","t":0,"goal":3,"secret":false},{"id":"a51","name":"Les 33 nuances","desc":"Posséder 33 cartes de la même couleur.","t":2,"goal":33,"secret":false},{"id":"a52","name":"Le règne d’une couleur","desc":"Posséder 333 cartes de la même couleur.","t":4,"goal":333,"secret":false},{"id":"a53","name":"Les trois couleurs primaires","desc":"Posséder 3 couleurs distinctes.","t":0,"goal":3,"secret":false},{"id":"a54","name":"Au bout de l’arc-en-ciel","desc":"Posséder 7 couleurs distinctes.","t":2,"goal":7,"secret":false},{"id":"a55","name":"Le spectre interdit","desc":"Posséder 13 couleurs distinctes.","t":3,"goal":13,"secret":false},{"id":"a56","name":"Le premier fantôme","desc":"Posséder 1 carte sans couleur.","t":0,"goal":1,"secret":false},{"id":"a57","name":"Les trois ombres","desc":"Posséder 3 cartes sans couleur.","t":1,"goal":3,"secret":false},{"id":"a58","name":"L’armée des invisibles","desc":"Posséder 33 cartes sans couleur.","t":2,"goal":33,"secret":false},{"id":"a59","name":"Deux âmes, une carte","desc":"Posséder 1 carte bicolore.","t":0,"goal":1,"secret":false},{"id":"a60","name":"La fusion des trois","desc":"Posséder 3 cartes bicolores.","t":1,"goal":3,"secret":false},{"id":"a61","name":"L’alliance des 33","desc":"Posséder 33 cartes bicolores.","t":3,"goal":33,"secret":false},{"id":"a62","name":"Tournez la page","desc":"Remplir 1 page de 12 cartes.","t":0,"goal":1,"secret":false},{"id":"a63","name":"Le premier chapitre","desc":"Remplir 3 pages de 12 cartes.","t":1,"goal":3,"secret":false},{"id":"a64","name":"Le grimoire des 33 pages","desc":"Remplir 33 pages de 12 cartes.","t":3,"goal":33,"secret":false},{"id":"a65","name":"Le miroir aux trois visages","desc":"Une même carte en 3 types.","t":3,"goal":3,"secret":true},{"id":"a66","name":"Les voix de l’écho","desc":"Une même carte en 3 langues.","t":3,"goal":3,"secret":true},{"id":"a67","name":"Le sanctuaire d’un monde","desc":"Une page entière du même TCG.","t":2,"goal":1,"secret":true},{"id":"a68","name":"La table des trois royaumes","desc":"Remplir une page avec exactement 3 TCG, à raison de 4 cartes par TCG.","t":3,"goal":1,"secret":true},{"id":"a69","name":"La couronne des trois mondes","desc":"Posséder au moins 33 cartes dans chacun de 3 TCG différents.","t":4,"goal":3,"secret":true},{"id":"a70","name":"Les trois voix du monde","desc":"Posséder au moins 33 cartes dans chacune de 3 langues différentes.","t":4,"goal":3,"secret":true},{"id":"a71","name":"Le blanc des oubliés","desc":"Une page entière sans couleur.","t":2,"goal":1,"secret":true},{"id":"a72","name":"Les marges de l’histoire","desc":"33 cartes avec une note personnelle.","t":3,"goal":33,"secret":true},{"id":"a73","name":"Le labyrinthe des répétitions","desc":"3 pages consécutives du même TCG.","t":4,"goal":1,"secret":true},{"id":"a74","name":"Le code des 33","desc":"3 cartes dont le nom contient le nombre 33.","t":2,"goal":3,"secret":true},{"id":"a75","name":"Le trône chromatique","desc":"Posséder au moins 33 cartes de chacune de 3 couleurs différentes.","t":4,"goal":3,"secret":true},{"id":"a76","name":"Le nombre de la Bête","desc":"Posséder 666 cartes.","t":4,"goal":666,"secret":true}];
function groups(C,k){const m=new Map();for(const c of C){const values=k==='publisher'?cardPublishers(c).map(norm):[k==='rarity'?rarityKey(c[k]):k==='set'?setGroupKey(c.tcg,c.set):cardFieldKey(c,k)];for(const v of values.filter(Boolean)){if(!m.has(v))m.set(v,[]);m.get(v).push(c)}}return [...m.values()]}
function distinct(C,k){return groups(C,k).length}function maxGroup(C,k){return groups(C,k).reduce((m,g)=>Math.max(m,g.length),0)}
function maxColor(C){return Math.max(0,...Object.keys(cardPalette()).map(k=>C.filter(c=>cardColors(c).includes(k)).length))}
function pages(C){return Array.from({length:Math.floor(C.length/12)},(_,i)=>C.slice(i*12,i*12+12))}
function legacyVariantProgress(C,k){let m=new Map();for(const c of C){let id=JSON.stringify([setGroupKey(c.tcg,c.set),norm(c.ref)]);if(!m.has(id))m.set(id,[]);m.get(id).push(c)}return [...m.values()].reduce((v,g)=>Math.max(v,distinct(g,k)),0)}
const achievementChecks=[C=>C.length,C=>C.length,C=>C.length,C=>C.length,C=>C.length,C=>C.length,C=>C.length,C=>distinct(C,"tcg"),C=>distinct(C,"tcg"),C=>distinct(C,"tcg"),C=>distinct(C,"set"),C=>distinct(C,"set"),C=>distinct(C,"set"),C=>distinct(C,"lang"),C=>distinct(C,"lang"),C=>distinct(C,"lang"),C=>distinct(C,"rarity"),C=>distinct(C,"rarity"),C=>distinct(C,"rarity"),C=>distinct(C,"type"),C=>distinct(C,"type"),C=>distinct(C,"type"),C=>maxGroup(C,"tcg"),C=>maxGroup(C,"tcg"),C=>maxGroup(C,"tcg"),C=>trioGroups(C).length,C=>Math.max(0,...groups(C,"tcg").map(g=>distinct(g,"set"))),C=>new Set(C.filter(c=>norm(c.set)).map(c=>setGroupKey(c.tcg,c.set))).size,C=>maxGroup(C,"lang"),C=>maxGroup(C,"lang"),C=>maxGroup(C,"lang"),C=>maxGroup(C,"rarity"),C=>maxGroup(C,"rarity"),C=>maxGroup(C,"rarity"),C=>maxGroup(C,"type"),C=>maxGroup(C,"type"),C=>maxGroup(C,"type"),C=>countTcg(C,"tcg:pokemon"),C=>countTcg(C,"tcg:pokemon"),C=>countTcg(C,"tcg:onepiececardgame"),C=>countTcg(C,"tcg:onepiececardgame"),C=>countTcg(C,"tcg:dreamland"),C=>groups(C,"tcg").filter(g=>g.length>=3).length,C=>countTcg(C,"tcg:riftbound"),C=>countTcg(C,"tcg:riftbound"),C=>countTcg(C,"tcg:magicthegathering"),C=>countTcg(C,"tcg:magicthegathering"),C=>countTcg(C,"tcg:disneylorcana"),C=>countTcg(C,"tcg:disneylorcana"),C=>maxColor(C),C=>maxColor(C),C=>maxColor(C),C=>new Set(C.flatMap(cardColors)).size,C=>new Set(C.flatMap(cardColors)).size,C=>new Set(C.flatMap(cardColors)).size,C=>C.filter(c=>!cardColors(c).length).length,C=>C.filter(c=>!cardColors(c).length).length,C=>C.filter(c=>!cardColors(c).length).length,C=>C.filter(c=>cardColors(c).length===2).length,C=>C.filter(c=>cardColors(c).length===2).length,C=>C.filter(c=>cardColors(c).length===2).length,C=>Math.floor(C.length/12),C=>Math.floor(C.length/12),C=>Math.floor(C.length/12),C=>trioVariationProgress(trioRows(C).map(row=>row.cards.map(trioVariantKey)),1),C=>trioVariationProgress(trioRows(C).map(row=>row.cards.map(trioVariantKey)),0),C=>pages(C).filter(p=>distinct(p,"tcg")===1).length,C=>pages(C).filter(p=>distinct(p,"tcg")===3&&maxGroup(p,"tcg")===4).length,C=>groups(C,"tcg").filter(g=>g.length>=33).length,C=>groups(C,"lang").filter(g=>g.length>=33).length,C=>pages(C).filter(p=>p.every(c=>!cardColors(c).length)).length,C=>C.filter(c=>c.notes.trim()).length,C=>pages(C).filter((p,i,ps)=>i>=2&&distinct([...ps[i-2],...ps[i-1],...p],"tcg")===1).length,C=>C.filter(c=>/\b33\b/.test(c.name)).length,C=>Object.keys(cardPalette()).filter(k=>C.filter(c=>cardColors(c).includes(k)).length>=33).length,C=>C.length];
function temporalDays(){return [...new Set((state.journal?.entries||[]).filter(e=>e.kind==='acquisitions'&&e.cards?.length).map(e=>e.day).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)))].sort()}
function dayNumber(d){return Date.parse(d+'T00:00:00Z')/86400000}
function temporalAge(){const d=(state.journal?.entries||[]).find(e=>e.kind==='foundation')?.day;return d?Math.max(0,dayNumber(journalDay())-dayNumber(d)):0}
function temporalGap(){const d=temporalDays();return Math.max(0,...d.slice(1).map((v,i)=>dayNumber(v)-dayNumber(d[i])))}
function temporalRun(){const d=temporalDays();let best=0,r=0;d.forEach((v,i)=>{r=i&&dayNumber(v)-dayNumber(d[i-1])===1?r+1:1;best=Math.max(best,r)});return best}
const temporalDefs=[
['Les sept premiers soleils',0,7,()=>temporalAge()],['La lune des origines',1,30,()=>temporalAge()],['Le cycle des horizons',2,90,()=>temporalAge()],['Le sablier des anciens',3,180,()=>temporalAge()],['La révolution solaire',4,365,()=>temporalAge()],['Les deux soleils',5,730,()=>temporalAge()],['Les trois empreintes',0,3,()=>temporalDays().length],['Les treize traces',1,13,()=>temporalDays().length],['Les jours gravés',2,33,()=>temporalDays().length],['Les cent aubes',3,100,()=>temporalDays().length],['Le voyageur retrouvé',2,30,()=>temporalGap()],['Le réveil des archives',3,90,()=>temporalGap()],['Trois aubes de suite',1,3,()=>temporalRun()],['Le cercle des mois',4,12,()=>new Set(temporalDays().map(d=>d.slice(0,7))).size],['Le ballet des saisons',2,4,()=>new Set(temporalDays().map(d=>Math.floor((Number(d.slice(5,7))-1)/3))).size],['Le jour des deux trois',3,1,()=>Number(temporalDays().some(d=>d.endsWith('-03-03')))],['L’heure des ombres',3,1,()=>Number((state.journal?.entries||[]).some(e=>e.kind==='acquisitions'&&e.cards?.some(c=>c.at&&(new Date(c.at).getHours()===0&&new Date(c.at).getMinutes()===33))))],['Les années se répondent',4,2,()=>new Set(temporalDays().map(d=>d.slice(0,4))).size]];
const secretFlavors={'nature-secret-a':'Deux mondes en parfaite harmonie.','nature-secret-b':'Une découverte inattendue.','time-secret-a':'Un instant suspendu.'};
const temporalDescriptions=["Attendre 7 jours depuis la fondation de l’expédition.", "Attendre 30 jours depuis la fondation de l’expédition.", "Attendre 90 jours depuis la fondation de l’expédition.", "Attendre 180 jours depuis la fondation de l’expédition.", "Attendre 365 jours depuis la fondation de l’expédition.", "Attendre 730 jours depuis la fondation de l’expédition.", "Ajouter des cartes lors de 3 jours distincts.", "Ajouter des cartes lors de 13 jours distincts.", "Ajouter des cartes lors de 33 jours distincts.", "Ajouter des cartes lors de 100 jours distincts.", "Ajouter une carte après un intervalle d’au moins 30 jours entre deux jours d’acquisition.", "Ajouter une carte après un intervalle d’au moins 90 jours entre deux jours d’acquisition.", "Ajouter au moins une carte par jour pendant 3 jours consécutifs.", "Ajouter des cartes lors de 12 mois distincts.", "Ajouter des cartes dans chacun des quatre trimestres de l’année.", "Ajouter une carte le 3 mars.", "Ajouter une carte à 00h33.", "Ajouter des cartes lors de 2 années civiles différentes."];
temporalDefs.forEach(([name,t,goal,fn],i)=>{achievements.push({id:'time'+(i+1),name,t,goal,secret:true,desc:temporalDescriptions[i],flavor:'Une trace du temps dans votre expédition.'});achievementChecks.push(fn)});
const trioDefs=[['trio3','La triple alliance',1,3,false,'Posséder 3 trios distincts.',C=>trioGroups(C).length],['trio13','Les treize trinités',2,13,false,'Posséder 13 trios distincts.',C=>trioGroups(C).length],['trioUltimate','Le quatrième mousquetaire',0,1,false,'Posséder un Trio sublimé.',C=>trioGroups(C).filter(g=>g.length>=4).length],['trioSecret1','Les couronnes du quatuor',3,3,true,'Posséder 3 Trios sublimés.',C=>trioGroups(C).filter(g=>g.length>=4).length],['trioSecret2','Les trois mondes en miroir',3,3,true,'Posséder des trios dans 3 TCG différents.',C=>new Set(trioGroups(C).map(g=>tcgCanonical(g[0].tcg))).size]];trioDefs.forEach(([id,name,t,goal,secret,desc,fn])=>{achievements.push({id,name,t,goal,secret,desc});achievementChecks.push(fn)});
const ascensionAchievementDefs=[
 ['ascension-week','Au-delà du seuil',2,1,'Sublimer une aventure hebdomadaire.','Une voie parcourue jusqu’à son terme.','weekly'],
 ['ascension-month','Le serment des chroniques',3,1,'Sublimer une aventure mensuelle.','Un chapitre achevé dans sa plénitude.','monthly'],
 ['ascension-whisper','La mémoire des chemins',4,3,'Sublimer trois aventures mensuelles.','Le temps conserve vos traces.','monthly']
];
for(const [id,name,t,goal,desc,flavor,cadence] of ascensionAchievementDefs){achievements.push({id,name,t,goal,desc,flavor,secret:id==='ascension-whisper'});achievementChecks.push(()=>Object.values(state?.rpg?.ascension?.receipts||{}).filter(x=>x.cadence===cadence&&x.verdict==='Sublimation').length);}
let achievementReady=false,achievementQueue=[];
const illustratorAchievements=[
  ['illustrator-gallery','La Galerie des signatures',2,33,'Réunir des cartes illustrées par 33 personnes différentes.',cards=>illustratorRows(cards).length],
  ['illustrator-recognize','Je reconnais ce trait',1,3,'Posséder 3 cartes de références différentes illustrées par la même personne.',cards=>Math.max(0,...illustratorRows(cards).map(row=>row.works.length))],
  ['illustrator-worlds','Un trait entre deux mondes',2,2,'Retrouver des cartes illustrées par la même personne dans deux TCG différents.',cards=>Math.max(0,...illustratorRows(cards).map(row=>new Set(row.works.map(group=>tcgCanonical(group[0].tcg))).size)),true],
  ['illustrator-era','Le pinceau traverse les âges',2,3,'Réunir des cartes distinctes illustrées par la même personne sur trois décennies différentes.',cards=>Math.max(0,...illustratorRows(cards).map(row=>new Set(row.works.map(group=>group.find(card=>validYear(card.year))).filter(Boolean).map(card=>Math.floor(Number(card.year)/10))).size)),true],
  ['illustrator-gifts','Les couleurs des Compagnons',2,3,'Recevoir de trois compagnons différents des cartes illustrées par la même personne.',cards=>Math.max(0,...illustratorRows(cards).map(row=>new Set(row.cards.filter(card=>card.origin==='gift').map(card=>norm(card.donor)).filter(Boolean)).size)),true]
];
for(const [id,name,t,goal,desc,check,secret=false] of illustratorAchievements){
  achievements.push({id,name,t,goal,desc,secret,hideSecretProgress:secret});
  achievementChecks.push(check);
}

// Exploits des Reflets (les secrets restent masqués jusqu’au déblocage).
const refletAchievements=[
 ['reflet-first','Premier Écho',0,1,'Découvrir un groupe de Reflets.',C=>refletGroups(C).ordinary.length,false],
 ['reflet-three','Galerie des Glaces',1,3,'Découvrir trois groupes de Reflets.',C=>refletGroups(C).ordinary.length,false],
 ['reflet-five','Le jeu des miroirs',2,5,'Découvrir cinq groupes de Reflets.',C=>refletGroups(C).ordinary.length,false],
 ['reflet-ten','Mille visages',3,10,'Découvrir dix groupes de Reflets.',C=>refletGroups(C).ordinary.length,false],
 ['reflet-33','Le palais des Reflets',4,33,'Découvrir trente-trois groupes de Reflets.',C=>refletGroups(C).ordinary.length,false],
 ['reflet-multi-first','De l’autre côté du miroir',3,1,'Découvrir un Reflet Multiversel.',C=>refletGroups(C).multiverse.length,true],
 ['reflet-multi-three','Les frontières effacées',4,3,'Découvrir trois Reflets Multiversels.',C=>refletGroups(C).multiverse.length,true]
];
for(const [id,name,t,goal,desc,check,secret] of refletAchievements){achievements.push({id,name,t,goal,desc,secret,hideSecretProgress:secret});achievementChecks.push(check);}
const refletAchievementIds=new Set(refletAchievements.map(([id])=>id));
function reconcileJournal(entries,cards){const ids=new Map(cards.map(c=>[String(c.id),c]));const fields=['name','ref','tcg','set','lang','type'];let removed=0,repaired=0,uncertain=0;const cleaned=entries.map(e=>{if(e.kind!=='acquisitions')return e;return {...e,cards:(e.cards||[]).flatMap(c=>{if(c.id!=null&&ids.has(String(c.id)))return [{...c,id:ids.get(String(c.id)).id}];if(c.id!=null){removed++;return []}const matches=cards.filter(x=>fields.every(k=>cardFieldKey(x,k)===cardFieldKey(c,k)));if(matches.length===1){repaired++;return [{...c,id:matches[0].id}]}uncertain++;return [c]})}}).filter(e=>e.kind!=='acquisitions'||e.cards.length||e.note);return {cleaned,removed,repaired,uncertain}}
function auditAchievements(){
 const old=state.journal.entries;
 const {cleaned,removed,repaired,uncertain}=reconcileJournal(old,state.cards);
 let valid;
 try{
  state.journal.entries=cleaned;
  valid=achievements.filter((achievement,i)=>{
   const {id,goal}=achievement;
   if(id.startsWith('constellation-')||prestigeAchievementIds.has(id))return state.achievements.includes(id);
   if(state.achievements.includes(id)&&(refletAchievementIds.has(id)||
      trioAchievementIds.has(id)&&cleaned.some(entry=>isAchievementEntry(entry,achievement))))return true;
   const progress=achievementChecks[i](state.cards);
   return progress>=goal&&!treasureAchievementBlocked(achievement,progress);
  });
 }finally{
  state.journal.entries=old;
 }
 const set=new Set(valid.map(a=>a.id)),lost=achievements.filter(a=>state.achievements.includes(a.id)&&!set.has(a.id)),titles=lost.filter(a=>Object.prototype.hasOwnProperty.call(collectorTitles,a.id));const d=document.createElement('dialog');d.innerHTML=`<h2>Vérification des exploits</h2><p>Exploits valides : ${valid.length}</p><p>Exploits à reverrouiller : ${lost.length}</p><p>Titres concernés : ${titles.length}</p><p>Acquisitions supprimées à retirer du journal : ${removed}</p><p>Anciennes acquisitions à relier : ${repaired}</p><p>Acquisitions incertaines conservées : ${uncertain}</p><p class="muted">Les cartes ne seront pas modifiées. Les acquisitions identifiées de cartes absentes seront retirées du journal. Les anciennes entrées sans identifiant seront reliées si la correspondance est unique, sinon conservées. Les souvenirs scellés restent inchangés.</p><div class="row"><button id="auditCancel">Annuler</button><button id="auditApply" style="background:#15803d;color:white">Appliquer</button></div>`;document.body.append(d);d.addEventListener('close',()=>d.remove());d.querySelector('#auditCancel').onclick=()=>d.close();d.querySelector('#auditApply').onclick=()=>{state.journal.entries=cleaned;state.achievements=valid.map(a=>a.id);if(!availableTitles().some(a=>a.id===state.collectorTitle))state.collectorTitle='';achievementQueue=achievementQueue.filter(a=>set.has(a.id));save();d.close();render()};d.showModal()}
// Exploits des Échoppes, dont trois secrets à progression masquée.
const shopAchievements=[
 ['shop-first','Le Premier Comptoir',0,1,'Obtenir une carte provenant d’une Échoppe.',C=>shopRows(C).length,false],
 ['shop-three','La Route des Marchands',1,3,'Découvrir trois Échoppes différentes.',C=>shopRows(C).length,false],
 ['shop-seven','Le Réseau des Caravanes',2,7,'Découvrir sept Échoppes différentes.',C=>shopRows(C).length,false],
 ['shop-fifteen','Le Grand Bazar du Multivers',3,15,'Découvrir quinze Échoppes différentes.',C=>shopRows(C).length,false],
 ['shop-loyal','Client de Prestige',2,33,'Obtenir 33 cartes d’une même Échoppe.',C=>Math.max(0,...shopRows(C).map(r=>r.cards.length)),false],
 ['shop-worlds','Marchand des Mille Mondes',2,5,'Réunir cinq TCG différents provenant d’une même Échoppe.',C=>Math.max(0,...shopRows(C).map(r=>new Set(r.cards.map(c=>tcgCanonical(c.tcg)).filter(Boolean)).size)),false],
 ['shop-secret-a','Les Trois Routes',2,3,'Réunir des cartes d’un même TCG provenant de trois Échoppes distinctes.',C=>Math.max(0,...groups(C,'tcg').map(cards=>shopRows(cards).length)),true],
 ['shop-secret-b','Les Trois Visages du Commerce',2,3,'Réunir des cartes issues d’un booster, du bulk et d’un achat dans une même Échoppe.',C=>Math.max(0,...shopRows(C).map(r=>new Set(r.cards.map(c=>c.origin).filter(origin=>['booster','bulk','purchase'].includes(origin))).size)),true],
 ['shop-secret-c','La Caravane des Trente-Trois',3,33,'Réunir 33 cartes de trois TCG différents au moins dans une seule Échoppe.',C=>Math.max(0,...shopRows(C).filter(r=>new Set(r.cards.map(c=>tcgCanonical(c.tcg))).size>=3).map(r=>r.cards.length)),true]
];
for(const [id,name,t,goal,desc,check,secret=false] of shopAchievements){achievements.push({id,name,t,goal,desc,secret,hideSecretProgress:secret});achievementChecks.push(check)}

const trioAchievementIds=new Set(['a26','a65','a66',...trioDefs.map(([id])=>id)]);
function trioVariationProgress(groups,column){
 return groups.reduce((max,keys)=>Math.max(max,new Set(keys.map(key=>JSON.parse(key)[column])).size),0);
}
function trioAchievementProgress(id,rows){
 if(id==='a65'||id==='a66')return trioVariationProgress(rows.map(row=>row.cards.map(trioVariantKey)),id==='a65'?1:0);
 const trios=rows.filter(row=>row.cards.length>=3);
 if(id==='trioUltimate'||id==='trioSecret1')return trios.filter(row=>row.cards.length>=4).length;
 if(id==='trioSecret2')return new Set(trios.map(row=>tcgCanonical(row.cards[0].tcg))).size;
 return trios.length;
}
function trioHistory(){
 const cards=new Map(state.cards.map(card=>[card.id,card]));
 const at=new Map();
 for(const entry of state.journal.entries){
  if(entry.kind!=='acquisitions')continue;
  for(const card of entry.cards||[]){
   if(!Number.isInteger(card.id))continue;
   const date=Date.parse(card.at||entry.at||entry.day);
   if(Number.isFinite(date))at.set(card.id,date);
   if(!cards.has(card.id))cards.set(card.id,card);
  }
 }
 const ordered=[...cards.values()].sort((a,b)=>a.id-b.id);
 return {
  before:stamp=>ordered.filter(card=>!at.has(card.id)||at.get(card.id)<=stamp),
  stamps:[...new Set(at.values())].sort((a,b)=>a-b)
 };
}
function isAchievementEntry(entry,achievement){
 return entry.kind==='achievement'&&(entry.achievementId===achievement.id||entry.name===achievement.name);
}
function reconcileTrioAchievements(previousReviews,regularization=false){
 const current=trioRows(state.cards);
 const previous=regularization
  ?(state.trioReviews?.length?[]:groupIllustratorWorks(state.cards).map(cards=>({cards})))
  :trioRows(state.cards,previousReviews);
 const history=regularization?null:trioHistory();
 const relocked=new Set();
 const corrections=state.trioAchievementCorrections||={};
 for(const achievement of achievements.filter(a=>trioAchievementIds.has(a.id))){
  const {id,goal}=achievement;
  const before=regularization&&(id==='a65'||id==='a66')
   ?legacyVariantProgress(state.cards,id==='a65'?'type':'lang'):trioAchievementProgress(id,previous);
  const after=trioAchievementProgress(id,current);
  const entries=state.journal.entries.filter(entry=>isAchievementEntry(entry,achievement));
  for(const entry of regularization?[]:entries){
   const stamp=Date.parse(entry.at||entry.day);
   if(!Number.isFinite(stamp))continue;
   const cards=history.before(stamp);
   const historicalBefore=trioAchievementProgress(id,trioRows(cards,previousReviews));
   const historicalAfter=trioAchievementProgress(id,trioRows(cards));
   if(historicalBefore>=goal&&historicalAfter<goal){
    corrections[id]??=[];
    corrections[id].push(entry);
    state.journal.entries=state.journal.entries.filter(item=>item!==entry);
   }
  }
  const dated=state.journal.entries.some(entry=>isAchievementEntry(entry,achievement));
  if(!dated&&after<goal&&(before>=goal||corrections[id]?.length)&&state.achievements.includes(id)){
   corrections[id]??=[];
   state.achievements=state.achievements.filter(value=>value!==id);
   relocked.add(id);
  }
  if(!regularization&&after>=goal&&!dated&&Object.hasOwn(corrections,id))restoreTrioAchievementEntry(achievement,history);
 }
 return relocked;
}
function restoreTrioAchievementEntry(achievement,history=trioHistory()){
 const {id,goal,name,secret,t}=achievement;
 const archive=state.trioAchievementCorrections?.[id]||[];
 const reached=stamp=>trioAchievementProgress(id,trioRows(history.before(stamp)))>=goal;
 const restored=[...archive].sort((a,b)=>Date.parse(a.at||a.day)-Date.parse(b.at||b.day)).find(e=>reached(Date.parse(e.at||e.day)));
 if(restored){
  state.journal.entries.push(restored);
  state.trioAchievementCorrections[id]=archive.filter(entry=>entry!==restored);
  return;
 }
 // Only date a corrected event from dated acquisitions that actually completed it.
 const stamp=history.stamps.find(date=>!reached(date-1)&&reached(date));
 if(stamp===undefined&&!archive.length)return;
 const event=journalAdd('achievement',{achievementId:id,name,secret,t});
 if(stamp!==undefined){
  const date=new Date(stamp);
  event.at=date.toISOString();
  event.day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 }
}

registerArtifactAchievements(achievements,achievementChecks);
constellationRegisterAchievements(achievements,achievementChecks);
function regularizeTreasureAchievements(historical){
 if(state.treasureAchievementBaseline?.rules===treasureRulesVersion)return;
 const previous=state.treasureAchievementBaseline;
 const blocked={};
 if(state.tcgAchievementMigration){
  const relocked=previous?new Set():reconcileTrioAchievements(null,true);
  achievementQueue=achievementQueue.filter(a=>!relocked.has(a.id));
  if(relocked.has(state.collectorTitle))state.collectorTitle='';
  for(const [i,achievement] of achievements.entries()){
   const {id,goal,name}=achievement;
   if(!trioAchievementIds.has(id)&&!refletAchievementIds.has(id))continue;
   const progress=achievementChecks[i](state.cards);
   if(progress<goal){
    if(!historical.has(id)&&!historical.has(name)&&state.achievements.includes(id)){
     state.achievements=state.achievements.filter(value=>value!==id);
     achievementQueue=achievementQueue.filter(value=>value.id!==id);
     if(state.collectorTitle===id)state.collectorTitle='';
    }
    continue;
   }
   if(state.achievements.includes(id))continue;
   if(historical.has(id)||historical.has(name))state.achievements.push(id);
   else blocked[id]=progress;
  }
 }
 state.treasureAchievementBaseline={rules:treasureRulesVersion,blocked};
}
function treasureAchievementBlocked(achievement,progress,update=false){
 const blocked=state.treasureAchievementBaseline?.blocked;
 if(!blocked||!Object.hasOwn(blocked,achievement.id))return false;
 if(progress>=achievement.goal)return true;
 if(update)delete blocked[achievement.id];
 return false;
}
function treasureAdvanceBlockedAchievements(before,after,events){
 const blocked=state.treasureAchievementBaseline?.blocked;
 if(!blocked)return;
 for(const [id,initial] of Object.entries(blocked)){
  const kind=refletAchievementIds.has(id)?'reflet':'trio';
  if(!events.some(event=>event.kind===kind&&event.added.length))continue;
  const progress=rows=>{
   const groups=rows.filter(row=>row.kind===kind&&(kind!=='reflet'||
    row.form===(id.startsWith('reflet-multi-')?'multiverse':'ordinary')));
   if(id==='a65'||id==='a66')return trioVariationProgress(groups.map(row=>row.variants||[]),id==='a65'?1:0);
   if(id==='trioUltimate'||id==='trioSecret1')return groups.filter(row=>row.ids.length>=4).length;
   if(id==='trioSecret2')return new Set(groups.flatMap(row=>row.worlds)).size;
   return groups.length;
  };
  const reached=progress(after);
  if(reached>initial&&reached>progress(before))delete blocked[id];
 }
}

const passageSecretDefs=[['pg-trade-10','Le prix du silence',2,'Résoudre dix énigmes aux Trois Comptoirs.',()=>passageBook('agility').wins.reduce((a,b)=>a+b,0)/10],['pg-archives-10','Presque un compliment',2,'Résoudre dix énigmes aux Archives voilées.',()=>passageBook('perception').wins.reduce((a,b)=>a+b,0)/10],['pg-double-extreme','Au bout du Passage',4,'Résoudre une énigme Extrême dans chacun des deux jeux.',()=>Math.min(passageBook('agility').wins[3],passageBook('perception').wins[3])]];
for(const [id,name,t,desc,check] of passageSecretDefs){achievements.push({id,name,t,goal:1,desc,secret:true,hideSecretProgress:true});achievementChecks.push(check);}
function checkAchievements(){
 const cards=state.cards;
 state.achievements=Array.isArray(state.achievements)?state.achievements:[];
 const historical=new Set(state.journal?.entries.filter(e=>e.kind==='achievement').map(e=>e.achievementId||e.name));
 regularizeTreasureAchievements(historical);
 const restoring=!state.tcgAchievementMigration&&!!state.achievements.length;
 const before=state.achievements.length;
 const fresh=[];
 achievements.forEach((a,i)=>{
   if(a.id.startsWith('constellation-')||prestigeAchievementIds.has(a.id)||state.achievements.includes(a.id))return;
   const progress=achievementChecks[i](cards);
   if(treasureAchievementBlocked(a,progress,true)||progress<a.goal)return;
   state.achievements.push(a.id);
   if(historical.has(a.id)||historical.has(a.name))return;
   if(Object.hasOwn(state.trioAchievementCorrections||{},a.id)){
    restoreTrioAchievementEntry(a);
   }else if(!restoring)fresh.push(a);
 });
 for(const a of fresh)journalAdd('achievement',{achievementId:a.id,name:a.name,secret:a.secret,t:a.t});
 if(fresh.length){
   queueAchievementNotices(fresh);
   queueMicrotask(showAchievementToast);
 }
 const migrated=state.tcgAchievementMigration!==1;
 state.tcgAchievementMigration=1;
 if(migrated||state.achievements.length!==before)save();
 achievementReady=true;
}
const oldAchievementNames={"Premier pas": "Le départ de l’Expédition", "Trio fondateur": "Jamais deux sans trois", "Expédition 33": "Le chiffre du destin", "Triple horizon": "La onzième heure", "La constellation": "Les étoiles s’alignent", "Triple neuf": "La dernière ligne droite", "Le dernier archiviste": "Au-delà des archives", "Portail": "Trois portes, un destin", "Multivers": "Le treizième monde", "Atlas des mondes": "L’Atlas des impossibles", "Premières éditions": "Les premières annales", "Bibliothèque": "La bibliothèque d’Alexandrie", "Archives infinies": "Les archives du multivers", "Polyglotte": "La pierre de Rosette", "Sans frontières": "Le monde sans sous-titres", "Tour du monde": "Le tour du monde en neuf langues", "Nuances": "Trois degrés de gloire", "Échelle de prestige": "L’échelle des élus", "Cabinet des raretés": "Le cabinet des merveilles", "Textures": "Les trois visages du papier", "Kaléidoscope": "Le prisme aux six reflets", "Manufacture": "L’atelier des alchimistes", "TCG × 3": "La première Triforce", "TCG × 33": "Un monde à part", "TCG × 333": "Le royaume aux 333 trésors", "Premier trio": "Les trois mousquetaires", "Explorateur de mondes": "Les terres d’un seul royaume", "Atlas des éditions": "La mémoire des éditions", "Langue × 3": "Trois mots de passe", "Langue × 33": "Parlez-vous 33 ?", "Langue × 333": "La voix d’un empire", "Rareté × 3": "Trois fois le même trésor", "Rareté × 33": "Le rang des 33", "Rareté × 333": "L’ordre des égaux", "Finition × 3": "La triple empreinte", "Finition × 33": "Les 33 reflets", "Finition × 333": "La forge des 333", "Pokémon : 3": "À toi de choisir !", "Pokémon : 33": "Attrapez-les tous !", "One Piece : 3": "Les trois amiraux", "One Piece : 33": "En route vers Laugh Tale", "Dreamland : 3": "Bienvenue au pays des rêves", "Trois horizons": "Les treize constellations", "Riftbound : 3": "Trois voies vers le Nexus", "Riftbound : 33": "La Faille est à nous", "Magic : 3": "Trois terrains, un sort", "Magic : 33": "L’étincelle du Planeswalker", "Lorcana : 3": "Il était une fois trois encres", "Lorcana : 33": "La quête du Lore", "Chromatique 3": "Le pouvoir du monochrome", "Chromatique 33": "Les 33 nuances", "Chromatique 333": "Le règne d’une couleur", "Spectre 3": "Les trois couleurs primaires", "Spectre 7": "Au bout de l’arc-en-ciel", "Spectre 13": "Le spectre interdit", "Invisible 1": "Le premier fantôme", "Invisible 3": "Les trois ombres", "Invisible 33": "L’armée des invisibles", "Duo chromatique 1": "Deux âmes, une carte", "Duo chromatique 3": "La fusion des trois", "Duo chromatique 33": "L’alliance des 33", "Page 1": "Tournez la page", "Page 3": "Le premier chapitre", "Page 33": "Le grimoire des 33 pages", "Miroir": "Le miroir aux trois visages", "Babel": "Les voix de l’écho", "Monolithe": "Le sanctuaire d’un monde", "Trinité": "La table des trois royaumes", "Les trois royaumes": "La couronne des trois mondes", "Le carnet de voyage": "Les trois voix du monde", "Le silence des couleurs": "Le blanc des oubliés", "L’archiviste": "Les marges de l’histoire", "La boucle": "Le labyrinthe des répétitions", "Le nombre caché": "Le code des 33", "La palette royale": "Le trône chromatique", "Le pacte écarlate": "Le nombre de la Bête", "Set × 3": "Les trois mousquetaires", "Une année de découvertes": "Les années se répondent", "Minuit des mondes": "L’heure des ombres", "Le calendrier secret": "Le jour des deux trois", "Les quatre saisons": "Le ballet des saisons", "Les douze mois": "Le cercle des mois", "Une belle série": "Trois aubes de suite", "L’écho du retour": "Le réveil des archives", "Le retour du voyageur": "Le voyageur retrouvé", "Cent jours de découvertes": "Les cent aubes", "Les jours heureux": "Les jours gravés", "Traces dans le temps": "Les treize traces", "Carnet de route": "Les trois empreintes", "Deux orbites": "Les deux soleils", "Un tour du soleil": "La révolution solaire", "Le temps des légendes": "Le sablier des anciens", "Les saisons du voyage": "Le cycle des horizons", "Un mois d’aventure": "La lune des origines", "Chronique naissante": "Les sept premiers soleils", "Les Mondes en harmonie": "Les trois mondes en miroir", "Les Trois Couronnes": "Les couronnes du quatuor", "Au-delà du trio": "Le quatrième mousquetaire", "La Constellation des trios": "Les treize trinités", "Les Trois Reliques": "La triple alliance"};
function migrateAchievementNames(){let changed=false;for(const e of state.journal.entries){if(e.kind==='achievement'&&Object.hasOwn(oldAchievementNames,e.name)){e.name=oldAchievementNames[e.name];changed=true}}if(changed)save()}

function memoryLocation(position){return binderSlot(position);}
function memorySync(){if(state.forgottenMemory?.unlocked)return;const days=new Set(state.journal.entries.filter(e=>e.kind==='acquisitions'&&e.cards?.length).map(e=>e.day));if(days.size<7||state.cards.length<77)return;state.forgottenMemory={unlocked:true,at:new Date().toISOString()};journalAdd('forgotten-memory',{});save();}
function showMemory(){if(!state.forgottenMemory?.unlocked||!state.cards.length)return;const orderedCards=[...state.cards].sort((a,b)=>Number(a.id)-Number(b.id));const pool=orderedCards.slice(0,Math.max(1,Math.ceil(orderedCards.length*.75)));const candidates=pool.filter(c=>c.id!==state.forgottenMemory.lastId);const choices=candidates.length?candidates:pool;const c=choices[Math.floor(Math.random()*choices.length)];state.forgottenMemory.lastId=c.id;save();const loc=memoryLocation(state.cards.findIndex(x=>x.id===c.id)+1);const d=$('#memory-dialog');d.innerHTML=`<div class="jt-memory-dialog-head">${timeMemoryArt}<h2>Le Souvenir oublié</h2><p>Une page du passé…</p></div><div class="memory-card"><span class="card-title">${colorSquare(cardColors(c))}<strong>${esc(c.name)}${cardDetailSuffix(c)}</strong>${firstEditionBadge(c)}${finishBadge(c.type)}${c.relic?'<span class="relic-mark">✦</span>':''}</span><small>${esc(c.ref)} · ${esc(c.tcg)} · ${esc(c.set)}</small><small>${esc(rarityFull(c.rarity))} (${esc(rarityShort(c.rarity))}) · ${esc(flags(c.lang))}</small></div><div class="memory-locations">${[['Binder',loc.binder],['Page',loc.page],['Case',loc.slot]].map(([k,v])=>`<div><strong>${v}</strong><small>${k}</small></div>`).join('')}</div><div class="memory-grid" aria-label="Case ${loc.slot} de la page">${Array.from({length:12},(_,i)=>`<span class="${i+1===loc.slot?'chosen':''}">${i+1}</span>`).join('')}</div><button class="memory-close" id="memory-close">Refermer le souvenir</button>`;d.showModal();$('#memory-close').onclick=()=>d.close();}

function journalDay(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function journalAdd(kind,data){const j=state.journal;const e={id:j.next++,kind,day:journalDay(),at:new Date().toISOString(),note:'',...data};j.entries.push(e);return e}
function journalTCGKey(v){return tcgCanonical(v)}
function migrateJournalTCG(j){
 if(j.tcgIdentityVersion===2)return;
 const discoveries=j.entries.filter(e=>e.kind==='tcg').map(e=>e.name);
 j.seenTCG=[...new Set([...(j.seenTCG||[]),...discoveries,...state.cards.map(c=>c.tcg)].map(journalTCGKey).filter(Boolean))];
 j.tcgIdentityVersion=2;
}
function journalRenameTCG(o,n){const j=state.journal;if(!j)return;const a=journalTCGKey(o),b=journalTCGKey(n);if(j.seenTCG.includes(a)||state.cards.some(c=>c.tcg===n)){j.seenTCG=[...new Set([...j.seenTCG,b])];}}
function journalMerchantEra(){const j=state.journal;if(!j||!Array.isArray(j.entries)||j.entries.some(e=>e.kind==='merchant-era'))return;journalAdd('merchant-era',{version:'2.4.2'});save()}
function journalLegendsEra(){const j=state.journal;if(!j||!Array.isArray(j.entries)||j.entries.some(e=>e.kind==='legends-era'))return;journalAdd('legends-era',{version:'2.7.0',day:'2026-11-24',at:'2026-11-24T13:00:00+01:00'});save()}
function journalInit(){if(state.journal&&Array.isArray(state.journal.entries)&&Number.isInteger(state.journal.next)){migrateJournalTCG(state.journal);journalMerchantEra();journalLegendsEra();exEra();return;}state.journal={next:1,entries:[],tcgIdentityVersion:2,seenTCG:[...new Set(state.cards.map(c=>journalTCGKey(c.tcg)))],high:state.cards.length};journalAdd('foundation',{count:state.cards.length,tcgs:distinct(state.cards,'tcg'),earned:achievements.filter(a=>state.achievements?.includes(a.id)).length});journalMerchantEra();journalLegendsEra();exEra();save()}
function journalAcquisition(c,now=new Date()){treasureRecordAcquiredCard(c);registerTcg(c.tcg);journalInit();const j=state.journal,day=journalDay(now);let e=j.entries.find(e=>e.kind==='acquisitions'&&e.day===day);if(!e)e=journalAdd('acquisitions',{day,at:now.toISOString(),cards:[]});e.cards.push({id:c.id,at:now.toISOString(),explorationId:c.explorationId??null,name:c.name,ref:c.ref,tcg:c.tcg,set:c.set,lang:c.lang,type:c.type,rarity:c.rarity,tcc:c.tcc===true,colors:cardColors(c),boosterChooser:c.boosterChooser||'',origin:c.origin||'',donor:c.donor||'',shop:renownEligible(c)?c.shop:''});const k=journalTCGKey(c.tcg);if(k&&!j.seenTCG.includes(k)){j.seenTCG.push(k);journalAdd('tcg',{name:c.tcg})}const n=state.cards.length;for(const m of [33,111,333,666,999,3333])if(j.high<m&&n>=m)journalAdd('milestone',{count:m});j.high=Math.max(j.high,n)}
let journalMonthSelection='';
const journalLostArchives='archives';
const journalLostArchivesTitle='Les Archives perdues';
const journalFmt=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'Date inconnue';
function founderAdventure(e){
 const t=norm(e.tcg||''),name=esc(e.name||'Ce compagnon'),card=esc(e.cardName||'une carte');
 // Choix stable par identité du compagnon et TCG : aucune modification des sauvegardes.
 const key=norm(e.name||'')+'|'+t;let hash=0;for(let i=0;i<key.length;i++)hash=(Math.imul(hash,31)+key.charCodeAt(i))|0;
 const pick=arr=>arr[(hash>>>0)%arr.length];
 let tales;
 if(tcgCanonical(e.tcg)==='tcg:onepiececardgame')tales=[
 [`Sur une île oubliée de la Grand Line, ${name} découvrit une carte dissimulée dans un vieux coffre.`,`Ni la tempête ni les pirates ne purent lui arracher ${card}.`,`Le trésor finit sa traversée dans les archives de l’Expédition.`],
 [`Un Log Pose affolé entraîna ${name} vers des eaux que personne n’avait cartographiées.`,`Au terme d’une escale mouvementée, ${card} fut sauvé des flots.`,`Cette découverte devint la première trace de son passage parmi les compagnons.`],
 [`À l’aube, ${name} hissa les voiles sous un pavillon inconnu.`,`Une rencontre sur la route des pirates lui confia ${card}, souvenir d’une promesse.`,`Le voyage s’acheva au Binder, où cette promesse demeure gravée.`]];
 else if(tcgCanonical(e.tcg)==='tcg:pokemon')tales=[
 [`En traversant les hautes herbes, ${name} suivit la piste d’une rencontre inhabituelle.`,`Au bout du sentier, ${card} attendait d’être découvert.`,`Cette trouvaille ouvrit une nouvelle route dans le Pokédex de l’Expédition.`],
 [`Une vieille carte de dresseur mena ${name} jusqu’aux abords d’une arène abandonnée.`,`Derrière une porte oubliée se cachait ${card}.`,`Le compagnon revint avec un souvenir plus précieux qu’un badge.`],
 [`Lors d’une halte au Centre Pokémon, ${name} entendit parler d’une carte perdue.`,`Après une longue recherche, ${card} fut retrouvé et mis à l’abri.`,`L’Expédition accueillit ce nouveau chapitre de son aventure.`]];
 else if(tcgCanonical(e.tcg)==='tcg:magicthegathering')tales=[
 [`Un portail entre deux plans s’ouvrit devant ${name}.`,`Dans les ruines d’un sanctuaire, une ancienne magie protégeait ${card}.`,`La relique traversa le Multivers avant de rejoindre les archives.`],
 [`${name} suivit les traces d’un planeswalker disparu.`,`Au bout d’un chemin d’éther, ${card} apparut dans une lueur étrange.`,`Ce fragment d’un autre plan trouva enfin un foyer dans l’Expédition.`],
 [`Une invocation interrompue plongea ${name} au cœur d’un duel imprévu.`,`Quand la poussière retomba, ${card} était resté intact.`,`La carte devint le témoignage de cette victoire oubliée.`]];
 else if(/lorcana/.test(t))tales=[
 [`Dans l’Illuminarium, ${name} découvrit une page dont l’encre refusait de sécher.`,`Un éclat de lumière révéla ${card} sous les mots effacés.`,`Une nouvelle histoire rejoignit les archives.`],
 [`Une mélodie guida ${name} jusqu’à une salle cachée de Lorcana.`,`Au milieu des reflets d’encre, ${card} attendait son prochain gardien.`,`Le compagnon rapporta ce souvenir à l’Expédition.`],
 [`En réparant un ancien grimoire, ${name} réveilla un glimmer oublié.`,`Celui-ci lui confia ${card} avant de disparaître dans la lumière.`,`La trace de cette rencontre demeure dans le Binder.`]];
 else if(/riftbound/.test(t))tales=[
 [`Une faille instable s’ouvrit devant ${name} aux frontières de Runeterra.`,`Après avoir bravé les échos d’un combat, ${card} fut récupéré.`,`La Faille se referma, mais l’histoire resta dans les archives.`],
 [`${name} traversa un champ de bataille où résonnaient encore les voix des champions.`,`Parmi les vestiges reposait ${card}.`,`Cette trouvaille marqua son entrée dans l’Expédition.`],
 [`Une rune mystérieuse attira ${name} vers un passage oublié.`,`De l’autre côté, ${card} semblait attendre depuis des siècles.`,`Le compagnon revint de Runeterra avec une légende à raconter.`]];
 else if(/dreamland/.test(t))tales=[
 [`Une nuit, ${name} franchit une porte qui n’existait qu’en rêve.`,`Dans un royaume mouvant, ${card} reposait sous une lune impossible.`,`Au réveil, la carte était toujours là, prête à rejoindre les archives.`],
 [`${name} suivit un escalier de nuages jusqu’au cœur de Dreamland.`,`Un gardien des songes lui confia ${card} contre une promesse de mémoire.`,`Le Binder conserva la trace de cette rencontre.`],
 [`Un rêve récurrent conduisit ${name} dans une cité aux rues changeantes.`,`Au dernier détour, ${card} apparut entre deux mondes.`,`Cette nuit-là, l’Expédition gagna un compagnon et un mystère.`]];
 else if(/naruto/.test(t))tales=[
 [`${name} reçut une mission secrète dans un village caché.`,`Après avoir déjoué plusieurs pièges, ${card} fut ramené sain et sauf.`,`La réussite de cette mission entra dans les archives.`],
 [`Un rouleau ancien mena ${name} à travers une forêt gardée par les shinobi.`,`Au centre d’un sceau reposait ${card}.`,`Le compagnon brisa le sceau et rapporta son trésor.`],
 [`Au terme d’un entraînement difficile, ${name} découvrit un message codé.`,`Il indiquait la cachette de ${card}.`,`Cette découverte scella une nouvelle alliance dans l’Expédition.`]];
 else if(/yu.gi.oh/.test(t))tales=[
 [`Un duel inattendu plaça ${name} face à une énigme ancienne.`,`Au terme de la dernière manche, ${card} fut révélé.`,`Son histoire rejoignit celle des premiers compagnons.`],
 [`${name} découvrit une carte mystérieuse au fond d’un ancien deck.`,`Une inscription oubliée semblait désigner ${card} comme la clé d’un secret.`,`Le Binder en conserva la trace.`],
 [`Les ombres d’un duel ancien attirèrent ${name} dans une salle déserte.`,`Sous le plateau reposait ${card}, intact malgré les années.`,`Le compagnon l’emporta vers les archives de l’Expédition.`]];
 else tales=[
 [`${name} suivit une carte ancienne jusqu’aux frontières d’un monde inconnu.`,`Au terme du voyage, ${card} fut découvert dans un lieu oublié.`,`Ce premier trésor inscrivit son nom dans les archives.`],
 [`Une rumeur guida ${name} vers une collection perdue.`,`Parmi les vestiges, ${card} attendait un nouveau gardien.`,`L’Expédition accueillit cette découverte et son porteur.`],
 [`Au croisement de deux chemins, ${name} choisit celui que personne n’empruntait.`,`Ce détour mena à ${card}, relique d’un univers encore mystérieux.`,`Son histoire devint l’une des premières pages du Binder.`]];
 return pick(tales).join(' ');
}
const journalEntryHtml=(e,chronicle=false)=>{let title='',body='';const journalContent=journalEraContent(e)||prestigeJournalContent(e)||seasonJournalContent(e)||sealedB33JournalContent(e)||ascensionJournalContent(e);if(journalContent){[title,body]=journalContent}else if(e.kind==='artifact-discovery'&&artifactDefinitions[e.artifactId]){title=esc(artifactDefinitions[e.artifactId].name);body='<p>'+esc(artifactJournalStory(e.artifactId))+'</p>'}else if(e.kind==='advent-release'){title=binderEra;body='<p>En refermant le Binder, le Joueur entendit quelque chose glisser entre deux pages. Il rouvrit le classeur. Les cartes étaient toutes à leur place. Dans la marge, pourtant, une petite inscription turquoise venait d’apparaître.</p><p>« Objet reconnu », indiqua le Système.</p><p>Le Joueur attendit la suite. D’ordinaire, les archives donnaient au moins un indice. Cette fois, la lumière vacilla et laissa place à une seconde ligne.</p><p>« Vous pouvez le prendre. Pour le reste, nous verrons à l’usage. »</p>'}else if(e.kind==='exploration-era'){title=exIcon+' L’Ère de l’Exploration';body='<small>v2.8.0</small><p><i>Les frontières du Binder s’effacent. Désormais, chaque voyage, chaque échoppe et chaque compagnon de route pourront laisser leur empreinte dans les archives. Les chemins parcourus auront eux aussi leur place dans l’histoire.</i></p>'}else if(e.kind==='exploration-report'){const x=exList().find(x=>String(x.id)===String(e.explorationId));title=exIcon+' '+(x?esc(exTitle(x)):'Rapport d’exploration');body=explorationMissionHtml(e,x)}else if(e.kind==='vestige'){title='<span class="vestige-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14M5 21h14M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4"/></svg></span> Vestige du Passé';body=`<strong>${esc(e.name)}</strong><p>${esc(e.tcg)} · ${esc(e.ref)}</p><i>Une carte issue d’une époque antérieure au Binder a retrouvé sa place dans l’Expédition.</i>`}else if(e.kind==='expedition'){title='✦ Grande Expédition · '+esc(e.title||'Les Sentiers de l’Expédition');body='<strong>'+(e.completed?'Expédition accomplie':'Expédition inachevée')+'</strong><p>'+esc(String(e.steps||0))+' étape(s) · '+esc(String(e.xp||0))+' XP obtenus</p><small>'+esc(e.period||'')+'</small>'}else if(e.kind==='foundation'){title='<svg class="journal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z"/></svg> '+journalLostArchivesTitle;body=`${e.count} ${(e.count)===1?'carte':'cartes'} · ${e.tcgs} ${(e.tcgs)===1?'TCG différent':'TCG différents'}<br>${e.earned} ${(e.earned)===1?'exploits déjà débloqués':'exploits déjà débloqués'}`}else if(e.kind==='companion-arrival'){title=e.founder?'✦ Compagnon fondateur':'✦ Un nouveau visage dans l’Expédition';body=`<strong>${esc(e.name)}</strong><p><i>${e.founder?founderAdventure(e):e.reason==='trade'?'Au détour d’un échange, ce compagnon a inscrit son nom dans les archives de notre aventure.':e.reason==='guide'?'En guidant une première découverte, ce compagnon a inscrit son nom dans les archives de notre aventure.':'En offrant une première carte, ce compagnon a inscrit son nom dans les archives de notre aventure.'}</i></p><small>${e.reason==='guide'?'Première découverte guidée':e.reason==='trade'?'Premier échange':'Première contribution'} : ${esc(e.cardName)} · ${esc(e.tcg)}</small>${!e.founder&&e.at?`<br><small>${esc(new Date(e.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}))}</small>`:''}`;}else if(e.kind==='acquisitions'){title=`<svg class="journal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="m12 8 3 4-3 4-3-4z"/></svg> ${e.cards.length} nouvelle${e.cards.length>1?'s':''} carte${e.cards.length>1?'s':''}`;const counts=new Map();e.cards.forEach(c=>counts.set(c.tcg,(counts.get(c.tcg)||0)+1));body=[...counts].map(([k,v])=>`${v} ${esc(k)}`).join(' · ')+`<details><summary>Voir les cartes</summary><ul>${e.cards.map(c=>`<li><strong>${esc(c.name)}</strong><br><small>${esc(c.tcg)} · ${esc(c.ref)} · ${esc(c.set)} · ${esc(c.lang)} · ${esc(c.type)}</small>${c.boosterChooser?`<br><small>Booster choisi par ${esc(c.boosterChooser)}</small>`:''}${anonymousGift(c)?'<br><small>Don anonyme</small>':''}${isTrade(c)?'<br><small>'+esc(originLabels[c.origin])+(c.origin==='trade_nomad'&&c.donor?' avec '+esc(c.donor):c.shop?' · '+esc(c.shop):'')+'</small>':''}</li>`).join('')}</ul></details>`}else if(e.kind==='achievement'){title=(chronicle?'':'<span class="b33-journal-unlock">'+achievementJournalMedal(e)+'</span> ')+'Exploit débloqué';body=`<strong style="color:${achievementColors[e.t]||'#ddd'}">${esc(e.name)}</strong>${e.secret?' · Secret':''}`}else if(e.kind==='tcg'){title='<svg class="journal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18"/></svg> Nouveau TCG';body=esc(e.name)}else if(e.kind==='arc'){title='✦ L’aube d’une nouvelle ère';body=`<small>L’Ère du Temps · v1.3.0</small><p><i>Ce qui n’était autrefois que l’aventure d’un seul explorateur est devenu une quête partagée. En ce jour, les Compagnons entrent dans la légende. Leurs hauts faits seront gravés dans les archives, les reliques témoigneront de leurs exploits, et les rivalités écriront les prochaines pages de l’histoire. Une nouvelle ère commence.</i></p><strong>Premier souverain : ${esc(e.leader||'Aucun pour le moment')}</strong>`}else if(e.kind==='merchant-era'){title='✦ L’Ère de la Guilde des Marchands';body='<small>v2.4.2 · La naissance de la Guilde</small><p><i>De nouvelles routes s’ouvrent entre les mondes. Derrière chaque carte, une Échoppe, un marchand, une rencontre et parfois un trésor longtemps recherché. Désormais, l’Expédition conserve la trace de ceux qui ont permis à ses reliques de rejoindre le Binder. La Guilde des Marchands entre dans les chroniques du multivers.</i></p>'}else if(e.kind==='legends-era'){title='✦ L’Ère des Légendes';body='<small>v2.7.0 · L’ouverture de la Salle 33/</small><p><i>Jusqu’alors, les Compagnons écrivaient leur histoire par leurs contributions à l’Expédition. Avec l’ouverture de la Salle 33/, une nouvelle voie s’offre à eux : celle du savoir. Désormais, chaque bonne réponse les rapproche du sommet.</i></p><p><i>Les cartes ont leurs héros. La Salle 33/ aura ses légendes.</i></p>'}else if(e.kind==='rivalry'){title='⚔ Les Rivalités de l’Expédition';body=`<p>${e.from?`${esc(e.from)} cède le trône après ${e.days} ${(e.days)===1?'jour':'jours'} de règne.`:'Le trône accueille son souverain.'}</p><strong>${esc(e.to||'Trône vacant')}</strong>${e.to?` · ${e.count} ${(e.count)===1?'carte':'cartes'}`:''}`}else if(e.kind==='forgotten-memory'){title='✦ Le Souvenir oublié';body='<p><i>Les premières pages ont retrouvé leur voix. Désormais, l’Explorateur peut raviver les traces de ses anciennes découvertes.</i></p>'}else if(e.kind==='awakening'){title='✦ L’Éveil du Joueur';body=`<small>v${esc(e.version||'2.0.0')} · ${esc(new Date(e.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}))}</small><p><i>Les pages ont frémi. Une voix sans visage a reconnu celui qui, depuis le premier fragment, écrivait cette histoire. L’Explorateur n’est plus seul face à l’inconnu. Le Système a ouvert les yeux.</i></p>`}else if(e.kind==='milestone'){title='<svg class="journal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg> Une grande étape';body=`${e.count} ${(e.count)===1?'carte':'cartes'} dans le Binder !`}if(chronicle)return journalChronicleEventHtml(e,title,body);return `<section class="journal-entry${journalSystemKinds.has(e.kind)?' journal-system-entry':''}" data-journal-event="${esc(String(e.id))}"${e.kind==='exploration-report'?` data-chronicle-report="${esc(String(e.explorationId))}"`:''}><div class="journal-date">${e.kind==='companion-arrival'&&e.founder?'Date inconnue':esc(journalFmt(e.day))}</div><h3>${title}</h3><div>${body}</div>${e.note?`<div class="journal-note">${esc(e.note)}</div>`:''}<button data-journal-note="${esc(String(e.id))}">${e.note?'Modifier la note':'+ Ajouter une note'}</button></section>`};


const collectorTitles={a3:'Pionnier de l’Expédition',a9:'Marcheur des mondes',a14:'Sans frontière',a5:'Gardien des constellations',a6:'Le Triple Neuf',a7:'L’Archiviste éternel',a39:'Maître des 33',a41:'Le Roi des Pirates',a45:'Légende de la Faille',a47:'Planeswalker',a49:'Illumineur',a54:'Prisme vivant',a58:'L’Ombre sans couleur',a64:'Gardien des pages',a65:'Le Reflet',a66:'L’Écho de Babel',a69:'Souverain des royaumes',a72:'Mémoire des mondes',a76:'Le Diable aux 666'};
function expeditionTitleId(name){return 'expedition:'+encodeURIComponent(name);}
const adventCollectorTitleId='season:advent-2026';
function adventCollectorTitleUnlocked(){return !!state.rpg?.advent?.opened?.[20];}
function migrateAdventCollectorTitle(){
 if(!Object.prototype.hasOwnProperty.call(state.rpg||{},'adventTitleEquipped'))return;
 if(state.rpg.adventTitleEquipped&&adventCollectorTitleUnlocked())state.collectorTitle=adventCollectorTitleId;
 delete state.rpg.adventTitleEquipped;
}
function collectorTitleLabel(id){return id===adventCollectorTitleId&&adventCollectorTitleUnlocked()?adventTitle:Object.prototype.hasOwnProperty.call(collectorTitles,id)?collectorTitles[id]:(state.rpg?.expeditionTitles||[]).find(name=>expeditionTitleId(name)===id)||'';}
function availableTitles(){return [...achievements.filter(a=>Object.prototype.hasOwnProperty.call(collectorTitles,a.id)&&state.achievements.includes(a.id)),...(adventCollectorTitleUnlocked()?[{id:adventCollectorTitleId,t:4}]:[]),...new Set(state.rpg?.expeditionTitles||[])].map(a=>typeof a==='string'?{id:expeditionTitleId(a),t:4}:a);}
function renderCollectorTitle(){const el=$('#collector-title'),a=availableTitles().find(a=>a.id===state.collectorTitle);el.hidden=!a;el.textContent=a?'✦ '+collectorTitleLabel(a.id):'';if(a)el.style.color=achievementColors[a.t];}
function titleSettings(){const list=availableTitles();return `<section class="title-settings"><h3>Titre de collectionneur</h3><p class="muted">Choisis un titre parmi ceux que tu as découverts.</p><select id="collector-title-select" aria-label="Titre de collectionneur"><option value="">Aucun titre</option>${list.map(a=>`<option value="${a.id}" ${state.collectorTitle===a.id?'selected':''}>${esc(collectorTitleLabel(a.id))}</option>`).join('')}</select>${list.length?'':'<p class="muted">Aucun titre découvert pour le moment.</p>'}</section>`;}


let archivePending=0;
function archiveAnimation(ultimate=false,system=classMasteryInProgress()){
 const target=document.querySelector('nav [data-page="collection"] svg');
 if(!target||matchMedia('(prefers-reduced-motion: reduce)').matches){archivePending--;constellationDrain();showAchievementToast();return}
 const layer=document.createElement('div');layer.className='archive-fx'+(ultimate?' archive-gold':'')+(system?' archive-system':'');layer.setAttribute('aria-hidden','true');layer.setAttribute('popover','manual');
 const card=document.createElement('div');card.className='archive-card';card.textContent='33';layer.append(card);document.body.append(layer);
 try{layer.showPopover()}catch{layer.removeAttribute('popover')}
 const a=card.getBoundingClientRect(),b=target.getBoundingClientRect(),dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 let done=false;
 function finish(){if(done)return;done=true;layer.remove();archivePending--;constellationDrain();showAchievementToast()}
 try{
 const motion=card.animate([{opacity:0,transform:'scale(.65) rotate(-12deg)'},{opacity:1,transform:'scale(1.05) rotate(5deg)',offset:.25},{opacity:1,transform:'scale(1)',offset:.48},{opacity:.15,transform:`translate(${dx}px,${dy}px) scale(.16) rotate(-8deg)`}],{duration:800,easing:'cubic-bezier(.3,.1,.3,1)',fill:'forwards'});
 motion.onfinish=()=>{card.remove();const plus=document.createElement('div');plus.className='archive-plus';plus.textContent='+1';plus.style.left=(b.left+b.width/2)+'px';plus.style.top=(b.top-8)+'px';layer.append(plus);setTimeout(finish,320)};
 setTimeout(finish,1500);
 }catch{finish()}
}


function companionArrivalName(c){return String(['gift','trade_nomad'].includes(c.origin)?c.donor||'':c.origin==='booster'?c.boosterChooser||'':'').trim()}
function companionArrivalSync(){
 const j=state.journal, foundation=j.entries.find(e=>e.kind==='foundation');
 const known=new Set(j.entries.filter(e=>e.kind==='companion-arrival').map(e=>norm(e.name)));
 const history=new Map();
 for(const e of j.entries)if(e.kind==='acquisitions')for(const c of e.cards||[])history.set(String(c.id),{day:e.day,at:c.at||''});
 const candidates=state.cards.map(c=>({c,name:companionArrivalName(c),h:history.get(String(c.id))})).filter(v=>v.name);
 candidates.sort((a,b)=>Number(!!a.h)-Number(!!b.h)||String(a.h?.day||'').localeCompare(String(b.h?.day||''))||String(a.h?.at||'').localeCompare(String(b.h?.at||''))||Number(a.c.id)-Number(b.c.id));
 for(const {c,name,h} of candidates){const k=norm(name);if(known.has(k))continue;known.add(k);
 const founder=!h;const e=journalAdd('companion-arrival',{name,founder,cardName:c.name,tcg:c.tcg,reason:c.origin==='booster'?'guide':c.origin==='trade_nomad'?'trade':'gift',day:founder?(foundation?.day||''):h.day,at:founder?'':h.at,note:''});
 }
}
function companionJournalOrder(entries){
 const datedEras=entries.filter(entry=>entry.kind==='era');
 const arrivals=entries.filter(entry=>entry.kind==='companion-arrival');
 const base=entries.filter(entry=>entry.kind!=='companion-arrival'&&entry.kind!=='era');
 for(const entry of arrivals){
  if(entry.founder){
   const foundation=base.findIndex(item=>item.kind==='foundation');
   base.splice(foundation+1,0,entry);
   continue;
  }
  const next=base.findIndex(item=>item.day>entry.day);
  base.splice(next<0?base.length:next,0,entry);
 }
 for(const entry of datedEras){
  const at=Date.parse(entry.at);
  const next=base.findIndex(item=>item.day>entry.day||(item.day===entry.day&&Date.parse(item.at)>at));
  base.splice(next<0?base.length:next,0,entry);
 }
 return base.reverse();
}
function companionSync(){
 companionArrivalSync();
 const rows=contributorCounts(), now=new Date().toISOString();let x=state.companions;
 if(!x||!Array.isArray(x.profiles)||!Array.isArray(x.reigns)){x=state.companions={leader:rows[0]?.[0]||null,since:now,profiles:[],reigns:[]};if(!state.journal.entries.some(e=>e.kind==='arc'))journalAdd('arc',{leader:x.leader});}
 const current=rows.find(r=>r[0]===x.leader),top=rows[0];const next=current&&top&&current[1]===top[1]?x.leader:top?.[0]||null;
 if(next!==x.leader){const days=Math.max(0,Math.floor((Date.parse(now)-Date.parse(x.since))/86400000));if(x.leader)x.reigns.push({name:x.leader,start:x.since,end:now});journalAdd('rivalry',{from:x.leader,to:next,days,count:top?.[1]||0});x.leader=next;x.since=now;}
 for(const name of new Set([...rows.map(r=>r[0]),...state.cards.filter(c=>c.origin==='trade_nomad'&&norm(c.donor)).map(c=>c.donor),...guideCounts().map(r=>r[0]),...exList().flatMap(e=>e.people||[])])){const n=rows.find(r=>r[0]===name)?.[1]||0;let p=x.profiles.find(p=>p.name===name);if(!p){p={name,earned:[]};x.profiles.push(p)}for(const f of companionFeats(name,n,x,false))if(f.ok&&!p.earned.includes(f.id))p.earned.push(f.id)}save();
}
function companionFeats(name,n,x,includePrestige=true){const cards=state.cards.filter(c=>c.origin==='gift'&&c.donor===name), guided=state.cards.filter(c=>c.origin==='booster'&&c.boosterChooser===name), g=guided.length, leaders=guideCounts();return [...exCompanionFeats(name),
...(includePrestige?[{id:'prestige-donor',name:'Éclat partagé',desc:'Cumuler 33 points de Prestige grâce aux cartes offertes.',ok:prestigeTotal(cards)>=prestigeCompanionFeatGoal},
{id:'prestige-guide',name:'Le geste précieux',desc:'Cumuler 33 points de Prestige grâce aux découvertes guidées.',ok:prestigeTotal(guided)>=prestigeCompanionFeatGoal}]:[]),
{id:'guide1',name:'Choisir LE bon booster',desc:'Guider une première découverte.',ok:g>=1},
{id:'guide3',name:'La chance du débutant',desc:'Guider 3 découvertes.',ok:g>=3},
{id:'guide10',name:'L’Instinct du destin',desc:'Guider 10 découvertes.',ok:g>=10},
{id:'guide33',name:'L’Oracle des boosters',desc:'Guider 33 découvertes.',ok:g>=33},
{id:'guideWorlds',name:'Le Guide des mondes',desc:'Guider des découvertes dans 3 TCG différents.',ok:new Set(guided.filter(c=>c.tcg).map(c=>tcgCanonical(c.tcg))).size>=3},
{id:'guideMidas',name:'La Main de Midas',desc:'Guider la découverte d’une carte de très haute rareté.',ok:guided.some(c=>rpgWeight(c)>=10)},
{id:'guideShared',name:'Un destin partagé',desc:'Offrir une carte et guider une découverte.',ok:n>=1&&g>=1},
{id:'guideLeader',name:'L’Élu du destin',desc:'Atteindre la première place du classement des Guides.',ok:g>0&&leaders[0]?.[0]===name},
{id:'guideSecretA',name:'Le Fil du destin',desc:'Guider deux découvertes du même set.',secret:true,ok:guided.some((c,i)=>c.set&&guided.slice(i+1).some(d=>d.set===c.set&&tcgCanonical(d.tcg)===tcgCanonical(c.tcg)))},
{id:'guideSecretB',name:'Les Échos du temps',desc:'Guider des découvertes de deux années de sortie différentes.',secret:true,ok:new Set(guided.map(c=>c.year).filter(Boolean)).size>=2},
{id:'first',name:'Le premier pas',desc:'Offrir une première carte.',ok:n>=1},
{id:'five',name:'Main généreuse',desc:'Offrir cinq cartes.',ok:n>=5},
{id:'ten',name:'Le Mécène',desc:'Offrir dix cartes.',ok:n>=10},
{id:'thirtythree',name:'Le Gardien des 33',desc:'Offrir 33 cartes.',ok:n>=33},
{id:'crown',name:'Sur le trône',desc:'Devenir souverain de l’Expédition.',ok:x.leader===name},
{id:'secret1',name:'Le Porteur de légende',desc:'Offrir une relique légendaire.',secret:true,ok:cards.some(c=>c.relic)},
{id:'secret2',name:'Le Passeur de mondes',desc:'Offrir des cartes de cinq TCG différents.',secret:true,ok:new Set(cards.map(c=>tcgCanonical(c.tcg))).size>=5},
{id:'secret3',name:'Le Retour du roi',desc:'Reprendre le trône après un règne précédent.',secret:true,ok:x.leader===name&&x.reigns.some(r=>r.name===name)}];}
function companionRename(o,n,merge){
 const match=v=>norm(v)===norm(o);
 for(const e of exList())if(Array.isArray(e.people))e.people=exUnique(e.people.map(v=>match(v)?n:v));
 for(const e of state.journal?.entries||[]){
  if(e.kind==='companion-arrival'&&match(e.name))e.name=n;
  if(e.kind==='arc'&&match(e.leader))e.leader=n;
  if(e.kind==='rivalry')for(const key of ['from','to'])if(match(e[key]))e[key]=n;
 }
 for(const capsule of merge?Object.values(state.capsules||{}):[]){
  if(capsule.discoveries?.sealed||!capsule.donors?.some(([name])=>match(name)))continue;
  const counts=new Map();
  for(const [name,count] of capsule.donors){
   const key=match(name)||norm(name)===norm(n)?n:name;
   counts.set(key,(counts.get(key)||0)+count);
  }
  capsule.donors=[...counts].sort((a,b)=>b[1]-a[1]);
 }
 const scores=arcadeRows();
 const best=scores.find(p=>match(p.name)||norm(p.name)===norm(n));
 if(scores.some(p=>match(p.name)))state.arcadeScores=[...scores.filter(p=>!match(p.name)&&norm(p.name)!==norm(n)),{...best,name:n}];
 const x=state.companions;if(!x)return;if(x.leader===o)x.leader=n;for(const r of x.reigns)if(r.name===o)r.name=n;const p=x.profiles.find(p=>p.name===o),q=x.profiles.find(p=>p.name===n);if(p&&q){q.earned=[...new Set([...q.earned,...p.earned])];mergeCompanionTitleHistory(p,q);x.profiles=x.profiles.filter(v=>v!==p)}else if(p)p.name=n;}
function thronePanel(x,rows,sovereign,{end=Date.now(),monthly=false,vacancy="Vacant"}={}){const days=(start,end)=>{const a=new Date(start),b=new Date(end);return Number.isFinite(+a)&&Number.isFinite(+b)?Math.max(0,Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/86400000)):0};const fmt=n=>n+' jour'+(n===1?'':'s');const current=x.leader?{name:x.leader,start:x.since,end}:null;const history=[...x.reigns,...(current?[current]:[])];const longest=history.map(r=>({...r,duration:days(r.start,r.end)})).sort((a,b)=>b.duration-a.duration)[0];const n=rows.find(r=>r[0]===x.leader)?.[1]||0;const crown='<svg class="podium-crown companion-diadem throne-diadem" viewBox="-8 -8 80 80" width="76" height="76" fill="none" stroke="#D4AF37" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true"><path d="M7 30L16 18l9 8 7-19 7 19 9-8 9 12-7 20H14Z"/><path d="M15 43h34M32 31l5 5-5 5-5-5Z"/><g class="diadem-spark" stroke-width="1.8" stroke-linecap="round"><path d="M4 3v10M-1 8H9"/><path d="M59 10v12M53 16h12"/><path d="M52 49v8M48 53h8"/></g></svg>';return '<section class="stat-panel throne-card"><h3>LE TRÔNE</h3>'+crown+(current?'<strong class="throne-name">'+esc(x.leader)+'</strong>'+(sovereign?companionTitleMarkup(sovereign):'')+'<div class="throne-rank">Souverain des Compagnons</div><div class="throne-metrics"><div><strong>'+n+'</strong><small>Cartes offertes</small></div><div><strong class="route-score">'+(monthly&&!sovereign?'—':companionScore(sovereign?.score??0))+'</strong><small>'+(monthly?'Rayonnement':'Influence')+'</small></div><div><strong>'+fmt(days(x.since,end))+'</strong><small>Durée du règne</small></div></div><small>'+(monthly?'Dans la période depuis le ':'Sur le trône depuis le ')+new Date(x.since).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})+'</small>':'<strong class="throne-name">'+vacancy+'</strong>')+(longest&&!monthly?'<div class="throne-record"><small>Plus long règne enregistré</small><strong>'+esc(longest.name)+' · '+fmt(longest.duration)+'</strong></div>':'')+'</section>'}
function arcadeRows(){return (Array.isArray(state.arcadeScores)?state.arcadeScores:[]).slice().sort((a,b)=>b.score-a.score||a.date.localeCompare(b.date))}
function arcadePanel(){const rows=arcadeRows();return `<section class="rpg-panel binder-quiz-card"><h3 style="color:#2dd4bf">${binderQuizIcon} Salle 33/</h3><p class="muted">Répondez aux questions, rentrez dans la légende</p><div style="font-weight:bold;color:#2dd4bf;text-align:center;letter-spacing:2px">HIGH SCORES</div>${rows.map((p,i)=>`<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #285d59"><strong style="color:${['#eac45e','#c3cbd2','#c58b61'][i]||'#2dd4bf'}">${String(i+1).padStart(2,'0')}</strong><div style="flex:1"><strong>${esc(p.name)}</strong><br><small>${new Date(p.date).toLocaleDateString('fr-FR')}</small></div><strong style="font-variant-numeric:tabular-nums;font-size:1.5em;color:${['#eac45e','#c3cbd2','#c58b61'][i]||'#2dd4bf'}">${String(p.score).padStart(4,'0')}</strong></div>`).join('')||'<p class="muted">Aucun record. À vous de jouer !</p>'}<label for="arcade-name">Pseudo du Compagnon</label><input id="arcade-name" maxlength="60" autocomplete="off" placeholder="Saisissez votre pseudo…"><div id="arcade-suggestions" hidden style="display:grid;gap:5px;margin:4px 0"></div><button class="binder-quiz-card-play" id="arcade-play" type="button">Lancer une partie ${binderQuizArrow}</button>${systemFooter('MOD_TEST')}</section>`}
function arcadeBind(){const input=document.querySelector('#arcade-name'),suggestions=document.querySelector('#arcade-suggestions');const names=[...new Map([...(state.companions?.profiles||[]).map(p=>p.name),...arcadeRows().map(p=>p.name)].filter(Boolean).map(n=>[norm(n),n])).values()].sort((a,b)=>a.localeCompare(b,'fr'));function hide(){suggestions.hidden=true;suggestions.style.display='none'}function refresh(){const q=norm(input.value.trim());const matches=names.filter(n=>!q||norm(n).includes(q));suggestions.replaceChildren();for(const name of matches){const b=document.createElement('button');b.type='button';b.textContent=name;b.style.cssText='text-align:left;color:#2dd4bf;border:1px solid #285d59;padding:10px';b.onclick=()=>{input.value=name;hide()};suggestions.append(b)}suggestions.hidden=!matches.length;suggestions.style.display=matches.length?'grid':'none'}hide();input.addEventListener('focus',refresh);input.addEventListener('input',refresh);input.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});document.querySelector('#arcade-play').onclick=()=>{const raw=input.value.trim();if(!raw){input.focus();return}hide();const existing=names.find(n=>norm(n)===norm(raw));if(!existing&&reservedCompanion(raw)){alert('Indiquez un nom de compagnon.');return}openBinderQuiz(existing||raw)}}
function illustratorInit(){
  const saved=Array.isArray(state.lists.illustrator)?state.lists.illustrator:[];
  const names=new Map();
  for(const value of [...saved,...state.cards.flatMap(cardIllustrators)]){
    const name=typeof value==='string'?value.trim():'';
    if(name&&!names.has(norm(name)))names.set(norm(name),name);
  }
  state.lists.illustrator=ordered([...names.values()]);
  for(const card of state.cards)setCardIllustrators(card,cardIllustrators(card).map(name=>names.get(norm(name))));
}
function publisherInit(){
  const saved=Array.isArray(state.lists.publisher)?state.lists.publisher:[];
  state.publisherRules=Array.isArray(state.publisherRules)?state.publisherRules:[];
  const names=new Map();
  for(const name of [...saved,...state.publisherRules.map(rule=>rule.publisher),...state.cards.flatMap(cardPublishers)]){
    if(typeof name==='string'&&name.trim()&&!names.has(norm(name)))names.set(norm(name),name.trim());
  }
  state.lists.publisher=ordered([...names.values()]);
  for(const card of state.cards)if(card.selfPublished!==true)setCardCredits(card,'publisher',cardPublishers(card).map(name=>names.get(norm(name))));
}
function publisherRows(cards){
  const counts=new Map();
  for(const card of cards){
    for(const name of cardPublishers(card))counts.set(name,(counts.get(name)||0)+1);
  }
  return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
}
function publisherSuggestion(tcg,set){const t=tcgCanonical(tcg),s=norm(set);if(!t)return '';const rules=state.publisherRules;const exact=rules.find(r=>tcgCanonical(r.tcg)===t&&norm(r.set)===s&&s);if(exact)return exact.publisher;const same=publisherRows(state.cards.filter(c=>tcgCanonical(c.tcg)===t&&norm(c.set)===s));if(s&&same.length===1)return same[0][0];if(same.length>1)return '';return rules.find(r=>tcgCanonical(r.tcg)===t&&!r.set)?.publisher||'';}
function renamePublisherRules(k,o,n){for(const r of state.publisherRules){if(k==='publisher'&&r.publisher===o)r.publisher=n;if(k==='tcg'&&r.tcg===o)r.tcg=n;if(k==='set'&&r.set===o)r.set=n;}}
function bindPublisherSettings(){const el=document.createElement('section');el.innerHTML=`<p class="muted">Définis un éditeur par défaut pour un TCG ou un set. Les cartes restent modifiables individuellement.</p><label>TCG</label><select id="pub-tcg">${options('tcg').map(n=>`<option>${esc(n)}</option>`).join('')}</select><label>Set (facultatif)</label><select id="pub-set"></select><label>Éditeur</label><input id="pub-name" autocomplete="off"><div id="pub-choices" class="choices"></div><p><button id="pub-save">Enregistrer la suggestion</button></p><button id="pub-fill">Pour celles déjà présentes</button><label class="relic-check"><input type="checkbox" id="pub-overwrite"> Remplacer les éditeurs déjà renseignés</label><p class="muted" id="pub-count"></p><div id="pub-rules"></div>`;$('#view').append(settingsAccordion('Éditeurs : associations','publishers',[el]));const t=$('#pub-tcg'),set=$('#pub-set'),name=$('#pub-name'),choices=$('#pub-choices');function suggest(){choices.innerHTML=options('publisher').filter(n=>norm(n).includes(norm(name.value))).map(n=>`<button type="button" data-value="${esc(n)}">${esc(n)}</button>`).join('');choices.querySelectorAll('button').forEach(b=>b.onclick=()=>{name.value=b.dataset.value;choices.innerHTML='';});}name.oninput=name.onfocus=suggest;function refresh(){const old=set.value;set.innerHTML='<option value="">Tous les sets</option>'+ordered(state.cards.filter(c=>c.tcg===t.value).map(c=>c.set).filter(Boolean)).map(n=>`<option>${esc(n)}</option>`).join('');set.value=old; if(set.selectedIndex<0)set.selectedIndex=0;show();}function show(){choices.innerHTML='';name.value=state.publisherRules.find(r=>r.tcg===t.value&&r.set===set.value)?.publisher||publisherSuggestion(t.value,set.value);$('#pub-count').textContent=state.cards.filter(c=>c.tcg===t.value&&(!set.value||c.set===set.value)&&cardNeedsPublisher(c)).length+' carte(s) sans éditeur concernée(s).';}t.onchange=refresh;set.onchange=show;refresh();function value(){const v=name.value.trim();return options('publisher').find(n=>norm(n)===norm(v))||v;}$('#pub-save').onclick=()=>{if(!t.value)return;const v=value();state.publisherRules=state.publisherRules.filter(r=>!(r.tcg===t.value&&r.set===set.value));if(v)state.publisherRules.push({tcg:t.value,set:set.value,publisher:v});save();render();};$('#pub-fill').onclick=()=>{const v=value();if(!v||!t.value)return;const cards=state.cards.filter(c=>c.tcg===t.value&&(!set.value||c.set===set.value)&&c.selfPublished!==true&&(!c.publisher||$('#pub-overwrite').checked)&&c.publisher!==v&& (set.value||!state.publisherRules.some(r=>r.tcg===c.tcg&&r.set===c.set)));if(!cards.length){alert('Aucune carte à modifier.');return;}if(!confirm(`${cards.length} ${(cards.length)===1?'carte va être modifiée':'cartes vont être modifiées'}. Éditeur : ${v}. Confirmer ?`))return;cards.forEach(c=>setCardCredits(c,'publisher',[v,...cardPublishers(c).slice(1)]));if(!state.lists.publisher.includes(v))state.lists.publisher.push(v);save();render();};$('#pub-rules').innerHTML=state.publisherRules.map((r,i)=>`<p><small>${esc(r.tcg)}${r.set?' · '+esc(r.set):''} → ${esc(r.publisher)}</small> <button data-pub-remove="${i}" type="button">×</button></p>`).join('');el.querySelectorAll('[data-pub-remove]').forEach(b=>b.onclick=()=>{state.publisherRules.splice(+b.dataset.pubRemove,1);save();render()});}
const publisherDefs=[['pub1','La Première Maison',0,1,'Posséder des cartes d’un éditeur.',C=>distinct(C,'publisher')],['pub5','Le Conseil des Cinq',1,5,'Posséder des cartes de 5 éditeurs.',C=>distinct(C,'publisher')],['pub10','Les Dix Commandements',2,10,'Posséder des cartes de 10 éditeurs.',C=>distinct(C,'publisher')],['pub13','Les Treize Maisons',3,13,'Posséder des cartes de 13 éditeurs.',C=>distinct(C,'publisher')],['pubPact','Le Pacte des Maisons',2,3,'Posséder 3 TCG d’un même éditeur.',C=>Math.max(0,...groups(C,'publisher').map(g=>distinct(g,'tcg')))],['pubEmpire','L’Empire des Cartes',3,33,'Posséder 33 cartes d’un même éditeur.',C=>maxGroup(C,'publisher')],['pubRelief','La Relève des Gardiens',2,2,'Posséder des cartes d’un même TCG de 2 éditeurs différents.',C=>Math.max(0,...groups(C,'tcg').map(g=>distinct(g,'publisher')))]];
publisherDefs.forEach(([id,name,t,goal,desc,fn])=>{achievements.push({id,name,t,goal,desc,secret:false});achievementChecks.push(fn)});


const deckDefs=[
['onepiece','One Piece Card Game',61,'Un équipage au complet'],['pokemon','Pokémon',60,'La Ligue Pokémon'],['magic','Magic: The Gathering',60,'L’appel du mana'],['magic-commander','Magic: The Gathering',100,'Un deck pour les gouverner tous'],['yugioh','Yu-Gi-Oh!',40,'L’heure du duel'],['lorcana','Disney Lorcana',60,'L’encre prend vie'],['riftbound','Riftbound',56,'Bienvenue dans la Faille'],['digimon','Digimon Card Game',50,'Digivolution'],['unionarena','Union Arena',50,'L’arène des champions'],['gundam','Gundam Card Game',50,'Mobilisation générale'],['starwars','Star Wars: Unlimited',52,'Que la Force soit avec toi'],['dragonballfusion','Dragon Ball Super Card Game Fusion World',51,'Au-delà des limites'],['weiss','Weiss Schwarz',50,'Le théâtre des mondes'],['finalfantasy','Final Fantasy Trading Card Game',50,'Les cristaux du destin']];
function deckCount(C,key){const d=deckDefs.find(x=>x[0]===key);return d?C.filter(c=>c.tcc!==true&&tcgCanonical(c.tcg)===tcgCanonical(d[1])).length:0;}
function deckCompleted(C){return new Set(deckDefs.filter(d=>deckCount(C,d[0])>=d[2]).map(d=>tcgCanonical(d[1]))).size;}
function natureCounts(C){const tcc=C.filter(c=>c.tcc===true).length;return [C.length-tcc,tcc];}
for(const [key,game,goal,name] of deckDefs){achievements.push({id:'deck-'+key,name,t:3,goal,desc:`Posséder ${goal} cartes de jeu ${game}${key==='magic-commander'?' (Commander)':''}.`,secret:false,deckKey:key});achievementChecks.push(C=>deckCount(C,key));}
const natureDefs=[['deck-first','De quoi faire un deck',1,1,'Atteindre la taille d’un deck dans un jeu.',C=>deckCompleted(C)],['deck-three','Prêt à en découdre',3,3,'Atteindre la taille d’un deck dans 3 jeux différents.',C=>deckCompleted(C)],['deck-five','Maître des cartes',4,5,'Atteindre la taille d’un deck dans 5 jeux différents.',C=>deckCompleted(C)],['tcc-first','L’art pour l’art',0,1,'Posséder une carte TCC.',C=>natureCounts(C)[1]],['tcc-33','Le musée des 33',2,33,'Posséder 33 cartes TCC.',C=>natureCounts(C)[1]],['tcc-100','Au-delà du jeu',3,100,'Posséder 100 cartes TCC.',C=>natureCounts(C)[1]],['tcg-333','L’arsenal des 33',3,333,'Posséder 333 cartes TCG.',C=>natureCounts(C)[0]],['nature-both','Les deux faces d’une carte',3,33,'Posséder 33 cartes de chaque nature.',C=>Math.min(...natureCounts(C))],['nature-secret-a','L’équilibre des mondes',4,1,'Posséder autant de cartes TCG que de cartes TCC, avec au moins 33 de chaque.',C=>{const [a,b]=natureCounts(C);return Number(a===b&&a>=33)},true],['nature-secret-b','Les archives silencieuses',3,1,'Posséder au moins 3 cartes TCC marquées comme reliques.',C=>Number(C.filter(c=>c.tcc===true&&c.relic).length>=3),true]];
for(const [id,name,t,goal,desc,fn,secret=false] of natureDefs){achievements.push({id,name,t,goal,desc,secret});achievementChecks.push(fn);}


function validYear(y){return /^\d{4}$/.test(String(y??''))&&+y>=1800&&+y<=9999;}
function timeInit(){if(!Array.isArray(state.yearRules))state.yearRules=[];if(state.releaseDateLearningV1)return;const groups=new Map();for(const c of state.cards){if(!releaseDateEligible(c))continue;const k=JSON.stringify([tcgCanonical(c.tcg),norm(c.set),norm(c.lang)]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c)}for(const cards of groups.values()){const years=new Set(cards.map(c=>String(c.year))),months=new Set(cards.filter(c=>validMonth(c.month)).map(c=>String(Number(c.month))));if(years.size!==1||months.size>1)continue;const c=cards[0];learnReleaseDate({...c,month:months.size?String([...months][0]):''})}state.releaseDateLearningV1=true;save()}
function releaseDateEligible(c){return !!(norm(c.tcg)&&norm(c.set)&&norm(c.lang)&&c.lang!=='*'&&validYear(c.year)&&(!c.month||validMonth(c.month)))}
function learnReleaseDate(c){if(!releaseDateEligible(c))return;const rules=state.yearRules;const matches=rules.filter(r=>tcgCanonical(r.tcg)===tcgCanonical(c.tcg)&&norm(r.set)===norm(c.set));const exact=matches.find(r=>norm(r.lang)===norm(c.lang)),fallback=matches.find(r=>r.lang==='*');const year=String(c.year),month=c.month?String(Number(c.month)):'';if(exact){if(String(exact.year)===year&&!exact.month&&month)exact.month=month;return}if(fallback&&validYear(fallback.year)){if(String(fallback.year)!==year||fallback.month&&month&&Number(fallback.month)!==Number(month))return;if(fallback.month||!month)return}rules.push({tcg:c.tcg,set:c.set,lang:c.lang,year,month})}
function validMonth(m){return /^(?:[1-9]|0[1-9]|1[0-2])$/.test(String(m??''));}
function monthText(m){return validMonth(m)?new Date(2020,Number(m)-1,1).toLocaleDateString('fr-FR',{month:'long'}):'';}
function setDate(c,long=false){return validYear(c.year)?(validMonth(c.month)?(long?monthText(c.month)+' '+c.year:String(c.month).padStart(2,'0')+'/'+c.year):String(c.year)):'';}
function monthSuggestion(t,s,l){const r=state.yearRules.filter(r=>tcgCanonical(r.tcg)===tcgCanonical(t)&&norm(r.set)===norm(s));return r.find(x=>norm(x.lang)===norm(l))?.month||r.find(x=>x.lang==='*')?.month||'';}
function years(C){return [...new Set(C.filter(c=>validYear(c.year)).map(c=>+c.year))].sort((a,b)=>a-b);}
function yearSuggestion(t,s,l){const rules=state.yearRules.filter(r=>tcgCanonical(r.tcg)===tcgCanonical(t)&&norm(r.set)===norm(s));return rules.find(r=>norm(r.lang)===norm(l))?.year||rules.find(r=>r.lang==='*')?.year||'';}
function renameTimeRules(k,o,n){for(const r of state.yearRules)if(['tcg','set','lang'].includes(k)&&r[k]===o)r[k]=n;}
function yearCompare(a,b,sort){let x=validYear(a.year),y=validYear(b.year);return x!==y?(x?-1:1):x?((+a.year-+b.year)||((validMonth(a.month)?+a.month:0)-(validMonth(b.month)?+b.month:0)))*(sort==='yearAsc'?1:-1)||a.id-b.id:a.id-b.id;}
function releaseTimeline(cards){
  const byYear=new Map();
  for(const card of cards){
    if(!validYear(card.year))continue;
    const year=Number(card.year),month=validMonth(card.month)?Number(card.month):0;
    if(!byYear.has(year))byYear.set(year,new Map());
    const months=byYear.get(year);
    if(!months.has(month))months.set(month,[]);
    months.get(month).push(card);
  }
  const rows=[...byYear].sort(([a],[b])=>a-b).map(([year,months])=>{
    const dated=[...months].filter(([month])=>month).sort(([a],[b])=>a-b);
    const unknown=months.get(0)||[];
    const total=[...months.values()].reduce((sum,group)=>sum+group.length,0);
    return {year,dated,unknown,total};
  });
  if(!rows.length)return {rows,missing:cards.length};
  const first=rows[0],last=rows.at(-1);
  const oldest=first.dated[0]?.[1][0]||first.unknown[0];
  const newest=last.dated.at(-1)?.[1][0]||last.unknown[0];
  const precise=!first.unknown.length&&!last.unknown.length;
  const monthGap=precise?(last.year-first.year)*12+Number(newest.month)-Number(oldest.month):null;
  return {rows,oldest,newest,monthGap,missing:cards.length-rows.reduce((sum,row)=>sum+row.total,0)};
}
function releaseGap(yearGap,monthGap){
  const years=monthGap===null?yearGap:Math.floor(monthGap/12);
  const months=monthGap===null?0:monthGap%12;
  return [years||monthGap===null?`${years} ${years===1?'an':'ans'}`:'',months||monthGap===0?`${months} mois`:''].filter(Boolean).join(' ');
}
function bindTimeSettings(){const el=document.createElement('section');el.innerHTML=`<p class="muted">Mois et année de sortie du set. Le mois est facultatif et les anciennes années sont conservées.</p><label>TCG</label><select id="time-tcg">${options('tcg').map(x=>`<option>${esc(x)}</option>`).join('')}</select><label>Set</label><select id="time-set"></select><label>Langue</label><select id="time-lang"><option value="*">Toutes les langues</option>${options('lang').map(x=>`<option>${esc(x)}</option>`).join('')}</select><label>Année</label><input id="time-year" type="number" min="1800" max="9999"><label>Mois du set (facultatif)</label><select id="time-month"><option value="">Mois inconnu</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}">${monthText(i+1)}</option>`).join('')}</select><p><button id="time-save">Enregistrer l’association</button></p><label class="relic-check"><input type="checkbox" id="time-overwrite"> Remplacer les dates déjà renseignées</label><button id="time-fill">Pour celles déjà présentes</button><p id="time-count" class="muted"></p><hr><p class="muted">Appliquer les correspondances enregistrées à toutes les cartes. Les valeurs renseignées dans les associations sont prioritaires.</p><button id="time-sync-all">Synchroniser toutes les dates de sortie</button><div id="time-rules"></div>`;$('#view').append(settingsAccordion('Dates de sortie : associations','time-rules',[el]));const t=$('#time-tcg'),s=$('#time-set'),l=$('#time-lang'),y=$('#time-year'),m=$('#time-month');const matching=()=>state.cards.filter(c=>c.tcg===t.value&&c.set===s.value&&(l.value==='*'||c.lang===l.value));const ruleFor=c=>l.value==='*'?state.yearRules.find(r=>r.tcg===t.value&&r.set===s.value&&r.lang===c.lang&&r.lang!=='*'):null;const targetYear=c=>ruleFor(c)?.year||y.value;const targetMonth=c=>ruleFor(c)?.month||m.value;const targets=()=>matching().filter(c=>{const yr=targetYear(c),mo=targetMonth(c);return (!validYear(c.year)||$('#time-overwrite').checked||String(c.year)===String(yr)&&!validMonth(c.month))&&(String(c.year||'')!==String(yr)||String(c.month||'')!==String(mo));});function count(){$('#time-count').textContent=targets().length+' carte(s) à modifier.';}function show(){y.value=yearSuggestion(t.value,s.value,l.value);m.value=monthSuggestion(t.value,s.value,l.value);count();}function refresh(){s.innerHTML=ordered(state.cards.filter(c=>c.tcg===t.value).map(c=>c.set).filter(Boolean)).map(x=>`<option>${esc(x)}</option>`).join('');show();}t.onchange=refresh;s.onchange=l.onchange=show;y.oninput=m.onchange=$('#time-overwrite').onchange=count;refresh();function persist(){if(!t.value||!s.value||!l.value||!validYear(y.value)||m.value&&!validMonth(m.value)){alert('Choisis un TCG, un set et une année valide.');return false;}state.yearRules=state.yearRules.filter(r=>!(r.tcg===t.value&&r.set===s.value&&r.lang===l.value));state.yearRules.push({tcg:t.value,set:s.value,lang:l.value,year:y.value,month:m.value});save();return true;}$('#time-save').onclick=()=>{if(persist()){draw();count();alert('Association enregistrée.');}};$('#time-sync-all').onclick=()=>{const changes=[];for(const c of state.cards){const yr=yearSuggestion(c.tcg,c.set,c.lang),mo=monthSuggestion(c.tcg,c.set,c.lang);const newYear=validYear(yr)?String(yr):String(c.year||'');const newMonth=validMonth(mo)?String(Number(mo)):String(c.month||'');if(newYear!==String(c.year||'')||newMonth!==String(c.month||''))changes.push({c,newYear,newMonth});}if(!changes.length){alert('Toutes les cartes sont déjà synchronisées avec les correspondances enregistrées.');return;}const both=changes.filter(x=>String(x.c.year||'')!==x.newYear&&String(x.c.month||'')!==x.newMonth).length;const yearsOnly=changes.filter(x=>String(x.c.year||'')!==x.newYear&&String(x.c.month||'')===x.newMonth).length;const monthsOnly=changes.length-both-yearsOnly;if(!confirm(changes.length+' carte(s) à mettre à jour selon les correspondances enregistrées.\\n'+both+' : mois et année\\n'+yearsOnly+' : année uniquement\\n'+monthsOnly+' : mois uniquement\\nLes dates déjà renseignées seront remplacées lorsque la correspondance fournit une valeur. Confirmer ?'))return;for(const {c,newYear,newMonth} of changes){c.year=newYear;c.month=newMonth;}save();render();alert(changes.length+' carte(s) synchronisée(s).');};$('#time-fill').onclick=()=>{if(!validYear(y.value)){alert('Année invalide.');return;}const cards=targets();if(!cards.length){alert('Aucune carte à modifier.');return;}if(!confirm(`${cards.length} ${cards.length===1?'carte va être modifiée':'cartes vont être modifiées'}. Date : ${m.value?monthText(m.value)+' ':''}${y.value}. Confirmer ?`))return;if(!persist())return;cards.forEach(c=>{c.year=targetYear(c);c.month=targetMonth(c);});save();render();};function draw(){$('#time-rules').innerHTML=state.yearRules.map((r,i)=>`<p><small>${esc(r.tcg)} · ${esc(r.set)} · ${r.lang==='*'?'Toutes les langues':esc(r.lang)} → ${esc(setDate(r,true))}</small> <button data-time-remove="${i}">×</button></p>`).join('');el.querySelectorAll('[data-time-remove]').forEach(b=>b.onclick=()=>{state.yearRules.splice(+b.dataset.timeRemove,1);save();show();draw();});}draw();}
const timeDefs=[['time-first','Le premier écho',0,1,'Renseigner une année de sortie.',C=>C.filter(c=>validYear(c.year)).length],['time-old','Vestige du passé',2,1,'Posséder une carte sortie avant 2000.',C=>C.filter(c=>validYear(c.year)&&+c.year<2000).length],['time-ten','Les Archives du Temps',2,10,'Posséder des cartes de 10 années différentes.',C=>years(C).length],['time-twenty','À travers les âges',3,20,'Posséder des cartes de 20 années différentes.',C=>years(C).length],['time-decades','Trois décennies d’histoire',3,3,'Posséder des cartes de trois décennies différentes.',C=>new Set(years(C).map(y=>Math.floor(y/10))).size],['time-hundred','Le Gardien des Archives',2,100,'Renseigner 100 années de sortie de cartes.',C=>C.filter(c=>validYear(c.year)).length],['time-secret-a','Les aiguilles immobiles',3,1,'Posséder exactement 33 cartes sorties la même année.',C=>Number(years(C).some(y=>C.filter(c=>+c.year===y).length===33)),true]];for(const [id,name,t,goal,desc,fn,secret=false] of timeDefs){achievements.push({id,name,t,goal,desc,secret});achievementChecks.push(fn);}


const rpgGate=1795188780000;
const rpgStatIcons={"Force":"<g transform=\"scale(0.24)\" stroke-width=\"4.5\"><g transform=\"rotate(-45 50 50)\"><rect x=\"43\" y=\"29\" width=\"14\" height=\"42\" rx=\"2\"/><rect x=\"29\" y=\"16\" width=\"42\" height=\"13\" rx=\"4\"/><rect x=\"35\" y=\"6\" width=\"30\" height=\"10\" rx=\"3\"/><rect x=\"29\" y=\"71\" width=\"42\" height=\"13\" rx=\"4\"/><rect x=\"35\" y=\"84\" width=\"30\" height=\"10\" rx=\"3\"/><path d=\"M44 2h12M44 98h12\"/></g></g>","Chance":"<g transform=\"scale(0.24)\" stroke-width=\"5\"><path d=\"M50 49 C43 40 28 31 29 20 C30 9 43 8 50 19 C57 8 70 9 71 20 C72 31 57 40 50 49Z\"/><path d=\"M50 49 C59 42 68 28 79 29 C90 30 91 43 80 50 C91 57 90 70 79 71 C68 72 59 57 50 49Z\"/><path d=\"M50 49 C57 58 72 67 71 78 C70 89 57 90 50 79 C43 90 30 89 29 78 C28 67 43 58 50 49Z\"/><path d=\"M50 49 C41 56 32 71 21 70 C10 69 9 56 20 49 C9 42 10 29 21 28 C32 27 41 42 50 49Z\"/><path d=\"M50 49 Q36 72 13 91\"/></g>","Perception":"<path d=\"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","Intelligence":"<path d=\"M12 18V5a3 3 0 0 0-5.8-1A4 4 0 0 0 4 11a4 4 0 0 0 1 7 3.5 3.5 0 0 0 7 0Zm0 0V5a3 3 0 0 1 5.8-1A4 4 0 0 1 20 11a4 4 0 0 1-1 7 3.5 3.5 0 0 1-7 0Z\"/><path d=\"M8 9c0 2-1 3-3 3m11-3c0 2 1 3 3 3\"/>","Agilité":"<path d=\"m13 2-9 12h7l-1 8 10-12h-7l1-8Z\"/>","Charisme":"<path d=\"m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15ZM4 2l.7 2.3L7 5l-2.3 .8L4 8l-.7-2.3L1 5l2.3-.7L4 2Z\"/>"};
const rpgCharacteristics=[
  {name:'Force',step:50},
  {name:'Chance',step:17,origin:'booster',className:'Éclaireur du Hasard'},
  {name:'Perception',step:12,origin:'bulk',className:'Traqueur de Fragments'},
  {name:'Intelligence',step:33,className:'Gardien des Archives'},
  {name:'Agilité',step:15,origin:'purchase',className:'Lame du Marchand'},
  {name:'Charisme',step:25,origin:'gift',className:'Tisseur de Liens'}
];

function rarityFamilies(){return Array.isArray(state.rarityFamilies)?state.rarityFamilies:[]}
const rarityFamilyFor=v=>rarityFamilies().find(f=>f.members.includes(v));
function rarityKey(v){if(!v)return '';return rarityFamilyFor(v)?.id||'raw:'+v}
function rarityFull(v){return rarityFamilyFor(v)?.name||v||''}
function rarityLabel(k){return rarityFamilies().find(f=>f.id===k)?.name||k.replace(/^raw:/,'')}
function rarityBase(v){let r=norm(v);return r==='gold refractor'?6:r.includes('illustration')||r.includes('pikachu rare')?6:r==='sr'||r==='s'||r==='legende'||r.includes('super rare')?5:r.includes('double rare')||r.includes('kibrille')?4:['u','uc','uncommon'].includes(r)||r.includes('uncommon')?2:r==='r'||r.includes('rare')||r.includes('promo')?3:['c','common','commune'].includes(r)?1:null}
function rarityWeight(v){let f=rarityFamilies().find(f=>f.members.includes(v));return (f?(rarityBase(f.name)??f.members.map(rarityBase).find(n=>n!==null)):rarityBase(v))??1}
function renameRarityFamily(oldName,newName){
 const families=rarityFamilies(),target=rarityFamilyFor(newName);
 for(const family of families){
  if(!family.members.includes(oldName))continue;
  const replacement=newName&&(!target||target===family)?newName:'';
  family.members=[...new Set(family.members.flatMap(name=>name===oldName?(replacement?[replacement]:[]):[name]))];
  if(family.prestigeReference===oldName){
   if(replacement)family.prestigeReference=replacement;
   else delete family.prestigeReference;
  }
 }
 state.rarityFamilies=families.filter(family=>family.members.length>=2);
}
function bindRarityFamilies(){let root=document.createElement('section');$('#view').append(settingsAccordion('Liaisons de raretés','rarity-families',[root]));let editing=null,chosen=[''],name='';function draw(){let fs=rarityFamilies();root.innerHTML=`<p class="muted">Liez des raretés équivalentes sans modifier les cartes.</p>${fs.map(f=>`<div class="companion-card"><strong>${esc(f.name)}</strong><small style="display:block">${esc(f.members.join(' · '))}</small><div class="row"><button data-rf-edit="${esc(f.id)}">Modifier</button><button data-rf-delete="${esc(f.id)}">Délier</button></div></div>`).join('')}<label>Nom de la famille</label><input id="rf-name" value="${esc(name)}" placeholder="Ex. Uncommon">${chosen.map((v,i)=>`<label>Rareté ${i+1}</label><div class="row"><select data-rf-index="${i}"><option value="">Choisir une rareté</option>${options('rarity').filter(r=>r===v||(!chosen.includes(r)&&!fs.some(f=>f.id!==editing&&f.members.includes(r)))).map(r=>`<option value="${esc(r)}" ${r===v?'selected':''}>${esc(r)} (${esc(rarityShort(r))})</option>`).join('')}</select>${v?`<button data-rf-remove="${i}">×</button>`:''}</div>`).join('')}<div class="row" style="margin-top:12px"><button id="rf-save" class="primary">Enregistrer la liaison</button>${editing?'<button id="rf-cancel">Annuler</button>':''}</div>`;root.querySelector('#rf-name').oninput=e=>name=e.target.value;root.querySelectorAll('[data-rf-index]').forEach(e=>e.onchange=()=>{chosen[+e.dataset.rfIndex]=e.value;chosen=chosen.filter(Boolean).concat('');draw()});root.querySelectorAll('[data-rf-remove]').forEach(b=>b.onclick=()=>{chosen.splice(+b.dataset.rfRemove,1);draw()});root.querySelectorAll('[data-rf-edit]').forEach(b=>b.onclick=()=>{let f=fs.find(f=>f.id===b.dataset.rfEdit);editing=f.id;name=f.name;chosen=[...f.members,''];draw()});root.querySelectorAll('[data-rf-delete]').forEach(b=>b.onclick=()=>{if(!confirm('Supprimer cette liaison ? Les cartes restent intactes.'))return;state.rarityFamilies=fs.filter(f=>f.id!==b.dataset.rfDelete);delete filters.rarityFamily;save();render()});let cancel=root.querySelector('#rf-cancel');if(cancel)cancel.onclick=()=>{editing=null;name='';chosen=[''];draw()};root.querySelector('#rf-save').onclick=()=>{let members=chosen.filter(Boolean),n=name.trim();if(!n||members.length<2){alert('Choisissez un nom et au moins deux raretés.');return}if(fs.some(f=>f.id!==editing&&(norm(f.name)===norm(n)||f.members.some(v=>members.includes(v))))){alert('Nom ou rareté déjà utilisé dans une autre famille.');return}state.rarityFamilies=fs.filter(f=>f.id!==editing).concat({id:editing||'family:'+Date.now(),name:n,members});save();render()}}draw()}

function rpgNumberedMultiplier(type){
 const match=norm(type).match(/^numerotee?\s*\/\s*([1-9]\d*)$/);
 if(!match)return 1;
 const run=Number(match[1]);
 return run===1?10:run<=5?5:run<=10?4:run<=25?3:run<=50?2:run<=100?1.5:run<=250?1.25:1;
}
function rpgWeight(c){let t=norm(c.type);let b=rarityWeight(c.rarity);let m=t.includes('manga')?10:t.includes('winner')?5:t==='alt'||t.includes('altern')?3:t.includes('reverse')?1.5:t.includes('promo')||t.includes('jolly roger')||t.includes('bgs')?2:1;return b*Math.max(m,rpgNumberedMultiplier(c.type))}
function rpgLanguageFactors(cards){const groups=new Map(),factors=new Map();for(const c of [...cards].sort((a,b)=>Number(a.id)-Number(b.id))){const lang=norm(c.lang),key=JSON.stringify(['tcg','set','ref','type','rarity'].map(k=>cardFieldKey(c,k)));if(!lang){factors.set(c.id,1);continue}if(!groups.has(key))groups.set(key,new Map());const langs=groups.get(key);if(!langs.has(lang))langs.set(lang,langs.size===0?1:langs.size===1?0.6:0.2);factors.set(c.id,langs.get(lang))}return factors}
function rpgExplorationPurchase(card,explorationIds){
 if(card?.origin!=='purchase'||card.explorationId==null)return false;
 const ids=explorationIds||new Set((state.explorations||[]).filter(e=>e?.id!=null).map(e=>String(e.id)));
 return ids.has(String(card.explorationId));
}
function rpgMetrics(){
  const pointsByOrigin=new Map();
  const explorationIds=new Set((state.explorations||[]).filter(e=>e?.id!=null).map(e=>String(e.id)));
  let explorationPurchasePoints=0;
  const references=new Set();
  const factors=rpgLanguageFactors(state.cards);
  let referencedCards=0,xp=0,force=state.cards.length;
  for(const c of state.cards){
    const weight=rpgWeight(c);
    if(rpgExplorationPurchase(c,explorationIds))explorationPurchasePoints+=weight;
    if(isTournamentBooster(c))force+=0.25;
    pointsByOrigin.set(c.origin,(pointsByOrigin.get(c.origin)||0)+weight);
    if(norm(c.ref)){
      references.add(trioKey(c));
      referencedCards++;
    }
    xp+=Math.round(10*weight*(factors.get(c.id)??1))*(c.binder33Xp===true?2:1);
  }
  const intelligence=references.size+(referencedCards-references.size)/10;
  const progress=rpgCharacteristics.map(({name,step,origin})=>{
    if(origin){
     let points=pointsByOrigin.get(origin)||0;
     if(origin==='gift')for(const trade of tradeOrigins)points+=pointsByOrigin.get(trade)||0;
     // Exploration purchases combine paid acquisition and a bulk search.
     // Scale the totals once, preserving fractional rarity/finish weights.
     if(origin==='bulk')points=(points*100+explorationPurchasePoints*70)/100;
     if(origin==='purchase'){
      points=(points*100-explorationPurchasePoints*20)/100;
      points+=(pointsByOrigin.get('trade_nomad')||0)/10;
     }
     return points/step;
    }
    return (name==='Force'?force:intelligence)/step;
  });
  const classProgress=Math.max(...progress.slice(1));
  const className=rpgCharacteristics[progress.indexOf(classProgress,1)].className;
  xp+=state.rpg?.bonus||0;
  let level=1;
  const threshold=l=>75*(l-1)*(l+2);
  while(xp>=threshold(level+1))level++;
  return {stats:progress.map(x=>1+Math.floor(x)),className,classProgress,xp,level,
    rank:level>=45?'S+':level>=30?'S':level>=22?'A':level>=15?'B':level>=10?'C':level>=6?'D':'E',
    low:threshold(level),high:threshold(level+1)};
}
function showBinder33Day(){
 const now=new Date();
 if(document.hidden||!isBinder33Day(now)||document.querySelector('dialog[open]'))return false;
 const key='binder33-celebration-day',today=journalDay(now);
 if(localStorage.getItem(key)===today)return false;
 const [,month,day]=today.split('-');
 const dialog=document.createElement('dialog');
 dialog.className='rpg-modal binder33-day';
 dialog.setAttribute('aria-labelledby','binder33-day-title');
 dialog.setAttribute('aria-describedby','binder33-day-description');
 dialog.innerHTML=`<div class="binder33-day-header" aria-hidden="true">Système</div>
  <div class="binder33-day-date" aria-hidden="true">
   <span class="binder33-day-number binder33-day-dd">${day}</span><span class="binder33-day-slash">/</span><span class="binder33-day-number binder33-day-mm">${month}</span><span class="binder33-day-merged">33</span>
  </div>
  <div class="binder33-day-message">
   <h2 id="binder33-day-title">Journée du 33</h2>
   <p id="binder33-day-description">Toute l’XP gagnée est doublée<br>jusqu’à minuit.</p>
   <button type="button" autofocus>Continuer</button>
  </div>`;
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.remove();rpgResume();showAchievementToast()},{once:true});
 document.body.append(dialog);
 dialog.showModal();
 localStorage.setItem(key,today);
 return true;
}
document.addEventListener('close',()=>{
 if(!state)return;
 if(!showBinder33Day())queueMicrotask(sealedB33Resume);
},true);

function isBinder33Day(date=new Date()){
 return date.getDate()+date.getMonth()+1===33;
}
function binder33Xp(amount,date=new Date()){
 return amount*(isBinder33Day(date)?2:1);
}
function grantQuestXp(quest,amount,date=new Date()){
 const xp=binder33Xp(amount,date);
 state.rpg.bonus+=xp;
 quest.xpEarned=(quest.xpEarned??(quest.stepRewards||0)*50)+xp;
 return xp;
}
function rpgPeriod(k,now=new Date()){const d=new Date(now);if(d.getHours()<9)d.setDate(d.getDate()-1);const stamp=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-');if(k==='daily')return extendedDailyPeriod(now,stamp(d));if(k==='monthly')return stamp(d).slice(0,7);d.setDate(d.getDate()-((d.getDay()+6)%7));return stamp(d)}
const rpgKnowledgeQuestions=[
 {text:'Dans One Piece Card Game, quelle couleur possède la mécanique DON!! ?',answer:'Toutes les couleurs',options:['Toutes les couleurs','Seulement rouge','Seulement bleu','Seulement violet']},
 {text:'Dans Magic: The Gathering, combien de cartes contient normalement un deck Commander, commandant compris ?',answer:'100',options:['100','60','80','40']},
 {text:'Dans le Pokémon TCG, combien de cartes contient normalement un deck construit standard ?',answer:'60',options:['60','40','50','100']},
 {text:'Dans One Piece Card Game, combien de cartes DON!! contient le deck DON!! ?',answer:'10',options:['10','5','15','20']},
 {text:'Dans Magic: The Gathering, quel symbole représente le mana vert ?',answer:'Un arbre',options:['Un arbre','Une goutte','Un crâne','Un soleil']},
 {text:'Dans le Pokémon TCG, quel type de carte sert principalement à faire évoluer un Pokémon ?',answer:'Une carte Pokémon Évolution',options:['Une carte Pokémon Évolution','Une carte Énergie','Une carte Stade','Une carte Outil']},
 {text:'Dans One Piece Card Game, quelle zone accueille la carte Leader ?',answer:'La zone Leader',options:['La zone Leader','Le deck DON!!','La défausse','Le deck principal']},
 {text:'Dans Magic: The Gathering, combien de points de vie possède normalement un joueur en Commander ?',answer:'40',options:['40','20','30','50']}
];
function rpgQuestion(){return questQuiz(1)[0]||null}
const dailyQuestDelay=3*60*60*1000;
const dailyQuestXp=(quest,date,level=quest.tasks?.[0]?.riddle?.level||0)=>(dailyArtifactTruce(date)?15:([15,7.5,3.75][(quest.dailyNumber||1)-1]??1))*riddleRates[level]/100;
const dailyQuestXpText=quest=>dailyQuestXp(quest).toLocaleString('fr-FR')+' XP';
function dailyQuestUnlock(quest) {
  if(!quest?.rewarded&&!quest?.failed) return 0;
  const unlock=(Date.parse(quest.completedAt)||Date.parse(quest.cooldownStartedAt))+dailyQuestDelay;
  const reset=new Date(quest.period+'T09:00:00');
  reset.setDate(reset.getDate()+1);
  return unlock<reset.getTime()?unlock:0;
}
function dailyQuestAdvance(quest) {
  if(!quest.rewarded&&!quest.failed) return quest;
  if(!Number.isFinite((Date.parse(quest.completedAt)||Date.parse(quest.cooldownStartedAt)))) {
    // Older failures have no recorded time. Unblock them on the first visit.
    quest.cooldownStartedAt=new Date(Date.now()-(quest.failed?dailyQuestDelay:0)).toISOString();
    save();
  }
  const unlock=dailyQuestUnlock(quest);
  if(!unlock||Date.now()<unlock) return quest;
  const next=questCreate('daily',quest.period,quest);
  for(const task of next.tasks) task.openedAt=unlock;
  const r=state.rpg;
  r.questArchive??=[];
  r.questArchive.push({type:'daily',quest,archivedAt:new Date().toISOString()});
  r.quests.daily=next;
  save();
  return next;
}
function rpgDailyReward(q,now=new Date()){if(q.rewarded||q.period!==rpgPeriod('daily',now))return 0;const r=state.rpg,xp=grantQuestXp(q,dailyQuestXp(q,now),now);q.completedAt=now.toISOString();q.rewarded=true;q.done=true;q.correct=1;q.index=1;const today=q.period,prev=r.dailyStreak?.lastDay;const d=new Date(today+'T12:00:00');d.setDate(d.getDate()-1);const yesterday=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const current=prev===today?(r.dailyStreak?.current||1):prev===yesterday?(r.dailyStreak?.current||0)+1:1;r.dailyStreak={lastDay:today,current,best:Math.max(current,r.dailyStreak?.best||0)};save();return xp}
function rpgDailyObjective(period){const choices=[{kind:'explore',title:'Cartographier les archives',text:'Visitez votre collection pour cartographier les fragments.'},{kind:'explore',title:'Inspection des fragments',text:'Consultez la page Statistiques pour examiner votre progression.'},{kind:'explore',title:'Veille du collectionneur',text:'Ouvrez votre Journal pour retrouver les traces de votre Expédition.'}];const seed=[...period].reduce((n,ch)=>n*31+ch.charCodeAt(0),0)>>>0;return {...choices[seed%choices.length],target:['collection','stats','journal'][seed%choices.length],targets:[['collection','stats','journal'][seed%3],['collection','stats','journal'][(seed+1)%3]],visited:[],fragmentPositions:{},period,done:false,rewarded:false,index:0,correct:0,qs:[]}}

/* 2.3.8: fragments are visual overlays, never navigation rewards. */
function rpgFragmentPosition(q,target,count){
 q.fragmentPositions??={};
 if(!Number.isInteger(q.fragmentPositions[target])){const seed=[...q.period+target].reduce((n,c)=>((n*33+c.charCodeAt(0))>>>0),5381);q.fragmentPositions[target]=seed%count;save()}
 return q.fragmentPositions[target]%count;
}
function rpgPlaceFragment(){
 const q=state?.rpg?.quests?.daily;
 if(!q||q.period!==rpgPeriod('daily')||q.done||q.kind!=='explore'||page==='player')return;
 const targets=q.targets||[q.target],target=targets.find(t=>t===page&&!q.visited?.includes(t));
 if(!target)return;
 const root=document.querySelector('#view');if(!root)return;
 const selectors={
 collection:['article','.card','.binder-card'],
 stats:['.stat-kpis > div','.stat-panel','.stat-card'],
 journal:['.journal-panel','.journal-card','.journal-entry','.memory-panel'],
 achievements:['.achievement-card','.achievement-item']
 };
 const candidates=systemFragmentCandidates(root,selectors[target]||[],target,true);
 if(!candidates.length||root.querySelector('.b33-fragment:not(.quest-cycle-fragment)'))return;
 const candidate=candidates[rpgFragmentPosition(q,target,candidates.length)];
 const b=document.createElement('button');b.type='button';b.className='b33-fragment';
 b.setAttribute('aria-label','Récupérer le fragment du Système');
 b.innerHTML=systemFragmentPuzzle;
 const host=systemFragmentAttach(b,candidate,candidates);
 b.onclick=e=>{e.preventDefault();e.stopPropagation();const live=state.rpg.quests.daily;if(live!==q||live.done||live.visited?.includes(target))return;live.visited??=[];live.visited.push(target);save();b.remove();if(targets.every(t=>live.visited.includes(t))){const xp=rpgDailyReward(live);if(xp){rpgWeeklySync();rpgMonthlySync(null);rpgNotice('Fragments retrouvés','+'+xp+' XP')}}render();questPlayerFeedback(true)};
 // Closed ancestors advertise the fragment without exposing its exact location.
 const syncHints=()=>{root.querySelectorAll('.b33-fragment-hint:not(.quest-cycle-hint)').forEach(h=>h.remove());if(!b.isConnected)return;let ancestor=host.closest('details');while(ancestor){if(!ancestor.open){const summary=[...ancestor.children].find(el=>el.tagName==='SUMMARY');if(summary){const hint=document.createElement('span');hint.className='b33-fragment-hint';hint.setAttribute('aria-label','Fragment présent dans cette section');hint.title='Fragment présent dans cette section';hint.innerHTML=b.innerHTML;summary.append(hint)}}ancestor=ancestor.parentElement?.closest('details')}};
 const ancestors=[];let ancestor=host.closest('details');while(ancestor){ancestors.push(ancestor);ancestor=ancestor.parentElement?.closest('details')}
 ancestors.forEach(d=>d.addEventListener('toggle',syncHints));
 b.addEventListener('click',()=>root.querySelectorAll('.b33-fragment-hint:not(.quest-cycle-hint)').forEach(h=>h.remove()));
 syncHints();
}
function rpgResetDailyOnce(){
 const r=state?.rpg,day='2026-11-22';if(!r?.awake||r.fragmentReset237m||rpgPeriod('daily')!==day)return;
 const q=r.quests?.daily;if(!q||q.period!==day)return;
 if(q.rewarded){r.bonus=(r.bonus||0)-15;const days=[...(r.questArchive||[]).filter(x=>x.type==='daily'&&x.quest?.rewarded).map(x=>x.quest.period)];if(days.length){days.sort();const last=days[days.length-1];r.dailyStreak={...r.dailyStreak,lastDay:last,current:1}}else r.dailyStreak={lastDay:'',current:0,best:r.dailyStreak?.best||0}}
 q.done=false;q.rewarded=false;q.correct=0;q.index=0;q.visited=[];q.fragmentPositions={};
 r.fragmentReset237m=true;
 const w=r.quests?.weekly;if(w?.kind==='objectives'){for(const o of w.objectives)if(o.kind==='daily'){o.done=false;o.progress=0}if(w.rewarded){/* completed weekly rewards remain historical */}}
 const m=r.quests?.monthly;if(m?.kind==='expedition'&&!m.done){const step=m.steps[m.index];if(step?.kind==='daily')step.progress=0}
 save();
}

function rpgTrackVisit(destination){
 ascensionEvent('visit',{value:destination});
 const r=state.rpg;
 const monthly=r.quests?.monthly;
 const step=monthly?.steps?.[monthly.index];
 if(step?.kind==='visit'&&step.target===destination)rpgMonthlySync(destination);
 const weekly=r.quests?.weekly;
 if(weekly?.kind!=='objectives'||weekly.done||weekly.period!==rpgPeriod('weekly'))return;
 const visit=weekly.objectives.find(o=>o.kind==='visit'&&o.target===destination&&!o.done);
 if(visit){
  visit.done=true;
  rpgWeeklySync();
 }
}

function systemCallDays(){return [...new Set((state.systemCalls?.days||[]).filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)))].sort()}
function systemCallShift(d,n){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
function systemCallStreak(days){let best=0,run=0,prev='';for(const d of days){run=prev&&systemCallShift(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d}return {best,run,last:prev}}
function systemCallMetrics(){const days=systemCallDays(),s=systemCallStreak(days),today=rpgPeriod('daily');return {total:days.length,best:s.best,current:[today,systemCallShift(today,-1)].includes(s.last)?s.run:0}}
function systemCallCapture(){const u=new URL(location.href);if(u.searchParams.get('source')!=='system')return;const today=rpgPeriod('daily'),day=u.searchParams.get('date');u.searchParams.delete('source');u.searchParams.delete('date');history.replaceState(history.state,'',u.toString());if(day!==null&&day!==today)return;state.systemCalls??={days:[]};state.systemCalls.started??=today;state.systemCalls.days=[...new Set([...systemCallDays(),today])].sort();save()}
function systemCallProgress(kind,period){const days=systemCallDays().filter(d=>period.length===7?d.startsWith(period):d>=period&&d<systemCallShift(period,7));if(kind==='callStreak')return systemCallStreak(days).best;if(kind==='callCards'){const entries=state.journal?.entries||[];return days.filter(d=>entries.some(e=>e.kind==='acquisitions'&&e.day===d&&e.cards?.length)).length}return days.length}
function systemCallPanel(){const m=systemCallMetrics();return '<section class="rpg-panel rpg-system-calls"><h3>L’Appel du Système</h3><div class="rpg-call-grid">'+[['Appels répondus',m.total],['Série actuelle',m.current+' j'],['Record de série',m.best+' j']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+systemFooter('MOD_CALL')+'</section>'}

function rpgWeeklyObjective(period){const seed=[...period].reduce((n,ch)=>((n*33+ch.charCodeAt(0))>>>0),0);const destinations=['collection','stats','journal'];const visits=[0,1].map(i=>{const target=destinations[(seed+i)%destinations.length];return {kind:'visit',target,title:({collection:'Consulter la collection',stats:'Étudier les statistiques',journal:'Relire le Journal'})[target],done:false}});const objectives=[...visits,{kind:'daily',target:2,title:'Réussir au moins une quête quotidienne sur 2 jours différents',done:false},{kind:'quiz',title:'Répondre à une question des archives',done:false},{kind:'cards',target:1,title:'Ajouter 1 nouvelle carte à l’Expédition',done:false,progress:0}];if(seed%2===0){objectives.splice(1,1,{kind:'diversity',target:2,title:'Ajouter des cartes de 2 TCG différents',done:false,progress:0})}if(seed%2===0){const n=4+Math.floor(Math.random()*3);objectives[0]={kind:'calls',target:n,title:'Répondre à l’appel '+n+' fois',done:false,progress:0}}else if(seed%3===0){objectives[0]={kind:'callStreak',target:3,title:'Répondre à l’appel 3 jours consécutifs',done:false,progress:0}}else if(seed%5===0){const n=2+Math.floor(Math.random()*2);objectives[0]={kind:'callCards',target:n,title:'Ajouter une carte le jour d’un appel '+n+' fois',done:false,progress:0}}return {kind:'objectives',period,objectives,baselineIds:state.cards.map(c=>String(c.id)),done:false,rewarded:false,correct:0,index:0,qs:[]}}
function rpgWeeklyDailyCount(q){const r=state.rpg,start=new Date(q.period+'T09:00:00');return new Set([...(r.questArchive||[]).filter(x=>x.type==='daily'&&x.quest?.rewarded&&new Date(x.quest.period+'T12:00:00')>=start).map(x=>x.quest.period),...(r.quests.daily?.rewarded&&new Date(r.quests.daily.period+'T12:00:00')>=start?[r.quests.daily.period]:[])]).size}
function rpgWeeklySync(){const q=state.rpg?.quests?.weekly;if(!q||q.kind!=='objectives'||q.period!==rpgPeriod('weekly')||q.done)return;const r=state.rpg;const start=new Date(q.period+'T09:00:00');const completedDays=new Set([...(r.questArchive||[]).filter(x=>x.type==='daily'&&x.quest?.rewarded&&new Date(x.quest.period+'T12:00:00')>=start).map(x=>x.quest.period),...(r.quests.daily?.rewarded&&new Date(r.quests.daily.period+'T12:00:00')>=start?[r.quests.daily.period]:[])]);for(const o of q.objectives){if(['calls','callStreak','callCards'].includes(o.kind)){o.progress=systemCallProgress(o.kind,q.period);o.done=o.progress>=o.target}if(o.kind==='daily'){o.progress=completedDays.size;o.done=o.progress>=o.target;}if(o.kind==='cards'){const baseline=new Set(q.baselineIds||[]);o.progress=state.cards.filter(c=>!baseline.has(String(c.id))).length;o.done=o.progress>=o.target}if(o.kind==='diversity'){const baseline=new Set(q.baselineIds||[]);o.progress=new Set(state.cards.filter(c=>!baseline.has(String(c.id))).map(c=>String(c.tcg||'').trim()).filter(Boolean)).size;o.done=o.progress>=o.target}}q.correct=q.objectives.filter(o=>o.done).length;q.done=q.correct===q.objectives.length;if(q.done&&!q.rewarded){q.rewarded=true;const xp=grantQuestXp(q,90);save();rpgNotice('Quête hebdomadaire accomplie','+'+xp+' XP')}else save()}
function rpgMonthlyObjective(period){const seed=[...period].reduce((n,ch)=>((n*31+ch.charCodeAt(0))>>>0),0);const targets=['collection','stats','journal'];const steps=[{kind:'visit',target:targets[seed%3],title:'Reconnaissance des archives'},{kind:'cards',target:1,title:'Retrouver un nouveau fragment'},{kind:'visit',target:targets[(seed+1)%3],title:'Explorer une autre aile des archives'},{kind:'daily',target:2,title:'Réussir au moins une quête quotidienne sur 2 jours différents'},{kind:'visit',target:targets[(seed+2)%3],title:'Déchiffrer la dernière salle des archives'}].map(x=>({...x,done:false,progress:0,baselineIds:null}));if(seed%2===0){steps[0]={kind:'callStreak',target:9,title:'Répondre à l’appel 9 jours consécutifs',done:false,progress:0}}else if(seed%3===0){const n=20+Math.floor(Math.random()*6);steps[0]={kind:'calls',target:n,title:'Répondre à l’appel '+n+' fois',done:false,progress:0}}steps[0].baselineIds=state.cards.map(c=>String(c.id));return {kind:'expedition',period,title:'Les Sentiers de l’Expédition',steps,index:0,done:false,rewarded:false,stepRewards:0,qs:[]}}
function rpgMonthlySync(destination){const r=state.rpg,q=r?.quests?.monthly;if(!q||q.kind!=='expedition'||q.period!==rpgPeriod('monthly')||q.done)return;const step=q.steps[q.index];if(!step)return;let completed=false;if(['calls','callStreak'].includes(step.kind)){step.progress=systemCallProgress(step.kind,q.period);completed=step.progress>=step.target}if(step.kind==='visit')completed=destination===step.target;if(step.kind==='cards'){const baseline=new Set(step.baselineIds||[]);step.progress=state.cards.filter(c=>!baseline.has(String(c.id))).length;completed=step.progress>=step.target}if(step.kind==='daily'){const all=[...(r.questArchive||[]).filter(x=>x.type==='daily'&&x.quest?.rewarded).map(x=>x.quest.period),...(r.quests.daily?.rewarded?[r.quests.daily.period]:[])];step.progress=new Set(all.filter(day=>day.slice(0,7)===q.period)).size;completed=step.progress>=step.target}if(!completed)return;const now=new Date();step.done=true;step.completedAt=now.toISOString();let earned=grantQuestXp(q,50,now);q.stepRewards++;q.index++;if(q.index<q.steps.length){q.steps[q.index].baselineIds=state.cards.map(c=>String(c.id))}else{q.done=true;q.rewarded=true;earned+=grantQuestXp(q,150,now);q.completedAt=now.toISOString();r.expeditionTitles??=[];const epithet='Éclaireur des Sentiers';if(!r.expeditionTitles.includes(epithet))r.expeditionTitles.push(epithet);journalAdd('expedition',{title:q.title,period:q.period,completed:true,steps:q.steps.length,xp:q.xpEarned,epithet})}save();rpgNotice(q.done?'Grande Expédition accomplie':'Étape accomplie','+'+earned+' XP')}

const questCutovers = { daily:'2026-11-24', weekly:'2026-11-30', monthly:'2026-12' };
const questPages = ['collection','stats','journal'];
let activeQuestAction = null;

function questSeed(value) {
  return [...value].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);
}
function questShuffle(items) {
  const result = [...items];
  for (let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
function questCardLabel(card) {
  return [card.name, card.ref, card.set, card.tcg, card.lang, card.type].filter(Boolean).join(' · ');
}
function questCardRequest(excluded=[]) {
  const cards=state.cards.filter(card=>!card.vestige && !excluded.includes(String(card.id)));
  const requests=[];
  for(const card of cards) {
    if(card.tcg && card.year) requests.push({ fields:{year:card.year},tcgId:tcgCanonical(card.tcg), text:'une carte '+card.tcg+' de '+card.year });
    for(const name of cardPublishers(card))requests.push({fields:{publisher:name},text:'une carte éditée par '+name});
    if(card.set && card.tcg) requests.push({ fields:{set:card.set},tcgId:tcgCanonical(card.tcg), text:'une carte du set '+card.set+' ('+card.tcg+')' });
    if(card.year && card.month) {
      const first=Math.max(1,Number(card.month)-2), last=Math.min(12,Number(card.month)+2);
      requests.push({ fields:{year:card.year}, months:[first,last], text:'une carte sortie entre '+monthText(first)+' et '+monthText(last)+' '+card.year });
    }
  }
  const eligible=new Set(cards);
  const pages=new Set();
  for(const [position,card] of state.cards.entries()){
    if(eligible.has(card)) pages.add(Math.floor(position/pageSize)+1);
  }
  for(const pageNumber of pages){
    requests.push({page:pageNumber,text:'une carte de la page '+pageNumber+' (ordre du Binder, sans filtre)'});
  }
  return requests.length ? requests[Math.floor(Math.random()*requests.length)] : null;
}
function questMatches(request, card) {
  if(card.vestige) return false;
  if(request.names) return request.names.includes(riddleKey(card.name));
  if(request.page) return Math.floor(state.cards.indexOf(card)/pageSize)+1===request.page;
  return (!request.tcgId||tcgCanonical(card.tcg)===request.tcgId)
    && Object.entries(request.fields).every(([key,value])=>(key==='publisher'?cardPublishers(card).some(name=>norm(name)===norm(value)):cardFieldKey(card,key)===(key==='tcg'?tcgCanonical(value):norm(value))))
    && (!request.months || Number(card.month)>=request.months[0] && Number(card.month)<=request.months[1]);
}
function questSpecialQuestions(index) {
  const {eligible,uniqueCards,label,orderCard,orderEligible,releaseCard,illustrators,world}=index;
  const seen=new Set();
  const cards=questShuffle(eligible).filter(card=>{
    const key=label(card);
    if(seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const questions=[];
  const intruderCards=questShuffle(uniqueCards);
  for(const field of ['tcg','publisher','lang','year']) {
    const groups=new Map();
    const candidates=intruderCards.filter(card=>field==='publisher'?cardPublishers(card).length===1:card[field]);
    for(const card of candidates) {
      const key=cardFieldKey(card,field);
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(card);
    }
    const group=[...groups.values()].find(group=>group.length>=2);
    const intruder=group && candidates.find(card=>cardFieldKey(card,field)!==cardFieldKey(group[0],field));
    if(intruder) {
      const choices=[...group.slice(0,2),intruder];
      const answer=quizCardIdentifier(intruder);
      const subject={tcg:'le TCG',publisher:'l’éditeur',lang:'la langue',year:'l’année de sortie'}[field];
      const cardsByOption=Object.fromEntries(choices.map(card=>[quizCardIdentifier(card),{...quizCardIdentity(card),ref:card.ref}]));
      questions.push({text:'Quelle carte est l’intruse si vous comparez '+subject+' ?',answer,options:choices.map(quizCardIdentifier),presentation:{cardsByOption},category:'intruder'});
    }
  }
  const dated=[...new Map(cards.filter(c=>Number(c.year)>0).map(c=>[String(c.year),c])).values()].slice(0,3);
  const orderedCards=[];
  for(const card of cards){
    if(orderEligible(card)) orderedCards.push(card);
    if(orderedCards.length===3) break;
  }
  orderedCards.sort((a,b)=>index.positions.get(a)-index.positions.get(b));
  for(const [sample,text] of [[dated.sort((a,b)=>a.year-b.year),'Dans quel ordre ces cartes sont-elles sorties, de la plus ancienne à la plus récente ?'],[orderedCards,'Dans quel ordre ces cartes figurent-elles dans le Binder ?']]) {
    if(sample.length!==3) continue;
    const [a,b,c]=sample.map(questCardLabel);
    const answer=[a,b,c].join(' → ');
    questions.push({text,answer,options:questShuffle([answer,[a,c,b].join(' → '),[b,a,c].join(' → '),[c,b,a].join(' → ')]),
      presentation:{ordering:sample.map(text.includes('dans le Binder')?orderCard:releaseCard)},category:'ordering'});
  }
  const artists=new Map();
  const tested=new Set();
  const creditKeys=card=>illustrators(card).map(norm);
  const credited=cards.filter(card=>illustrators(card).length);
  for(const card of credited){
    if(!card.tcg) continue;
    for(const key of creditKeys(card)){
      const match=artists.get(key);
      if(!match){artists.set(key,card);continue}
      if(world(match)===world(card)||tested.has(match))continue;
      tested.add(match);
      const shared=creditKeys(match);
      const others=[];
      for(const other of credited){
        if(!creditKeys(other).some(credit=>shared.includes(credit))) others.push(other);
        if(others.length===3) break;
      }
      if(others.length>=2){
        const answer=questCardLabel(card);
        const prompt='Quelle carte partage un crédit d’illustration avec cette carte et appartient à un autre TCG ?';
        questions.push({text:'Quelle carte partage un crédit d’illustration avec '+questCardLabel(match)+' et appartient à un autre TCG ?',answer,
          options:questShuffle([answer,...others.map(questCardLabel)]),category:'illustrator',
          presentation:{prompt,card:quizCardDetails(match),cardsByOption:quizOptions([card,...others])}});
        return questions;
      }
    }
  }
  return questions;
}
function quizCardIdentifier(card) {
  return [card.name,card.ref].join(' · ');
}

function quizUniqueCards(cards) {
  const identities=new Map();
  for(const card of cards) {
    if(!norm(card.name)||!norm(card.ref)) continue;
    const key=norm(quizCardIdentifier(card));
    identities.set(key,identities.has(key)?null:card);
  }
  return [...identities.values()].filter(card=>card&&!card.vestige);
}

function quizCardIdentity(card) {
  return {name:card.name,cardDetail:card.cardDetail,firstEdition:card.firstEdition===true};
}

function quizBinderOrderCard(card, abbr = setAbbr(card.tcg,card.set)) {
  return {...quizCardIdentity(card),detail:[card.ref,abbr?'['+abbr+']':card.set].filter(Boolean).join(' · '),
    context:[card.lang?flags(card.lang)+' '+card.lang:'',card.rarity?rarityShort(card.rarity):'',card.type].filter(Boolean).join(' · ')};
}

function quizIndex() {
  const cards=state.cards;
  const eligible=cards.filter(card=>!card.vestige);
  const positions=new Map(), labels=new Map(), worlds=new Map(), tcgs=new Map();
  const variants=new Map(), orderKeys=new Map(), orderCounts=new Map(), abbreviations=new Map();
  const publishers=new Map(), illustrators=new Map();
  for(const [position,card] of cards.entries()){
    positions.set(card,position);
    labels.set(card,questCardLabel(card));
    if(!tcgs.has(card.tcg)) tcgs.set(card.tcg,tcgCanonical(card.tcg));
    worlds.set(card,tcgs.get(card.tcg));
    const key=norm(quizCardIdentifier(card));
    if(!variants.has(key)) variants.set(key,[]);
    variants.get(key).push(card);
  }
  const orderCard=card=>{
    const edition=JSON.stringify([worlds.get(card),card.set]);
    if(!abbreviations.has(edition)) abbreviations.set(edition,setAbbr(card.tcg,card.set));
    return quizBinderOrderCard(card,abbreviations.get(edition));
  };
  const orderEligible=card=>{
    if(!orderKeys.size){
      for(const other of cards){
        const item=orderCard(other);
        const key=JSON.stringify([item.name,item.cardDetail,item.detail,item.context,item.firstEdition].map(norm));
        orderKeys.set(other,key);
        orderCounts.set(key,(orderCounts.get(key)||0)+1);
      }
    }
    return orderCounts.get(orderKeys.get(card))===1;
  };
  return {
    eligible,positions,orderCard,orderEligible,uniqueCards:quizUniqueCards(cards),
    label:card=>labels.get(card),world:card=>worlds.get(card),
    releaseCard:card=>quizOrderCard(card,variants.get(norm(quizCardIdentifier(card)))),
    publishers(card){
      if(!publishers.has(card)) publishers.set(card,cardPublishers(card));
      return publishers.get(card);
    },
    illustrators(card){
      if(!illustrators.has(card)) illustrators.set(card,cardIllustrators(card));
      return illustrators.get(card);
    }
  };
}

function quizOrderCard(card, related) {
  let variants=related.filter(other=>other!==card);
  const detail=[card.ref];
  for(const field of ['set','lang','type','tcg']){
    if(!card[field]||!variants.some(other=>cardFieldKey(other,field)!==cardFieldKey(card,field))) continue;
    detail.push(card[field]);
    variants=variants.filter(other=>cardFieldKey(other,field)===cardFieldKey(card,field));
  }
  return {...quizCardIdentity(card),detail:detail.filter(Boolean).join(' · ')};
}

function quizOrderItem(item) {
  return quizCardName(item)+(item.detail?'<small>'+esc(item.detail)+'</small>':'')+(item.context?'<small>'+esc(item.context)+'</small>':'');
}

function quizPrompt(question) {
  return esc(question.presentation?.prompt||question.text);
}

function quizCardDetails(card, field) {
  return {
    ...quizCardIdentity(card),
    ref:[card.ref,!['set','tcg','year'].includes(field)&&card.set].filter(Boolean).join(' · '),
    context:[field!=='tcg'&&card.tcg,card.lang,card.type].filter(Boolean).join(' · ')
  };
}

function quizOptions(cards) {
  return Object.fromEntries(cards.map(card=>[questCardLabel(card),quizCardDetails(card)]));
}

function quizCardMarkup(card) {
  return quizCardName(card)+
    [card.ref,card.context].filter(Boolean).map(line=>'<small>'+esc(line)+'</small>').join('');
}

function quizSubject(question) {
  const {card,subjectCards}=question.presentation||{};
  const clues=question.presentation?.clues;
  const clueBlock=clues?.length?'<div class="binder-quiz-clues">'+clues.map(({label,value})=>'<div class="binder-quiz-clue"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>').join('')+'</div>':'';
  return clueBlock+(subjectCards||(card?[card]:[])).map(item=>{const subject=['tcg','set','year'].includes(question.category)?{...item,ref:item.ref?.split(' · ')[0],context:question.category==='tcg'?'':item.context}:item;return '<p class="binder-quiz-subject">'+quizCardMarkup(subject)+'</p>';}).join('');
}

function quizAnswerButtons(question, attribute, prefix='') {
  const {cardsByOption,fields}=question.presentation||{};
  return '<div class="rpg-answers">'+question.options.map((option,i)=>{
    const card=cardsByOption?.[option];
    const value=fields?.[option];
    const label=card?quizCardMarkup(card):
      value!==undefined?'<span>'+esc(option)+'</span><strong>'+esc(value)+'</strong>':esc(option);
    const className=card?' class="binder-quiz-card-answer"':value!==undefined?' class="binder-quiz-field-answer"':'';
    return '<button type="button"'+className+' '+attribute+'="'+esc(prefix+i)+'">'+label+'</button>';
  }).join('')+'</div>';
}

function quizCorrectAnswer(question) {
  const value=question.presentation?.correctValue;
  return value===undefined?question.answer:question.answer+' · '+value;
}

const binderQuizThreshold = {daily:12, weekly:15, monthly:20};

const binderQuizFacts = [
  ['Où le Journal rassemble-t-il les contributions des compagnons fondateurs ?', 'Les Archives perdues', 'Les Mondes Explorés', 'Les Échos du Temps'],
  ['Quel terme désigne le palier atteint au sein d’une classe ?', 'Strate', 'Rang', 'Niveau'],
  ['Quelle caractéristique progresse avec les références uniques ?', 'Intelligence', 'Force', 'Agilité'],
  ['Quel terme désigne les fournisseurs dans le Binder ?', 'Échoppes', 'Comptoirs', 'Relais'],
  ['Quel nom porte la vue qui met en constellation les cartes d’un TCG ?', 'Carte céleste', 'Les Sentiers de l’Expédition', 'Les Échos du Temps'],
  ['Quelle caractéristique est liée aux cartes offertes ?', 'Charisme', 'Agilité', 'Chance'],
  ['À quelle heure commence une nouvelle journée pour les quêtes du Système ?', '9 h', 'Minuit', 'Midi'],
  ['Quelle section retrace les événements de l’Expédition ?', 'Journal', 'Exploits', 'Statistiques']
];

// These prompts are unique to the fixed questions. Each count has two valid
// alternatives even when its answer is zero.
function quizMeetsThreshold(cadence) {
  const fixed=rpgKnowledgeQuestions.length+binderQuizFacts.length;
  return fixed+(state.cards.length?Object.keys(binderQuizCounts).length:0)>=binderQuizThreshold[cadence];
}

const trioQuizCountQuestion='Combien de Trios sont recensés dans votre collection ?';
const binderQuizCounts={
  'Combien de TCG sont représentés dans votre collection ?': index=>new Set(state.cards.map(index.world).filter(Boolean)).size,
  'Combien de langues sont représentées dans votre collection ?': ()=>new Set(state.cards.map(card=>card.lang).filter(Boolean)).size,
  'Combien de cartes compte votre collection ?': ()=>state.cards.length,
  [trioQuizCountQuestion]: (index,trios)=>trios.length
};

function quizDistinctOptions(values) {
  const groups=new Map();
  for(const value of values){
    const text=String(value);
    if(!text) continue;
    const key=norm(text);
    if(!groups.has(key)) groups.set(key,new Set());
    groups.get(key).add(text);
  }
  return [...groups].map(([key,spellings])=>({key,spellings:[...spellings]}));
}

function quizCreditOptions(preferred, all, excluded) {
  const options=[];
  const used=new Set(excluded);
  for(const source of [preferred,all]){
    // Draw without replacement. Only the positions visited by the draw are
    // shuffled, so a large reference list is never copied per question.
    const drawn=new Map();
    for(let i=0;i<source.length&&options.length<2;i++){
      const next=i+Math.floor(Math.random()*(source.length-i));
      const entry=source[drawn.get(next)??next];
      drawn.set(next,drawn.get(i)??i);
      if(used.has(entry.key)) continue;
      used.add(entry.key);
      options.push(entry.spellings[Math.floor(Math.random()*entry.spellings.length)]);
    }
    if(options.length===2) break;
  }
  return options;
}

function* buildBinderQuizCatalog() {
  const bank=new Map(), conflicts=new Set();
  const add=(text,answer,alternatives,difficulty=1,presentation,category='binder')=>{
    answer=String(answer);
    if(conflicts.has(text)) return;
    if(bank.has(text)&&norm(bank.get(text).answer)!==norm(answer)){
      bank.delete(text);
      conflicts.add(text);
      return;
    }
    let choices=alternatives;
    if(typeof alternatives!=='function'){
      const distinct=new Map();
      const expected=norm(answer);
      for(const option of alternatives.map(String)){
        const key=norm(option);
        if(option&&key!==expected) distinct.set(key,option);
      }
      if(distinct.size<2) return;
      choices=[...distinct.values()].slice(0,2);
    }
    bank.set(text,{text,answer,difficulty,category,choices,presentation});
  };
  const index=quizIndex();
  yield;
  const {eligible,label,world}=index;
  const byLabel=new Map();
  for(const card of eligible){
    const key=label(card);
    byLabel.set(key,byLabel.has(key)?null:card);
  }
  const cards=questShuffle([...byLabel.values()].filter(Boolean));
  const fields = [
    ['year','En quelle année est sortie',1], ['tcg','À quel TCG appartient',1],
    ['set','De quel set provient',2], ['rarity','Quelle est la rareté de',1],
    ['publisher','Quel éditeur a publié',2], ['illustrator','Qui a illustré',3]
  ];
  for(const [field,prompt,difficulty] of fields){
    const credits=field==='illustrator'?index.illustrators:field==='publisher'?index.publishers:card=>
      [field==='year'&&!validYear(card.year)?'':field==='tcg'?tcgLabel(world(card),card.tcg):card[field]].filter(Boolean);
    const cardCredits=new Map(), byWorld=new Map(), raw=[];
    let rows=0;
    for(const card of cards){
      if(++rows%128===0) yield;
      const answers=credits(card);
      if(!answers.length) continue;
      cardCredits.set(card,answers);
      raw.push(...answers);
      if(field==='illustrator'){
        const key=world(card);
        if(!byWorld.has(key)) byWorld.set(key,[]);
        byWorld.get(key).push(...answers);
      }
    }
    const all=quizDistinctOptions(raw);
    for(const [key,values] of byWorld) byWorld.set(key,quizDistinctOptions(values));
    yield;
    for(const [card,answers] of cardCredits){
      if(++rows%128===0) yield;
      const title=[card.name,card.ref,field!=='set'&&card.set,field!=='tcg'&&card.tcg,card.lang,card.type].filter(Boolean).join(' · ');
      const question=answers.length>1?(field==='publisher'?'Lequel de ces éditeurs a publié':'Quel crédit d’illustration figure sur'):prompt;
      const answer=answers[Math.floor(Math.random()*answers.length)];
      const excluded=new Set(answers.map(norm));
      const text=question+' '+title+' ?';
      if(all.length-excluded.size<2){
        // Keep conflict detection even when this version has insufficient distractors.
        add(text,answer,[],difficulty,undefined,field);
        continue;
      }
      const preferred=byWorld.get(world(card))||[];
      add(text,answer,()=>quizCreditOptions(preferred,all,excluded),difficulty,
        ()=>({prompt:question+' cette carte ?',card:quizCardDetails(card,field)}),field);
    }
  }
  yield;
  for(const question of [...questSpecialQuestions(index),...rpgKnowledgeQuestions]){
    add(question.text,question.answer,questShuffle(question.options),2,question.presentation,question.category||'binder');
  }
  for(const [question,answer,...options] of binderQuizFacts) add(question,answer,options,2);
  yield;
  const trios=trioGroups(state.cards);
  if(state.cards.length){
    for(const [question,value] of Object.entries(binderQuizCounts)){
      const count=value(index,trios);
      add(question,count,questShuffle([count-2,count-1,count+1,count+2].filter(n=>n>=0)),2,undefined,'count');
    }
  }

  yield;
  const chronology=(entries,prompt)=>{
    const groups = new Map();
    for(const entry of entries) {
      if(!groups.has(entry.order)) groups.set(entry.order,entry);
    }
    const unique = questShuffle([...groups.values()]);
    for(let i=0;i+2<unique.length;i+=3) {
      const trio=unique.slice(i,i+3).sort((a,b)=>a.order-b.order);
      const [a,b,c]=trio.map(entry=>entry.label);
      if(new Set([a,b,c]).size!==3) continue;
      const subject=[a,b,c].sort().join(' / ');
      add(prompt+' '+subject+' ?', [a,b,c].join(' → '), questShuffle([[a,c,b],[b,a,c],[c,b,a]].map(order=>order.join(' → '))),3,
        ()=>({prompt:prompt+'.',ordering:trio.map(entry=>entry.item())}),'ordering');
    }
  };
  const releaseOrder = card=>Number(card.year)*12+Number(card.month);
  const dated=cards.filter(card=>validYear(card.year)&&validMonth(card.month)&&card.lang);
  chronology(dated.map(card=>({label:label(card),order:releaseOrder(card),item:()=>index.releaseCard(card)})), 'Sélectionnez les cartes de la plus ancienne à la plus récente');
  const sets=new Map();
  for(const card of dated.filter(card=>card.set&&card.tcg)) {
    const label=[card.set,card.tcg,card.lang].join(' · ');
    const order=releaseOrder(card);
    if(!sets.has(label)) sets.set(label,{label,order,item:()=>({name:card.set,detail:[card.tcg,card.lang].join(' · ')})});
    else if(sets.get(label)?.order!==order) sets.set(label,null);
  }
  chronology([...sets.values()].filter(Boolean), 'Sélectionnez les éditions de la plus ancienne à la plus récente');
  const acquired = new Map();
  for(const entry of state.journal.entries.filter(entry=>entry.kind==='acquisitions')) {
    for(const card of entry.cards||[]) {
      const order=Date.parse(card.at);
      const id=String(card.id);
      if(Number.isFinite(order)) acquired.set(id,Math.min(order,acquired.get(id)??Infinity));
    }
  }
  chronology(cards.filter(card=>acquired.has(String(card.id))&&index.orderEligible(card)).map(card=>({label:label(card),order:acquired.get(String(card.id)),item:()=>index.orderCard(card)})), 'Sélectionnez les cartes dans leur ordre d’ajout au Binder, de la première à la dernière');

  yield;
  const uniqueCards=new Set(index.uniqueCards);
  const normalized=new Map();
  for(const card of cards) normalized.set(card,{
    name:norm(card.name),lang:norm(card.lang),rarity:norm(card.rarity),
    type:norm(card.type),year:norm(card.year)
  });
  const clueFields=[['lang','langue'],['rarity','rareté'],['year','année']];
  for(const card of cards.slice(0,32)){
    yield;
    const values=normalized.get(card);
    if(clueFields.every(([key])=>card[key])){
      const candidates=[[],[],[]];
      const used=new Set();
      for(const other of cards){
        const row=normalized.get(other);
        const score=Number(row.lang===values.lang)+Number(row.rarity===values.rarity)+Number(row.year===values.year);
        if(score===3) continue;
        candidates[score].push(other);
      }
      const answer=label(card), expected=norm(answer);
      const wrong=[];
      for(let score=2;score>=0&&wrong.length<2;score--){
        for(const other of candidates[score]){
          const key=norm(label(other));
          if(key===expected||used.has(key)) continue;
          used.add(key);
          wrong.push(other);
          if(wrong.length===2) break;
        }
      }
      add('Quelle carte correspond à ces indices ?',answer,wrong.map(label),2,()=>({
        cardsByOption:quizOptions([card,...wrong]),clues:clueFields.map(([key,title])=>({
          label:title.charAt(0).toUpperCase()+title.slice(1),value:key==='lang'?flags(card[key])+' '+card[key]:String(card[key])
        }))
      }),'identification');
    }
    const details=[['lang','Langue'],['rarity','Rareté'],['type','Type']];
    if(uniqueCards.has(card)&&details.every(([key])=>card[key])){
      for(const [field,answer] of questShuffle(details)){
        const wrong=cards.find(other=>other[field]&&normalized.get(other)[field]!==values[field]);
        if(!wrong) continue;
        const fields=Object.fromEntries(details.map(([key,name])=>[name,key===field?wrong[field]:card[key]]));
        add('Quel champ est incorrect pour '+quizCardIdentifier(card)+' ?',answer,Object.keys(fields),3,
          ()=>({prompt:'Touchez le champ incorrect',card:{...quizCardIdentity(card),ref:card.ref},fields,correctValue:card[field]}),'incorrectField');
        break;
      }
    }
  }
  const cardSet=new Set(cards);
  yield;
  const reflets=refletGroups(eligible);
  yield;
  const eligibleTrios=eligible.length===state.cards.length?trios:trioGroups(eligible);
  for(const [groups,title] of [[eligibleTrios,'complète ce Trio'],[reflets.ordinary,'forme un Reflet avec cette carte'],[reflets.multiverse,'forme un Reflet multiversel avec cette carte']]){
    let rows=0;
    for(const group of groups){
      if(++rows%64===0) yield;
      const members=new Set(group);
      const anchors=questShuffle(group.filter(card=>cardSet.has(card)));
      const first=anchors[0], second=title==='complète ce Trio'?anchors[1]:null;
      const answer=anchors.find(card=>card!==first&&card!==second&&
        (groups!==reflets.ordinary||norm(first.ref)!==norm(card.ref))&&
        (groups!==reflets.multiverse||tcgCanonical(first.tcg)!==tcgCanonical(card.tcg)));
      if(!answer) continue;
      const wrong=[], used=new Set([norm(label(answer))]);
      for(const card of cards){
        if(members.has(card)||normalized.get(card).name===normalized.get(first).name) continue;
        const key=norm(label(card));
        if(used.has(key)) continue;
        used.add(key);
        wrong.push(card);
        if(wrong.length===2) break;
      }
      const subjects=[first,second].filter(Boolean);
      add('Quelle carte '+title+' ? '+subjects.map(label).join(' + '),label(answer),wrong.map(label),3,()=>({
        prompt:'Quelle carte '+title+' ?',subjectCards:subjects.map(card=>quizCardDetails(card)),cardsByOption:quizOptions([answer,...wrong])
      }),'relationships');
    }
  }
  yield;
  const value=prestigeValuesFor();
  const jewel=prestigeRanked(cards,value)[0], total=state.cards.reduce((sum,card)=>sum+value(card),0);
  const worlds=prestigeWorlds(state.cards,'prestige',value);
  if(jewel) {
    add('Quel est le Prestige de '+questCardLabel(jewel.card)+' ?',prestigeNumber(jewel.value),
      [jewel.value+3,Math.max(0,jewel.value-2),jewel.value+7].map(prestigeNumber),2,
      {prompt:'Quel est le Prestige de cette carte ?',card:quizCardDetails(jewel.card)});
    add('Quel est le Prestige total du Binder ?',prestigeNumber(total),[total+19,total+37,total+71].map(prestigeNumber),2);
  }
  if(worlds.length>=3 && worlds[0][1]>worlds[1][1]) {
    add('Quel TCG cumule le plus de Prestige dans le Binder ?',worlds[0][0],worlds.slice(1).map(row=>row[0]),2);
  }
  return [...bank.values()];
}

function binderQuizCatalog() {
  const builder=buildBinderQuizCatalog();
  for(let step=builder.next();;step=builder.next()){
    if(step.done) return step.value;
  }
}

async function prepareBinderQuiz(active) {
  const binder=state, cards=state.cards, calibration=prestigeReferenceRevision;
  const builder=buildBinderQuizCatalog();
  let deadline=performance.now()+32;
  // A dialog can be closed while a large catalog is being prepared. Yield at
  // work boundaries and publish the result only while it is still current.
  while(active()&&state===binder&&state.cards===cards&&prestigeReferenceRevision===calibration){
    const step=builder.next();
    if(step.done) return step.value;
    if(performance.now()<deadline) continue;
    await new Promise(resolve=>setTimeout(resolve,0));
    deadline=performance.now()+32;
  }
  return null;
}

function quizMaterialize(entry) {
  const {text,answer,difficulty,category,choices,presentation}=entry;
  const options=typeof choices==='function'?choices():choices;
  const details=typeof presentation==='function'?presentation():presentation;
  return {text,answer,options:questShuffle([answer,...options]),difficulty,category,...(details?{presentation:details}:{})};
}

function binderQuizScore(score, attempted) {
  questRefresh();
  const day = rpgPeriod('daily');
  for(const [cadence,quest] of Object.entries(state.rpg?.quests||{})) {
    if(quest.kind!=='cycle') continue;
    let changed=false;
    for(const [index,task] of quest.tasks.entries()) {
      const key=cadence+':'+quest.period+':'+(quest.dailyNumber||1)+':'+index;
      if(task.kind!=='endlessQuiz'||!questTaskAvailable(quest,task,day)||score<task.score||attempted.has(key)) continue;
      attempted.add(key);
      task.days??=[];
      if(task.days.includes(day)) continue;
      task.days.push(day);
      task.progress=task.days.length;
      changed=true;
    }
    if(changed) questUpdate(quest);
  }
}

const binderQuizIcon = `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 26l-2 .4a2 2 0 0 1-2.4-1.6L1.8 12.5a2 2 0 0 1 1.6-2.4L9 9"/>
          <rect x="10" y="5" width="17" height="22" rx="3" transform="rotate(10 18.5 16)"/>
          <path d="M16 12.4a2.8 2.8 0 1 1 4.1 3.2c-1.3.8-2 1.3-2.1 2.7m-.3 3.1h.1"/>
        </svg>`;
const binderQuizArrow = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`;

function binderQuizPlayerPanel() {
  const record=Number(state.binderQuizRecord)||0;
  return `<section class="rpg-panel binder-quiz-card" aria-labelledby="binder-quiz-heading">
    <div class="binder-quiz-card-head">
      <span class="binder-quiz-card-icon">
        ${binderQuizIcon}
      </span>
      <div>
        <h3 id="binder-quiz-heading">Quiz du Binder 33</h3>
        <small>Sans chrono</small>
      </div>
      <div class="binder-quiz-card-record">
        <strong>${record}</strong>
        <small>Record</small>
      </div>
    </div>
    <button class="binder-quiz-card-play" type="button" data-binder-quiz>
      Jouer
      ${binderQuizArrow}
    </button>
    ${systemFooter('MOD_QUIZ')}
  </section>`;
}

function binderQuizNextIndex(questions, stage, previousCategory) {
  const available=new Map(), preferred=new Map();
  questions.forEach((question,index)=>{
    const {category,difficulty}=question;
    if(category===previousCategory) return;
    if(!available.has(category)) available.set(category,index);
    if(difficulty===stage&&!preferred.has(category)) preferred.set(category,index);
  });
  const choices=[...(preferred.size?preferred:available).values()];
  return choices.length?choices[Math.floor(Math.random()*choices.length)]:-1;
}

const binderQuizLoadingMessages=[
  'Préparation des cartes pièges…',
  'Déclenchement de la procédure B33/…',
  'Remise en place d’une carte mal rangée…',
  'Mélange du bulk avec beaucoup trop de sérieux…',
  'Vérification du nombre de 3 sur la carte…',
  'Interrogatoire d’un Trio suspect…',
  'Recherche du nom de l’illustrateur à la loupe…',
  'Débat sur la rareté de la bonne réponse…',
  'Tentative de rangement d’une carte sous triple sleeve…',
  'Recherche d’une 33 au fond du display…',
  'Convocation du responsable des Reflets…',
  'Inspection d’un numéro 033 sous tous les angles…',
  'Repêchage d’une réponse dans la défausse…',
];

function openBinderQuiz(companion,options={}) {
  const practice=options.practice===true;
  const arcade=typeof companion==='string';
  const arcadeRecord=()=>arcadeRows().find(p=>norm(p.name)===norm(companion));
  if(document.querySelector('dialog[open]')) return;
  const openingSnapshot=savedBinderState;
  const dialog=document.createElement('dialog');
  if(arcade) dialog.dataset.companionQuiz='';
  dialog.setAttribute('aria-label','Quiz du Binder 33');
  const previousRecord=()=>practice?(Number(passageStore().quizRecord)||0):arcade?Number(arcadeRecord()?.score)||0:Math.max(0,Number(state.binderQuizRecord)||0);
  let score, questions, record, attempted, feedbackTimer, previousCategory;
  let knowledgeSession,knowledgeIndex=0;
  let masteryQuizSession=null,masteryQuizIndex=0,masteryQuizEarned=0;
  let starting=false, answersReadyAt=Infinity, answerPress=null;
  const answerSelector='[data-quiz-option],[data-quiz-order-item],[data-quiz-validate],[data-quiz-pass]';
  dialog.addEventListener('pointerdown',event=>{
    const time=event.timeStamp>performance.timeOrigin?event.timeStamp-performance.timeOrigin:event.timeStamp;
    answerPress=time>=answersReadyAt?event.target.closest(answerSelector):null;
  });
  dialog.addEventListener('pointercancel',()=>{answerPress=null});
  dialog.addEventListener('click',event=>{
    if(!event.detail) return;
    const answer=event.target.closest(answerSelector);
    const pressed=answerPress;
    answerPress=null;
    if(answer&&answer!==pressed) event.stopImmediatePropagation();
  },true);
  function show(body, intro=false) {
    dialog.className=intro?'rpg-modal binder-quiz-intro':'rpg-modal binder-quiz-dialog';
    const close='<button type="button" aria-label="Fermer le quiz" data-quiz-close>×</button>';
    const heading=arcade?'<h2>Salle 33/</h2><p>'+esc(companion)+'</p>':'<h2>Quiz du Binder 33</h2>';
    dialog.innerHTML=(intro?close+'<div class="binder-quiz-intro-icon">'+binderQuizIcon+'</div>'+heading:
      '<div class="row">'+heading+close+'</div>')+body;
    dialog.querySelector('[data-quiz-close]').onclick=()=>dialog.close();
  }
  function finish(question) {
    if(knowledgeSession&&knowledgeFinish(knowledgeSession))save();
    if(arcade){state.arcadeScores??=[];const old=arcadeRecord();if(!old||score>old.score){if(old){const item=state.arcadeScores.find(p=>norm(p.name)===norm(companion));item.score=score;item.date=new Date().toISOString()}else state.arcadeScores.push({name:companion,score,date:new Date().toISOString()});save()}}
    const order=question?.presentation?.ordering;
    const correctCard=question?.presentation?.cardsByOption?.[question.answer];
    const correction=order?'<ol>'+order.map(item=>'<li>'+quizOrderItem(item)+'</li>').join('')+'</ol>':
      correctCard?'<p class="binder-quiz-subject">'+quizCardMarkup(correctCard)+'</p>':
      question?'<strong>'+esc(quizCorrectAnswer(question))+'</strong>':'';
    show(`<section class="system-report system-transmission system-transmission-compact">
      ${systemTransmissionLabel('Résultat du quiz')}<h3>${arcade?'GAME OVER':question?'Partie terminée':'Sans-faute !'}</h3>
      <p class="binder-quiz-final-score"><strong>${score}</strong><span>Score final</span></p>
      ${score>record?'<p class="binder-quiz-new-record">Nouveau record !</p>':''}
      ${masteryQuizEarned?`<p class="binder-quiz-mastery">Maîtrise · +${masteryAmount(masteryQuizEarned)} jeton${masteryQuizEarned>10?'s':''}</p>`:''}
      <p class="binder-quiz-result-record"><span>Record personnel</span><strong>${previousRecord()}</strong></p>
      ${correction?'<div class="binder-quiz-correction"><span>Bonne réponse</span>'+correction+'</div>':''}
      ${systemFooter(arcade?'MOD_TEST':'MOD_QUIZ')}
      </section>
      <button class="binder-quiz-card-play binder-quiz-replay" type="button" data-quiz-start>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2.2 6.5M4 5v6h6"/></svg>
        Rejouer
      </button>${arcade?'<p>Classement : #'+(arcadeRows().findIndex(p=>norm(p.name)===norm(companion))+1)+'</p><button type="button" data-arcade-back>Classement / Changer de Compagnon</button>':''}`);
    dialog.querySelector('[data-quiz-start]').onclick=start;
    if(arcade)dialog.querySelector('[data-arcade-back]').onclick=()=>dialog.close();
  }
  function next() {
    if(!questions.length) return finish();
    const stage=score<5?1:score<12?2:3;
    const index=binderQuizNextIndex(questions,stage,previousCategory);
    if(index<0) return finish();
    const question=quizMaterialize(questions.splice(index,1)[0]);
    previousCategory=question.category;
    const order=question.presentation?.ordering;
    const shuffledOrder=order?questShuffle(order.map((_,i)=>i)):[];
    const answers=order?`<div class="rpg-answers">${shuffledOrder.map(i=>`
      <button class="binder-quiz-order-item" type="button" data-quiz-order-item="${i}" aria-pressed="false">
        <span>${quizOrderItem(order[i])}</span><b data-quiz-order-rank aria-hidden="true"></b>
      </button>`).join('')}</div>
      <button class="binder-quiz-card-play binder-quiz-order-submit" type="button" data-quiz-validate disabled>Valider l’ordre</button>`:
      quizAnswerButtons(question,'data-quiz-option');
    show(`<div class="binder-quiz-scores">
      <div class="binder-quiz-score"><strong>${score}</strong><small>Score</small></div>
      <div><strong>${previousRecord()}</strong><small>Record</small></div>
    </div>`+'<h3>'+quizPrompt(question)+'</h3>'+quizSubject(question)+answers+
      (!arcade&&!practice&&artifactAvailable('pass')?'<button type="button" class="artifact-button" data-quiz-pass>'+artifactSvg('pass')+'Utiliser le Passe-droit'+artifactStockMarkup('pass')+'</button>':''));
    const buttons=[...dialog.querySelectorAll(answerSelector)];
    answersReadyAt=performance.now();
    let answered=false;
    const respond=(correct,button,assisted=false)=>{
      if(answered||!dialog.open||checkBinderStorage()) return;
      answered=true;
      if(!arcade&&!practice)masteryQuizEarned+=masteryQuizAnswer(masteryQuizSession,masteryQuizIndex++,correct,assisted);
      if(knowledgeSession){
        const at=new Date().toISOString();
        knowledgeRecord(knowledgeSession,knowledgeIndex++,question,assisted?'assisted':correct?'correct':'wrong',at);
        if(!correct||!questions.length)knowledgeFinish(knowledgeSession,'completed',at);
      }
      if(!arcade&&!practice&&!assisted){state.binderQuizKnowledge??={};
      const category=String(question.category||'autres');
      const previous=state.binderQuizKnowledge[category]||{correct:0,wrong:0};
      annualQuizActivity({category,correct,score:score+(correct?1:0)});
      state.binderQuizKnowledge[category]={correct:(Number(previous.correct)||0)+(correct?1:0),wrong:(Number(previous.wrong)||0)+(correct?0:1)};}
      buttons.forEach(choice=>choice.disabled=true);
      button.classList.add(correct?'binder-quiz-correct':'binder-quiz-wrong');
      if(correct) {
        score++;
        if(practice)passageWrite(store=>{store.quizRecord=Math.max(store.quizRecord||0,score);});
        if(!arcade&&!practice){state.binderQuizRunsCorrect=(Number(state.binderQuizRunsCorrect)||0)+1;
        if(score>previousRecord()) state.binderQuizRecord=score;
        binderQuizScore(score,attempted);
        if(!assisted)ascensionEvent('quiz',{},Date.now(),false);
        save();}
        dialog.querySelector('.binder-quiz-score').insertAdjacentHTML('beforeend','<span class="binder-quiz-plus" aria-hidden="true">+1</span>');
      }
      if(!practice)save();
      feedbackTimer=setTimeout(()=>{if(dialog.open) correct?next():finish(question)},420);
    };
    const pass=dialog.querySelector('[data-quiz-pass]');
    if(!arcade&&!practice&&pass) pass.onclick=()=>{
      if(dialog.open&&!answered&&spendArtifact('pass')) {
        animateArtifactUse('pass',pass);
        respond(true,pass,true);
        checkAchievements();
        save();
      }
    };
    if(order) {
      const selected=[];
      const validate=dialog.querySelector('[data-quiz-validate]');
      const items=dialog.querySelectorAll('[data-quiz-order-item]');
      items.forEach(item=>item.onclick=()=>{
        if(answered) return;
        const id=Number(item.dataset.quizOrderItem);
        const index=selected.indexOf(id);
        if(index<0) selected.push(id);
        else selected.splice(index,1);
        items.forEach(choice=>{
          const rank=selected.indexOf(Number(choice.dataset.quizOrderItem))+1;
          choice.querySelector('[data-quiz-order-rank]').textContent=rank||'';
          choice.setAttribute('aria-pressed',String(rank>0));
          if(rank) choice.setAttribute('aria-label',rank+'. '+choice.querySelector('span').textContent.trim());
          else choice.removeAttribute('aria-label');
        });
        validate.disabled=selected.length!==order.length;
      });
      validate.onclick=()=>{
        if(selected.length===order.length) respond(selected.every((id,index)=>id===index),validate);
      };
    } else {
      dialog.querySelectorAll('[data-quiz-option]').forEach(button=>{
        button.onclick=()=>respond(question.options[Number(button.dataset.quizOption)]===question.answer,button);
      });
    }
  }
  function start(event) {
    if(starting) return;
    starting=true;
    answersReadyAt=Infinity;
    answerPress=null;
    event.currentTarget.disabled=true;
    const message=binderQuizLoadingMessages[Math.floor(Math.random()*binderQuizLoadingMessages.length)];
    show(`<div class="binder-quiz-loading" role="status" tabindex="-1">
      <span>${esc(message)}</span>
      <span class="binder-quiz-spinner" aria-hidden="true"></span>
    </div>`,true);
    dialog.querySelector('[role="status"]').focus();
    // Paint the loading screen before starting work on the catalog.
    requestAnimationFrame(()=>requestAnimationFrame(async ()=>{
      try {
        const catalog=await prepareBinderQuiz(()=>dialog.open);
        if(!dialog.open) return;
        if(!catalog) throw new Error('La collection a changé pendant la préparation.');
        questions=questShuffle(catalog);
        score=0;
        masteryQuizSession=arcade||practice?null:masteryQuizBegin();masteryQuizIndex=0;masteryQuizEarned=0;
        record=previousRecord();
        attempted=new Set();
        previousCategory=undefined;
        if(!arcade&&!practice){
          knowledgeSession=questions.length?knowledgeBegin('free'):null;
          knowledgeIndex=0;
          state.binderQuizRuns=(Number(state.binderQuizRuns)||0)+1;
          annualQuizActivity({run:true});
          savePlayerBookkeeping();
        }
        next();
      } catch(error) {
        if(!dialog.open) return;
        console.error(error);
        show('<p role="alert">La préparation du quiz a échoué.</p><button class="binder-quiz-card-play" type="button" data-quiz-start>Réessayer</button>',true);
        dialog.querySelector('[data-quiz-start]').onclick=start;
      } finally {
        starting=false;
      }
    }));
  }
  show(`<div class="binder-quiz-card-record binder-quiz-intro-record">
    <strong>${previousRecord()}</strong>
    <small>Record personnel</small>
  </div>
  <p class="binder-quiz-intro-rules"><span>Une bonne réponse, un point.</span><span>La première erreur termine la partie.</span></p>
  <button class="binder-quiz-card-play" type="button" data-quiz-start autofocus>Lancer la partie${binderQuizArrow}</button>`,true);
  dialog.querySelector('[data-quiz-start]').onclick=start;
  dialog.addEventListener('close',()=>{
    clearTimeout(feedbackTimer);
    if(knowledgeSession&&knowledgeFinish(knowledgeSession,'abandoned'))savePlayerBookkeeping();
    dialog.remove();
    if(openingSnapshot!==savedBinderState)render();
    rpgResume();
  });
  document.body.append(dialog);
  dialog.showModal();
}

function questQuiz(count,valid=()=>true,catalog=binderQuizCatalog()) {
  const questions=[];
  for(const entry of questShuffle(catalog)){
    if(questions.length===count) break;
    const question=quizMaterialize(entry);
    if(valid(question)) questions.push(question);
  }
  return questions;
}
function regularizeTreasureQuestQuestions(){
 const rpg=state.rpg;
 if(rpg.treasureQuestionRules===treasureRulesVersion)return false;
 const decks=[];
 for(const cadence of ['daily','weekly','monthly']){
  const quest=rpg.quests[cadence];
  if(!quest||quest.done||quest.failed||quest.period!==questPeriod(cadence))continue;
  if(Array.isArray(quest.qs))decks.push({questions:quest.qs,start:quest.index??0});
  for(const task of quest.tasks||[]){
   if(task.kind==='quiz'&&!task.done&&!task.failed&&Array.isArray(task.questions)){
    decks.push({questions:task.questions,start:task.progress??0});
   }
  }
 }
 const urgent=rpg.urgent;
 if(['pending','quiz'].includes(urgent?.status)&&Array.isArray(urgent.questions)){
  decks.push({questions:urgent.questions,start:urgent.index??0});
 }
 let catalog;
 for(const {questions,start} of decks){
  const used=new Set(questions.map(question=>question.text));
  for(let i=start;i<questions.length;i++){
   const question=questions[i];
   if(!question||question.category!=='relationships'&&question.text!==trioQuizCountQuestion)continue;
   catalog??=binderQuizCatalog();
   const same=catalog.find(entry=>entry.text===question.text);
   if(same?.answer===question.answer)continue;
   const replacement=same?quizMaterialize(same):questQuiz(1,
    candidate=>rpgUrgentQuestionValid(candidate)&&!used.has(candidate.text),catalog)[0];
   if(!replacement)return false;
   used.add(replacement.text);
   questions[i]=replacement;
  }
 }
 rpg.treasureQuestionRules=treasureRulesVersion;
 return true;
}
function binderQuizQuest(cadence) {
  return {kind:'endlessQuiz',score:binderQuizThreshold[cadence],target:cadence==='weekly'?2:1,progress:0,done:false};
}
function questTask(kind, count=1, gates=[], catalog) {
  const task={kind,target:count,progress:0,done:false};
  if(kind==='search') {
    const request=questCardRequest();
    if(!request || state.cards.filter(card=>!card.vestige).length<count) return questTask('quiz',5,[],catalog);
    task.requests=[request];
    task.selectedIds=[];
  }
  if(kind==='quiz') {
    task.questions=questQuiz(count,undefined,catalog?.());
    task.required=Math.ceil(count*.75);
    task.correct=0;
  }
  if(kind==='fragments') {
    const offset=Math.floor(Math.random()*questPages.length);
    task.fragments=Array.from({length:count},(_,i)=>({page:questPages[(i+offset)%questPages.length],gate:gates[i]||null,seed:Math.floor(Math.random()*0x100000000),found:false}));
  }
  if(kind==='seal') {
    const request=questCardRequest();
    if(!request) return questTask('fragments',4);
    task.fragments=questTask('fragments',3).fragments;
    task.requests=[request];
    task.selectedIds=[];
  }
  return task;
}
const riddleRates=[100,95,90,70,30];
const riddleLore=[
  [['ronflex','snorlax'],'On a tracé une route. Quelqu’un a décidé que ce serait son lit.','Quelques notes suffiraient à libérer le passage.'],
  [['izo','izou','izō'],'Au pays des sabres, je confie ma vie à deux armes qui tonnent.','J’ai navigué sous le pavillon de Barbe Blanche.'],
  [['perona'],'Mes compagnons traversent les murs. Mes adversaires perdent jusqu’à l’envie de se battre.','Un pessimiste a un jour mis mon pouvoir en échec.'],
  [['lucario ex'],'Les yeux fermés, je peux encore sentir qui s’approche.','L’aura me sert aussi bien de regard que de projectile.'],
  [['bouclier de doran',"doran's shield"],'Mon créateur a aussi laissé un anneau et une lame. On me choisit pour tenir bon.','On me porte au bras au début du combat.']
];
function riddleKey(name) {
  return norm(name).replace(/[’‘]/g,"'");
}
function dailyRiddlePool(prior) {
  const used=new Set((state.rpg.questArchive||[]).filter(e=>e.type==='daily'&&e.quest?.rewarded).map(e=>e.quest.tasks?.[0]?.riddle?.key));
  for(const q of [prior,state.rpg.quests.daily]) if(q?.rewarded) used.add(q.tasks?.[0]?.riddle?.key);
  const pool=new Map();
  for(const card of state.cards) {
    if(card.vestige||!card.name) continue;
    const name=riddleKey(card.name);
    if(name==='nidorino'&&state.rpg.advent?.solved?.relic) continue;
    const lore=riddleLore.find(([aliases])=>aliases.map(riddleKey).includes(name));
    const key=lore?riddleKey(lore[0][0]):name;
    if(!used.has(key)&&!pool.has(key)&&name.length>=3) pool.set(key,{key,card,lore});
  }
  return [...pool.values()];
}
function makeDailyRiddle(pool,seed) {
  const authored=pool.filter(item=>item.lore);
  const choices=authored.length?authored:pool;
  const {key,card,lore}=choices[questSeed(seed)%choices.length];
  const letters=Array.from(card.name.trim());
  const mask=letters.map((c,i)=>i%3===1&&c.trim()?'_':c).join('');
  const prompt=lore?lore[1]:'Un nom a perdu son ordre dans les archives. Ses lettres, espaces oubliés, sont « '+letters.filter(c=>c.trim()).sort().join(' ')+' ». Quelle carte le porte ?';
  const hints=[lore?lore[2]:'Son nom commence par « '+letters[0]+' ».','Cherchez du côté de '+card.tcg+'.','Une version figure dans le set '+card.set+'.','Les archives restituent « '+mask+' ».'];
  return {kind:'search',target:1,progress:0,done:false,selectedIds:[],riddle:{key,hints,level:0},requests:[{fields:{},text:prompt,names:(lore?lore[0]:[card.name]).map(riddleKey)}]};
}
function questDailyFamily(period,prior) {
  const families=['fragments','search','quiz','cards'];
  if(quizMeetsThreshold('daily')) families.push('endlessQuiz');
  const eligible=families.filter(kind=>kind!=='search'||state.cards.some(card=>!card.vestige));
  if(prior) {
    const choices=eligible.filter(kind=>kind!==prior.family);
    return choices[questSeed(period+':'+(prior.dailyNumber||1))%choices.length];
  }
  const old=state.rpg.quests.daily;
  let previous=old?.period<period&&(old.dailyNumber||1)===1 ? old : null;
  for(const record of state.rpg.questArchive||[]) {
    const candidate=record.quest;
    if(record.type==='daily' && (candidate.dailyNumber||1)===1 && candidate.period<period && (!previous||candidate.period>previous.period)) previous=candidate;
  }
  let day=previous?.period>=questCutovers.daily ? systemCallShift(previous.period,1) : questCutovers.daily;
  let family=previous?.family||'fragments';
  for(;day<=period;day=systemCallShift(day,1)) {
    const available=eligible.filter(kind=>kind!==family);
    family=available[questSeed(day)%available.length];
  }
  return family;
}
function questCreate(cadence,period,prior) {
  const quest={kind:'cycle',cadence,period,tasks:[],index:0,correct:0,done:false,rewarded:false,qs:[]};
  let catalog;
  const task=(kind,count,gates)=>questTask(kind,count,gates,()=>catalog??=binderQuizCatalog());
  if(cadence==='daily') {
    const roll=period+':riddle:'+((prior?.dailyNumber||0)+1);
    const pool=prior?.family!=='riddle'&&questSeed(roll)%8===0?dailyRiddlePool(prior):[];
    const family=pool.length?'riddle':questDailyFamily(period,prior);
    quest.dailyNumber=prior?(prior.dailyNumber||1)+1:1;
    quest.family=family;
    quest.tasks=[family==='riddle'?makeDailyRiddle(pool,roll):family==='endlessQuiz'?binderQuizQuest(cadence):task(family,family==='fragments'?2+questSeed(period+'fragments')%5:family==='quiz'?3+questSeed(period+'quiz')%5:1)];
  }
  if(masteryCutovers[cadence] && period>=masteryCutovers[cadence]) return masteryCreate(quest);
  if(cadence==='weekly') {
    const friday=systemCallShift(period,4);
    const taskFor={
      fragments:()=>task('fragments',4),
      search:()=>task('search',2),
      quiz:()=>questSeed(period+'quiz')%2 && quizMeetsThreshold('weekly') ? binderQuizQuest(cadence) : task('quiz',7),
      diversity:()=>task('diversity',2),
      regularity:()=>questSeed(period)%2 ? questTask('daily',2) : questTask('calls',3)
    };
    const kinds=Object.keys(taskFor);
    const finalKind=kinds[questSeed(period)%kinds.length];
    quest.tasks=questShuffle(kinds.filter(kind=>kind!==finalKind)).map(kind=>taskFor[kind]());
    const final=finalKind==='fragments'?questTask('fragments',4,[friday,systemCallShift(friday,1),systemCallShift(friday,2),systemCallShift(friday,2)]):taskFor[finalKind]();
    final.gate=friday;
    quest.tasks.push(final);
  }
  if(cadence==='monthly') {
    const endless=questSeed(period+'quiz')%2 && quizMeetsThreshold('monthly');
    const eligible=state.cards.filter(card=>!card.vestige).length;
    // The kinds account for the original search and seal fallbacks before
    // drawing the finale. Creation happens only for tasks that were drawn.
    const pool=[
      ()=>task('fragments',6),
      ()=>task('search',1),
      ()=>endless?binderQuizQuest(cadence):task('quiz',8),
      ()=>task('cards',3)
    ];
    quest.tasks=questShuffle([...questShuffle(pool).slice(0,3),()=>task('daily',3)])
      .map(create=>create());
    const preceding=quest.tasks[3].kind;
    const finals=[
      ['quiz',()=>task('quiz',8)],
      ['fragments',()=>task('fragments',6)],
      [eligible>=2?'search':'quiz',()=>task('search',2)],
      [eligible?'seal':'fragments',()=>task('seal',4)]
    ].filter(([kind])=>kind!==preceding && !(kind==='seal'&&preceding==='fragments'));
    const final=finals[questSeed(period)%finals.length][1]();
    final.gate=period+'-24';
    quest.tasks.push(final);
  }
  return quest;
}
function questCycle(cadence,period,old) {
  const r=state.rpg;
  if(old) {
    r.questArchive??=[];
    if(!r.questArchive.some(entry=>entry.type===cadence && entry.quest.period===old.period && (cadence!=='daily'||(entry.quest.dailyNumber||1)===(old.dailyNumber||1)))) {
      if(!old.rewarded) {
        old.failed=true;
        if(cadence==='monthly' && ['cycle','expedition'].includes(old.kind)) {
          journalAdd('expedition',{title:old.title||'Les Sentiers de l’Expédition',period:old.period,completed:false,steps:old.index,xp:old.xpEarned??(old.stepRewards||0)*50});
        }
      }
      r.questArchive.push({type:cadence,quest:old,archivedAt:new Date().toISOString()});
    }
  }
  const quest=questCreate(cadence,period);
  r.quests[cadence]=quest;
  save();
  return quest;
}
function questTaskAvailable(quest, task, day=rpgPeriod('daily')) {
  if(quest.mastery) day=masteryDay();
  return quest.period===questPeriod(quest.cadence) && !quest.done && !quest.failed && !task.done && (quest.cadence!=='weekly'||!weeklyReviewFailed(task)) && (!task.gate||day>=task.gate)
    && (quest.mastery||quest.cadence!=='monthly'||quest.tasks[quest.index]===task);
}
function questHasDay(quest, task, day) {
  const inPeriod=quest.cadence==='monthly' ? day.startsWith(quest.period) : quest.cadence==='daily' ? day===quest.period : day>=quest.period && day<systemCallShift(quest.period,7);
  return inPeriod && (!task.gate || day>=task.gate) && day<=rpgPeriod('daily');
}
function questObservedProgress(quest, task) {
  if(['cards','diversity'].includes(task.kind)) {
    const ids=new Set();
    for(const entry of state.journal.entries) if(entry.kind==='acquisitions') {
      for(const card of entry.cards||[]) {
        const at=new Date(card.at||entry.at);
        if(Number.isFinite(at.getTime()) && (!task.openedAt || at.getTime()>=task.openedAt) && questHasDay(quest,task,rpgPeriod('daily',at))) ids.add(String(card.id));
      }
    }
    const cards=state.cards.filter(card=>ids.has(String(card.id)) && !card.vestige);
    return task.kind==='cards'?cards.length:new Set(cards.filter(card=>card.set).map(card=>setGroupKey(card.tcg,card.set))).size;
  }
  if(task.kind==='calls') return systemCallDays().filter(day=>questHasDay(quest,task,day)).length;
  if(['daily','dailyWeeks'].includes(task.kind)) {
    const r=state.rpg;
    const days=new Set([...(r.questArchive||[]).filter(entry=>entry.type==='daily'&&entry.quest.rewarded).map(entry=>entry.quest.period),...(r.quests.daily?.rewarded?[r.quests.daily.period]:[])].filter(day=>questHasDay(quest,task,day)));
    if(task.kind==='daily') return days.size;
    return new Set([...days].map(day=>systemCallShift(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7)))).size;
  }
  return null;
}
function questUpdate(quest) {
  if(!quest||quest.kind!=='cycle'||quest.done||quest.failed) return;
  const now=new Date();
  let finalStepXp=0;
  let dirty=false;
  for(const task of quest.tasks) {
    if(quest.cadence==='monthly' && task.kind==='dailyWeeks' && !task.done) {
      task.kind='daily';
      dirty=true;
    }
    const available=questTaskAvailable(quest,task);
    if(!available && !(quest.cadence==='monthly' && task.kind==='daily' && !task.done)) continue;
    if(available && quest.cadence==='monthly' && task.kind==='cards' && task.openedAt===undefined && quest.index>0) {
      task.openedAt=Date.now();
      dirty=true;
    }
    const observed=questObservedProgress(quest,task);
    if(observed!==null && observed!==task.progress) {
      task.progress=observed;
      dirty=true;
    }
    if(!available) continue;
    if(task.failed) {
      quest.failed=true;
      if(quest.cadence==='daily') quest.cooldownStartedAt=now.toISOString();
      dirty=true;
      break;
    }
    if(task.progress<task.target) continue;
    task.done=true;
    if(quest.mastery) task.completedAt=now.toISOString();
    dirty=true;
    if(quest.cadence==='monthly') {
      const earned=grantQuestXp(quest,50,now);
      quest.index++;
      quest.stepRewards=(quest.stepRewards||0)+1;
      if(quest.tasks.every(item=>item.done)) finalStepXp=earned;
    }
  }
  if(quest.tasks.every(task=>task.done)) {
    if(quest.cadence==='daily') {
      const earned=rpgDailyReward(quest,now);
      if(earned) rpgNotice('Quête quotidienne accomplie','+'+earned.toLocaleString('fr-FR')+' XP');
    } else {
      quest.done=true;
      quest.rewarded=true;
      if(quest.mastery) quest.completedAt=now.toISOString();
      const monthly=quest.cadence==='monthly';
      const reward=monthly?150:90;
      const earned=grantQuestXp(quest,reward,now);
      if(monthly) {
        const epithet='Éclaireur des Sentiers';
        state.rpg.expeditionTitles??=[];
        if(!state.rpg.expeditionTitles.includes(epithet)) state.rpg.expeditionTitles.push(epithet);
        journalAdd('expedition',{title:quest.title||'Les Sentiers de l’Expédition',period:quest.period,completed:true,steps:quest.tasks.length,xp:quest.xpEarned,epithet});
      }
      rpgNotice(monthly?'Grande Expédition accomplie':'Quête hebdomadaire accomplie','+'+(earned+finalStepXp)+' XP'+(monthly?', dernière étape comprise':''));
    }
    dirty=true;
  }
  if(dirty) save();
}
function questRefresh() {
  if(!state.rpg?.awake) return;
  for(const cadence of ['daily','weekly','monthly']) {
    if(questPeriod(cadence)<questCutovers[cadence] && state.rpg.quests[cadence]?.kind!=='cycle') continue;
    questUpdate(rpgQuest(cadence));
  }
}
function questActionKind(task) {
  return task.kind==='seal'?(task.progress<task.fragments.length?'fragments':'search'):task.kind;
}
function questTaskText(task) {
  if(task.riddle) return [task.requests[0].text,...task.riddle.hints.slice(0,task.riddle.level)].join(' ');
  switch(task.kind) {
    case 'mastery': return task.title;
    case 'fragments': return 'Retrouvez '+task.target+' fragments.';
    case 'search': return 'Le Système souhaite '+task.requests[Math.min(task.progress,task.requests.length-1)].text+'.';
    case 'seal': return task.progress<task.fragments.length?'Retrouvez 3 fragments, puis sélectionnez la carte demandée.':'Le Système souhaite '+task.requests[0].text+'.';
    case 'endlessQuiz': return 'Atteignez un score de '+task.score+' en une seule partie du Quiz du Binder 33'+(task.target>1?' lors de '+task.target+' jours distincts':'')+'.';
    case 'quiz': return 'Répondez correctement à '+task.required+' questions sur '+task.target+'.';
    case 'cards': return task.target===1?'Ajoutez une carte à l’Expédition.':'Ajoutez '+task.target+' cartes à l’Expédition.';
    case 'diversity': return 'Ajoutez des cartes issues de '+task.target+' sets différents.';
    case 'daily': return 'Réussissez au moins une quête quotidienne sur '+task.target+' jours différents.';
    case 'dailyWeeks': return 'Accomplissez au moins une quête quotidienne lors de '+task.target+' semaines distinctes du mois.';
    case 'calls': return 'Répondez à l’Appel du Système lors de '+task.target+' jours distincts.';
  }
}
function questCardHeader(cadence,label,name,done,available=false) {
  const shape={
    daily:'<path d="M3 19h18M6 16a6 6 0 0 1 12 0M12 3v3M4.2 7.2l2 2M19.8 7.2l-2 2M2 14h2m16 0h2"/>',
    weekly:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h2m3 0h2m3 0h1M7 17h2m3 0h2"/>',
    monthly:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6 6-2Z"/>'
  }[cadence];
  return `<div class="rpg-quest-card-heading">
    <span class="rpg-quest-card-kind"><span class="rpg-quest-card-icon">
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>
    </span><span>Quête ${esc(label.toLocaleLowerCase('fr'))}</span></span>
    ${done?'<span class="rpg-quest-card-status"><span aria-hidden="true">✓</span> Accomplie</span>':available?'<span class="rpg-quest-card-status">Disponible</span>':''}
  </div><h3>${esc(name)}</h3>`;
}

function questCardProgress(done,total,label) {
  if(!total) return '';
  const count=Math.max(0,Math.min(done,total));
  const segments=Array.from({length:total},(_,index)=>'<span'+(index<count?' class="filled"':'')+'></span>').join('');
  return `<div class="rpg-quest-card-progress">
    <span class="rpg-quest-card-segments" aria-hidden="true">${segments}</span>
    <small>${count}/${total} ${label}</small>
  </div>`;
}

function questMonthlyTaskSummary(task) {
  switch(task.kind) {
    case 'fragments': return task.target+' fragments retrouvés';
    case 'search': return task.requests?.length?'Recherche validée · '+task.requests.map(request=>request.text).join(' · '):'Recherche de carte validée';
    case 'seal': return task.fragments.length+' fragments retrouvés et carte sélectionnée · '+task.requests[0].text;
    case 'quiz': return 'Quiz des archives · '+task.correct+'/'+task.target+' bonnes réponses';
    case 'endlessQuiz': return 'Quiz du Binder 33 · score de '+task.score+' atteint'+(task.target>1?' sur '+task.target+' jours distincts':'');
    case 'cards': return task.target===1?'1 carte ajoutée à l’Expédition':task.target+' cartes ajoutées à l’Expédition';
    case 'dailyWeeks': return 'Au moins une quête quotidienne accomplie pendant '+task.target+' semaines distinctes';
    default: return questTaskText(task);
  }
}

function questMonthlySummary(quest) {
  const steps=quest.kind==='cycle'?(quest.tasks||[]).filter(task=>task.done).map(questMonthlyTaskSummary):
    (quest.steps||[]).filter((step,index)=>step.done||index<quest.index).map(step=>step.title);
  const completed=steps.filter(Boolean);
  if(!completed.length) return '';
  return '<div class="rpg-quest-month-summary"><h4>Étapes accomplies</h4><ol>'+
    completed.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></div>';
}

function dailyQuestNextPanel(quest) {
  const unlock=dailyQuestUnlock(quest);
  const next=unlock?new Date(unlock):new Date(quest.period+'T09:00:00');
  if(!unlock) next.setDate(next.getDate()+1);
  const tomorrow=next.toDateString()!==new Date().toDateString();
  const hours=next.getHours();
  const minutes=next.getMinutes();
  const time=hours+' h'+(minutes?' '+String(minutes).padStart(2,'0'):'');
  return `<div class="rpg-quest-next">
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
    <div><span class="rpg-quest-next-label">Prochaine quête journalière</span>Disponible ${tomorrow?'demain ':''}à <time datetime="${next.toISOString()}">${time}</time></div>
  </div>`;
}

function systemFooter(reference,status='') {
  return `<footer class="system-footer"><span>SYS://${esc(reference)}</span>${status?'<span>◈ '+esc(status)+'</span>':''}</footer>`;
}

function systemTransmissionLabel(label='Transmission du Système', reference='') {
  return `<div class="system-signal"><span>${esc(label)}</span>${reference?'<span class="system-signal-ref">'+esc(reference)+'</span>':''}</div>`;
}

function questObjectiveMarker(state) {
  const shape={
    done:'<path d="m3.5 8 3 3 6-6"/>',
    failed:'<path d="m5 5 6 6m0-6-6 6"/>',
    locked:'<rect x="4" y="7" width="8" height="6" rx="1"/><path d="M6 7V5a2 2 0 0 1 4 0v2"/>'
  }[state]||'<circle cx="8" cy="8" r="3.4"/>';
  const label={done:'Accompli',active:'En cours',queued:'À accomplir',locked:'Verrouillé',failed:'Échoué'}[state];
  return `<span class="rpg-check" role="img" aria-label="${label}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg></span>`;
}

function questCyclePanel(quest,label) {
  const cadence=quest.cadence;
  const name=quest.title||{daily:{riddle:'L’Énigme des archives',fragments:'Chasse aux fragments',search:'Recherche d’une carte',quiz:'Quiz des archives',endlessQuiz:'Défi du Quiz du Binder 33',cards:'Ajout à l’Expédition'}[quest.family],weekly:'Les repères de la semaine',monthly:'Les Sentiers de l’Expédition'}[cadence];
  const day=quest.mastery?masteryDay():rpgPeriod('daily');
  const progress=quest.tasks.filter(task=>task.done).length;
  const waiting=cadence==='daily'&&(quest.done||quest.failed);
  const available=cadence==='daily'&&quest.dailyNumber>1&&!quest.failed;
  const classes=(quest.done?' rpg-quest-complete':quest.failed?' rpg-quest-failed':'')+(waiting?' rpg-quest-waiting':'');
  const header='<section class="rpg-panel rpg-quest-card'+classes+'">'+questCardHeader(cadence,label,name,quest.done,available);
  const interference=quest.failed&&!quest.done?'<span class="rpg-quest-interference" aria-hidden="true"><span></span><span></span></span>':'';
  const footer=systemFooter('MOD_Q_'+cadence.toUpperCase())+interference+'</section>';
  if(quest.done) return header+(waiting?dailyQuestNextPanel(quest):cadence==='monthly'?questMonthlySummary(quest):'')+ascensionNextAdventure(quest)+footer;
  if(waiting) return header+`<p class="rpg-quest-failure">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/></svg>
    Quête échouée
  </p>`+dailyQuestNextPanel(quest)+footer;
  const hiddenGates=new Set();
  const content=quest.failed?'':quest.tasks.map((task,i)=>{
    const gated=task.gate && day<task.gate;
    if(gated) {
      if(quest.mastery && hiddenGates.has(task.gate)) return '';
      hiddenGates.add(task.gate);
      const message=cadence==='weekly'?'⑤ Objectif révélé vendredi à 9 h.':
        !quest.mastery?'⑤ Dernier Sceau révélé le 24 à 9 h.':task.final?'Dernier Sceau révélé le 24 à 9 h.':
        'Nouvelle transmission le '+Number(task.gate.slice(-2))+' à 9 h.';
      return '<div class="rpg-quest-objective" data-objective-state="locked">'+questObjectiveMarker('locked')+
        '<p>'+message+'</p></div>';
    }
    const active=questTaskAvailable(quest,task,day);
    if(cadence==='monthly' && !quest.mastery && !active && !task.done && i!==4 && i!==quest.index && task.kind!=='daily') return '';
    const prefix=quest.tasks.length===1?'':(i+1)+'. ';
    if(task.done) return '<div class="rpg-quest-objective" data-objective-state="done">'+questObjectiveMarker('done')+'<p>'+prefix+esc(['search','seal'].includes(task.kind)?'Épreuve de sélection accomplie':questTaskText(task))+'</p></div>';
    if(cadence==='weekly'&&weeklyReviewFailed(task)) return '<div class="rpg-quest-objective" data-objective-state="failed">'+questObjectiveMarker('failed')+
      '<div><p>'+prefix+esc(task.title)+' <small>'+task.progress+' / '+task.target+'</small></p><p class="rpg-quest-failure">Épreuve échouée</p></div></div>';
    if(cadence==='monthly' && !quest.mastery && i===4 && quest.index!==4) return '<div class="rpg-quest-objective" data-objective-state="queued">'+questObjectiveMarker('queued')+'<p>⑤ Dernier Sceau · '+esc(questTaskText(task))+'</p></div>';
    const token=cadence+':'+i+':'+quest.period;
    const actionKind=questActionKind(task);
    let controls='';
    if(active && task.kind==='mastery') {
      controls=(task.brief?'<p>'+esc(task.brief)+'</p>':'')+
        '<button type="button" class="primary" data-review-open="'+token+'">'+
        (task.progress||(cadence==='weekly'&&(task.openedAt||task.reviewSelection||task.reviewCursor))?'Reprendre l’épreuve':'Ouvrir l’épreuve')+'</button>';
    }
    if(active && ['search','fragments'].includes(actionKind)) {
      controls='<button class="primary" data-quest-launch="'+token+'">'+(task.riddle?'Désigner une carte':actionKind==='search'?'Lancer la recherche':'Lancer la chasse')+'</button>';
      if(actionKind==='fragments' && task.fragments.some(fragment=>fragment.gate)) controls+='<p><small>'+task.fragments.filter(fragment=>day>=fragment.gate).length+' fragments disponibles sur '+task.target+'</small></p>';
    }
    if(active&&task.riddle&&task.riddle.level<4) {
      const next=task.riddle.level+1;
      const xp=binder33Xp(dailyQuestXp(quest,new Date(),next));
      controls+='<button type="button" data-riddle-hint="'+token+'">Révéler un indice · conserver '+riddleRates[next]+' % ('+xp.toLocaleString('fr-FR',{maximumFractionDigits:5})+' XP)</button>';
    }
    if(active && task.kind==='endlessQuiz') {
      const creditedToday=cadence==='weekly' && task.days?.includes(day);
      controls=`<button type="button" class="primary rpg-quest-binder-quiz" ${creditedToday?'disabled':'data-binder-quiz'}>${creditedToday?'Participation déjà validée pour aujourd’hui':'Lancer le quiz'}</button>`;
    }
    if(active && task.kind==='quiz') {
      const q=task.questions[task.progress];
      controls=quizSubject(q)+'<p>'+quizPrompt(q)+'</p>'+quizAnswerButtons(q,'data-quest-answer',token+':');
    }
    const objectiveState=active?'active':'queued';
    return '<div class="rpg-quest-objective" data-objective-state="'+objectiveState+'"><div><small class="quest-stage-label">'+(objectiveState==='active'?'En cours':'À venir')+'</small><p>'+prefix+esc(questTaskText(task))+' <small>'+Math.min(task.progress,task.target)+' / '+task.target+'</small></p>'+controls+'</div></div>';
  }).join('');
  return header+(quest.brief?'<p>'+esc(quest.brief)+'</p>':'')+(quest.failed?'<p class="rpg-quest-failure">Quête échouée</p>':'<div class="rpg-quest-objectives'+(cadence==='daily'?'':' system-objective-track')+'">'+content+'</div>')+
    (cadence==='daily'?'':questCardProgress(progress,quest.tasks.length,cadence==='weekly'?'objectifs':'étapes'))+
    (cadence==='daily'&&state.rpg.dailyExtension?.period===quest.period?'<p>Échéance prolongée jusqu’à '+artifactClockFormat.format(state.rpg.dailyExtension.until)+'.</p>':'')+
    (canExtendDaily(quest)?artifactButton('hourglass','Utiliser le Sablier fêlé'):'')+
    '<div class="rpg-quest-reward">Récompense : '+({daily:'<strong>+'+dailyQuestXpText(quest)+'</strong>',weekly:'<strong>+90 XP</strong>',monthly:'<strong>+50 XP</strong> par étape · <strong>+150 XP</strong> à la finale'}[cadence])+'</div>'+ascensionNextAdventure(quest)+footer;
}
function questAction(token=activeQuestAction) {
  if(!token) return null;
  const [cadence,index,period]=token.split(':');
  const quest=state.rpg?.quests[cadence];
  const task=quest?.tasks?.[index];
  return task && quest.period===period && questTaskAvailable(quest,task)?{quest,task}:null;
}
function questBindPlayer() {
  document.querySelectorAll('.rpg-quest-interference').forEach(overlay=>{
    const card=overlay.parentElement;
    card.style.setProperty('--quest-signal-duration',(1.05+Math.random()*.55)+'s');
    for(const band of overlay.children) {
      const vary=()=>{
        band.style.setProperty('--signal-x',Math.round(Math.random()*28-14)+'px');
        band.style.setProperty('--signal-y',Math.round(Math.random()*14-7)+'px');
        band.style.setProperty('--signal-peak',(.35+Math.random()*.5).toFixed(2));
        if(band===overlay.firstElementChild) {
          card.style.setProperty('--quest-tear-depth',Math.round(26+Math.random()*18)+'px');
        }
      };
      vary();
      band.addEventListener('animationiteration',vary);
    }
  });
  document.querySelectorAll('[data-review-open]').forEach(button=>button.onclick=()=>masteryOpen(button.dataset.reviewOpen));
  document.querySelectorAll('[data-riddle-hint]').forEach(button=>button.onclick=()=>{
    const riddle=questAction(button.dataset.riddleHint)?.task.riddle;
    if(!riddle||riddle.level>=4||checkBinderStorage()) return;
    riddle.level++;
    save();
    render();
  });
  document.querySelectorAll('[data-binder-quiz]').forEach(button=>button.onclick=()=>openBinderQuiz());
  document.querySelectorAll('[data-quest-launch]').forEach(button=>button.onclick=()=>{
    const action=questAction(button.dataset.questLaunch);
    if(!action) return render();
    activeQuestAction=button.dataset.questLaunch;
    if(questActionKind(action.task)==='search')currentPage=1;
    page=questActionKind(action.task)==='search'?'collection':action.task.fragments.find(f=>!f.found && (!f.gate||rpgPeriod('daily')>=f.gate))?.page||'collection';
    render();
  });
  document.querySelectorAll('[data-quest-answer]').forEach(button=>button.onclick=()=>{
    const parts=button.dataset.questAnswer.split(':');
    const choice=parts.pop();
    const action=questAction(parts.join(':'));
    if(!action) return render();
    const {task}=action;
    const current=task.questions[task.progress];
    if(!current) return render();
    if(!button.isConnected)return;
    const correct=current.answer===current.options[Number(choice)];
    knowledgeTaskAnswer(task,current,task.progress,correct,{finished:task.progress+1>=task.target});
    if(correct) task.correct++;
    task.progress++;
    if(task.progress===task.target && task.correct<task.required) task.failed=true;
    save();
    render();
  });
}
function questSearchRequest() {
  const task=questAction()?.task;
  if(!task||questActionKind(task)!=='search') return null;
  return task.requests[task.kind==='seal'?0:task.progress]||null;
}
function questSearchFields(request) {
  const hidden=new Set(Object.keys(request?.fields||{}));
  if(request?.tcgId) hidden.add('tcg');
  if(request?.months) hidden.add('month');
  return hidden;
}
function questSearchCard(card,request) {
  const hidden=questSearchFields(request);
  const dialog=$('#editor');
  const details=[
    hidden.has('rarity')?'':rarityFull(card.rarity),
    hidden.has('lang')?'':flags(card.lang),
    hidden.has('type')?'':card.type
  ].filter(Boolean).map(esc).join(' · ');
  dialog.innerHTML=`<div class="row"><h2>${hidden.has('name')?'Carte':esc(card.name)+cardDetailSuffix(card)}${hidden.has('type')?'':' '+firstEditionBadge(card)}</h2><button type="button" id="close" aria-label="Fermer">×</button></div>
    <p>${esc(request.text)}</p>
    <div>${collectionCardMetadata(card,hidden)}</div>
    ${details?`<p>${details}</p>`:''}
    <button type="button" class="primary" id="quest-choose-card">Choisir cette carte</button>`;
  $('#close').onclick=()=>dialog.close();
  $('#quest-choose-card').onclick=()=>{
    dialog.close();
    if(questSearchRequest()===request)questTryCard(card);
    else render();
  };
  dialog.showModal();
}
function questPlayerFeedback(success) {
  const button=document.querySelector('body>nav [data-page="player"]');
  const icon=button?.querySelector('svg');
  if(!icon) return;
  icon.classList.remove('quest-feedback-success','quest-feedback-error');
  // Restart the icon animation even when fragments are collected in quick succession.
  void icon.getBoundingClientRect();
  icon.classList.add(success?'quest-feedback-success':'quest-feedback-error');
  if(!success) return;
  document.querySelector('.quest-feedback-halo')?.remove();
  const halo=document.createElement('div');
  halo.className='quest-feedback-halo';
  halo.setAttribute('aria-hidden','true');
  halo.addEventListener('animationend',()=>halo.remove(),{once:true});
  document.body.append(halo);
  const point=document.createElement('span');
  point.className='quest-feedback-point';
  point.textContent='+1';
  point.setAttribute('aria-hidden','true');
  point.addEventListener('animationend',()=>point.remove(),{once:true});
  button.append(point);
}
function questTryCard(card) {
  const request=questSearchRequest();
  if(!request||page!=='collection') return;
  const {task}=questAction();
  const success=!task.selectedIds.includes(String(card.id)) && questMatches(request,card);
  if(success) {
    task.selectedIds.push(String(card.id));
    task.progress++;
    if(task.kind==='search' && task.progress<task.target) task.requests.push(questCardRequest(task.selectedIds));
  } else task.failed=true;
  if(task.failed||task.progress===task.target) {
    activeQuestAction=null;
    page='player';
  }
  save();
  render();
  questPlayerFeedback(success);
}
function questRenderAction() {
  const action=questAction();
  if(!action || !questPages.includes(page) || rpgSanctionActive(page)) return;
  const {task,quest}=action;
  const root=$('#view');
  if(!root) return;
  root.querySelectorAll('.quest-cycle-fragment,.quest-cycle-hint').forEach(element=>element.remove());
  const oldBanner=root.querySelector('.quest-session');
  oldBanner?.remove();
  const banner=document.createElement('section');
  banner.className='rpg-panel row quest-session system-transmission system-transmission-compact';
  banner.innerHTML=systemTransmissionLabel()+'<span>'+esc(questTaskText(task))+' <strong>'+task.progress+' / '+task.target+'</strong></span><button>Quitter la recherche</button>'+systemFooter('MOD_Q_'+quest.cadence.toUpperCase());
  banner.querySelector('button').onclick=()=>{activeQuestAction=null;page='player';render()};
  root.prepend(banner);
  if(questActionKind(task)!=='fragments') return;
  const selectors={collection:['article'],stats:['.stat-panel, .stat-kpis > div'],journal:['.journal-panel, .journal-card, .journal-entry']};
  const candidates=systemFragmentCandidates(root,selectors[page],page);
  const hosts=candidates;
  if(!hosts.length)return;
  const day=rpgPeriod('daily');
  const icon=systemFragmentPuzzle;
  const hints=new Set();
  task.fragments.forEach(fragment=>{
    if(fragment.page!==page||fragment.found||fragment.gate&&day<fragment.gate) return;
    if(page==='collection' && (query||sort!=='binder'||Object.values(filters).some(Boolean))) return;
    if(page==='collection' && candidates.length && currentPage!==1+fragment.seed%Math.ceil(state.cards.length/pageSize)) return;
    const ordered=hosts.slice(fragment.seed%hosts.length).concat(hosts.slice(0,fragment.seed%hosts.length));
    const candidate=ordered.find(element=>!element.querySelector('.quest-cycle-fragment'))||ordered[0];
    const button=document.createElement('button');
    button.type='button';
    button.className='b33-fragment quest-cycle-fragment';
    button.setAttribute('aria-label','Récupérer le fragment du Système');
    button.innerHTML=icon;
    button.onclick=event=>{
      event.stopPropagation();
      if(questAction()?.task!==task || fragment.found || (fragment.gate && rpgPeriod('daily')<fragment.gate)) return render();
      fragment.found=true;
      task.progress++;
      if(task.progress===task.target || questActionKind(task)!=='fragments') {
        activeQuestAction=null;
        page='player';
      }
      save();
      render();
      questPlayerFeedback(true);
    };
    const host=systemFragmentAttach(button,candidate,ordered);
    let ancestor=host.closest('details');
    while(ancestor) {
      hints.add(ancestor);
      ancestor=ancestor.parentElement.closest('details');
    }
  });
  const syncHints=()=>{
    root.querySelectorAll('.quest-cycle-hint').forEach(hint=>hint.remove());
    for(const details of hints) {
      if(details.open) continue;
      const summary=details.querySelector(':scope > summary');
      if(!summary) continue;
      const hint=document.createElement('span');
      hint.className='b33-fragment-hint quest-cycle-hint';
      hint.setAttribute('aria-label','Fragment présent dans cette section');
      hint.innerHTML=icon;
      summary.append(hint);
    }
  };
  for(const details of hints) details.addEventListener('toggle',syncHints);
  syncHints();
  systemFragmentLayout();
}

function rpgQuest(k){const asc=ascensionQuest(k);if(asc!==undefined)return asc;let period=questPeriod(k),old=state.rpg.quests[k];if(old?.period===period)return k==='daily'?dailyQuestAdvance(old):old;if(period>=questCutovers[k])return questCycle(k,period,old);if(k==='daily'){if(old){state.rpg.questArchive??=[];if(!state.rpg.questArchive.some(x=>x.type===k&&x.quest.period===old.period))state.rpg.questArchive.push({type:k,quest:old,archivedAt:new Date().toISOString()})}return state.rpg.quests[k]=rpgDailyObjective(period)}if(k==='monthly'&&(!old||old.kind==='expedition')){if(old){state.rpg.questArchive??=[];if(!state.rpg.questArchive.some(x=>x.type===k&&x.quest.period===old.period)){state.rpg.questArchive.push({type:k,quest:old,archivedAt:new Date().toISOString()});if(old.kind==='expedition'&&!old.done)journalAdd('expedition',{title:old.title,period:old.period,completed:false,steps:old.index,xp:old.xpEarned??old.stepRewards*50})}}return state.rpg.quests[k]=rpgMonthlyObjective(period)}if(k==='weekly'&&(!old||old.kind==='objectives')){if(old){state.rpg.questArchive??=[];if(!old.done){const ratio=old.objectives.filter(o=>o.done).length/old.objectives.length;old.verdict=ratio>=.7&&ratio<1?"Bravo, mais ça n'est pas assez.":null}if(!state.rpg.questArchive.some(x=>x.type===k&&x.quest.period===old.period))state.rpg.questArchive.push({type:k,quest:old,archivedAt:new Date().toISOString()})}return state.rpg.quests[k]=rpgWeeklyObjective(period)}const qs=questQuiz({daily:1,weekly:3,monthly:5}[k]);if(!qs.length)return null;if(old){state.rpg.questArchive??=[];if(k==='weekly'&&!old.done){const ratio=old.qs.length?old.correct/old.qs.length:0;old.verdict=ratio>=.7&&ratio<1?"Bravo, mais ça n'est pas assez.":null}if(!state.rpg.questArchive.some(x=>x.type===k&&x.quest.period===old.period))state.rpg.questArchive.push({type:k,quest:old,archivedAt:new Date().toISOString()})}return state.rpg.quests[k]={period,qs,index:0,done:false,correct:0,rewarded:false}}
function rpgUrgentSanction(reason){
  const targets=['add','stats','journal','player'],target=targets[Math.floor(Math.random()*targets.length)];
  const now=Date.now(),nextNine=new Date(rpgPeriod('daily')+'T09:00:00');nextNine.setDate(nextNine.getDate()+1);const end=reason==='refused'?nextNine.getTime():now+(30+Math.floor(Math.random()*11))*60000;
  return {target,reason,startedAt:now,until:end};
}
function rpgSanctionActive(target){
  if(ascensionSanction(target))return true;
  const s=state.rpg?.urgent?.sanction||state.rpg?.urgent?.legacySanction;
  return !!s&&s.target===target&&Date.now()<s.until&&!ascensionTargetNeeded(target);
}
function rpgSanctionScreen(target){
  const s=ascensionSanction(target)||state.rpg?.urgent?.sanction||state.rpg?.urgent?.legacySanction;if(!s||!rpgSanctionActive(target))return false;
  const remaining=Math.max(0,s.until-Date.now()),minutes=Math.floor(remaining/60000),seconds=Math.floor((remaining%60000)/1000);
  document.querySelector('#view').innerHTML=`<section class="rpg-panel rpg-emergency ascension-discipline" data-discipline-variant="${Number(s.variant)||0}" style="text-align:center;padding:32px 16px"><small style="color:#e33">⟐ ${({refused:'DÉSOBÉISSANCE',ignored:'INSUBORDINATION',derogation:'DÉROGATION',failure:'ÉCHEC D’ÉPREUVE',failed:'ÉCHEC D’ÉPREUVE'}[s.reason]||'RESTRICTION DU SYSTÈME')}</small><h2 style="color:#e33;font-size:clamp(28px,7vw,54px)">ACCÈS REFUSÉ</h2><p>Le Système a temporairement condamné cet accès.</p><strong id="rpg-sanction-clock">${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}</strong><p><small>Les réglages et sauvegardes restent accessibles.</small></p>${systemFooter('MOD_Q_URGENT')}</section>`;
  return true;
}
setInterval(()=>{if(!state?.rpg?.awake||document.hidden)return;rpgSanctionRefresh();ascensionSanctionClock();const u=state.rpg.urgent;if(u?.status==='scheduled'&&Date.now()>=u.triggerAt||u?.period!==rpgPeriod('daily')||u?.kind==='ascensionUrgent'&&!u.done&&Date.now()>=u.end)rpgUrgentSync();if(['pending','quiz','passed','failed'].includes(state.rpg.urgent?.status)&&!state.rpg.urgent.resultShown)rpgUrgentPrompt();else rpgNoticeDrain()},1000);
function rpgSanctionRefresh(){const target=page==='shop-map'?'stats':page,s=ascensionSanction(target)||state.rpg?.urgent?.sanction||state.rpg?.urgent?.legacySanction;const clock=document.querySelector('#rpg-sanction-clock');if(!s){if(clock)render();return;}const remaining=Math.max(0,s.until-Date.now());if(!remaining){if(clock)render();return}if(!clock)return;clock.textContent=String(Math.floor(remaining/60000)).padStart(2,'0')+':'+String(Math.floor((remaining%60000)/1000)).padStart(2,'0')}
function rpgUrgentSync(){
  if(ascensionUrgentSync())return;
  const r=state.rpg;if(!r?.awake||checkBinderStorage())return;
  rpgRepairUrgentIncident20261208(r);
  const now=Date.now(),period=rpgPeriod('daily',now);
  const nextNine=new Date(period+'T09:00:00');nextNine.setDate(nextNine.getDate()+1);
  const nextPeriod=rpgPeriod('daily',nextNine);
  let changed=false;
  if(!r.urgentChanceStart){
    // Start at the minimum on upgrade, including tomorrow if an exam already appeared today.
    r.urgentChanceStart=r.urgent?.period===period&&r.urgent.presentedAt?nextPeriod:period;
    changed=true;
  }
  r.urgentDraws??={};
  // Keep the day's draw even while an earlier examination is still open.
  if(r.urgentDraws[period]===undefined){
    // The period keys represent calendar dates, so DST does not affect the count.
    const daysWithoutUrgent=Math.max(0,(Date.parse(period)-Date.parse(r.urgentChanceStart))/86400000);
    const chance=Math.min(.58,.055+daysWithoutUrgent*.029);
    const remaining=nextNine.getTime()-now-60000;
    const selected=remaining>60000&&Math.random()<chance;
    const triggerAt=selected?now+60000+Math.floor(Math.random()*Math.max(1,remaining-60000)):null;
    r.urgentDraws[period]={selected,triggerAt};
    for(const day of Object.keys(r.urgentDraws))if(day<period.slice(0,7)+'-01')delete r.urgentDraws[day];
    changed=true;
  }
  // Older clients could discard an offer on a technical error before any answer.
  const interrupted=r.urgent;
  if(interrupted?.presentedAt&&!interrupted.knowledgeSession&&(interrupted.index??0)===0&&(
    interrupted.status==='unavailable'||
    (interrupted.status==='quiz'&&!rpgUrgentQuestionValid(interrupted.questions?.[0]))
  )){
    interrupted.status='pending';
    delete interrupted.questions;
    delete interrupted.index;
    delete interrupted.decidedAt;
    delete interrupted.resolvedAt;
    changed=true;
  }
  if(r.urgent?.period!==period&&!['pending','quiz'].includes(r.urgent?.status)){
    const previous=r.urgent,draw=r.urgentDraws[period];
    r.urgent={period,status:draw.selected?'scheduled':'none',triggerAt:draw.triggerAt||null};
    if(previous?.sanction?.until>now)r.urgent.sanction=previous.sanction;
    changed=true;
  }
  const u=r.urgent;
  if(u?.status==='scheduled'&&now>=u.triggerAt){
    u.status='pending';
    u.presentedAt=new Date(now).toISOString();
    r.urgentChanceStart=nextPeriod;
    changed=true;
  }
  if(changed)save();
}

function rpgUrgentQuestionValid(q){
  return typeof q?.text==='string'&&Array.isArray(q.options)&&q.options.length>1&&q.options.includes(q.answer);
}
function rpgRepairUrgentIncident20261208(r){
  const u=r.urgent;
  const sanction=u?.sanction;
  if(r.urgentIncident20261208Repaired||u?.status!=='failed'||u.period!=='2026-12-08'||sanction?.reason!=='failed')return;

  const incident=Date.parse('2026-12-08T14:19:00+01:00');
  const failedAt=Date.parse(u.resolvedAt),acceptedAt=Date.parse(u.decidedAt);
  const firstAnswerIncident=u.failedQuestion===0&&failedAt>=incident&&failedAt<incident+60000&&
    acceptedAt<=failedAt&&failedAt-acceptedAt<=5000&&sanction.startedAt>=failedAt&&sanction.startedAt<incident+60000;
  // The player's screenshot showed Stats blocked with 26:28 left at 14:31 Paris time.
  const duration=(sanction.until-sanction.startedAt)/60000;
  const reportedRestriction=sanction.target==='stats'&&Number.isInteger(duration)&&duration>=30&&duration<=40&&
    sanction.until>=Date.parse('2026-12-08T14:56:00+01:00')&&sanction.until<Date.parse('2026-12-08T15:00:00+01:00');
  if(!firstAnswerIncident&&!reportedRestriction)return;

  const store=knowledgeStore();
  const sessionId=u.knowledgeSession;
  const candidate=sessionId&&Object.hasOwn(store?.sessions||{},sessionId)?store.sessions[sessionId]:null;
  const last=Array.isArray(candidate?.answers)?candidate.answers.at(-1):null;
  const answeredAt=Date.parse(last?.at),failedQuestion=u.failedQuestion;
  const question=u.questions?.[failedQuestion];
  const session=candidate?.author==='player'&&candidate.mode==='system'&&candidate.status==='completed'&&
    last?.outcome==='wrong'&&last.index===failedQuestion&&Math.abs(answeredAt-sanction.startedAt)<60000&&
    (!question||last.question===knowledgeQuestionKey(question))?candidate:null;
  const next={status:'pending',period:u.period,presentedAt:u.presentedAt,triggerAt:u.triggerAt};
  if(Array.isArray(u.questions)&&u.questions.length>=3&&u.questions.length<=5&&
    u.questions.every(rpgUrgentQuestionValid)&&new Set(u.questions.map(q=>q.text)).size===u.questions.length){
    next.questions=u.questions;
  }
  if(session)delete store.sessions[sessionId];
  r.urgentIncident20261208Repaired=true;
  try{
    rpgUrgentSave(next);
    if(session)knowledgeRevision++;
  }catch(error){
    if(session)store.sessions[sessionId]=session;
    delete r.urgentIncident20261208Repaired;
    console.error('Réparation de la quête urgente du 8 décembre',error);
  }
}
async function rpgUrgentQuizStart(d,u){
  let questions=u.questions;
  if(!questions){
    const required=3+Math.floor(Math.random()*3);
    const catalog=await prepareBinderQuiz(()=>d.open&&state.rpg?.urgent===u);
    if(!d.open) return;
    if(!catalog) throw new Error('La proposition de quête a changé.');
    questions=questQuiz(required,rpgUrgentQuestionValid,catalog);
    if(questions.length<required)throw new Error('Banque de questions insuffisante.');
  }
  const next={...u,status:'quiz',questions,index:0};
  rpgUrgentDisplay(d,next);
  if(!d.open||!d.querySelector('[data-urgent-answer]')?.getClientRects().length){
    throw new Error('La première question est inaccessible.');
  }
  next.decidedAt=new Date().toISOString();
  rpgUrgentSave(next);
}
function rpgUrgentSave(next){
  const previous=state.rpg.urgent;
  state.rpg.urgent=next;
  // save() sets savedBinderState only after writing the snapshot.
  const snapshot=savedBinderState;
  try{savePlayerBookkeeping()}catch(error){
    if(snapshot!==savedBinderState){
      console.error('Quête urgente, après sauvegarde',error);
      return;
    }
    state.rpg.urgent=previous;
    throw error;
  }
}
function rpgUrgentAnswer(d,u,choice){
  const q=u.questions[u.index];
  if(!rpgUrgentQuestionValid(q)||!Object.hasOwn(q.options,choice))throw new Error('Réponse indisponible.');
  const correct=q.options[choice]===q.answer;
  const finished=!correct||u.index+1>=u.questions.length;
  const next={...u,index:u.index+Number(correct)};
  if(finished){
    next.status=correct?'passed':'failed';
    next.resolvedAt=new Date().toISOString();
  }
  if(!correct){
    next.failedQuestion=u.index;
    next.sanction=rpgUrgentSanction('failed');
  }
  rpgUrgentDisplay(d,next);
  const history=state.binderKnowledgeHistory;
  const store=knowledgeStore();
  const previousSession=store?.sessions[u.knowledgeSession];
  const sessionSnapshot=previousSession&&structuredClone(previousSession);
  try{
    knowledgeTaskAnswer(next,q,u.index,correct,{mode:'system',finished});
    rpgUrgentSave(next);
  }catch(error){
    if(history===undefined)delete state.binderKnowledgeHistory;
    else state.binderKnowledgeHistory=history;
    if(store&&next.knowledgeSession!==u.knowledgeSession)delete store.sessions[next.knowledgeSession];
    if(store&&sessionSnapshot)store.sessions[u.knowledgeSession]=sessionSnapshot;
    throw error;
  }
}
function rpgUrgentError(d,error){
  console.error('Quête urgente',error);
  d.querySelector('[role="alert"]')?.remove();
  const message=document.createElement('p');
  message.setAttribute('role','alert');
  message.textContent='Incident du Système. Réessayez sans pénalité.';
  d.lastElementChild.before(message);
  if(!$('#binder-storage-notice').hidden){
    message.textContent='Le Binder a été modifié dans un autre onglet.';
    const reload=document.createElement('button');
    reload.type='button';
    reload.textContent='Charger la dernière sauvegarde';
    reload.onclick=()=>location.reload();
    message.after(reload);
  }
}
function rpgUrgentDisplay(d,u){
  let body;
  if(u.status==='loading'){
    body=`${systemTransmissionLabel('Anomalie critique')}<div class="rpg-quest-interference" aria-hidden="true"><span></span><span></span></div>
    <div class="binder-quiz-loading" role="status">
      <h2>PRÉPARATION DE L’ÉPREUVE</h2>
      <p>Le Système génère votre épreuve.</p>
      <span class="binder-quiz-spinner" aria-hidden="true"></span>
      <small>Synchronisation des données en cours…</small>
    </div>`;
  }else if(u.status==='pending'){
    body=systemTransmissionLabel('Anomalie critique')+'<h2>QUÊTE URGENTE</h2><p>Le Système exige une décision. Acceptez-vous une épreuve sans droit à l’erreur ?</p><div class="row"><button id="urgent-accept" class="primary">Accepter</button><button id="urgent-refuse">Refuser</button></div>';
  }else if(u.status==='quiz'){
    const q=u.questions?.[u.index];
    if(!rpgUrgentQuestionValid(q))throw new Error('Question indisponible.');
    body=`<small>⟐ ÉPREUVE IRRÉVOCABLE</small><h2>Question ${u.index+1} / ${u.questions.length}</h2>${quizSubject(q)}<p>${quizPrompt(q)}</p>${quizAnswerButtons(q,'data-urgent-answer')}`;
  }else{
    const won=u.status==='passed';
    body=`${systemTransmissionLabel('Verdict du Système')}<h2>${won?'ÉPREUVE RÉUSSIE':'ÉCHEC D’ÉPREUVE'}</h2><p>${won?'Les archives reconnaissent votre maîtrise. Aucune récompense en XP.':'Une réponse erronée a interrompu définitivement cette épreuve. Une restriction temporaire a été appliquée.'}</p><button id="urgent-result">Continuer</button>`;
  }
  const loading=u.status==='loading';
  d.innerHTML=body+systemFooter(loading?'MOD_Q_URGENT/INIT':'MOD_Q_URGENT');
  d.classList.toggle('rpg-urgent-loading',loading);
  d.querySelectorAll('[data-urgent-answer]').forEach(button=>button.disabled=true);
  d.classList.toggle('system-transmission',u.status!=='quiz');
  d.classList.toggle('rpg-quest-complete',u.status==='passed');
  d.scrollTop=0;
  if(d.open){
    const heading=d.querySelector('h2');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
}
function rpgUrgentPrompt(){
  const u=state.rpg?.urgent;
  if(u?.kind==='ascensionUrgent'){if(ascensionUrgentNeedsPrompt())ascensionUrgentDialog();return;}
  if(!u||!['pending','quiz','passed','failed'].includes(u.status)||u.resultShown||document.querySelector('dialog[open]'))return;
  const d=document.createElement('dialog');
  d.className='rpg-modal rpg-emergency';
  const answerSelector='[data-urgent-answer]';
  let initializing=false,answersReadyAt=Infinity,press=null;
  const eventTime=event=>event.timeStamp>performance.timeOrigin
    ?event.timeStamp-performance.timeOrigin:event.timeStamp;
  const lockAnswers=()=>{
    answersReadyAt=Infinity;
    press=null;
    d.querySelectorAll(answerSelector).forEach(button=>button.disabled=true);
  };
  const afterPaint=callback=>requestAnimationFrame(()=>requestAnimationFrame(callback));
  const enableAnswersAfterPaint=()=>{
    const answers=[...d.querySelectorAll(answerSelector)];
    if(!answers.length)return;
    afterPaint(()=>setTimeout(()=>{
      if(!d.open||!answers[0].isConnected)return;
      answersReadyAt=performance.now();
      answers.forEach(button=>button.disabled=false);
    },500));
  };
  const ready=(button,event)=>button&&!button.disabled&&event.isTrusted&&eventTime(event)>=answersReadyAt;
  d.addEventListener('pointerdown',event=>{
    const button=event.target.closest(answerSelector);
    press=event.isPrimary&&event.button===0&&ready(button,event)?{button,id:event.pointerId,released:false}:null;
  },true);
  d.addEventListener('pointerup',event=>{
    if(press?.id===event.pointerId)press.released=event.target.closest(answerSelector)===press.button;
  },true);
  d.addEventListener('pointercancel',()=>{press=null},true);
  const display=urgent=>{
    try{rpgUrgentDisplay(d,urgent)}catch(error){
      d.innerHTML=`${systemTransmissionLabel('Anomalie critique')}<h2>QUÊTE URGENTE</h2><button id="urgent-retry" class="primary">Réessayer</button>${systemFooter('MOD_Q_URGENT')}`;
      d.classList.add('system-transmission');
      d.classList.remove('rpg-urgent-loading');
      rpgUrgentError(d,error);
    }
  };
  const start=current=>{
    initializing=true;
    lockAnswers();
    d.querySelectorAll('button').forEach(button=>button.disabled=true);
    display({status:'loading'});
    // Paint the modal before starting work on the catalog.
    afterPaint(async ()=>{
      try{
        if(!d.open) return;
        if(state.rpg?.urgent!==current)throw new Error('La proposition de quête a changé.');
        await rpgUrgentQuizStart(d,current);
      }catch(error){
        if(!d.open) return;
        display(state.rpg.urgent);
        rpgUrgentError(d,error);
      }finally{
        initializing=false;
        enableAnswersAfterPaint();
      }
    });
  };
  display(u);
  d.addEventListener('click',event=>{
    event.stopPropagation();
    const button=event.target.closest('button');
    if(initializing||!button||button.disabled||!d.contains(button)||!d.open)return;
    const current=state.rpg?.urgent;
    try{
      if(button.id==='urgent-retry'){
        display(current);
        enableAnswersAfterPaint();
      }else if(button.id==='urgent-accept'&&current.status==='pending')start(current);
      else if(button.id==='urgent-refuse'&&current.status==='pending'){
        rpgUrgentSave({...current,status:'refused',decidedAt:new Date().toISOString(),sanction:rpgUrgentSanction('refused')});
        d.close();
        rpgNotice('DÉSOBÉISSANCE','Une restriction temporaire a été appliquée jusqu’à 9 h.');
      }else if(button.hasAttribute('data-urgent-answer')&&current.status==='quiz'){
        const pointerActivation=event.detail>0||Boolean(event.pointerType);
        if(!ready(button,event)||(pointerActivation&&(!press?.released||press.button!==button)))return;
        lockAnswers();
        rpgUrgentAnswer(d,current,Number(button.dataset.urgentAnswer));
        enableAnswersAfterPaint();
      }else if(button.id==='urgent-result'&&['passed','failed'].includes(current.status)){
        rpgUrgentSave({...current,resultShown:true});
        d.close();
      }
    }catch(error){
      display(state.rpg.urgent);
      rpgUrgentError(d,error);
      enableAnswersAfterPaint();
    }
  });
  document.body.append(d);
  d.addEventListener('cancel',e=>e.preventDefault());
  d.addEventListener('close',()=>{d.remove();queueMicrotask(()=>{rpgUrgentPrompt();rpgNoticeDrain()})},{once:true});
  try{
    d.showModal();
    enableAnswersAfterPaint();
  }catch(error){
    d.remove();
    console.error('Ouverture de la quête urgente',error);
  }
}
function syncRpgState(){if(!state.rpg?.awake&&Date.now()>=rpgGate){state.rpg={awake:new Date().toISOString(),bonus:0,quests:{},className:'',history:[],baseline:state.cards.map(c=>c.id)};journalAdd('awakening',{version:binderVersion(true)});save();rpgIntro()}
 if(!state.rpg?.awake)return;
 ascensionSync();
 rpgUrgentSync();
}
function syncRpgRank(){
 if(!state.rpg?.awake)return;
 const metrics=rpgMetrics();
 if(state.rpg.rank!==metrics.rank){
  if(state.rpg.rank)rpgNotice('Promotion','Rang '+metrics.rank);
  state.rpg.rank=metrics.rank;
  save();
 }
}
function syncRpgNavigation(){const active=!!state.rpg?.awake;const nav=document.querySelector('body>nav');let b=nav.querySelector('[data-page=player]');if(active&&!b){b=document.createElement('button');b.dataset.page='player';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/></svg><span>Joueur</span>';b.onclick=()=>navigateBinder('player');nav.insertBefore(b,nav.lastElementChild)}if(!active&&b)b.remove();nav.style.gridTemplateColumns=`repeat(${active?6:5},minmax(0,1fr))`;const version=binderVersion(active);document.querySelector('.app-version').textContent=`v${version} · ${active?binderEra:'L’Ère du Temps'}`;document.title=`Binder 33 v${version}`;document.body.classList.toggle('rpg-page',active&&['player','ascension-register','mastery-adventure'].includes(page))}
const rpgNoticeQueue=[];let rpgNoticeBusy=false;
function rpgNoticeDrain(){if(rpgNoticeBusy||document.querySelector('dialog[open]')||!rpgNoticeQueue.length)return;if(ascensionUrgentNeedsPrompt()||state.rpg?.urgent?.kind!=='ascensionUrgent'&&['pending','quiz','passed','failed'].includes(state?.rpg?.urgent?.status)&&!state.rpg.urgent.resultShown){rpgUrgentPrompt();return}const [title,body]=rpgNoticeQueue.shift();rpgNoticeBusy=true;let d=document.createElement('dialog');d.className='rpg-modal system-transmission';d.innerHTML=`${systemTransmissionLabel()}<h2>${esc(title)}</h2><p>${esc(body)}</p><button>Continuer</button>`;document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();rpgNoticeBusy=false;queueMicrotask(()=>{if(state?.rpg?.urgent&&['pending','quiz'].includes(state.rpg.urgent.status))rpgUrgentPrompt();else rpgNoticeDrain();showAchievementToast()})});d.showModal()}
function rpgNotice(title,body){rpgNoticeQueue.push([title,body]);rpgNoticeDrain()}
function rpgIntro(){let d=document.createElement('dialog');d.className='rpg-modal rpg-intro';d.innerHTML='<small>⟐ SIGNAL INCONNU DÉTECTÉ</small><h2>Vous avez été sélectionné.</h2><p>Les archives ont reconnu votre présence.</p><div class="rpg-progress"><i style="width:100%"></i></div><p>Initialisation du Système terminée.</p><button>Accepter l’éveil</button>';document.body.append(d);d.querySelector('button').onclick=()=>{d.close();page='player';render()};d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>d.remove());d.showModal()}
function rpgClassRank(level){return classStrataThresholds.slice(1).filter(threshold=>level>=threshold).length}
function rpgClass(m){classProgressionSync(m);return state.rpg?.classQuest||null;}
function rpgVoluntaryStart(){const r=state.rpg,m=rpgMetrics();if(m.level<33||!r.className||r.className==='Joueur')return;if(r.voluntaryClass?.status==='active')return;if(Date.now()<(r.voluntaryClass?.cooldownUntil||0)||r.voluntaryClass?.status==='passed')return;const count=m.level>=30?6:m.level>=15?5:3,errors=m.level>=30?0:m.level>=15?1:2;const qs=[],seen=new Set();for(let i=0;i<150&&qs.length<count;i++){const q=rpgQuestion('class');if(q&&!seen.has(q.text)){qs.push(q);seen.add(q.text)}}if(qs.length<count){rpgNotice('Épreuve indisponible','Pas assez de questions différentes dans les archives.');return}r.voluntaryClass={status:'active',qs,index:0,errors:0,maxErrors:errors,startedAt:new Date().toISOString()};save();render()}
function rpgVoluntaryAnswer(index){const r=state.rpg;if(rpgMetrics().level<33||!r.className||r.className==='Joueur')return;const v=r.voluntaryClass;if(!v||v.status!=='active')return;const q=v.qs[v.index];if(!q)return;const correct=q.options[index]===q.answer;knowledgeTaskAnswer(v,q,v.index,correct,{mode:'system',finished:v.index+1>=v.qs.length||!correct&&v.errors+1>v.maxErrors});if(!correct)v.errors++;v.index++;if(v.errors>v.maxErrors){v.status='failed';v.cooldownUntil=Date.now()+24*60*60*1000;rpgNotice('Épreuve échouée','Nouvelle tentative dans 24 heures.')}else if(v.index>=v.qs.length){v.status='passed';v.passedAt=new Date().toISOString();v.cooldownUntil=Date.now()+24*60*60*1000;rpgNotice('Épreuve réussie','Vous pouvez choisir une voie accessible.')}save();render()}
function rpgVoluntaryChoose(name){const r=state.rpg;if(rpgMetrics().level<33||!r.className||r.className==='Joueur')return;const v=r.voluntaryClass;if(v?.status!=='passed')return;const m=rpgMetrics(),i=rpgCharacteristics.findIndex(x=>x.className===name);if(i<1||!Object.hasOwn(r.classRanks||{},name))return;r.className=name;r.classRanks??={};r.classRanks[name]=r.classRanks[name]||0;r.history??=[];r.history.push({name,type:'voluntary',rank:r.classRanks[name],at:new Date().toISOString(),level:m.level});v.status='completed';save();rpgNotice('Nouvelle voie',name);render()}
function rpgExceptionalReset(){const r=state.rpg;if(!r||r.exceptionalReset20261121||rpgPeriod('daily')!=='2026-11-21')return;if(!confirm('Requête unique au Système : réinitialiser les trois quêtes contre 100 XP ? Les récompenses et les progrès passés restent conservés.'))return;r.bonus=(r.bonus||0)-100;r.exceptionalReset20261121={at:new Date().toISOString(),cost:100};r.questArchive??=[];for(const k of ['daily','weekly','monthly']){const q=r.quests?.[k];if(q){r.questArchive.push({type:k,quest:structuredClone(q),archivedAt:new Date().toISOString(),exceptional:true});}}r.quests={...(r.quests||{})};delete r.quests.daily;delete r.quests.weekly;delete r.quests.monthly;for(const k of ['daily','weekly','monthly'])rpgQuest(k);save();rpgNotice('Requête accordée','Les trois quêtes renaissent. Tribut prélevé : 100 XP. Cette faveur ne sera pas renouvelée.');render()}
function classCardProgress(fresh,need){return classProgressCards(fresh,need);}
function renderPlayer(){let r=state.rpg,m=rpgMetrics(),cq=rpgClass(m),title=availableTitles().some(a=>a.id===state.collectorTitle)?collectorTitleLabel(state.collectorTitle):'';const classBaseline=new Set(cq?.ids.map(String));const fresh=cq?state.cards.filter(c=>!classBaseline.has(String(c.id))).length:0;let html=`<section class="rpg-hero"><small>⟐ STATUT DU JOUEUR</small><h2>The Old Ben ${r.artifactOrnament&&r.artifacts?.ornament&&!artifactIsBroken('ornament',r.artifacts.ornament)?artifactSvg('ornament'):''}</h2>${title?`<div class="rpg-player-title">[ ${esc(title)} ]</div>`:""}<p class="system-player-rank"><span>${esc(r.className||'Joueur')}${(r.classRanks?.[r.className]||0)>0?' · Strate '+(['','I','II','III','IV','V'][Math.min(5,r.classRanks[r.className])]):''}</span><strong>Niveau ${m.level}</strong><strong>Rang ${m.rank}</strong></p><div class="rpg-progress"><i style="width:${100*(m.xp-m.low)/(m.high-m.low)}%"></i></div><small class="system-xp"><strong>${m.xp}</strong> / ${m.high} XP</small>${systemFooter('MOD_STATUS')}</section><section class="rpg-panel rpg-characteristics"><h3>Caractéristiques</h3><div class="rpg-stat-grid">${rpgCharacteristics.map(({name:n},i)=>`<div class="rpg-stat"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${rpgStatIcons[n]||''}</svg><div class="rpg-stat-text"><span>${n}</span><strong>${String(m.stats[i]).padStart(2,'0')}</strong></div></div>`).join('')}</div>${systemFooter('MOD_STATS')}</section>`;html+=classJudgmentPanel(cq)+classMasteryPanel();const vc=r.voluntaryClass;if(m.level>=33&&r.className&&r.className!=='Joueur')html+=`<section class="rpg-panel system-class"><small>VOIE VOLONTAIRE</small><h3>Épreuve de réorientation</h3>${vc?.status==='active'?`${quizSubject(vc.qs[vc.index])}<p>${quizPrompt(vc.qs[vc.index])}</p><small>Question ${vc.index+1}/${vc.qs.length} · Erreurs ${vc.errors}/${vc.maxErrors}</small>${quizAnswerButtons(vc.qs[vc.index],'data-vclass-answer')}`:vc?.status==='passed'?`<p>Choisissez une classe accessible :</p><div class="rpg-answers">${rpgCharacteristics.slice(1).filter(x=>Object.hasOwn(r.classRanks||{},x.className)).map(x=>`<button data-vclass-choose="${esc(x.className)}">${esc(x.className)}</button>`).join('')}</div>`:Date.now()<(vc?.cooldownUntil||0)?`<p>Nouvelle tentative possible après ${new Date(vc.cooldownUntil).toLocaleString('fr-FR')}.</p>`:`<p>Une épreuve de connaissances permet de choisir une autre classe, sans XP supplémentaire.</p><button id="rpg-voluntary-start">Commencer l’épreuve</button>`}${systemFooter('MOD_CLASS_CHANGE')}</section>`;if(rpgPeriod('daily')==='2026-11-21'&&!r.exceptionalReset20261121)html+=`<section class="rpg-panel"><small>⟐ REQUÊTE EXCEPTIONNELLE</small><h3>La Faveur du Système</h3><p>Une seule fois : recommencer les trois quêtes contre 100 XP. Votre collection, vos titres et vos récompenses déjà obtenues sont conservés.</p><button id="rpg-exceptional-reset">Offrir 100 XP</button>${systemFooter('FAVEUR_DU_SYSTEME')}</section>`;for(const [k,label] of [['daily','Journalière'],['weekly','Hebdomadaire'],['monthly','Mensuelle']]){const q=r.quests[k];if(!q)continue;if(q.kind==='ascension'){html+=ascensionPanel(q,label);continue}if(q.kind==='cycle'){html+=questCyclePanel(q,label);continue}let x=q.qs[q.index];html+=`<section class="rpg-panel rpg-quest-card${q.done?' rpg-quest-complete':''}">${questCardHeader(k,label,k==='daily'?q.title||'Exploration quotidienne':k==='weekly'&&q.kind==='objectives'?'Les repères de la semaine':q.kind==='expedition'?q.title:'Les échos des archives',q.done)}${q.done?(k==='monthly'&&q.kind==='expedition'?questMonthlySummary(q):k==='daily'||q.kind==='objectives'?'':'<small>'+q.correct+'/'+q.qs.length+' réponses</small>'):k==='daily'?`<p>${esc(q.text)}</p><small class="rpg-quest-progress">${q.visited?.length||0} / ${(q.targets||[q.target]).length} sections explorées. ${q.targets?.length>1?'Explorez également '+({collection:'la collection',stats:'les statistiques',journal:'le Journal'})[q.targets[1]]+'.':''}</small><div class="rpg-quest-reward">Récompense : <strong>+15 XP</strong></div>`:k==='weekly'&&q.kind==='objectives'?`<div class="rpg-quest-objectives system-objective-track">${q.objectives.map(o=>`<div class="rpg-quest-objective" data-objective-state="${o.done?'done':'active'}">${questObjectiveMarker(o.done?'done':'active')}<span>${esc(o.kind==='daily'?'Réussir au moins une quête quotidienne sur '+o.target+' jours différents':o.title)}${['cards','diversity','daily','calls','callStreak','callCards'].includes(o.kind)?' ['+Math.min(o.kind==='daily'?rpgWeeklyDailyCount(q):o.progress||0,o.target)+'/'+o.target+']':''}</span></div>`).join('')}</div>${questCardProgress(q.correct,q.objectives.length,'objectifs')}<div class="rpg-quest-reward">Récompense : <strong>+90 XP</strong></div>${q.objectives.some(o=>o.kind==='quiz'&&!o.done)?(q.weeklyQuestion?`${quizSubject(q.weeklyQuestion)}<p>${quizPrompt(q.weeklyQuestion)}</p>${quizAnswerButtons(q.weeklyQuestion,'data-weekly-answer')}`:`<button id="rpg-weekly-quiz">Interroger les archives</button>`):''}`:q.kind==='expedition'?`<p>Étape ${q.index+1} / ${q.steps.length} : ${esc(q.steps[q.index].kind==='daily'?'Réussir au moins une quête quotidienne sur '+q.steps[q.index].target+' jours différents':q.steps[q.index].title)}${['daily','cards','calls','callStreak'].includes(q.steps[q.index].kind)?' ['+Math.min(q.steps[q.index].progress||0,q.steps[q.index].target)+'/'+q.steps[q.index].target+']':''}</p>${questCardProgress(q.index,q.steps.length,'étapes')}<div class="rpg-quest-reward">Récompense : <strong>+50 XP</strong> par étape<span class="rpg-reward-line"><strong>+150 XP</strong> à la finale</span></div>`:`<p>${esc(x.text)}</p><small class="rpg-quest-progress">${q.index+1} / ${q.qs.length}</small><div class="rpg-quest-reward">Récompense : <strong>+${k==='daily'?15:k==='weekly'?90:150} XP</strong></div><div class="rpg-answers">${x.options.map((a,i)=>`<button data-rpg-q="${k}" data-rpg-a="${i}">${esc(a)}</button>`).join('')}</div>`}${ascensionNextAdventure(q,k)}${systemFooter('MOD_Q_'+k.toUpperCase())}</section>`}html+=systemCallPanel()+passagePlayerPanel();
artifactPlayerDay=artifactDay();
$('#view').innerHTML=adventPanel()+seasonPanel()+html+ascensionPlayerExtra()+sealedB33EquippedMarkup()+artifactPanel();
if(ascensionSanction('portrait')){const hero=$('.rpg-hero');if(hero){hero.classList.add('ascension-portrait-corrupted');hero.dataset.disciplineVariant=String(ascensionSanction('portrait')?.variant||0);if(ascensionSanction('portrait')?.family==='corruption')hero.classList.add('ascension-portrait-interference');hero.insertAdjacentHTML('beforeend','<p class="ascension-occlusion" role="status">Signal du portrait temporairement occulté.</p>');}}
$('#passage-enter').onclick=()=>passageGo('passage');
ascensionBindPlayer();
seasonBind($('#view'));
const artifactFold=$('[data-stat-fold=artifacts]');
bindArtifactCards(artifactFold);
artifactFold.querySelectorAll('[data-artifact-tab]').forEach(button=>button.onclick=()=>{
  openStatSections.add('artifacts');
  showBrokenArtifacts=button.dataset.artifactTab==='broken';
  expandedArtifact=null;
  render();
  $('#view [data-artifact-tab][aria-pressed=true]')?.focus({preventScroll:true});
});
artifactFold.ontoggle=()=>{
  if(artifactFold.open) openStatSections.add('artifacts');
  else openStatSections.delete('artifacts');
};
if($('#advent-open')) $('#advent-open').onclick=openAdventCalendar;
$('#view').querySelectorAll('[data-artifact-use]').forEach(button=>button.onclick=()=>artifactUse(button.dataset.artifactUse,button));
questBindPlayer();document.querySelectorAll('[data-rpg-q]').forEach(b=>b.onclick=()=>{let q=r.quests[b.dataset.rpgQ],x=q.qs[q.index];if(!b.isConnected||!x)return;let ok=x.options[Number(b.dataset.rpgA)]===x.answer;knowledgeTaskAnswer(q,x,q.index,ok,{finished:q.index+1>=q.qs.length});if(ok)q.correct++;q.index++;q.done=q.index>=q.qs.length;const now=new Date();let earned=0;if(b.dataset.rpgQ==='monthly'&&ok){earned=grantQuestXp(q,50,now);q.stepRewards=(q.stepRewards||0)+1}if(q.done&&q.correct===q.qs.length&&!q.rewarded){const completion=({daily:15,weekly:90,monthly:150}[b.dataset.rpgQ]);earned+=grantQuestXp(q,completion,now);q.rewarded=true;if(b.dataset.rpgQ==='daily'){const today=q.period,prev=r.dailyStreak?.lastDay;const previous=new Date(today+'T12:00:00');previous.setDate(previous.getDate()-1);const yesterday=[previous.getFullYear(),String(previous.getMonth()+1).padStart(2,'0'),String(previous.getDate()).padStart(2,'0')].join('-');const current=prev===yesterday?(r.dailyStreak?.current||0)+1:1;r.dailyStreak={lastDay:today,current,best:Math.max(current,r.dailyStreak?.best||0)}}}save();rpgNotice(q.done&&q.rewarded?'Quête accomplie':earned?'Étape accomplie':ok?'Réponse correcte':'Les archives répondent',earned?'+'+earned+' XP':ok?'Bonne réponse. La quête continue.':'Réponse : '+x.answer);render()});if($('#rpg-weekly-quiz'))$('#rpg-weekly-quiz').onclick=()=>{const q=r.quests.weekly;if(!q||q.done||q.period!==rpgPeriod('weekly'))return;q.weeklyQuestion=rpgQuestion('weekly')||rpgQuestion('urgent');if(!q.weeklyQuestion){rpgNotice('Archives indisponibles','Aucune question disponible pour le moment.');return}save();render()};document.querySelectorAll('[data-weekly-answer]').forEach(b=>b.onclick=()=>{const q=r.quests.weekly,x=q?.weeklyQuestion;if(!x||q.period!==rpgPeriod('weekly')||q.done)return;if(!b.isConnected)return;const correct=x.options[Number(b.dataset.weeklyAnswer)]===x.answer;knowledgeTaskAnswer(x,x,0,correct,{finished:true});if(correct){const objective=q.objectives.find(o=>o.kind==='quiz');if(objective)objective.done=true;delete q.weeklyQuestion;rpgWeeklySync();rpgNotice('Les archives ont parlé','Bonne réponse. Objectif validé.')}else{delete q.weeklyQuestion;rpgNotice('Réponse incorrecte','La bonne réponse était : '+x.answer+'. Vous pourrez réessayer.')}save();render()});if($('#rpg-exceptional-reset'))$('#rpg-exceptional-reset').onclick=rpgExceptionalReset;if($('#rpg-voluntary-start'))$('#rpg-voluntary-start').onclick=rpgVoluntaryStart;document.querySelectorAll('[data-vclass-answer]').forEach(b=>b.onclick=()=>rpgVoluntaryAnswer(Number(b.dataset.vclassAnswer)));document.querySelectorAll('[data-vclass-choose]').forEach(b=>b.onclick=()=>rpgVoluntaryChoose(b.dataset.vclassChoose));if($('#rpg-class')){const button=$('#rpg-class');button.onclick=()=>{if(button.isConnected)classJudgmentComplete(cq)}}classBindMastery();}
setInterval(()=>{if(!document.hidden&&state&&!document.querySelector('dialog[open]')&&(binderLifecycle?.clock!==binderLifecycleClock()||dailyQuestReady()))render()},15000);
function dailyQuestReady() {
  if(ascensionTickDue())return true;
  if(state?.rpg?.quests?.daily?.kind==='ascension')return false;
  const unlock=dailyQuestUnlock(state.rpg?.quests?.daily);
  return !!unlock && Date.now()>=unlock;
}
function rpgResume(){if(!state||document.querySelector('dialog[open]'))return;if(showBinder33Day())return;void sealedB33Resume();if(ascensionOnOpen()){render();return;}if(binderLifecycle?.clock!==binderLifecycleClock()||dailyQuestReady()){render();return}const old=state.rpg?.urgent?.status;const period=state.rpg?.urgent?.period;if(state.rpg?.awake)rpgUrgentSync();const next=state.rpg?.urgent?.status;const changed=old!==next||period!==state.rpg?.urgent?.period;const blocked=['stats','journal','player'].includes(page)&&rpgSanctionActive(page);const screen=!!document.querySelector('#rpg-sanction-clock');if(changed||blocked!==screen)render();else if(['pending','quiz','passed','failed'].includes(next)&&!state.rpg.urgent.resultShown)rpgUrgentPrompt();else rpgNoticeDrain()}
window.addEventListener('focus',rpgResume);document.addEventListener('visibilitychange',()=>{if(!document.hidden)rpgResume()});document.addEventListener('click',()=>{if(state&&!state.rpg?.awake&&Date.now()>=rpgGate&&!$('#editor').open)render()},true);


const dailyEchoStorage='binder33-daily-echo-acknowledged';
const dailyEchoRecoveryDay='2026-12-04';
const dailyEchoRecoveryDue='2026-12-05';

function dailyEcho(){
 if(!state?.journal?.entries||document.hidden||archivePending||
  document.querySelector('.daily-echo,.archive-animation,.achievement-toast,dialog[open]')||
  (state.rpg?.urgent?.kind!=='ascensionUrgent'&&['pending','quiz','passed','failed'].includes(state.rpg?.urgent?.status)&&!state.rpg.urgent.resultShown))return;
 const now=new Date(),today=journalDay(now),ascensionPending=ascensionEchoPending();
 if(dailyEcho.last===today&&!ascensionPending)return;
 let seen={},legacy='';
 try{
  seen=JSON.parse(localStorage.getItem(dailyEchoStorage))||{};
  legacy=localStorage.getItem('binder33-daily-echo-day');
 }catch{}
 const yesterdayDate=new Date(now);
 yesterdayDate.setDate(yesterdayDate.getDate()-1);
 const previousDay=journalDay(yesterdayDate);
 // The old marker was written before the panel had been read. Restore the reported edition once.
 const recover=!ascensionPending&&!seen.recovered&&!dailyEcho.recovered&&today>=dailyEchoRecoveryDue&&
  (today===dailyEchoRecoveryDue||legacy===dailyEchoRecoveryDue||
   state.journal.entries.some(entry=>prestigeValidDate(entry.day)&&entry.day<=dailyEchoRecoveryDay));
 const yesterday=ascensionPending|| (recover?dailyEchoRecoveryDay:previousDay);
 if(!ascensionPending&&!recover&&(now.getHours()<9||seen.day===yesterday||legacy===today))return;
 const d=recover||ascensionPending?new Date(yesterday+'T12:00:00'):yesterdayDate;
 const entries=state.journal.entries,acq=entries.filter(e=>e.kind==='acquisitions'),cards=acq.filter(e=>e.day===yesterday).flatMap(e=>e.cards||[]);
 const tcg=c=>tcgCanonical(c.tcg||''),set=c=>c.set&&tcg(c)?setGroupKey(c.tcg,c.set):'';
 const laterIds=new Set(acq.filter(e=>e.day>=yesterday).flatMap(e=>(e.cards||[]).map(c=>String(c.id))));
 const prior=new Set([...state.cards.filter(c=>!laterIds.has(String(c.id))),...acq.filter(e=>e.day<yesterday).flatMap(e=>e.cards||[])].map(set).filter(Boolean));
 const worlds=new Set(cards.map(tcg).filter(Boolean)).size,sets=new Set(cards.map(set).filter(k=>k&&!prior.has(k))).size;
 const earned=entries.filter(e=>e.kind==='achievement'&&e.day===yesterday).length;
 const donors=new Map();for(const c of cards){const live=state.cards.find(x=>String(x.id)===String(c.id));const origin=c.origin??live?.origin,donor=c.donor??live?.donor;if(origin==='gift'&&norm(donor))donors.set(donor,(donors.get(donor)||0)+1);}
 const el=document.createElement('section');el.className='daily-echo system-transmission';el.setAttribute('role','region');el.setAttribute('aria-label','Résumé de la veille');
 const gained=cards.reduce((sum,c)=>sum+(c.prestige||0),0);
 const records=entries.filter(e=>e.kind==='prestige-record'&&e.day===yesterday);
 const n=cards.length,plural=(v,a,b)=>v===1?a:b;
 el.innerHTML=systemTransmissionLabel()+'<div class="daily-echo-head"><div><h3>L’Écho de la veille</h3><small>'+esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</small></div><button class="daily-echo-close" aria-label="Fermer">×</button></div><p>'+ (n?(yesterday===previousDay?'Hier, tu as ajouté <strong>':'Tu as ajouté <strong>')+n+' '+plural(n,'carte','cartes')+'</strong>, dans <strong>'+worlds+' TCG '+plural(worlds,'différent','différents')+'</strong>.':'<i>L’expédition s’est accordé un jour de repos. De nouvelles terres attendent d’être explorées.</i>')+'</p><div class="daily-echo-extra">'+(sets?'<div>'+sets+' '+plural(sets,'nouveau set exploré','nouveaux sets explorés')+'</div>':'')+(earned?'<div>'+earned+' '+plural(earned,'exploits débloqués','exploits débloqués')+'</div>':'')+[...donors].map(([name,count])=>'<div>'+esc(name)+' : '+count+' '+plural(count,'carte offerte','cartes offertes')+'</div>').join('')+'</div><button class="daily-echo-go">Poursuivre l’expédition</button>'+systemFooter('MOD_ECHO');
 if(ascensionPending)el.querySelector('.daily-echo-extra').insertAdjacentHTML('beforeend',ascensionEchoMarkup(yesterday));
 if(gained) {
  const extra=el.querySelector('.daily-echo-extra');
  extra.insertAdjacentHTML('beforeend','<div>Prestige acquis '+prestigeMark(gained)+'</div>'+
    records.map(e=>'<div>Nouveau joyau · '+esc(e.jewel.name)+' '+prestigeMark(e.jewel.value)+'</div>').join(''));
 }
 function acknowledge(){
  if(!el.isConnected)return;
  if(ascensionPending)ascensionEchoAcknowledge(yesterday);
  dailyEcho.last=today;
  dailyEcho.recovered=seen.recovered||recover;
  try{localStorage.setItem(dailyEchoStorage,JSON.stringify({day:yesterday,recovered:dailyEcho.recovered}));}catch{}
  el.remove();
  showAchievementToast();
 }
 el.querySelectorAll('button').forEach(button=>button.onclick=acknowledge);
 document.body.append(el);
}
window.addEventListener('focus',dailyEcho);
document.addEventListener('visibilitychange',dailyEcho);
setInterval(dailyEcho,15000);

achievements.push({"id":"call-first","name":"Premier contact","t":0,"goal":1,"secret":false,"desc":"Répondre pour la première fois à l’appel du Système.","hideSecretProgress":false});achievementChecks.push(()=>systemCallMetrics().total);
achievements.push({"id":"call-ten","name":"À l’écoute","t":1,"goal":10,"secret":false,"desc":"Répondre à 10 appels.","hideSecretProgress":false});achievementChecks.push(()=>systemCallMetrics().total);
achievements.push({"id":"call-33","name":"Fréquence 33","t":2,"goal":33,"secret":false,"desc":"Répondre à 33 appels.","hideSecretProgress":false});achievementChecks.push(()=>systemCallMetrics().total);
achievements.push({"id":"call-week","name":"Lien ininterrompu","t":2,"goal":7,"secret":false,"desc":"Répondre 7 jours consécutifs.","hideSecretProgress":false});achievementChecks.push(()=>systemCallMetrics().best);
achievements.push({"id":"call-chain","name":"Symbiose","t":4,"goal":33,"secret":false,"desc":"Répondre 33 jours consécutifs.","hideSecretProgress":false});achievementChecks.push(()=>systemCallMetrics().best);
achievements.push({"id":"call-100","name":"Au-delà du signal","t":3,"goal":100,"secret":false,"desc":"Répondre à 100 appels.","hideSecretProgress":false});achievementChecks.push(()=>systemCallMetrics().total);
achievements.push({"id":"call-s1","name":"Les trois échos","t":1,"goal":3,"secret":true,"desc":"Répondre trois jours consécutifs.","hideSecretProgress":true});achievementChecks.push(()=>systemCallMetrics().best);
achievements.push({"id":"call-s2","name":"Le treizième signal","t":2,"goal":13,"secret":true,"desc":"Répondre à treize appels.","hideSecretProgress":true});achievementChecks.push(()=>systemCallMetrics().total);
achievements.push({"id":"call-s3","name":"Le retour du Joueur","t":2,"goal":1,"secret":true,"desc":"Répondre après une interruption de sept jours.","hideSecretProgress":true});achievementChecks.push(()=>Number(systemCallDays().some((d,i,a)=>i>0&&d>=systemCallShift(a[i-1],8))));
achievements.push({"id":"call-s4","name":"Les archives répondent","t":3,"goal":1,"secret":true,"desc":"Répondre 7 fois pendant un mois et ajouter une carte chacun de ces jours.","hideSecretProgress":true});achievementChecks.push(()=>Number([...new Set(systemCallDays().map(d=>d.slice(0,7)))].some(m=>systemCallProgress('callCards',m)>=7)));
achievements.push({"id":"call-s5","name":"Un pacte silencieux","t":4,"goal":66,"secret":true,"desc":"Répondre à 66 appels.","hideSecretProgress":true});achievementChecks.push(()=>systemCallMetrics().total);

const exIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/></svg>';
function exList(){return state.explorations||(state.explorations=[])}
function exActive(){return exList().find(e=>!e.end)}
function exCards(e){return state.cards.filter(c=>c.explorationId!=null&&String(c.explorationId)===String(e.id))}
function exUnique(a){return [...new Map(a.filter(Boolean).map(n=>[norm(n),n])).values()]}
function exTitle(e){return 'Exploration n°'+String(e.id).padStart(3,'0')+(e.name?' · '+e.name:'')}
function exMinutes(e){return Math.max(0,Math.floor((new Date(e.end||Date.now())-new Date(e.start))/60000))}
function exNarrative(e,cardCount){
 const people=e.people||[];
 return (people.length?'Aux côtés de '+esc(people.join(', ')):'En solitaire')+
  ', l’Explorateur a parcouru de nouveaux sentiers. '+exCount(cardCount,'carte')+
  (cardCount===1?' a':' ont')+' rejoint les archives.';
}
function exReport(e){
 const cards=exCards(e),tcgs=tcgCounts(cards),people=e.people||[];
 const knownWorlds=explorationKnownWorlds(e);
 const shops=exUnique([...(e.shops||[]),...cards.map(c=>c.shop)]);
 const minutes=exMinutes(e);
 const duration=chronicleDuration(minutes);
 return prestigeExploration(e)+'<p><i>'+exNarrative(e,cards.length)+'</i></p>'+
  '<p>'+duration+' · '+exCount(cards.length,'carte')+' · '+tcgs.length+' TCG · '+exCount(shops.length,'échoppe')+'</p>'+
  '<p><strong>Compagnons :</strong> '+esc(people.join(', ')||'En solitaire')+'</p>'+
  '<p><strong>Univers explorés</strong><br>'+(tcgs.map(([name,total])=>'<strong>'+esc(name)+'</strong> · '+exCount(total,'carte')+
   (e.knownTCG&&!knownWorlds.has(tcgCanonical(name))?' · <strong style="color:#e7b75c">Nouveau TCG</strong>':'')).join('<br>')||
   'Aucun')+'</p>'+
  '<p><strong>Échoppes</strong><br>'+(shops.map(name=>'<strong>'+esc(name)+'</strong> · '+
   exCount(cards.filter(c=>norm(c.shop)===norm(name)).length,'carte')+
   (e.knownShops&&!e.knownShops.includes(norm(name))?' · <strong style="color:#e7b75c">Nouvelle échoppe</strong>':'')).join('<br>')||
   'Aucune')+'</p>'+
  (e.note?'<p><i>'+esc(e.note)+'</i></p>':'')+
  '<details><summary>Cartes rapportées</summary>'+cards.map(c=>'<p><button onclick="exOpenCard('+Number(c.id)+')">'+
   esc(c.name)+' · '+esc(c.ref)+'</button><br><small>'+esc(c.tcg)+' · '+esc(c.set)+
   (c.relic?' · Relique légendaire':'')+
   (e.knownSets&&!explorationKnowsSet(e,c)?' · Nouveau set':'')+'</small></p>').join('')+'</details>';
}
function exOpenCard(id){const c=state.cards.find(c=>c.id===id);if(c)edit(c)}
function exDialog(update){
 if(!update&&rpgSanctionActive('exploration')){rpgNotice('ACCÈS REFUSÉ','Le Système interdit temporairement le lancement d’une exploration.');return;}
 const e=update?exActive():null,d=$('#editor'),people=[...(e?.people||[])];
 d.innerHTML=`<h2>${e?'Modifier l’exploration':'Lancer une exploration'}</h2>
  <label for="ex-name">Nom (facultatif)</label><input id="ex-name" value="${esc(e?.name||'')}">
  <label for="ex-person">Compagnons</label><input id="ex-person" list="ex-people" autocomplete="off" placeholder="Choisir ou créer un compagnon">
  <datalist id="ex-people">${donorNames().map(n=>`<option value="${esc(n)}"></option>`).join('')}</datalist>
  <button type="button" id="ex-add-person">Ajouter</button><div id="ex-person-list"></div>
  ${explorationShopField(e)}
  <label for="ex-note">Note de départ</label><textarea id="ex-note">${esc(e?.note||'')}</textarea>
  <div class="row"><button id="ex-cancel">Annuler</button><button class="primary" id="ex-save">${e?'Enregistrer':'Lancer'}</button></div>`;
 function drawPeople(){
  const box=d.querySelector('#ex-person-list');
  box.innerHTML=people.map((name,i)=>`<button data-index="${i}">${esc(name)} ×</button>`).join('');
  box.querySelectorAll('button').forEach(button=>button.onclick=()=>{
   people.splice(Number(button.dataset.index),1);
   drawPeople();
  });
 }
 function addPerson(){
  const input=d.querySelector('#ex-person'),name=input.value.trim();
  if(!name)return true;
  const known=donorNames().find(candidate=>norm(candidate)===norm(name));
  if(!known&&reservedCompanion(name)){alert('Indiquez un nom de compagnon.');return false;}
  if(!people.some(candidate=>norm(candidate)===norm(name)))people.push(known||name);
  input.value='';
  drawPeople();
  return true;
 }
 drawPeople();
 d.querySelector('#ex-add-person').onclick=addPerson;
 d.querySelector('#ex-cancel').onclick=()=>d.close();
 d.querySelector('#ex-save').onclick=()=>{
  if(checkBinderStorage()||(exActive()||null)!==e)return;
  const shopInput=d.querySelector('#ex-shop');
  // An older exploration can keep its existing metadata while the player chooses its first active shop.
  const shop=e&&!e.activeShop&&!shopInput.value.trim()?'':explorationShopValue(shopInput);
  if(!shop&&(!e||e.activeShop||shopInput.value.trim())||!addPerson())return;
  if(!explorationCommit(()=>{
   const exploration=exActive()||{
    id:Math.max(0,...exList().map(item=>item.id))+1,start:new Date().toISOString(),shops:[],
    knownTCG:[...new Set([...(state.journal.seenTCG||[]),...state.cards.map(card=>tcgCanonical(card.tcg))])],
    knownSets:[...new Set(state.cards.map(card=>setEditionKey(card.tcg,card.set)))],
    knownSetIdentities:1,
    knownLanguages:[...new Set(state.cards.map(card=>norm(card.lang)))],
    knownShops:shopNames().map(norm),journalStart:state.journal.next
   };
   exploration.name=d.querySelector('#ex-name').value.trim();
   exploration.note=d.querySelector('#ex-note').value.trim();
   exploration.people=[...people];
   if(!e)exList().push(exploration);
   state.donorNames=exUnique([...donorNames(),...people]);
   if(shop)explorationRegisterShop(exploration,shop);
  }))return;
  d.close();
  render();
 };
 d.showModal();
}
function exFinish(){
 const e=exActive(),d=$('#editor');
 if(!e)return;
 d.innerHTML=`<h2>Clôturer l’exploration</h2><p>${esc(exTitle(e))}</p>
  <label for="ex-memory">Souvenir d’exploration (facultatif)</label><textarea id="ex-memory"></textarea>
  <div class="row"><button id="ex-back">Annuler</button><button class="primary" id="ex-finish">Clôturer</button></div>`;
 d.querySelector('#ex-back').onclick=()=>d.close();
 d.querySelector('#ex-finish').onclick=()=>{
  if(exActive()!==e||checkBinderStorage())return;
  const closed=new Date(),exploration={...e,end:closed.toISOString(),prestigeTracked:true};
  const rows=explorationAcquisitionRows(exploration);
  exploration.acquiredCardIds=rows.all.map(card=>card.id);
  const mission=explorationCaptureMission(exploration,rows);
  if(!explorationCommit(()=>{
   Object.assign(exActive(),{end:exploration.end,prestigeTracked:true,acquiredCardIds:exploration.acquiredCardIds});
   journalAdd('exploration-report',{at:exploration.end,day:journalDay(closed),
    explorationId:e.id,note:d.querySelector('#ex-memory').value.trim(),mission});
  }))return;
  d.close();
  journalMonthSelection='';
  render();
 };
 d.showModal();
}
function exBanner(){let b=$('#ex-banner');if(!b){b=document.createElement('button');b.id='ex-banner';b.style.cssText='width:100%;text-align:left;color:#ef4444;border-color:#7f2929;margin-bottom:12px';$('header').after(b)}const e=exActive();b.hidden=!e||page==='journal';if(e){b.innerHTML=exIcon+' '+esc(exTitle(e))+' en cours · '+exCount(exCards(e).length,'carte');b.onclick=()=>{page='journal';journalSection='home';journalHomeScroll=0;render();binderDocumentScroller().scrollTop=0}}}
function exEra(){if(!state.journal.entries.some(e=>e.kind==='exploration-era')){journalAdd('exploration-era',{version:'2.8.0',day:'2026-11-25'});save()}}
function exCount(n,word){return n+' '+word+(n===1?'':'s')}
function exCompleted(name){return exList().filter(e=>e.end&&(name===undefined||e.people?.some(n=>norm(n)===norm(name))))}
function exVisited(e){return exUnique([...(e.shops||[]),...exCards(e).map(c=>c.shop)])}
function exCompanionFeats(name){const a=exCompleted(name),cards=a.flatMap(exCards),shops=exUnique(a.flatMap(exVisited)),newShops=exUnique(a.filter(e=>Array.isArray(e.knownShops)).flatMap(e=>exVisited(e).filter(n=>!e.knownShops.includes(norm(n)))));return [
...[ [1,'Premier pas vers l’inconnu'],[5,'Compagnon de route'],[10,'Arpenteur des mondes'],[20,'Vétéran des sentiers'],[33,'L’Inséparable'] ].map(([n,name])=>({id:'ex-part-'+n,name,desc:'Participer à '+n+' exploration(s) clôturée(s).',ok:a.length>=n})),
{id:'ex-shops',name:'L’Instinct du marchand',desc:'Explorer 5 échoppes différentes.',ok:shops.length>=5},
{id:'ex-worlds',name:'Voyageur du Multivers',desc:'Participer à des explorations ayant rapporté 5 TCG différents.',ok:new Set(cards.filter(c=>c.tcg).map(c=>tcgCanonical(c.tcg))).size>=5},
{id:'ex-treasure',name:'Chasseur de trésors',desc:'Participer à une exploration ayant rapporté 10 cartes.',ok:a.some(e=>exCards(e).length>=10)},
{id:'ex-relic',name:'Témoin de la légende',desc:'Être présent lors de la découverte d’une Relique légendaire.',ok:cards.some(c=>c.relic)},
{id:'ex-atlas',name:'L’Atlas vivant',desc:'Participer à la découverte de 10 nouvelles échoppes.',ok:newShops.length>=10}]}
for(const [id,name,t,goal,desc,check,secret] of [
['explore-a','Le premier horizon',0,1,'Clôturer une exploration.',()=>exCompleted().length,false],
['explore-b','Les routes du multivers',1,5,'Clôturer cinq explorations.',()=>exCompleted().length,false],
['explore-c','La boussole des mondes',2,10,'Explorer dix échoppes différentes.',()=>exUnique(exCompleted().flatMap(exVisited)).length,false],
['explore-d','L’Atlas des trente-trois',3,33,'Clôturer 33 explorations.',()=>exCompleted().length,false],
['explore-e','Les mains vides, le cœur plein',1,1,'Clôturer une exploration sans rapporter de carte.',()=>Number(exCompleted().some(e=>!exCards(e).length)),true],
['explore-f','La caravane des légendes',3,1,'Clôturer une exploration avec au moins trois compagnons et trois TCG rapportés.',()=>Number(exCompleted().some(e=>e.people?.length>=3&&tcgCounts(exCards(e)).length>=3)),true],
['explore-g','Le trésor au bout du chemin',2,1,'Rapporter une Relique légendaire au cours d’une exploration.',()=>Number(exCompleted().some(e=>exCards(e).some(c=>c.relic))),true],
['explore-h','Cartographe de l’impossible',4,1,'Rapporter au moins 33 cartes lors d’une seule exploration.',()=>Number(exCompleted().some(e=>exCards(e).length>=33)),true]
]){achievements.push({id,name,t,goal,desc,secret,hideSecretProgress:secret});achievementChecks.push(check)}

for(const [id,name,t,goal,desc,check,secret] of [
 ['prestige-33','Le premier éclat',0,prestigeTotalAchievementGoals['prestige-33'],'Cumuler 33 points de Prestige.',()=>prestigeTotal(state.cards),false],
 ['prestige-333','Une collection qui rayonne',2,prestigeTotalAchievementGoals['prestige-333'],'Cumuler 333 points de Prestige.',()=>prestigeTotal(state.cards),false],
 ['prestige-3333','La lumière des archives',4,prestigeTotalAchievementGoals['prestige-3333'],'Cumuler 3 333 points de Prestige.',()=>prestigeTotal(state.cards),false],
 ['prestige-veiled','Éclats jumeaux',3,1,'Détenir deux joyaux de prestige identique à la première place.',()=>{
   return Number(prestigeCollectionStanding(prestigeValuesFor()).tied);
 },true]
]) {
 achievements.push({id,name,t,goal,desc,secret,hideSecretProgress:secret});
 achievementChecks.push(check);
}
setInterval(artifactRefreshPlayer,1000);
setInterval(seasonTick,1000);
setInterval(journalTick,1000);
window.addEventListener('focus',journalTick);
document.addEventListener('visibilitychange',journalTick);
document.addEventListener("visibilitychange",seasonTick);
observeAchievementNotices();
let binderWorkerRegistration, binderWorkerCheckedAt=0, binderWorkerRegistering=false;
function queueBinderWorker(){
 if(!('serviceWorker' in navigator)||binderWorkerRegistering)return;
 binderWorkerRegistering=true;
 const register=async()=>{
  try{
   binderWorkerRegistration=await navigator.serviceWorker.register('sw.js?v=21',{updateViaCache:'none'});
   binderWorkerCheckedAt=Date.now();
  }catch(error){console.warn(error);}
  finally{binderWorkerRegistering=false;}
 };
 if(document.hidden)register();
 else requestAnimationFrame(()=>setTimeout(register,0));
}

function checkBinderWorkerOnResume(){
 if(document.hidden||!navigator.onLine||document.querySelector('body > nav').inert)return;
 const registration=binderWorkerRegistration;
 if(registration?.installing||registration?.waiting)return;
 if(!registration?.active){queueBinderWorker();return;}
 if(Date.now()-binderWorkerCheckedAt<24*60*60*1000)return;
 binderWorkerCheckedAt=Date.now();
 registration.update().catch(console.warn);
}

document.addEventListener('visibilitychange',checkBinderWorkerOnResume);
window.addEventListener('online',checkBinderWorkerOnResume);

function startBinder(){
 if(document.documentElement.hasAttribute('data-binder-resource-error'))return;
 binderStartWriter(init);
}
if(document.hidden)startBinder();
else requestAnimationFrame(()=>requestAnimationFrame(startBinder));
