const journalUndatedPeriod='archives';
const journalDiscoveryFields=['name','ref','tcg','set','lang','type','rarity','colors','origin','donor','boosterChooser','shop',
 'publisher','publisherSecondary','selfPublished','illustrator','illustratorSecondary','illustratorUncredited','year','month','relic','vestige','tcc'];
const journalDiscoverySupplement=['rarity','colors','publisher','publisherSecondary','illustrator','illustratorSecondary',
 'illustratorUncredited','year','month','origin','donor','boosterChooser','shop'];
let journalDiscoveryBinder;
let journalDiscoveryKey='';

function journalDiscoveryCard(card) {
 return Object.fromEntries(journalDiscoveryFields.filter(key=>Object.hasOwn(card,key)).map(key=>[key,structuredClone(card[key])]));
}

function journalCaptureDiscovery(record,card,value,provisional=false){
 record.discovery={...journalDiscoveryCard(card),...(typeof card.releaseDate==='string'?{releaseDate:card.releaseDate}:{}),cardDetail:card.cardDetail??null,rarity:card.rarity??null,colors:cardColors(card),shop:renownEligible(card)?card.shop:'',
  prestige:value,scale:prestigeScaleVersion,rarityBasis:prestigeUniversalPolicy().basis,provisional};
}

function journalDiscoveryRecordId(record){
 if(record.id!=null)return record.id;
 const matches=state.cards.filter(card=>statsHistoricalPrintMatches(card,record)&&norm(card.type)===norm(resolveReference('type',record.type)));
 return matches.length===1?matches[0].id:null;
}

function journalDiscoveryLedger() {
 const entries=state.journal?.entries||[],live=new Map(state.cards.map(card=>[String(card.id),card]));
 const seen=new Set(),rows=[];
 for(const entry of entries){
  if(entry.kind!=='acquisitions')continue;
  for(const record of Array.isArray(entry.cards)?entry.cards:[]){
   if(!record||typeof record!=='object')continue;
   const at=Date.parse(record.at);
   const day=prestigeValidDate(entry.day)&&entry.day.length===10?entry.day:
    Number.isFinite(at)?journalDay(new Date(at)):'';
   if(!day)continue;
   const id=journalDiscoveryRecordId(record);
   const key=id==null?JSON.stringify([norm(record.name),tcgCanonical(record.tcg),norm(record.ref),norm(record.lang),norm(record.type)]):String(id);
   rows.push({record,day,at,id,key,current:live.get(String(id))});
  }
 }
 rows.sort((a,b)=>a.day.localeCompare(b.day)||(Number.isFinite(a.at)&&Number.isFinite(b.at)?a.at-b.at:0));
 return rows.filter(row=>{
  if(seen.has(row.key))return false;
  seen.add(row.key);
  return true;
 });
}

function binderCompareLocations(a,b){
 if(!a||!b)return Number(Boolean(b))-Number(Boolean(a));
 return a.binder-b.binder||a.page-b.page||a.slot-b.slot;
}

function binderAcquisitionChronology({acquisitions,archives}=statsPeriodSources()){
 const traced=new Set(acquisitions.map(row=>row.id));
 const byCard=new Map(acquisitions.filter(row=>row.id!=null&&!row.uncertain).map(row=>[row.id,row]));
 const archiveIds=archives.cards&&new Set(archives.cards.map(card=>String(card.id)));
 const rows=state.cards.map((card,index)=>{
  const id=String(card.id),documented=byCard.get(id),location=binderSlot(index+1);
  const archive=!documented&&(archiveIds?.has(id)??!traced.has(id));
  return {card,location,archive,day:documented?.time?.day,at:documented?.time?.precision==='instant'?documented.time.start:undefined,
   time:documented?.time};
 });
 return [...rows.filter(row=>row.archive).sort((a,b)=>binderCompareLocations(a.location,b.location)),
  ...statsSortAcquisitions(rows.filter(row=>!row.archive),row=>row.time,row=>row.location)];
}

function journalDiscoveryCards(capsule,rows,livePolicy) {
 // Try the same historical verification used by the shop statistics. The
 // repetition penalty must see all cards that were in the Binder at the seal.
 const members=rows.some(({record})=>!record.discovery)&&capsule?statsCapsuleMembership(capsule)?.cards:null;
 const atSeal=new Set((members||[]).map(card=>String(card.id)));
 let sealed;
 const canVerify=capsule?.month!==journalDay().slice(0,7)&&Number.isFinite(capsule?.prestige?.total)&&
  rows.some(({record})=>!Number.isFinite(record.discovery?.prestige??record.prestige));
 if(canVerify&&members)sealed=renownSealedPrestige(capsule,members);
 const liveDetail=livePolicy&&prestigeDetailsFor();
 return rows.map(({record,current,id,day})=>{
  const saved=record.discovery??record;
  const card={...journalDiscoveryCard(saved),id,day};
  if(livePolicy){
   applyRenamedReferenceLabels(card);
   for(const field of ['shop','donor','boosterChooser']){
    if(Object.hasOwn(record,field))card[field]=record[field];
   }
  }
  // Legacy reference cards can fill descriptive blanks. Keep their source
  // separate from the archived data and from acquisition-time Prestige.
  const estimated=[];
  const match=current&&(atSeal.has(String(id))||statsHistoricalPrintMatches(current,record));
  if(!record.discovery&&match)for(const key of journalDiscoverySupplement){
   if(!Object.hasOwn(card,key)&&(key==='shop'||Object.hasOwn(current,key))){
    card[key]=structuredClone(key==='shop'&&!renownEligible(current)?'':current[key]??'');
    estimated.push(key);
   }
  }
  if(estimated.length)card.estimated=estimated;
  const raw=saved.prestige;
  const verified=sealed?.get(id);
  if(livePolicy&&current){
   if((card.selfPublished===true)!==(current.selfPublished===true)){
    for(const field of ['selfPublished','publisher','publisherSecondary']){
     if(Object.hasOwn(current,field))card[field]=current[field];
     else delete card[field];
    }
   }
   const detail=liveDetail(current);
   card.prestige=detail.total;
   card.provisional=detail.provisional;
   card.scale=prestigeScaleVersion;
   card.rarityBasis=livePolicy.basis;
   card.prestigeSource='live';
  }else if(Number.isFinite(raw)&&raw>=0){
   card.prestige=raw;
   if(saved.provisional===true)card.provisional=true;
   card.scale=saved.scale??null;
   if(typeof saved.rarityBasis==='string')card.rarityBasis=saved.rarityBasis;
   card.prestigeSource='acquisition';
  }else if(Number.isFinite(verified)){
   card.prestige=verified;
   card.scale=capsule.prestige.scale;
   if(typeof capsule.prestige.rarityBasis==='string')card.rarityBasis=capsule.prestige.rarityBasis;
   card.prestigeSource='seal';
  }
  return card;
 });
}

function journalDiscoveryEvents(entries,period) {
 const dated=entries.filter(entry=>prestigeValidDate(entry.day)&&entry.day.length===10&&entry.day.startsWith(period));
 const explores=new Map((state.explorations||[]).map(exploration=>[String(exploration.id),exploration]));
 const completed=new Map();
 for(const entry of dated){
  if(entry.kind!=='exploration-report')continue;
  const exploration=explores.get(String(entry.explorationId));
  const duration=exploration?travelElapsed(exploration):null;
  completed.set(String(entry.explorationId),duration);
 }
 const durations=[...completed.values()];
 const minutes=durations.every(Number.isFinite)?durations.map(ms=>Math.floor(ms/60000)):null;
 return {
  earned:dated.filter(entry=>entry.kind==='achievement').length,
  explorations:completed.size,
  explorationMinutes:minutes?.reduce((sum,value)=>sum+value,0)??null,
  longestMinutes:minutes?Math.max(0,...minutes):null
 };
}

function journalDiscoveryPrestige(cards){
 const prestigeKnown=cards.filter(card=>Number.isFinite(card.prestige));
 const completePrestige=prestigeKnown.length===cards.length;
 const total=prestigeKnown.reduce((sum,card)=>sum+card.prestige,0);
 const rarityBases=[...new Set(prestigeKnown.map(card=>card.rarityBasis??null))];
 const jewel=completePrestige?prestigeRanked(prestigeKnown,card=>card.prestige)[0]:null;
 return {total:completePrestige?total:null,average:completePrestige&&cards.length?total/cards.length:null,
  known:prestigeKnown.length,documentedTotal:total,jewel:jewel?prestigeCardSnapshot(jewel.card,jewel.value):null,
  verifiedSeal:prestigeKnown.some(card=>card.prestigeSource==='seal'),
  ...(prestigeKnown.some(card=>card.provisional)?{provisional:true}:{}),
  scales:[...new Set(prestigeKnown.map(card=>card.scale??null))],
  ...(rarityBases.length===1&&typeof rarityBases[0]==='string'?{rarityBasis:rarityBases[0]}:{})};
}

function journalDiscoveryStats(cards,events={}) {
 const complete=keys=>cards.every(card=>keys.every(key=>Object.hasOwn(card,key)));
 const countField=key=>complete([key])?statFieldRows(cards,key):null;
 const tally=values=>statRankedRows([...values].reduce((counts,name)=>counts.set(name,(counts.get(name)||0)+1),new Map()));
 const metric=(keys,measure)=>complete(keys)?measure():null;
 const artists=metric(['illustrator'],()=>illustratorRows(cards,false).map(({name,cards:works})=>[name,works.length]));
 const origins=metric(['origin'],()=>cards.every(card=>card.origin!=='gift'||Object.hasOwn(card,'donor'))?
  originRows(cards).filter(row=>row.n).map(row=>[row.label,row.n]):null);
 const donorCards=cards.filter(card=>card.origin==='gift'&&norm(card.donor));
 const guideCards=cards.filter(card=>card.origin==='booster'&&norm(card.boosterChooser));
 const donors=metric(['origin'],()=> cards.every(card=>card.origin!=='gift'||Object.hasOwn(card,'donor'))?
  tally(donorCards.map(card=>card.donor)):null);
 const guides=metric(['origin'],()=>cards.every(card=>card.origin!=='booster'||Object.hasOwn(card,'boosterChooser'))?
  tally(guideCards.map(card=>card.boosterChooser)):null);
 const shops=metric(['origin'],()=> cards.every(card=>!personalOrigins.includes(card.origin)||Object.hasOwn(card,'shop'))?
  shopRows(cards).map(row=>[row.name,row.cards.length]):null);
 const periods=metric(['year'],()=>releaseTimeline(cards));
 const echoes=periods?echoMetrics(periods):null;
 const rarity=metric(['rarity'],()=>tally(cards.map(card=>rarityLabel(rarityKey(card.rarity))).filter(Boolean)));
 const illustrated=artists;
 const publishers=cards.every(card=>card.selfPublished===true||Object.hasOwn(card,'publisher'))?publisherRows(cards):null;
 const studios=illustrated?.filter(([name])=>illustratorIsStudio(name));
 const illustrators=illustrated?.filter(([name])=>!illustratorIsStudio(name));
 const estimated=[...new Set(cards.flatMap(card=>card.estimated||[]))];
 return {
  cards:cards.length,tcg:metric(['tcg'],()=>tcgCounts(cards)),sets:metric(['tcg','set'],()=>statFieldRows(cards,'set').length),
  rarity,types:countField('type'),languages:countField('lang'),colors:metric(['colors'],()=>colorDistribution(cards)),
  origins,donors,guides,shops,illustrators,studios,publishers,timeEchoes:echoes,
  oldest:periods?.oldest?.name??null,newest:periods?.newest?.name??null,estimated,
  prestige:journalDiscoveryPrestige(cards),
  ...events
 };
}

function journalDiscoverySnapshot(capsule,rows,entries,month,livePolicy) {
 const cards=journalDiscoveryCards(capsule,rows,livePolicy);
 const events=journalDiscoveryEvents(entries,month);
 return {version:1,sealed:month!==journalDay().slice(0,7),cards,events,summary:journalDiscoveryStats(cards,events)};
}

function journalArchiveSnapshot(ledger) {
 const ids=new Set(ledger.filter(row=>row.id!=null).map(row=>String(row.id)));
 const cards=state.cards.filter(card=>!ids.has(String(card.id)));
 const foundation=state.journal.entries.find(entry=>entry.kind==='foundation');
 // An unresolved historical record must not become an undated card.
 if(ledger.some(row=>row.id==null)&&foundation?.count!==cards.length)return null;
 if(!cards.length&&foundation?.count)return null;
 const value=prestigeValuesFor();
 const archives=cards.map(card=>({...journalDiscoveryCard(card),id:card.id,prestige:value(card),scale:prestigeScaleVersion}));
 return {version:1,sealed:true,cards:archives,summary:journalDiscoveryStats(archives)};
}

function journalDiscoveriesSync(preserveArchives=false) {
 const current=journalDay().slice(0,7),capsules=state.capsules;
 if(!capsules?.[current]||!Array.isArray(state.journal?.entries))return;
 const entries=state.journal.entries;
 const policy=prestigeUniversalPolicy();
 const signature=[current,entries.length,entries.reduce((n,entry)=>n+(entry.kind==='acquisitions'?(entry.cards?.length||0):0),0)];
 signature.push(prestigeScaleVersion,policy.basis,rarityFamilies(),state.cards.map(card=>[
  card.id,card.rarity,card.type,card.lang,card.tcg,card.set,card.ref,card.year,card.month,card.firstEdition,card.prestigeReference,card.acquisitionDate,card.selfPublished,cardCondition(card),card.oversize
 ]),state.setFamilies,state.prestigeNames,state.rarityAliases,state.referenceAliases?.rarity);
 for(const capsule of Object.values(capsules))if(capsule.month)signature.push(capsule.month,Boolean(capsule.discoveries),capsule.discoveries?.sealed);
 const key=JSON.stringify(signature);
 if(journalDiscoveryBinder===state&&journalDiscoveryKey===key)return;
 const backup=binderDiscoveryBackupKey;
 try{
  if(savedBinderState&&!localStorage.getItem(backup))localStorage.setItem(backup,savedBinderState);
 }catch{
  // An unavailable rollback slot must not interrupt normal acquisition saves.
  return;
 }
 const ledger=journalDiscoveryLedger();
 const updated={...capsules};
 if(!preserveArchives&&!capsules[journalUndatedPeriod]?.discoveries){
  const archive=journalArchiveSnapshot(ledger);
  if(archive)updated[journalUndatedPeriod]={discoveries:archive};
 }
 for(const capsule of journalCapsules()){
  if(capsule.month>current||(preserveArchives&&capsule.month!==current))continue;
  const existing=capsule.discoveries;
  if(existing?.sealed)continue;
  if(capsule.month!==current&&existing){
   const events=journalDiscoveryEvents(entries,capsule.month);
   const missing=ledger.filter(row=>row.day.startsWith(capsule.month)&&
    !existing.cards.some(card=>card.day===row.day&&
     (row.id!=null?String(card.id)===String(row.id):
      card.id==null&&statsHistoricalPrintMatches(card,row.record)&&norm(card.type)===norm(row.record.type))));
   const cards=missing.length?[...existing.cards,...journalDiscoveryCards(capsule,missing)]:existing.cards;
   const changed=missing.length||JSON.stringify(events)!==JSON.stringify(existing.events);
   updated[capsule.month]={...capsule,discoveries:changed?
    {...existing,sealed:true,cards,events,summary:journalDiscoveryStats(cards,events)}:{...existing,sealed:true}};
   continue;
  }
  updated[capsule.month]={...capsule,discoveries:journalDiscoverySnapshot(capsule,
   ledger.filter(row=>row.day.startsWith(capsule.month)),entries,capsule.month,capsule.month===current?policy:undefined)};
 }
 state.capsules=updated;
 journalDiscoveryBinder=state;
 journalDiscoveryKey=preserveArchives?'':key;
}

function journalDiscoveryPeriod(capsule) {
 const summary=capsule?.discoveries?.summary;
 return summary&&capsule.constellations?.version===1?{...summary,constellations:capsule.constellations}:summary;
}

function journalDiscoveryRows(data={},archives=false) {
 const size=rows=>statsDistributionSize(rows);
 const sum=rows=>Array.isArray(rows)?rows.reduce((total,[,n])=>total+n,0):null;
 const artists=size(data.illustrators),studios=size(data.studios),guilds=size(data.publishers);
 return {
  'Découvertes':[
   [archives?'Cartes sans date':'Cartes acquises',data.cards],['TCG',size(data.tcg)],['Sets',data.sets],
   ['Raretés',size(data.rarity)],['Types',size(data.types)],['Langues',size(data.languages)],
   ['Couleurs',size(data.colors?.filter(([name])=>name!=='Sans'))],
   ['Catégories d’origine',size(data.origins?.filter(([name])=>name!=='Non renseignée'))],
   ...constellationCapsuleRows(data).slice(0,1)
  ],
  'Prestige':[
   ['Prestige des cartes',data.prestige?.total,'prestige'],['Prestige moyen',data.prestige?.average,'prestige'],
   ['Prestige du Joyau',data.prestige?.jewel?.value,'prestige',data.prestige?.jewel?.name]
  ],
  'Compagnons':[
   ['Compagnons donateurs',size(data.donors)],['Cartes offertes',sum(data.donors)],['Guides du Destin',size(data.guides)],
   ['Découvertes guidées',sum(data.guides)]
  ],
  'Les Artisans':[
   ['Illustrateurs',artists],['Studios',studios],['Éditeurs',guilds]
  ],
  'Les Échos du temps':[
   ['Année de sortie la plus ancienne',data.timeEchoes?.first,'year',data.oldest],
   ['Année de sortie la plus récente',data.timeEchoes?.last,'year',data.newest],
   ['Années représentées',data.timeEchoes?.years],['Décennies représentées',data.timeEchoes?.decades],
   ['Amplitude en mois',data.timeEchoes?.months]
  ],
  ...(!archives?{'Les Chroniques de l’Expédition':[
   ['Échoppes représentées',size(data.shops)],['Exploits accomplis',data.earned],
   ['Explorations terminées',data.explorations],['Durée cumulée d’exploration',data.explorationMinutes,'minutes'],
   ['Plus longue exploration',data.longestMinutes,'minutes']
  ]}:{'Acquisitions par Échoppe':[['Échoppes représentées',size(data.shops)]]})
 };
}

function journalDiscoveryPeriodLabel(capsule){
 return capsule?.month?statMonth(capsule.month):journalLostArchivesTitle;
}

function journalDerivedLabels(data){
 const kinds=[
  ['dates de sortie',['year','month']],['crédits',['illustrator','illustratorSecondary','illustratorUncredited','publisher','publisherSecondary']],
  ['raretés',['rarity']],['couleurs',['colors']],['origines',['origin']],['Compagnons',['donor','boosterChooser']],['Échoppes',['shop']]
 ];
 return kinds.filter(([,keys])=>keys.some(key=>data?.estimated?.includes(key))).map(([label])=>label);
}

function journalDiscoveryNotice(data,archives=false){
 if(!data)return '<p>Données indisponibles pour cette période.</p>';
 const p=data.prestige;
 return `${archives?'<p>Date et durée d’acquisition inconnues.</p>':''}
  ${archives&&Number.isFinite(p?.total)?'<p>Prestige évalué lors de la constitution des Archives.</p>':''}
  ${p?.verifiedSeal?'<p>Prestige individuel restitué à partir du barème et des totaux vérifiés du scellage.</p>':''}
  ${p?.known<data.cards?`<p>Prestige documenté pour ${statCardCount(p.known)} sur ${statCountFormat.format(data.cards)}.</p>`:''}
  ${data.estimated?.length?`<p>Détails complétés à partir des fiches actuelles identifiées · ${esc(journalDerivedLabels(data).join(', '))}.</p>`:''}`;
}

function journalDiscoveryKpis(data,archives=false){
 const figures=[
  ['cards',archives?'Cartes sans date':'Cartes acquises',data?.cards],['worlds','TCG représentés',statsDistributionSize(data?.tcg)],
  ['jewel','Prestige des cartes',data?.prestige?.total,'prestige'],
  archives?['pages','Sets représentés',data?.sets]:['exploits','Exploits accomplis',data?.earned]
 ];
 return `<dl class="jt-metrics">${figures.map(([icon,label,value,kind])=>
  `<div>${timeGlyph(timeReportIcons[icon])}<dt>${label}</dt><dd>${timeFieldValue(value,kind)}</dd></div>`).join('')}</dl>`;
}

function journalDiscoveryReport(capsule,archives=false){
 const data=journalDiscoveryPeriod(capsule);
 if(!data)return journalDiscoveryNotice(data);
 const groups=journalDiscoveryRows(data,archives);
 const category=(icon,title,body,open=false)=>`<details class="viz-report-fold jt-report-fold" name="capsule-report" ${open?'open':''}>
  <summary>${timeGlyph(timeReportIcons[icon])}<span>${title}</span></summary><div class="viz-report-content">${body}</div></details>`;
 const facts=rows=>`<dl class="jt-facts">${rows.map(([label,value,kind,note])=>
  `<div><dt>${esc(label)}</dt><dd>${timeFieldValue(value,kind)}${note?` <small>· ${esc(note)}</small>`:''}</dd></div>`).join('')}</dl>`;
 const rank=(id,rows,title)=>timeReportRanking('discoveries-'+id,rows,{title})||
  `<h4>${title}</h4><p>${Array.isArray(rows)?'Aucune carte dans cette catégorie.':'Donnée absente.'}</p>`;
 const tabs=[
  ['compass','Découvertes',journalDiscoveryKpis(data,archives)+journalDiscoveryNotice(data,archives)+facts(groups.Découvertes)],
  ['worlds','Les mondes connus',rank('tcg',data.tcg,'TCG')],
  ['spectrum','Le spectre des découvertes',rank('colors',data.colors,'Couleurs')],
  ['cards','Les trésors conservés',rank('rarity',data.rarity,'Raretés')+rank('types',data.types,'Types')],
  ...(constellationCapsuleRows(data).length?[['cards','Les Constellations',facts(constellationCapsuleRows(data))]]:[]),
  ['voices','Les voix du multivers',rank('languages',data.languages,'Langues')],
  ['lands','Les terres d’origine',rank('origins',data.origins,'Origines')],
  ['people','Les liens tissés',facts(groups.Compagnons)+rank('donors',data.donors,'Cartes offertes')+rank('guides',data.guides,'Guidages')],
  ['jewel','Le Prestige de l’époque',facts(groups.Prestige)+statJewel(data.prestige?.jewel)],
  ['artisans','Les Artisans',facts(groups['Les Artisans'])+rank('illustrators',data.illustrators,'Illustrateurs')+
   rank('studios',data.studios,'Studios')+rank('publishers',data.publishers,'Éditeurs')],
  ['lands','Les Échos du temps',facts(groups['Les Échos du temps'])],
  ['pages',archives?'Acquisitions par Échoppe':'Les Chroniques de l’Expédition',
   facts(groups[archives?'Acquisitions par Échoppe':'Les Chroniques de l’Expédition'])+rank('shops',data.shops,'Cartes par Échoppe')]
 ];
 return tabs.map(([icon,title,body],index)=>category(icon,title,body||statEmpty,index===0)).join('');
}

function journalArchiveSeal(){
 return timeSeal({month:journalUndatedPeriod,at:'',cards:'',sets:'',earned:''});
}

function journalArchiveIdentity(){
 return `<div class="jt-capsule-identity"><span class="jt-identity-seal">${journalArchiveSeal()}</span>
  <div><strong>${journalLostArchivesTitle}</strong><span class="jt-capsule-status">Date inconnue</span></div></div>`;
}

function journalDiscoveryComparable(a,b){
 const rule=data=>data?.prestige?.scales?.length===1?{scale:data.prestige.scales[0],rarityBasis:data.prestige.rarityBasis}:null;
 return prestigeSameScale(rule(a),rule(b))&&
  a.prestige.verifiedSeal===b.prestige.verifiedSeal;
}

function journalDiscoveryComparisonNotice(a,b){
 const labels=[...new Set([a,b].flatMap(journalDerivedLabels))];
 return labels.length?`<p>Détails complétés à partir des fiches actuelles identifiées · ${esc(labels.join(', '))}.</p>`:'';
}

const journalDiscoveryHistoryMetrics={
 cards:['Cartes acquises',data=>data.cards],
 prestige:['Prestige des acquisitions',data=>data.prestige?.total],
 tcg:['TCG représentés',data=>statsDistributionSize(data.tcg)],
 sets:['Sets représentés',data=>data.sets],
 companions:['Compagnons donateurs',data=>statsDistributionSize(data.donors)],
 earned:['Exploits accomplis',data=>data.earned],
 explorations:['Explorations terminées',data=>data.explorations]
};

function journalDiscoveryHistoryChart(metric,id){
 const [label,read]=journalDiscoveryHistoryMetrics[metric]||journalDiscoveryHistoryMetrics.cards;
 const current=journalDay().slice(0,7);
 const capsules=timeCapsules(current).reverse();
 const points=capsules.map(capsule=>({month:capsule.month,value:read(journalDiscoveryPeriod(capsule)||{})}))
  .filter(point=>Number.isFinite(point.value));
 if(!points.length)return '<p class="muted">Aucune valeur documentée pour cet indicateur.</p>';
 const format=metric==='prestige'?prestigeNumber:statCountFormat.format;
 const first=statMonthIndex(points[0].month),span=statMonthIndex(points.at(-1).month)-first;
 const max=Math.max(1,...points.map(point=>point.value));
 const selected=points.find(p=>p.month===statHistorySelection.get(id+'-'+metric))||points.at(-1);
 const coord=point=>({x:span?(statMonthIndex(point.month)-first)*100/span:50,y:84-68*point.value/max});
 const detail=point=>`<strong>${esc(statMonth(point.month))} · ${format(point.value)}</strong>
  <small>${label} · ${point.month===current?'Mois en cours, résultat partiel':'Capsule scellée'}</small>`;
 return `<div class="viz-history-track" tabindex="0" role="region" aria-label="Découvertes mensuelles" style="--plot-width:${Math.max(1,span)*90+70}px">
  <div class="viz-history-canvas"><div class="viz-history-plot" data-viz-animate="history-${id}-${metric}">
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path class="viz-history-grid" d="M0 16H100M0 50H100M0 84H100"/>
    ${points.map(point=>{const {x,y}=coord(point);return `<path class="heritage-discovery-bar${point.month===current?' viz-history-provisional':''}" d="M${x} 84V${y}"/>`}).join('')}
   </svg>
   ${points.map((point,i)=>{
    const {x,y}=coord(point);
    return `<button type="button" class="${point.month===current?'viz-point-live':''}" data-viz-point="${i}" data-viz-month="${point.month}"
     style="--x:${x}%;--y:${y}%" aria-pressed="${point===selected}" aria-label="${esc(statMonth(point.month))} · ${format(point.value)}"><span>${format(point.value)}</span></button>
     <small class="viz-history-month" style="--x:${x}%">${esc(statMonth(point.month,true))}</small>
     <template data-viz-point-details="${i}">${detail(point)}</template>`;
   }).join('')}
  </div></div></div><div class="viz-history-selection" data-viz-history-selection aria-live="polite">${detail(selected)}</div>`;
}

function heritageAnnualDiscoveries(capsules,year){
 const snapshots=capsules.filter(capsule=>capsule.month.startsWith(year+'-')&&capsule.discoveries).map(capsule=>capsule.discoveries);
 if(!snapshots.length)return '';
 const seen=new Set(),cards=snapshots.flatMap(period=>period.cards).filter(card=>{
  if(card.id==null)return true;
  if(seen.has(String(card.id)))return false;
  seen.add(String(card.id));
  return true;
 });
 const events=Object.fromEntries(['earned','explorations'].map(key=>[key,snapshots.reduce((n,period)=>n+(period.events?.[key]??0),0)]));
 const data=journalDiscoveryStats(cards,events);
 const rows=[
  ['Cartes acquises',data.cards],['Prestige des acquisitions',data.prestige.total,'prestige'],
  ['TCG représentés',statsDistributionSize(data.tcg)],['Sets représentés',data.sets],
  ['Illustrateurs distincts',statsDistributionSize(data.illustrators)],['Éditeurs distincts',statsDistributionSize(data.publishers)],
  ['Exploits accomplis',data.earned],['Explorations terminées',data.explorations]
 ];
 return `<h5>Découvertes de l’année</h5><small>${snapshots.length} mois documenté${snapshots.length===1?'':'s'}</small>${timeReportFacts(rows)}`;
}
