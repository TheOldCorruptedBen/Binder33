const heritageTree=`<svg class="heritage-tree" viewBox="0 0 360 218" fill="none" stroke="currentColor" aria-hidden="true">
 <g opacity=".38"><ellipse cx="180" cy="104" rx="150" ry="38" transform="rotate(-17 180 104)"/>
 <ellipse cx="180" cy="104" rx="150" ry="38" transform="rotate(17 180 104)" stroke-dasharray="2 5"/>
 <circle cx="180" cy="104" r="95"/><circle cx="180" cy="104" r="83"/>
 <path d="M180 2v16m0 173v22M61 104h33m172 0h33M102 32l14 14m127 116 14 14M102 176l14-14M243 46l14-14"/></g>
 <circle class="heritage-orbit" cx="180" cy="104" r="89" stroke-dasharray="1 5"/>
 <path d="M180 172V47m0 91-25-20h-21l-25-24m71 26 25-23h22l29-30m-76 39-23-23h-28l-15-14m66 19 14-17h35m-49 14-19-19V49m19 105 27-25h24l12-12M180 163l-29 12h-19m48-12 30 12h18m-48-7-17 20m17-20 17 20" stroke-width="1.8"/>
 <g fill="#382413"><path d="m180 35 7 11-7 11-7-11Zm-72 51 7 8-7 8-7-8Zm148-27 7 8-7 8-7-8Zm-143 2 7 8-7 8-7-8Zm116 2 7 8-7 8-7-8Zm-69-22 6 8-6 8-6-8Zm83 68 7 8-7 8-7-8Z"/></g>
 <path d="M104 196h152m-138 7h124M180 194v14M42 60v14m-7-7h14m264 71v14m-7-7h14M76 155l4 4-4 4-4-4Zm208-115 4 4-4 4-4-4Z" opacity=".8"/>
 </svg>`;
const heritageMetrics=[
 ['cards','Cartes',c=>statsCount(c.cards)],['jewel','Prestige',c=>c.prestige?.total,'prestige'],
 ['worlds','TCG',c=>statsDistributionSize(c.tcg)],['exploits','Exploits',c=>statsCount(c.earned)]
];
let heritagePeriods=[];
let heritageMirrorReading='discoveries',heritageCurveReading='discoveries';

function heritageDelta(a,b,kind) {
 if(!Number.isFinite(a)||!Number.isFinite(b))return '<span class="heritage-unavailable">Donnée absente</span>';
 const change=kind==='prestige'?statsPrestigeDelta(b,a):b-a;
 const relative=kind!=='year'&&a>0?`<small>${change>0?'+':change<0?'−':''}${esc(statPercent(Math.abs(change/a)))}</small>`:'';
 const delta=kind==='minutes'&&change!==0?(change>0?'+':'−')+chronicleDuration(Math.abs(change)):statChangeFormat.format(change);
 return `<span class="heritage-delta" data-direction="${Math.sign(change)}"><strong>${delta}</strong>${relative}</span>`;
}

function heritageEpoch(capsule,current) {
 if(!capsule.month)return `<span class="heritage-epoch"><strong>${journalLostArchivesTitle}</strong><small>Durée inconnue</small></span>`;
 return `<span class="heritage-epoch" ${capsule.month===current?'data-provisional':''}>
  <time datetime="${capsule.month}">${esc(statMonth(capsule.month))}</time>
  <small>${timeStateLabel(capsule.month===current)}</small></span>`;
}

function heritageOverview(capsules,current) {
 if(!capsules.length)return '<p>Aucun instantané enregistré.</p>';
 const earliest=capsules.at(-1),latest=capsules[0];
 const single=earliest===latest;
 return `<section class="heritage-overview" aria-labelledby="heritage-overview">
  <h3 id="heritage-overview">L’évolution du Binder</h3>
  <div class="heritage-periods"><div><small>${single?'Instantané disponible':'Premier instantané enregistré'}</small>${heritageEpoch(earliest,current)}</div>
  ${single?'':`<div><small>Dernier instantané disponible</small>${heritageEpoch(latest,current)}</div>`}</div>
  <dl class="heritage-metrics">${heritageMetrics.map(([icon,name,read,kind])=>{
   const recorded=capsules.filter(capsule=>Number.isFinite(read(capsule)));
   const first=recorded.at(-1),last=recorded[0];
   const different=first&&last&&first!==last;
   const a=first?read(first):null,b=last?read(last):null;
   const note=last&&(first!==earliest||last!==latest)?
    (different?esc(statMonth(first.month)+' → '+statMonth(last.month)):esc(statMonth(last.month))):'';
   return `<div>${timeGlyph(timeReportIcons[icon])}<dt>${name}</dt><dd>
    ${different?`<span>${timeFieldValue(a,kind)}</span><span aria-hidden="true">→</span>`:''}
    <strong>${timeFieldValue(b,kind)}</strong></dd>
    ${different?`<dd>${kind==='prestige'&&!timePrestigeComparable(first,last)?
     '<small>Barèmes non comparables</small>':heritageDelta(a,b,kind)}</dd>`:''}
    ${note?`<dd><small>${note}</small></dd>`:''}</div>`;
  }).join('')}</dl>
 </section>`;
}

function heritageFold(id,icon,title,body,open=false) {
 if(!body)return '';
 return `<details class="heritage-fold" data-journal-fold="heritage-${id}" ${id==='curves'?'data-time-motion':''} ${open?'open':''}>
  <summary>${timeGlyph(timeReportIcons[icon])}<span>${title}</span>${timeChevron}</summary>
  <div class="heritage-body">${body}</div>
 </details>`;
}

function heritageExplorationArchive(capsule,entries) {
 const cutoff=Date.parse(capsule.at);
 if(!Number.isFinite(cutoff))return null;
 const completed=(state.explorations||[]).filter(exploration=>exploration.end);
 if(completed.some(exploration=>!Number.isFinite(Date.parse(exploration.end))))return null;
 const before=completed.filter(exploration=>Date.parse(exploration.end)<=cutoff);
 const ids=new Set(before.map(exploration=>String(exploration.id)));
 const reports=entries.filter(entry=>entry.kind==='exploration-report');
 const cutoffDay=journalDay(new Date(cutoff));
 const reportsBefore=reports.filter(entry=>Number.isFinite(Date.parse(entry.at))?
  Date.parse(entry.at)<=cutoff:prestigeValidDate(entry.day)&&entry.day.length===10&&entry.day<cutoffDay);
 const reportedIds=new Set(reportsBefore.map(entry=>String(entry.explorationId)));
 if(!before.length||ids.size!==before.length||reportsBefore.length!==ids.size||
  reportedIds.size!==ids.size||[...ids].some(id=>!reportedIds.has(id)))return null;
 const duration=before.map(exploration=>travelElapsed(exploration));
 const complete=duration.every(Number.isFinite);
 return {closed:before,count:before.length,total:complete?Math.floor(duration.reduce((sum,value)=>sum+value,0)/60000):null,
  longest:complete?Math.floor(Math.max(...duration)/60000):null};
}

function heritageExplorationCards(capsule,archive,history,members) {
 if(!archive||!history?.complete||!members)return null;
 const closed=archive.closed;
 if(closed.every(exploration=>Array.isArray(exploration.acquiredCardIds)&&
  new Set(exploration.acquiredCardIds.map(String)).size===exploration.acquiredCardIds.length)){
  const ids=new Set(members.map(card=>String(card.id)));
  const counts=closed.map(exploration=>exploration.acquiredCardIds.filter(id=>ids.has(String(id))).length);
  // A later reassignment changes the current result. The closing roster takes precedence.
  if(new Set(closed.flatMap(exploration=>exploration.acquiredCardIds.map(String))).size!==closed.reduce((n,e)=>n+e.acquiredCardIds.length,0))return null;
  return [counts.reduce((sum,count)=>sum+count,0),Math.max(0,...counts)];
 }
 // Legacy reports were made before card IDs were stored at closing. Validate the
 // automatic association against the dated ledger and the preserved card links.
 const intervals=closed.map(exploration=>[String(exploration.id),Date.parse(exploration.start),Date.parse(exploration.end)]);
 if(intervals.some(([,start,end])=>!Number.isFinite(start)||start>end))return null;
 const dated=renownAtSeal(capsule,history);
 if(!dated||dated.some(row=>!Number.isFinite(row.time)&&intervals.some(([,start,end])=>
  row.date>=journalDay(new Date(start))&&row.date<=journalDay(new Date(end)))))return null;
 const link=new Map();
 for(const row of dated){
  const matches=intervals.filter(([,start,end])=>row.time>=start&&row.time<end);
  if(matches.length>1||matches.length&&row.id===null)return null;
  if(matches.length)link.set(String(row.id),matches[0][0]);
 }
 const linked=new Set(intervals.map(([id])=>id));
 const counts=new Map();
 for(const card of members){
  const id=String(card.id),recorded=String(card.explorationId);
  if(!linked.has(recorded)&&!link.has(id))continue;
  if(link.get(id)!==recorded)return null;
  counts.set(recorded,(counts.get(recorded)||0)+1);
 }
 if(link.size!==[...counts.values()].reduce((sum,count)=>sum+count,0))return null;
 return [link.size,Math.max(0,...counts.values())];
}

function heritageHistoricalOrigins(capsule,members,history) {
 if(capsule.cards===0)return [];
 if(!members||!history?.complete)return null;
 const byId=new Map((renownAtSeal(capsule,history)||[]).map(row=>[String(row.id),row.record]));
 const evidence=members.map(card=>byId.get(String(card.id)));
 const documented=evidence.filter(record=>record&&Object.hasOwn(record,'origin')&&
  (record.origin!=='gift'||Object.hasOwn(record,'donor')));
 const rows=originRows(documented);
 if(documented.length===members.length)return rows;
 const possible=rows.filter(row=>row.k!=='unknown');
 // Unrecorded cards cannot introduce a sixth acquisition category.
 return possible.every(row=>row.n>0)?possible:null;
}

function heritageHistoricalShopCount(capsule,history,members) {
 if(!history?.complete||!members)return null;
 const dated=renownAtSeal(capsule,history);
 if(!dated)return null;
 const byId=new Map(dated.map(row=>[String(row.id),row.record]));
 const confirmed=[];
 for(const card of members){
  const record=byId.get(String(card.id));
  if(!record||!Object.hasOwn(record,'origin')||(personalOrigins.includes(record.origin)&&!Object.hasOwn(record,'shop')))return null;
  if(renownEligible(record))confirmed.push({key:norm(record.shop)});
 }
 return chronicleRegisteredBefore(capsule,confirmed);
}

function companionRoleDistribution(cards,field){
 const people=new Map();
 for(const card of cards){
  const name=norm(card[field]);
  if(name)people.set(name,(people.get(name)||0)+1);
 }
 return people;
}

function companionDistributionsMatch(a,b){
 return a.size===b.size&&[...a].every(([name,count])=>b.get(name)===count);
}

function companionHistoricalRoles(capsule,donors,roster=statsCapsuleMembership(capsule)){
 if(!roster)return {donors,guides:null};
 const {cards,acquisitions}=roster;
 const gifted=companionRoleDistribution(cards.filter(card=>card.origin==='gift'),'donor');
 const donated=companionRoleDistribution(acquisitions.filter(card=>card.origin==='gift'),'donor');
 const boosters=cards.filter(card=>card.origin==='booster');
 const guides=companionRoleDistribution(boosters,'boosterChooser');
 // Older entries may omit origin but still record who chose the booster.
 const guided=companionRoleDistribution(acquisitions.filter(card=>!card.origin||card.origin==='booster'),'boosterChooser');
 const sealBoosters=statsDistributionSize(capsule.origins)!==null?(capsule.origins.find(([label])=>label==='Boosters')?.[1]??0):null;
 return {
  donors:donors??(companionDistributionsMatch(gifted,donated)?gifted:null),
  guides:companionDistributionsMatch(guides,guided)&&(sealBoosters===null||boosters.length===sealBoosters)?guides:null
 };
}

function heritageCollectionBaseline(capsule) {
 if(!capsule)return Array(6).fill(null);
 if(capsule.cards===0)return Array(6).fill(0);
 const [,tcg,sets,languages]=statsCapsuleBaseline(capsule);
 const rarity=statsDistributionSize(capsule.rarity),types=statsDistributionSize(capsule.types);
 const colors=statsDistributionSize(Array.isArray(capsule.colors)?capsule.colors.filter(row=>row?.[0]!=='Sans'):null);
 const roster=rarity===null||types===null||colors===null?statsCapsuleRoster(capsule):null;
 const colorKeys=card=>JSON.stringify(cardColors(card).sort());
 const historicalColors=roster?.every(({entry,current})=>Array.isArray(entry.colors)&&cardColors(entry).length===entry.colors.length&&colorKeys(entry)===colorKeys(current))
  ?colorDistribution(roster.map(({entry})=>entry)).filter(([name])=>name!=='Sans').length:null;
 return [tcg,sets,
  rarity??statsHistoricalValue(roster,'rarity',card=>rarityKey(card.rarity),rows=>atlasRarityRows(rows).length),
  types??statsHistoricalValue(roster,'type',card=>card.type,rows=>statFieldRows(rows,'type').length)??(statsVerifiedNovember(capsule)?13:null),
  colors??historicalColors,languages];
}

function heritageMirrorRows(capsule,entries=state.journal?.entries||[],historySource=renownHistory) {
 let historyCache;
 const readHistory=()=>historyCache??=historySource();
 let historical,roster,hasHistorical=false,hasRoster=false;
 const members=()=>{
  if(!hasHistorical){historical=statsCapsuleHistoricalCards(capsule,readHistory(),membership());hasHistorical=true}
  return historical;
 };
 const membership=()=>{
  if(!hasRoster){roster=statsCapsuleMembership(capsule);hasRoster=true}
  return roster;
 };
 const fields=timeCapsuleFieldRows(capsule);
 const [
  tcg,sets,rarities,types,colors,languages
 ]=heritageCollectionBaseline(capsule);
 const cardCount=statsCount(capsule.cards);
 const collection=new Map([
  ['TCG',()=>tcg??(members()?tcgCounts(members()).length:null)],
  ['Sets',()=>sets??(members()?.every(card=>Object.hasOwn(card,'set'))?statFieldRows(members(),'set').length:null)],
  ['Raretés',()=>rarities??(members()?.every(card=>Object.hasOwn(card,'rarity'))?atlasRarityRows(members()).length:null)],
  ['Types',()=>types??(members()?.every(card=>Object.hasOwn(card,'type'))?statFieldRows(members(),'type').length:null)],
  ['Couleurs',()=>colors??(members()?.every(card=>Array.isArray(card.colors))?colorDistribution(members()).filter(([name])=>name!=='Sans').length:null)],['Langues',()=>languages??(members()?.every(card=>Object.hasOwn(card,'lang'))?statFieldRows(members(),'lang').length:null)],
  ['Catégories d’origine renseignées',()=>heritageHistoricalOrigins(capsule,members(),readHistory())?.filter(row=>row.k!=='unknown'&&row.n>0).length]
 ]);
 fields.Collection=fields.Collection.map(([label,value])=>[
  label,value??collection.get(label)?.()
 ]);
 const prestige=capsule.prestige;
 const count=statsCount(prestige?.count)??cardCount;
 const total=Number.isFinite(prestige?.total)&&prestige.total>=0?prestige.total:null;
 const average=Number.isFinite(prestige?.average)&&prestige.average>=0?
  prestige.average:count>0&&total!==null?total/count:null;
 fields.Prestige=[['Prestige total',total,'prestige'],['Prestige moyen',average,'prestige']];

 const donorRows=statsDistributionSize(capsule.donors)===null?null:new Map();
 if(donorRows)for(const [name,count] of capsule.donors){
  const key=norm(name);
  donorRows.set(key,(donorRows.get(key)||0)+count);
 }
 const origins=capsule.origins;
 const noBoosters=cardCount===0||(statsDistributionSize(origins)!==null&&origins.reduce((sum,[,n])=>sum+n,0)===cardCount&&
  origins.every(([name])=>originStatDefs.some(([,label])=>label===name))&&!origins.some(([name])=>name==='Boosters'));
 const roles=Object.fromEntries(fields.Compagnons);
 const needRoles=Object.values(roles).some(value=>value===null);
 const historicalRoles=needRoles?companionHistoricalRoles(capsule,donorRows,membership()):null;
 const knownDonors=donorRows??historicalRoles?.donors;
 const knownGuides=historicalRoles?.guides;
 const donors=knownDonors?.size??(cardCount===0?0:null);
 const namedGifts=knownDonors?[...knownDonors.values()].reduce((sum,n)=>sum+n,0):cardCount===0?0:null;
 const guides=roles['Guides du Destin']??(noBoosters?0:knownGuides?.size??null);
 const guided=roles['Découvertes guidées']??(guides===0?0:knownGuides?[...knownGuides.values()].reduce((sum,n)=>sum+n,0):null);
 const active=guides===0?donors:knownDonors&&knownGuides&&guides===knownGuides.size?
  new Set([...knownDonors.keys(),...knownGuides.keys()]).size:null;
 fields.Compagnons=[
  ['Compagnons actifs',roles['Compagnons actifs']??active],['Compagnons donateurs',donors],
  ['Cartes offertes',roles['Cartes offertes']??namedGifts],['Guides du Destin',guides],['Découvertes guidées',guided]
 ];

 const treasures=fields['Les Trésors de l’Expédition'];
 const zeroTreasure=label=>cardCount===0||
  (label==='Trios'&&cardCount!==null&&cardCount<3)||
  (label==='Reflets'&&cardCount!==null&&cardCount<2)||
  (label==='Convergences'&&((cardCount!==null&&cardCount<3)||(Number.isFinite(tcg)&&tcg<3)));
 const historicTreasures=treasures.slice(0,3).some(([,value])=>value===null)?treasureBaseline(capsule,membership()):[];
 const prints=treasures.slice(0,3).some(([,value])=>value===null)?members():null;
 if(prints?.every(card=>['name','tcg','ref'].every(key=>typeof card[key]==='string'))){
  const [trios,reflections,convergences]=treasureTotals(treasureGroups(prints));
  if(!state.trioReviews?.length||trios===detectTrios(prints).length)historicTreasures[0]??=trios;
  historicTreasures[1]??=reflections;
  historicTreasures[2]??=convergences;
 }
 fields['Les Trésors de l’Expédition']=treasures.map(([label,value],i)=>[label,value??historicTreasures[i]??(zeroTreasure(label)?0:null)]);

 const profiles=capsule.artisans?.version===1?capsule.artisans.profiles:null;
 const profileKeys=profiles&&typeof profiles==='object'&&!Array.isArray(profiles)?Object.keys(profiles):null;
 const artisanTotal=statsCount(capsule.artisans?.totals?.[0]);
 if(profileKeys?.every(key=>/^(?:illustrator|studio|guild):.+/.test(key)&&statsCount(profiles[key]?.cards)>0)&&
  (artisanTotal===null||profileKeys.length===artisanTotal)){
  const profileCounts=new Map([
   ['Artisans recensés',profileKeys.length],['Illustrateurs',profileKeys.filter(key=>key.startsWith('illustrator:')).length],
   ['Studios',profileKeys.filter(key=>key.startsWith('studio:')).length],['Guildes',profileKeys.filter(key=>key.startsWith('guild:')).length]
  ]);
  fields['Les Artisans']=fields['Les Artisans'].map(([label,value])=>[label,value??profileCounts.get(label)]);
 }

 const artisans=fields['Les Artisans'];
 const credits=artisans.some(([,value])=>value==null)?members():null;
 const artistsKnown=credits?.every(card=>Object.hasOwn(card,'illustrator'));
 const publishersKnown=credits?.every(card=>Object.hasOwn(card,'publisher'));
 const creditTotals=artistsKnown||publishersKnown?artisanTotals(artisanRoster(credits,()=>0)):[];
 const creditValues=[
  artistsKnown&&publishersKnown?creditTotals[0]:null,artistsKnown?creditTotals[1]:null,artistsKnown?creditTotals[2]:null,
  publishersKnown?creditTotals[3]:null,publishersKnown?publisherRows(credits).length:null
 ];
 fields['Les Artisans']=artisans.map(([label,value],i)=>[label,value??creditValues[i]]);

 const echoes=fields['Les Échos du temps'];
 const timeline=echoHistoricalTimeline(members());
 const echoValues=timeline?echoMetrics(timeline):{};
 const dates=[echoValues.first,echoValues.last,echoValues.years,echoValues.decades,echoValues.months];
 const landmarks=timeline?[echoGuardCards(timeline.rows[0],false),echoGuardCards(timeline.rows.at(-1),true)]:[];
 fields['Les Échos du temps']=echoes.map(([label,value,kind],i)=>{
  const resolved=value??dates[i];
  const cards=landmarks[i]||[],card=cards[0];
  const name=card?.name&&Number(card.year)===resolved?
   card.name+(cards.length>1?` (+${cards.length-1} de même date)`:''):null;
  return [label,resolved,kind,name];
 });

 const chronicles=fields['Les Chroniques de l’Expédition'];
 const recorded=Object.fromEntries(chronicles);
 const archive=['Explorations terminées','Durée cumulée d’exploration','Plus longue exploration','Cartes acquises en exploration','Record de cartes en exploration'].some(label=>recorded[label]===null)?
  heritageExplorationArchive(capsule,entries):null;
 const history=readHistory();
 const historicCardCounts=heritageExplorationCards(capsule,archive,history,members());
 const dated=history?.complete?renownAtSeal(capsule,history):null;
 const renown=capsule.chronicles?.version===1?capsule.chronicles.renown:null;
 const shops=renown&&typeof renown==='object'&&!Array.isArray(renown)?Object.entries(renown):null;
 const verifiedShops=shops?.every(([key,score])=>key.startsWith('shop:')&&Number.isFinite(score)&&score>=0)?shops.length:null;
 const chronicleFallback=new Map([
  ['Échoppes recensées',verifiedShops??(recorded['Échoppes recensées']===null?heritageHistoricalShopCount(capsule,history,members()):null)],
  ['Jours d’acquisition',dated?.length?new Set(dated.map(entry=>entry.date)).size:null],
  ['Explorations terminées',archive?.count],['Durée cumulée d’exploration',archive?.total],['Plus longue exploration',archive?.longest],
  ['Cartes acquises en exploration',recorded['Explorations terminées']===0?0:historicCardCounts?.[0]],
  ['Record de cartes en exploration',recorded['Explorations terminées']===0?0:historicCardCounts?.[1]]
 ]);
 fields['Les Chroniques de l’Expédition']=chronicles.map(([label,value,kind])=>[label,value??chronicleFallback.get(label),kind]);
 return fields;
}

function heritageComparison(a,b,current,reading='collection') {
 if(!a||!b)return '';
 const heading=`<div class="heritage-comparison-head">${heritageEpoch(a,current)}<span>Évolution</span>${heritageEpoch(b,current)}</div>`;
 if(a.month===b.month)return heading+'<p>Choisis deux périodes différentes pour mesurer une évolution.</p>';
 const entries=state.journal?.entries||[];
 let history;
 const readHistory=()=>history??=renownHistory();
 const discoveries=reading==='discoveries';
 const leftData=journalDiscoveryPeriod(a),rightData=journalDiscoveryPeriod(b);
 const left=discoveries?journalDiscoveryRows(leftData):heritageMirrorRows(a,entries,readHistory);
 const right=discoveries?journalDiscoveryRows(rightData):heritageMirrorRows(b,entries,readHistory);
 const compatible=discoveries?a.month&&b.month&&journalDiscoveryComparable(leftData,rightData):timePrestigeComparable(a,b);
 if(discoveries&&(!a.month||!b.month)){
  // The undated reliquary has no month-level events to compare.
  if(!a.month)left['Les Chroniques de l’Expédition']=left['Les Chroniques de l’Expédition'].slice(0,1);
  if(!b.month)right['Les Chroniques de l’Expédition']=right['Les Chroniques de l’Expédition'].slice(0,1);
 }
 const monthSpan=fields=>Object.fromEntries(fields['Les Échos du temps'])['Amplitude en mois'];
 if(!Number.isFinite(monthSpan(left))||!Number.isFinite(monthSpan(right))){
  const span=fields=>{
   const dates=Object.fromEntries(fields['Les Échos du temps']);
   const first=dates['Année de sortie la plus ancienne'],last=dates['Année de sortie la plus récente'];
   return Number.isFinite(first)&&Number.isFinite(last)&&last>=first?last-first:null;
  };
  if(Number.isFinite(span(left))&&Number.isFinite(span(right))){
   for(const fields of [left,right])fields['Les Échos du temps']=fields['Les Échos du temps'].map(row=>
    row[0]==='Amplitude en mois'?['Amplitude d’après les années de sortie',span(fields),'year']:row);
  }
 }
 const compatibleRarity=Boolean(a.colorPalette)===Boolean(b.colorPalette)||
  (statsDistributionSize(a.rarity)!==null&&statsDistributionSize(b.rarity)!==null&&a.rarity.length===b.rarity.length&&
   a.rarity.every(([name])=>b.rarity.some(([other])=>other===name)));
 const groups=Object.entries(left).map(([family,rows])=>{
  const rightByName=new Map(right[family].map(row=>[row[0],row]));
  const paired=discoveries&&family==='Les Chroniques de l’Expédition'&&(!a.month||!b.month)?rows.slice(0,1):rows;
  const constellationFields=right[family].filter(([label])=>label==='Constellations inscrites durant le mois'&&!paired.some(row=>row[0]===label));
  const common=[...paired,...constellationFields.map(([label])=>[label,null])].map(([label,value,kind,name])=>[label,value,rightByName.get(label)?.[1],kind,name,rightByName.get(label)?.[3]]);
  if(family==='Les Artisans'){
   const editors=common.find(([label])=>label==='Éditeurs');
   const guilds=common.find(([label])=>label==='Guildes');
   if(editors&&guilds&&(Number.isFinite(editors[1])||Number.isFinite(editors[2]))&&editors[1]===guilds[1]&&editors[2]===guilds[2]){
    guilds[0]='Éditeurs (guildes)';
    common.splice(common.indexOf(editors),1);
   }
  }
  return {family,rows:common};
 });
 return `<div class="heritage-comparison">${heading}
  ${discoveries&&(a.month===current||b.month===current)?'<p>Le mois en cours est partiel.</p>':''}
  ${discoveries&&(!a.month||!b.month)?'<p>Les Archives perdues ne couvrent aucune durée connue.</p>':''}
  ${discoveries?journalDiscoveryComparisonNotice(leftData,rightData):''}
  <div class="heritage-comparison-groups" data-binder-fold-group>
  ${groups.map(({family,rows},i)=>`<details class="heritage-compare-fold" ${i===0?'open':''}>
    <summary>${esc(family)}${timeChevron}</summary><dl>${rows.map(([label,x,y,kind,leftName,rightName])=>{
     const caveat=kind==='prestige'&&!compatible?'Barèmes non comparables':
      label==='Raretés'&&!discoveries&&!compatibleRarity?'Regroupements non comparables':'';
     return `<div class="heritage-pair">
      <dt>${esc(label)}</dt><dd aria-label="Première époque">${timeFieldValue(x,kind)}${leftName?`<small> · ${esc(leftName)}</small>`:''}</dd>
      <dd aria-label="Évolution">${caveat&&Number.isFinite(x)&&Number.isFinite(y)?
       `<span class="heritage-unavailable">${caveat}</span>`:heritageDelta(x,y,kind)}</dd>
      <dd aria-label="Seconde époque">${timeFieldValue(y,kind)}${rightName?`<small> · ${esc(rightName)}</small>`:''}</dd></div>`;
   }).join('')}</dl></details>`).join('')}
  </div></div>`;
}

function heritageReadingSelect(kind,reading){
 return `<label class="heritage-reading">Lecture<select data-heritage-reading="${kind}">
  <option value="discoveries" ${reading==='discoveries'?'selected':''}>${kind==='mirror'?'Comparer les découvertes':'Découvertes'}</option>
  <option value="collection" ${reading==='collection'?'selected':''}>${kind==='mirror'?'Comparer la collection':'Collection'}</option>
 </select></label>`;
}

function heritageMirrorChoices(capsules){
 const archive=state.capsules?.[journalUndatedPeriod];
 return heritageMirrorReading==='discoveries'&&archive?.discoveries?[...capsules,archive]:capsules;
}

function heritagePeriodId(capsule){return capsule.month||journalUndatedPeriod}

function heritageMirror(capsules,current) {
 const choices=heritageMirrorChoices(capsules);
 const selector=heritageReadingSelect('mirror',heritageMirrorReading);
 if(choices.length<2)return selector+'<p>La comparaison nécessite deux instantanés.</p>';
 const defaults=[capsules.find(capsule=>capsule.month!==current)??choices[1],choices[0]];
 if(defaults[0]===defaults[1])defaults[0]=choices[1];
 const byId=new Map(choices.map(capsule=>[heritagePeriodId(capsule),capsule]));
 const [first,second]=defaults.map((capsule,i)=>byId.get(heritagePeriods[i])??capsule);
 const options=period=>choices.map(capsule=>`<option value="${heritagePeriodId(capsule)}" ${capsule===period?'selected':''}>
  ${esc(journalDiscoveryPeriodLabel(capsule))}</option>`).join('');
 return `${selector}<div class="heritage-selects">
   <label>Première époque<select data-heritage-period="0">${options(first)}</select></label>
   <label>Seconde époque<select data-heritage-period="1">${options(second)}</select></label></div>
  <div data-heritage-comparison aria-live="polite">${heritageComparison(first,second,current,heritageMirrorReading)}</div>`;
}

function heritageDiscoveryOverview(capsule){
 const period=journalDiscoveryPeriod(capsule);
 if(!period)return '';
 return `<section class="heritage-overview" aria-label="Découvertes de la dernière période">
  <h3>Découvertes de la dernière période</h3>${heritageEpoch(capsule,journalDay().slice(0,7))}
  ${journalDiscoveryKpis(period)}</section>`;
}

function heritageCurves(){
 const archive=state.capsules?.[journalUndatedPeriod];
 const summary=journalDiscoveryPeriod(archive);
 return `${heritageReadingSelect('curves',heritageCurveReading)}
  <button type="button" class="heritage-recent" data-heritage-recent>Voir la période la plus récente</button>
  ${statHistoryPanel(heritageCurveReading==='collection'?'heritage':'heritage-discoveries')}
  ${summary&&heritageCurveReading==='discoveries'?`<p><strong>${journalLostArchivesTitle}</strong> · ${statCardCount(summary.cards)} sans date</p>`:''}`;
}

function heritageMilestones(entries,today) {
 const unique=new Map();
 for(const entry of entries){
  if(entry.kind!=='milestone'||!Number.isSafeInteger(entry.count)||entry.count<=0||
   !/^\d{4}-\d{2}-\d{2}$/.test(entry.day)||!prestigeValidDate(entry.day)||entry.day>today)continue;
  const previous=unique.get(entry.count);
  if(!previous||entry.day<previous.day)unique.set(entry.count,entry);
 }
 if(!unique.size)return '';
 return `<ol class="heritage-milestones">${[...unique.values()].sort((a,b)=>a.day.localeCompare(b.day)||a.count-b.count).map(({day,count})=>
  `<li>${timeGlyph(timeReportIcons.exploits)}<div><strong>${statCardCount(count)}</strong><time datetime="${day}">${esc(journalFmt(day))}</time></div></li>`).join('')}</ol>`;
}

function heritageAges(capsules,current) {
 const sealed=capsules.filter(c=>c.month!==current&&statsCount(c.cards)!==null);
 if(!sealed.length||statMonthIndex(sealed[0].month)-statMonthIndex(sealed.at(-1).month)<12)return '';
 const years=new Map();
 for(const capsule of sealed){
  const year=capsule.month.slice(0,4);
  if(!years.has(year))years.set(year,capsule);
 }
 if(years.size<2)return '';
 const periods=[...years];
 return `<div class="heritage-ages">${periods.map(([year,capsule],i)=>{
  const prior=periods[i+1]?.[1];
  return `<section><h4>${year}</h4>${heritageEpoch(capsule,current)}
   <h5>Collection à la dernière capsule scellée</h5><dl class="jt-facts">${heritageMetrics.map(([,label,read,kind])=>{
    const value=read(capsule),before=prior?read(prior):null;
    if(!Number.isFinite(value))return '';
    const delta=Number.isFinite(before)&&(kind!=='prestige'||timePrestigeComparable(capsule,prior))?
     `<small> (${statChangeFormat.format(value-before)})</small>`:'';
    return `<div><dt>${label}</dt><dd>${timeFieldValue(value,kind)}${delta}</dd></div>`;
   }).join('')}</dl>${prior?`<small>Écarts depuis ${esc(statMonth(prior.month))}</small>`:''}
   ${heritageAnnualDiscoveries(sealed,year)}</section>`;
 }).join('')}</div>`;
}

function journalHeritageHtml(entries,today) {
 const current=today.slice(0,7),capsules=timeCapsules(current);
 return `<div class="heritage-page">
  <div class="journal-page-header"><button type="button" data-journal-target="home">‹ Journal de l’Expédition</button></div>
  <div class="heritage-hero" data-time-motion>${heritageTree}
   <h2 tabindex="-1" data-journal-heading>L’Héritage du Binder</h2>
   <p>Ce que nous bâtissons aujourd’hui devient l’histoire de demain.</p>
  </div>
  ${heritageOverview(capsules,current)}
  ${heritageDiscoveryOverview(capsules[0])}
  <div class="heritage-sections" data-binder-fold-group>
   ${heritageFold('curves','compass','Les Courbes du temps',
    heritageCurves(),true)}
   ${heritageFold('mirror','pages','Le Miroir des époques',heritageMirror(capsules,current))}
   ${heritageFold('milestones','exploits','Les Grandes Étapes',heritageMilestones(entries,today))}
   ${heritageFold('ages','worlds','Les Âges de l’Expédition',heritageAges(capsules,current))}
  </div>
 </div>`;
}

function bindJournalHeritage(root,today) {
 const current=today.slice(0,7),capsules=timeCapsules(current);
 const fields=[...root.querySelectorAll('[data-heritage-period]')];
 const target=root.querySelector('[data-heritage-comparison]');
 const byMonth=new Map(heritageMirrorChoices(capsules).map(capsule=>[heritagePeriodId(capsule),capsule]));
 for(const field of fields)field.onchange=()=>{
  heritagePeriods=fields.map(select=>select.value);
  target.innerHTML=heritageComparison(...heritagePeriods.map(month=>byMonth.get(month)),current,heritageMirrorReading);
 };
 for(const selector of root.querySelectorAll('[data-heritage-reading]'))selector.onchange=()=>{
  const kind=selector.dataset.heritageReading;
  if(kind==='mirror')heritageMirrorReading=selector.value;
  else heritageCurveReading=selector.value;
  const panel=selector.closest('.heritage-body');
  panel.innerHTML=kind==='mirror'?heritageMirror(capsules,current):heritageCurves();
  bindJournalHeritage(root,today);
  panel.querySelector('[data-heritage-reading]')?.focus({preventScroll:true});
 };
 root.querySelector('[data-heritage-recent]').onclick=()=>{
  const latest=[...root.querySelectorAll('[data-viz-point]')].at(-1);
  if(!latest)return;
  latest.click();
  latest.focus({preventScroll:true});
  statScrollToHistoryPoint(latest.closest('.viz-history-track'));
 };
 const track=root.querySelector('.viz-history-track');
 if(track)statScrollToHistoryPoint(track);
 watchStatVisuals(root);
}
