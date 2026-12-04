const chronicleDayFormat=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const chronicleModes={score:'Renommée',volume:'Volume',wealth:'Richesse',discovery:'Découverte'};
const chronicleScore=(row,mode)=>mode==='score'?row.score:mode==='volume'?row.cards.length:mode==='wealth'?renownRound(row.raw[0]):row.raw[1];
const chronicleDuration=n=>[n>=60?`${Math.floor(n/60)} h`:'',n%60||n===0?`${n%60} min`:''].filter(Boolean).join(' ');
const chronicleSeen=new Set();
let chronicleModel,chronicleReference,chronicleObserver,chronicleSelected='',chroniclePosition,chronicleReturn;
let chronicleMode='score',chronicleSearch='';
const chronicleChevron='<span aria-hidden="true">›</span>';
const chronicleIcons={
 compass:'<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="17"/><path d="M32 5v8m0 38v8M5 32h8m38 0h8M23 41l6-14 12-4-4 12zM29 27l8 8"/>',
 people:'<circle cx="32" cy="21" r="8"/><path d="M19 48v-5a13 13 0 0 1 26 0v5M15 24a5 5 0 1 0-5-5m44 0a5 5 0 1 0-5 5M6 45v-5a9 9 0 0 1 12-8m28 0a9 9 0 0 1 12 8v5M16 53h32"/>',
 shop:'<path d="M12 27v25h40V27M8 26l6-14h36l6 14H8Zm0 0c0 11 12 11 12 0 0 11 12 11 12 0 0 11 12 11 12 0 0 11 12 11 12 0M18 52V39h13v13m7-13h8v8h-8zM21 12l-2 14m13-14v14m11-14 2 14M8 53h48M26 7h12"/>',
 sun:'<circle cx="32" cy="32" r="12"/><path d="M32 7v7m0 36v7M7 32h7m36 0h7M14 14l5 5m26 26 5 5m0-36-5 5M19 45l-5 5"/>',
 moon:'<path d="M42 13A22 22 0 1 0 53 43 23 23 0 0 1 42 13Zm4 7h10m-5-5v10M53 28h6m-3-3v6"/>',
 trophy:'<path d="M22 13h20v16a10 10 0 0 1-20 0Zm0 4H11v8a13 13 0 0 0 13 12m18-20h11v8a13 13 0 0 1-13 12M32 39v12m-12 0h24m-26 5h28"/><path d="m32 19 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z"/>',
 archive:'<path d="M12 13h40v40H12zM12 20h40m-20 0v33M18 9h28m-28 48h28m-30-10h11m10 0h11"/><circle cx="32" cy="35" r="8"/><path d="M32 30v10m-5-5h10"/>',
 road:'<path d="M4 45 21 21l8 12 9-9 22 21M4 49h56M20 20l5 8m-9 0 5-7m8 34c-16-5 17-11 13-16m-2-2c-10-4 1-9 9-10V8l10 4-10 5"/>',
 unknown:'<circle cx="12" cy="12" r="8"/><path d="M10 9a2 2 0 1 1 3 2c-1 1-1 1-1 3m0 2v1"/>'
};

function chronicleIcon(key){
 const acquisition=collectionOriginIcons.get(key)||key==='anonymous'&&collectionOriginIcons.get('gift');
 const path=acquisition||chronicleIcons[key];
 return `<svg class="chronicle-icon" viewBox="${acquisition||key==='unknown'?'0 0 24 24':'0 0 64 64'}" aria-hidden="true">${path}</svg>`;
}

function chronicleJourneys(cards,explorations){
 const groups=new Map();
 for(const card of cards){
  if(!groups.has(card.explorationId))groups.set(card.explorationId,[]);
  groups.get(card.explorationId).push(card);
 }
 return explorations.map(e=>{
  const cards=groups.get(e.id)||[];
  return {e,cards,minutes:exMinutes(e),
   tcgs:tcgCounts(cards),sets:statFieldRows(cards,'set'),shops:exUnique([...(e.shops||[]),...cards.map(card=>card.shop)]),
   people:exUnique(e.people||[])};
 });
}

function chronicleExplorationTotals(rows){
 return [rows.length,rows.reduce((sum,row)=>sum+row.minutes,0),
  rows.reduce((sum,row)=>sum+row.cards.length,0),Math.max(0,...rows.map(row=>row.cards.length))];
}

function chronicleRecords(){
 const days=new Map(),months=new Map(),years=new Map([['2026',50]]);
 for(const event of state.journal.entries){
  if(event.kind!=='acquisitions'||!/^\d{4}-\d{2}-\d{2}$/.test(event.day)||!Array.isArray(event.cards))continue;
  for(const [map,length] of [[days,10],[months,7],[years,4]]){
   const key=event.day.slice(0,length);
   map.set(key,(map.get(key)||0)+event.cards.length);
  }
 }
 return [days,months,years].map(map=>[...map].filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])));
}

function chronicleCurrent(){
 const cards=state.cards,history=renownHistory(),values=new Map(cards.filter(renownEligible).map(card=>[card.id,prestigeValue(card)]));
 const shops=renownShops(cards,history,renownDiscoveries(history),values,shopNames());
 const rows=chronicleJourneys(cards,exList().filter(e=>e.end));
 const exploration=chronicleExplorationTotals(rows),month=journalDay().slice(0,7);
 const days=new Set(history.entries.map(entry=>entry.date)).size;
 const capsules=new Set([...journalCapsules().map(c=>c.month).filter(value=>value<=month),month]).size;
 return {history,values,shops,rows,exploration,summary:[cards.length,shops.length,exploration[0],days,capsules,exploration[1]]};
}

function chronicleCapsule(){
 chronicleModel=chronicleCurrent();
 const {shops,values,summary,exploration}=chronicleModel;
 renownSyncTitles(shops,values);
 return {version:renownVersion,summary,exploration,renown:Object.fromEntries(shops.map(row=>['shop:'+row.key,row.score]))};
}

function chronicleRegisteredBefore(capsule,shops){
 const cut=Date.parse(capsule.at);
 const known=new Set(shops.map(row=>row.key));
 const preexisting=new Set(exList().filter(e=>Date.parse(e.start)<=cut).flatMap(e=>e.knownShops||[]));
 const extras=new Set();
 let complete=true;
 for(const name of shopNames()){
  const key=norm(name);
  if(!key||known.has(key)||extras.has(key))continue;
  const stamp=state.renownRegistered?.['shop:'+key];
  if(preexisting.has(key)||(Number.isFinite(stamp)&&stamp<=cut))extras.add(key);
  else if(!Number.isFinite(stamp)&&!state.cards.some(card=>renownEligible(card)&&norm(card.shop)===key))complete=false;
 }
 return complete?known.size+extras.size:null;
}

function chronicleBaseline(model,capsule=statsPreviousCapsule()){
 const empty={summary:[],exploration:[],renown:null};
 if(!capsule)return empty;
 const sealed=capsule.chronicles?.version===renownVersion?capsule.chronicles:null;
 const prior=sealed?.summary||[],priorExploration=sealed?.exploration||[];
 const sealedScores=renownScoresAfterRenames(sealed?.renown,Date.parse(capsule.at));
 if(prior.length===6&&prior.every(Number.isFinite)&&priorExploration.length===4&&
    priorExploration.every(Number.isFinite)&&sealed.renown&&typeof sealed.renown==='object')return {...sealed,renown:sealedScores,completeScores:true};

 const {history}=model;
 const dated=renownAtSeal(capsule,history);
 const cutoff=Date.parse(capsule.at);
 const closed=exList().filter(e=>e.end&&Date.parse(e.end)<=cutoff);
 const validExplorations=Number.isFinite(cutoff)&&exList().every(e=>!e.end||(
  Number.isFinite(Date.parse(e.end))&&(Date.parse(e.end)>cutoff||Number.isFinite(Date.parse(e.start)))));
 const members=statsCapsuleMembership(capsule)?.cards??
  statsCapsuleRoster(capsule)?.map(({current})=>current);
 const exploration=validExplorations?chronicleExplorationTotals(chronicleJourneys(members||[],closed)):[null,null,null,null];
 if(!members&&closed.length)exploration[2]=exploration[3]=null;
 const historicalCards=members?.map(card=>{
  const record=history.dates.get(String(card.id))?.record;
  return record&&Object.hasOwn(record,'shop')?{...card,origin:record.origin,shop:record.shop}:card;
 });
 const available=historicalCards?shopRows(historicalCards).map(row=>({...row,key:norm(row.name)})):[];
 const knownShops=members?chronicleRegisteredBefore(capsule,available):null;
 const reconstructed=[statsCount(capsule.cards),knownShops,exploration[0],
  dated&&history.complete?new Set(dated.map(entry=>entry.date)).size:null,
  new Set(journalCapsules().filter(c=>c.month<=capsule.month).map(c=>c.month)).size,exploration[1]];
 let scores=sealedScores??null,completeScores=!!scores;
 if(!scores&&members&&dated&&history.complete){
  const values=members.length?renownSealedPrestige(capsule,members):new Map();
  const discoveries=renownDiscoveries(history,dated);
  if(values){
   const historicalShops=renownShops(historicalCards,history,discoveries,values,[...discoveries.keys()]);
   scores=Object.fromEntries(historicalShops.map(row=>['shop:'+row.key,row.score]));
   completeScores=true;
  }else{
   const acquired=new Set(available.map(row=>row.key));
   scores=Object.fromEntries(model.shops.filter(row=>!acquired.has(row.key)).map(row=>{
    const points=(discoveries.get(row.key)||[]).reduce((sum,item)=>sum+renownFeatures[item.category].weight,0);
    return ['shop:'+row.key,renownScore([0,points,0,0,0]).score];
   }));
  }
 }
 return {
  summary:reconstructed.map((value,i)=>statsCount(prior[i])??value),
  exploration:exploration.map((value,i)=>statsCount(priorExploration[i])??value),
  renown:scores,completeScores
 };
}

function chronicleSummary(values,prior,explorations=false){
 const labels=explorations?[['Explorations terminées'],['Durée cumulée','Cartes obtenues','Record de cartes']]:
  [['Cartes acquises'],['Échoppes','Explorations','Jours actifs'],['Capsules','Temps passé en exploration']];
 const duration=explorations?1:5;
 const format=(value,i)=>i===duration?chronicleDuration(value):atlasCount(value);
 return atlasSummaryMarkup(explorations?'Bilan des explorations':'Bilan des Chroniques',labels,values,prior,{value:format,unit:format});
}

function chronicleButton(key,value,label,source,count){
 return `<button type="button" class="chronicle-link" data-stat-key="${key}" data-stat-value="${esc(String(value))}" data-chronicle-source="${esc(source)}">
  <span>${esc(label)}</span>${count===undefined?'':`<strong>${atlasCount(count)}</strong>`}${chronicleChevron}</button>`;
}

function chronicleAcquisitions(){
 const total=state.cards.length,rows=originRows(state.cards),summary=expeditionRows(state.cards),known=summary.slice(0,3);
 const tournament=state.cards.filter(isTournamentBooster).length;
 const colors={personal:'#83baff',gift:'#b493f0',anonymous:'#806ca7',unknown:'#827985',
  purchase:'#87b8ef',bulk:'#648fcb',booster:'#7ac3b2'};
 const hero=(row,icon)=>`<button type="button" class="chronicle-origin-hero" style="--chronicle-accent:${colors[row.k]}"
  data-stat-key="origin" data-stat-value="${row.k}" data-chronicle-source="origin-hero-${row.k}">
  ${chronicleIcon(icon)}<span>${row.label}</span><strong>${atlasCount(row.n)}</strong><small>${atlasPercent(total?row.n/total:0)}</small></button>`;
 return `<div class="chronicle-origin-duo">${hero(known[0],'compass')}${hero(known[1],'people')}</div>
  <div class="chronicle-origin-strip" aria-label="Répartition des acquisitions">${summary.filter(row=>row.n).map(row=>
   `<i style="flex-grow:${row.n};background:${colors[row.k]}" title="${row.label} · ${statCardCount(row.n)}"></i>`).join('')}</div>
  <h4>Origines détaillées</h4>
  <div class="chronicle-origin-list">${rows.map(row=>`<button type="button" style="--chronicle-accent:${colors[row.k]};--fill:${total?row.n/total*100:0}%"
   data-stat-key="origin" data-stat-value="${row.k}" data-chronicle-source="origin-${row.k}">
   ${chronicleIcon(row.k)}<span>${row.label}</span><strong>${atlasCount(row.n)}</strong>
   <small>${atlasPercent(total?row.n/total:0)}</small><span class="chronicle-track" aria-hidden="true"><i></i></span>
  </button>`).join('')}</div>
  ${tournament?`<p class="muted">${atlasPlural(tournament,'booster remporté en tournoi','boosters remportés en tournoi')}, inclus dans les boosters.</p>`:''}`;
}

function chronicleShopPodium(rows){
 const ranked=[...rows].filter(row=>row.cards.length||row.score).sort((a,b)=>
  chronicleScore(b,chronicleMode)-chronicleScore(a,chronicleMode)||a.name.localeCompare(b.name,'fr'));
 return ranked.length?podiumMarkup(ranked,row=>chronicleScore(row,chronicleMode),row=>
  `<button type="button" class="podium-atlas-card" data-chronicle-shop="${esc(row.key)}"><strong>${esc(row.name)}</strong>
   <small>${renownFrench.format(chronicleScore(row,chronicleMode))} · ${chronicleModes[chronicleMode]}</small></button>`):statEmpty;
}

function chronicleShopRegister(rows){
 const result=[...rows].filter(row=>norm(row.name).includes(norm(chronicleSearch)))
  .sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'fr'));
 return result.length?`<ul class="chronicle-register">${result.map(row=>{
  const title=renownTitleHistory(row.key).at(-1)?.label;
  return `<li><button type="button" data-chronicle-shop="${esc(row.key)}">
   <span><strong>${esc(row.name)}</strong>${title?`<small>${esc(title)}</small>`:''}<small>${statCardCount(row.cards.length)} · ${atlasCount(row.worlds)} TCG</small></span>
   <b class="chronicle-renown" aria-label="Renommée ${renownFrench.format(row.score)}">${renownFrench.format(row.score)}</b>${chronicleChevron}
  </button></li>`;
 }).join('')}</ul>`:'<p class="muted">Aucune Échoppe trouvée.</p>';
}

function chronicleShops(model,prior){
 const shopDelta=statsPrestigeDelta(model.shops.length,prior.summary[1]);
 return `<div class="chronicle-shop-intro">${chronicleIcon('shop')}<strong>${atlasCount(model.shops.length)}</strong>
  <span>Échoppes recensées</span>${statsDeltaMarkup(shopDelta)}</div>
  <button type="button" id="shop-map-open" class="chronicle-map">${chronicleIcon('compass')} Carte des Échoppes ${chronicleChevron}</button>
  <h4>Podium des Échoppes</h4>
  <div class="chronicle-modes" role="group" aria-label="Classement des Échoppes">${Object.entries(chronicleModes).map(([mode,label])=>
   `<button type="button" data-chronicle-mode="${mode}" aria-pressed="${mode===chronicleMode}">${label}</button>`).join('')}</div>
  <div class="chronicle-podium" data-chronicle-podium>${chronicleShopPodium(model.shops)}</div>
  <h4>Registre des Échoppes</h4>
  <label class="chronicle-search">Rechercher une Échoppe<input type="search" data-chronicle-search value="${esc(chronicleSearch)}"></label>
  <div data-chronicle-register>${chronicleShopRegister(model.shops)}</div>`;
}

function chronicleRecordDate(key){
 const fields=key.length===10?{day:'numeric',month:'long',year:'numeric'}:
  key.length===7?{month:'long',year:'numeric'}:{year:'numeric'};
 return new Date((key.length===4?key+'-01-01':key.length===7?key+'-01':key)+'T12:00:00').toLocaleDateString('fr-FR',fields);
}

function chronicleRecordPanel(){
 const [daily,monthly,annual]=chronicleRecords();
 const cards=[[daily,'bronze','sun','Record journalier'],[monthly,'silver','moon','Record mensuel'],[annual,'gold','trophy','Record annuel']];
 return `<div class="chronicle-records">${cards.map(([rows,metal,icon,title])=>`<div class="chronicle-record ${metal}">
  ${chronicleIcon(icon)}<span>${title}</span><strong>${rows.length?atlasCount(rows[0][1]):'–'}</strong>
  <small>${rows.length?esc(chronicleRecordDate(rows[0][0])):'Aucun ajout daté'}</small></div>`).join('')}</div>
  ${daily.length?`<h4>Les journées les plus fructueuses</h4><ol class="chronicle-facts-list">${daily.slice(0,5).map(([day,n])=>
   `<li><span>${esc(chronicleRecordDate(day))}</span><strong>${statCardCount(n)}</strong></li>`).join('')}</ol>`:''}
  <p class="muted">Les 50 premières cartes sont comptées uniquement dans le record annuel de 2026.</p>`;
}

function chronicleHeritage(){
 const current=journalDay().slice(0,7),capsules=journalCapsules().filter(c=>c.month<=current);
 return `<div class="chronicle-archive-head">${chronicleIcon('archive')}</div>
  ${capsules.length?`<div class="chronicle-capsules">${capsules.map(c=>`<button type="button" data-capsule-report="${esc(c.month)}" aria-haspopup="dialog">
   <small>${c.month===current?'En cours d’écriture':'Scellée'}</small><strong>${esc(statMonth(c.month))}</strong>
   <span>${statCardCount(c.cards)}${Number.isFinite(c.prestige?.total)?' · '+prestigeNumber(c.prestige.total)+' Prestige':''}</span>${chronicleChevron}</button>`).join('')}</div>`:statEmpty}
  ${statFold('binder-history','Évolution des capsules','',statHistoryPanel('stats'))}`;
}

function chronicleFacts(rows){
 return rows.length?`<ul class="chronicle-facts-list">${rows.map(([label,value])=>`
  <li><span>${esc(String(label))}</span><strong>${esc(String(value))}</strong></li>`).join('')}</ul>`:statEmpty;
}

function chronicleRankFacts(rows){
 return rows.sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),'fr'));
}

function chronicleJourneyLink(row,label){
 return `<button type="button" class="chronicle-link" data-chronicle-exploration="${row.e.id}"><span>${esc(exTitle(row.e))}</span>
  <strong>${esc(label)}</strong>${chronicleChevron}</button>`;
}

function chronicleJourneyRecords(rows){
 const records=[
  ['La plus fructueuse',row=>[row.cards.length],row=>statCardCount(row.cards.length)],
  ['La plus longue',row=>[row.minutes],row=>chronicleDuration(row.minutes)],
  ['La plus diversifiée',row=>[row.tcgs.length,row.sets.length],row=>`${row.tcgs.length} TCG · ${atlasPlural(row.sets.length,'set')}`]
 ];
 return `<div class="chronicle-journey-records">${records.map(([label,score,display])=>{
  const compare=(a,b)=>score(b)[0]-score(a)[0]||(score(b)[1]||0)-(score(a)[1]||0);
  const ranked=[...rows].sort((a,b)=>compare(a,b)||Date.parse(a.e.start)-Date.parse(b.e.start)||a.e.id-b.e.id);
  const winners=ranked.filter(row=>compare(row,ranked[0])===0);
  const [first,...rest]=winners;
  return `<div><h4>${label}</h4>${chronicleJourneyLink(first,display(first))}
   ${rest.length?`<details><summary>${atlasPlural(rest.length,'autre ex æquo','autres ex æquo')}</summary>${rest.map(row=>chronicleJourneyLink(row,display(row))).join('')}</details>`:''}
  </div>`;
 }).join('')}</div>`;
}

function chronicleExplorations(model,prior){
 const {rows}=model;
 const average=(total,format=renownFrench.format)=>format(rows.length?total/rows.length:0);
 const sum=fn=>rows.reduce((n,row)=>n+fn(row),0);
 const frequency=(key,unit)=>{
  const names=new Map();
  for(const row of rows)for(const label of row[key]){
   const k=norm(label);
   if(!names.has(k))names.set(k,[label,0]);
   names.get(k)[1]++;
  }
  return chronicleFacts(chronicleRankFacts([...names.values()]).map(([label,n])=>[label,atlasPlural(n,unit)]));
 };
 const cards=rows.flatMap(row=>row.cards);
 const sets=new Map();
 for(const card of cards){
  if(!card.set)continue;
  const key=setGroupKey(card.tcg,card.set);
  if(!sets.has(key)){
   const family=setFamilyFor(card.tcg,card.set);
   sets.set(key,[(family?.name||card.set)+(card.tcg?' · '+card.tcg:''),0]);
  }
  sets.get(key)[1]++;
 }
 const history=[...rows].reverse().map(row=>chronicleJourneyLink(row,`${statCardCount(row.cards.length)} · ${row.tcgs.length} TCG · ${atlasPlural(row.sets.length,'set')}`)).join('');
 return `<div class="chronicle-road">${chronicleIcon('road')}</div>${chronicleSummary(model.exploration,prior.exploration,true)}
  ${rows.length?`<h4>Les grandes explorations</h4>${chronicleJourneyRecords(rows)}`:''}
  ${statFold('chronicle-journey-averages','Moyennes par exploration','',chronicleFacts([
   ['Cartes rapportées',average(model.exploration[2])],['TCG explorés',average(sum(row=>row.tcgs.length))],
   ['Sets différents',average(sum(row=>row.sets.length))],['Échoppes visitées',average(sum(row=>row.shops.length))],
   ['Compagnons de route',average(sum(row=>row.people.length))],['Durée',average(model.exploration[1],n=>chronicleDuration(Math.round(n)))]
  ]))}
  ${statFold('chronicle-journey-worlds','Mondes explorés','',chronicleFacts(chronicleRankFacts(tcgCounts(cards)).map(([n,count])=>[n,statCardCount(count)])))}
  ${statFold('chronicle-journey-sets','Sets représentés','',chronicleFacts(chronicleRankFacts([...sets.values()]).map(([label,n])=>[label,statCardCount(n)])))}
  ${statFold('chronicle-journey-shops','Échoppes explorées','',frequency('shops','visite'))}
  ${statFold('chronicle-journey-people','Compagnons de route','',frequency('people','exploration'))}
  ${statFold('chronicle-journey-history','Historique des explorations','',history||statEmpty)}`;
}

function chronicleSection(id,title,content){
 return `<section class="stat-panel atlas-section chronicle-section chronicle-${id}" data-chronicle-animate="${id}">
  <h3>${title}</h3>${content}</section>`;
}

function chronicleOverview(){
 const model=chronicleModel||chronicleCurrent(),prior=chronicleBaseline(model);
 chronicleReference=prior;
 return `<div data-chronicle-overview>${chronicleSummary(model.summary,prior.summary)}
  ${chronicleSection('acquisitions','Les Acquisitions',chronicleAcquisitions())}
  ${chronicleSection('shops','Les Échoppes',chronicleShops(model,prior))}
  ${chronicleSection('records-section','Les Records de l’Expédition',chronicleRecordPanel())}
  ${chronicleSection('heritage','L’Héritage du Binder',chronicleHeritage())}
  ${chronicleSection('explorations','Les Explorations',chronicleExplorations(model,prior))}
 </div><div data-chronicle-profile hidden></div>`;
}

function chronicleRadar(row){
 const axis=(index,radius)=>{
  const angle=index*2*Math.PI/5-Math.PI/2;
  return [100+radius*Math.cos(angle),100+radius*Math.sin(angle)];
 };
 const polygon=radii=>radii.map((r,i)=>axis(i,r).map(n=>n.toFixed(2)).join(',')).join(' ');
 const grid=[20,40,60,80].map(r=>`<polygon points="${polygon(Array(5).fill(r))}"/>`).join('');
 const spokes=renownPillars.map((_,i)=>`<line x1="100" y1="100" x2="${axis(i,80)[0]}" y2="${axis(i,80)[1]}"/>`).join('');
 const shape=polygon(row.points.map(n=>n/30*80));
 const names=renownPillars.map(({label},i)=>{
  const [x,y]=axis(i,i===0?94:91);
  const anchor=i===0?'middle':(x>100?'start':'end');
  return `<text x="${x}" y="${y+4}" text-anchor="${anchor}">${label}</text>`;
 }).join('');
 const rawLabels=['Prestige cumulé','Points de découverte','Catégories distinctes cumulées','Cartes','Mois actifs'];
 return `<div class="chronicle-radar"><svg viewBox="-45 -6 290 212" role="img" aria-label="Radar des contributions à la Renommée, de 0 à 30 points par axe">
  <g class="chronicle-radar-grid">${grid}${spokes}</g><polygon class="chronicle-radar-shape" points="${shape}"/>${names}
 </svg></div>
 ${chronicleFacts(renownPillars.map(({label,cap},i)=>[label,`${renownFrench.format(row.points[i])} / ${cap}`]))}
 <details class="chronicle-formula"><summary>Comment la Renommée est calculée</summary>
  <p>La Renommée est la somme des cinq contributions, arrondie au centième. Chaque pilier vaut <strong>poids × valeur brute ÷ (repère + valeur brute)</strong>. Le repère est la valeur brute qui donne la moitié des points du pilier. Toutes les Échoppes utilisent les mêmes repères.</p>
  <div class="chronicle-table"><table><thead><tr><th>Pilier</th><th>Valeur brute</th><th>Repère</th><th>Points</th></tr></thead><tbody>
  ${renownPillars.map(({label,cap,knee},i)=>`<tr><th scope="row">${label}</th><td>${renownFrench.format(row.raw[i])}<small>${rawLabels[i]}</small></td>
   <td>${knee}</td><td>${renownFrench.format(row.points[i])} / ${cap}</td></tr>`).join('')}</tbody></table></div>
  <p>La Diversité additionne les TCG, langues, raretés, types et sets distincts. La Fidélité compte les mois d’acquisition distincts, sans perte de points avec le temps.</p>
  <p>Découvertes pondérées · ${renownFeatures.map(({label,weight})=>label+' '+weight).join(' · ')}. Une première attribution exige un ordre d’acquisition vérifiable.</p>
 </details>`;
}

function chronicleCardLink(card,record,extra=''){
 const name=card?.name||record?.name||'Carte';
 const descriptor=[card?.tcg||record?.tcg,card?.ref||record?.ref].filter(Boolean).join(' · ');
 const inside=`<span><strong>${esc(name)}</strong><small>${esc([descriptor,extra].filter(Boolean).join(' · '))}</small></span>`;
 return card?`<button type="button" class="chronicle-link chronicle-card-link" data-chronicle-card="${card.id}">${inside}${chronicleChevron}</button>`
  :`<div class="chronicle-card-link">${inside}</div>`;
}

function chronicleFootprint(shop){
 if(!shop.footprint.length)return '<p class="muted">Aucune première découverte attribuée.</p>';
 return `<p><strong class="chronicle-renown">${atlasPlural(shop.footprint.length,'découverte')}</strong>
  <small> · ${atlasPlural(shop.raw[1],'point pondéré','points pondérés')}</small></p>
  <div class="chronicle-footprint">${renownFeatures.map(({label},i)=>{
   const items=shop.footprint.filter(item=>item.category===i);
   if(!items.length)return '';
   return `<details data-stat-fold="footprint-${esc(shop.key)}-${i}" ${openStatSections.has(`footprint-${shop.key}-${i}`)?'open':''}>
    <summary>${label} <strong>${atlasCount(items.length)}</strong></summary><ul>${items.map(({label,date,card,record})=>
     `<li><b>${esc(label)}</b>${chronicleCardLink(card,record,date?chronicleRecordDate(date):'')}</li>`).join('')}</ul></details>`;
  }).join('')}</div>`;
}

function chronicleAcquisitionHistory(shop,history){
 const groups=new Map();
 for(const card of shop.cards){
  const day=history.dates.get(String(card.id))?.date||'';
  if(!groups.has(day))groups.set(day,[]);
  groups.get(day).push(card);
 }
 const dated=[...groups].filter(([day])=>day).sort(([a],[b])=>b.localeCompare(a));
 const minimum=dated.at(-1)?.[0],maximum=dated[0]?.[0];
 return chronicleFacts([
  ['Première acquisition datée',minimum?chronicleRecordDate(minimum):'–'],
  ['Dernière acquisition datée',maximum?chronicleRecordDate(maximum):'–']
 ])+`<div class="chronicle-acquisition-history">${[...dated,...(groups.has('')?[['',groups.get('')]]:[])].map(([day,cards])=>
  `<details><summary>${day?esc(chronicleRecordDate(day)):'Date inconnue'} <strong>${statCardCount(cards.length)}</strong></summary>
   ${cards.map(card=>chronicleCardLink(card)).join('')}</details>`).join('')}</div>`;
}

function chronicleShopProfile(shop,model){
 const baseline=chronicleReference||chronicleBaseline(model),titleHistory=renownTitleHistory(shop.key);
 const key='shop:'+shop.key;
 const previous=baseline.renown&&Object.hasOwn(baseline.renown,key)?baseline.renown[key]:baseline.completeScores?0:null;
 const location=shopLocation(shop.name),[jewel]=prestigeRanked(shop.cards,card=>model.values.get(card.id));
 const place=location?[location.address,location.city,shopCountryNames.of(location.country)].filter(Boolean).join(' · '):'';
 return `<header class="chronicle-profile-head" data-chronicle-animate="profile">
  ${chronicleIcon('shop')}<h2 tabindex="-1">${esc(shop.name)}</h2>
  ${titleHistory.length?`<p>${esc(titleHistory.at(-1).label)}</p>`:''}
  <strong class="chronicle-renown">${renownFrench.format(shop.score)}</strong><span>Renommée</span>
  ${statsDeltaMarkup(statsPrestigeDelta(shop.score,previous))}
  <div class="atlas-metric-row">${[[shop.cards.length,'Cartes obtenues'],[shop.worlds,'TCG'],[shop.sets,'Sets']].map(([n,label])=>
   `<div class="atlas-metric"><strong>${atlasCount(n)}</strong><span>${label}</span></div>`).join('')}</div>
 </header>
 ${chronicleSection('pillars','Les cinq piliers de la Renommée',chronicleRadar(shop))}
 ${companionJewel(jewel?.card,'Le Joyau de l’Échoppe','data-chronicle-card')}
 ${chronicleSection('footprint','L’Empreinte de l’Échoppe',chronicleFootprint(shop))}
 ${chronicleSection('worlds','Les mondes représentés',chronicleFacts(chronicleRankFacts(tcgCounts(shop.cards)).map(([label,n])=>[label,statCardCount(n)])))}
 ${chronicleSection('modes-section','Modes d’acquisition',chronicleFacts(originRows(shop.cards).filter(row=>row.n).map(row=>[row.label,statCardCount(row.n)])))}
 ${chronicleSection('history','Historique des acquisitions',chronicleAcquisitionHistory(shop,model.history))}
 ${chronicleSection('titles','Historique des titres honorifiques',chronicleFacts([...titleHistory].reverse().map(({label,at})=>[label,chronicleDayFormat.format(new Date(at))])))}
 ${place?chronicleSection('location','Localisation',`<p>${esc(place)}</p>`):''}
 ${chronicleButton('shop',shop.name,'Consulter les cartes de cette Échoppe','shop-collection',shop.cards.length)}`;
}

function watchChronicles(panel){
 chronicleObserver?.disconnect();
 if(!panel||panel.hidden||typeof IntersectionObserver!=='function')return;
 const view=chronicleSelected;
 const scope=panel.querySelector(view?'[data-chronicle-profile]':'[data-chronicle-overview]');
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   chronicleSeen.add(view+'|'+(target.dataset.chronicleAnimate||'summary'));
   target.classList.add('atlas-enter');
   observer.unobserve(target);
  }
 },{root:$('main'),threshold:0});
 chronicleObserver=observer;
 for(const node of scope.querySelectorAll('[data-chronicle-animate],[data-atlas-animate="summary"]')){
  const id=node.dataset.chronicleAnimate||'summary';
  if(!chronicleSeen.has(view+'|'+id))observer.observe(node);
 }
}

function chronicleShow(panel){
 const model=chronicleModel||chronicleCurrent(),shop=model.shops.find(row=>row.key===chronicleSelected);
 if(!shop)chronicleSelected='';
 const overview=panel.querySelector('[data-chronicle-overview]'),profile=panel.querySelector('[data-chronicle-profile]');
 overview.hidden=panel.querySelector('.stat-chapter').hidden=!!shop;
 profile.hidden=!shop;
 profile.innerHTML=shop?chronicleShopProfile(shop,model):'';
 panel.querySelector('[data-stats-back]').textContent=shop?'‹ Échoppes':'‹ Statistiques';
 for(const details of profile.querySelectorAll('[data-stat-fold]'))details.ontoggle=()=>{
  if(details.open)openStatSections.add(details.dataset.statFold);
  else openStatSections.delete(details.dataset.statFold);
 };
 watchChronicles(panel);
}

function chronicleBack(){
 const panel=$('.chronicles-view'),position=chroniclePosition;
 chronicleSelected='';
 chronicleShow(panel);
 if(position){
  const triggers=[...panel.querySelectorAll('[data-chronicle-shop]')];
  if(position.podium){
   const trigger=triggers.find(node=>node.dataset.chronicleShop===position.key&&node.closest('[data-chronicle-podium]'));
   const carousel=trigger?.closest('[data-podium-carousel]');
   if(carousel){
    const target=[...carousel.querySelectorAll('.podium-slide')].indexOf(trigger.closest('.podium-slide'));
    const index=Number(carousel.dataset.index);
    if(target>=0&&target!==index)movePodium(carousel,target-index);
   }
  }
  triggers.find(node=>node.dataset.chronicleShop===position.key&&
    !!node.closest('[data-chronicle-podium]')===position.podium&&!node.closest('[inert]'))?.focus({preventScroll:true});
  $('main').scrollTop=position.top;
 }
}

function chronicleGoToExploration(id,button){
 const entry=state.journal.entries.find(row=>row.kind==='exploration-report'&&String(row.explorationId)===id);
 const journey=exList().find(row=>String(row.id)===id);
 if(!journey)return;
 const links=[...$('.chronicles-view').querySelectorAll('[data-chronicle-exploration]')];
 chronicleReturn={destination:'journal',id,index:links.indexOf(button),top:$('main').scrollTop};
 if(entry)journalMonthSelection=entry.day.slice(0,7);
 page='journal';
 render();
 let report=entry&&document.querySelector(`[data-chronicle-report="${id}"]`);
 if(!report){
  const exploration=$('#view .exploration-journal');
  if(!exploration)return;
  report=document.createElement('section');
  report.className='journal-entry';
  report.dataset.chronicleReport=id;
  report.innerHTML=`<h3>${esc(exTitle(journey))}</h3>${exReport(journey)}`;
  exploration.append(report);
 }
 if(report.closest('details'))report.closest('details').open=true;
 report.scrollIntoView({block:'start'});
 const back=document.createElement('button');
 back.type='button';
 back.textContent='‹ Les Chroniques de l’Expédition';
 back.onclick=returnToChronicles;
 report.prepend(back);
 back.focus({preventScroll:true});
}

function returnToChronicles(){
 const position=chronicleReturn;
 chronicleReturn=null;
 page='stats';
 statsSection='chronicles';
 render();
 const panel=$('.chronicles-view');
 const links=[...panel.querySelectorAll('[data-chronicle-exploration]')];
 const source=position.source?[...panel.querySelectorAll('[data-chronicle-source]')].find(button=>button.dataset.chronicleSource===position.source):
  links[position.index]||links.find(button=>button.dataset.chronicleExploration===position.id);
 source?.focus({preventScroll:true});
 $('main').scrollTop=position.top;
}

function bindChronicles(panel){
 panel.oninput=event=>{
  if(!event.target.matches('[data-chronicle-search]'))return;
  chronicleSearch=event.target.value;
  panel.querySelector('[data-chronicle-register]').innerHTML=chronicleShopRegister(chronicleModel.shops);
 };
 panel.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {chronicleMode:mode,chronicleShop:shop,chronicleCard:card,chronicleSource:source,chronicleExploration:journey}=button.dataset;
  if(mode){
   if(chronicleMode===mode)return;
   chronicleMode=mode;
   panel.querySelectorAll('[data-chronicle-mode]').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
   panel.querySelector('[data-chronicle-podium]').innerHTML=chronicleShopPodium(chronicleModel.shops);
  }else if(shop){
   if(rpgSanctionScreen('stats'))return;
   chroniclePosition={key:shop,top:$('main').scrollTop,podium:!!button.closest('[data-chronicle-podium]')};
   chronicleSelected=shop;
   chronicleShow(panel);
   panel.querySelector('[data-chronicle-profile] h2')?.focus({preventScroll:true});
   $('main').scrollTop=0;
  }else if(card){
   prestigeOpenCard(Number(card));
  }else if(source){
   chronicleReturn={destination:'collection',source,top:$('main').scrollTop};
   companionReturn=atlasReturn=artisanCollectionReturn=echoReturn=null;
   openStatsCollection(button);
  }else if(journey)chronicleGoToExploration(journey,button);
 };
}

function chronicleRegisterExplorationShops(names){
 const known=new Set(shopNames().map(norm));
 for(const name of names){
  const key=norm(name);
  if(!key||known.has(key))continue;
  if(!state.renownRegistered||typeof state.renownRegistered!=='object'||Array.isArray(state.renownRegistered))state.renownRegistered={};
  state.renownRegistered['shop:'+key]??=Date.now();
 }
}
