const companionPillars=['Contribution','Prestige','Découverte','Diversité','Fidélité'];
const companionFeatures=['tcg','set','lang','rarity','type','colors'];
const companionDiscoveryWeights=[2,1.3,1,1,1,1];
const companionInfluenceVersion=3;
const companionInfluenceWeights={gift:1,trade:.5,guide:.25};
let companionRouteModel,companionRouteData,companionRouteCardCount=-1,companionRouteJournal;
let companionSelected='',companionScroll=0,companionReturn=null,companionMode='gifts';
const companionTitleFlashes=new Set();

function companionFeatureValues(card) {
 return [card.tcg?[tcgCanonical(card.tcg)]:[],card.set?[setGroupKey(card.tcg,card.set)]:[],
  card.lang?[norm(card.lang)]:[],card.rarity?[rarityKey(card.rarity)]:[],
  card.type?[norm(card.type)]:[],cardColors(card)];
}

function companionHistory() {
 const journal=state.journal?.entries||[],live=new Map(state.cards.map(card=>[String(card.id),card]));
 const entries=[],arrivals=new Map();
 for(const event of journal){
  if(event.kind==='companion-arrival')arrivals.set(norm(event.name),event);
  if(event.kind!=='acquisitions'||!prestigeValidDate(event.day)||event.day.length!==10)continue;
  for(const card of event.cards||[]){
   entries.push({card,day:event.day,time:Date.parse(card.at),current:live.get(String(card.id))});
  }
 }
 const locations=new Map(state.cards.map((card,index)=>[String(card.id),binderSlot(index+1)]));
 const time=entry=>statsDocumentedTime(entry.card.at,entry.day);
 const location=entry=>locations.get(String(entry.card.id));
 const ordered=statsSortAcquisitions(entries,time,location);
 const sameMoment=(first,next)=>first.day===next.day&&
  (!Number.isFinite(first.time)||!Number.isFinite(next.time)||first.time===next.time)&&
  (!location(first)||!location(next));
 const {dates}=prestigeAcquisitionDates();
 const undated=state.cards.filter(card=>!dates.has(String(card.id)));
 const seen=companionFeatures.map(()=>new Set());
 const remember=(features,index)=>{for(const value of features)if(value)seen[index].add(value)};
 for(const card of undated)companionFeatureValues(card).forEach(remember);
 const foundation=journal.find(event=>event.kind==='foundation');
 const hasFoundation=Number.isSafeInteger(foundation?.count)&&foundation.count<=undated.length;
 const unreliable=companionFeatures.map(()=>!hasFoundation);
 const discovery=new Map(),processed=new Set();
 for(let i=0;i<ordered.length;){
  const first=ordered[i],novelties=companionFeatures.map(()=>new Map());
  do{
   const {card,current}=ordered[i++];
   const id=card.id==null?null:String(card.id);
   if(id!==null&&processed.has(id))continue;
   if(id!==null)processed.add(id);
   // Missing immutable values prevent proving later firsts in the affected category.
   if(!Object.hasOwn(card,'rarity'))unreliable[3]=true;
   if(!Array.isArray(card.colors))unreliable[5]=true;
   const fields=companionFeatureValues(card);
   const actor=current&&norm(companionArrivalName(current));
   fields.forEach((values,index)=>{
    for(const value of values){
     if(!value||seen[index].has(value))continue;
     const group=novelties[index];
     if(!group.has(value))group.set(value,[]);
     group.get(value).push({actor,role:current?.origin==='booster'?'guide':current?.origin==='trade_nomad'?'trade':'gift'});
    }
   });
  }while(i<ordered.length&&sameMoment(first,ordered[i]));
  novelties.forEach((group,index)=>{
   for(const [value,claims] of group){
    seen[index].add(value);
    const claim=claims[0];
    if(unreliable[index]||!claim.actor||claims.some(other=>other.actor!==claim.actor))continue;
    const weight=companionDiscoveryWeights[index];
    const totals=discovery.get(claim.actor)||{gift:0,guide:0,trade:0,legacy:0};
    const role=claims.some(other=>other.role==='gift')?'gift':claims.some(other=>other.role==='trade')?'trade':'guide';
    totals[role]+=weight;
    // Keep the existing discovery input to honorary titles independent of the score.
    totals.legacy+=weight*(claim.role==='guide'?.75:claim.role==='trade'?.5:1);
    discovery.set(claim.actor,totals);
   }
  });
 }
 return {dates,discovery,arrivals};
}

function companionRolePoints(curve,values){
 if(!values)return null;
 const [gifts,guides,trades=0]=values;
 const direct=curve(gifts),exchanged=curve(gifts+trades);
 const traded=(exchanged-direct)*companionInfluenceWeights.trade;
 const guided=(curve(gifts+trades+guides)-exchanged)*companionInfluenceWeights.guide;
 return Math.round((direct*companionInfluenceWeights.gift+traded+guided)*10);
}

function companionContributionPillars({contributions,prestige,discoveries,variety}){
 return [
  companionRolePoints(n=>8*Math.log1p(n),contributions),
  companionRolePoints(n=>18*n/(n+30),prestige),
  companionRolePoints(n=>6*Math.log1p(n),discoveries),
  companionRolePoints(n=>6*Math.log1p(n/3),variety)
 ];
}

function companionInfluence(inputs){
 return [...companionContributionPillars(inputs),
  companionRolePoints(n=>6*Math.log1p(Math.max(0,n-1)),inputs.months)];
}

// A shared feature or month belongs to the strongest contributing role.
function companionRoleCountsFor(groups){
 const [gifts,guides,trades]=groups;
 return [gifts.size,[...guides].filter(v=>!gifts.has(v)&&!trades.has(v)).length,
  [...trades].filter(v=>!gifts.has(v)).length];
}
function companionRoleVariety(groups){
 return companionFeatures.reduce((totals,_,i)=>{
  const counts=companionRoleCountsFor(groups.map(group=>group[i]));
  return totals.map((n,j)=>n+counts[j]);
 },[0,0,0]);
}
function companionRouteRows() {
 const x=state.companions,history=companionHistory(),people=new Map(),value=prestigeValuesFor();
 const ensure=name=>{
  const key=norm(name);
  if(!key)return null;
  if(!people.has(key))people.set(key,{key,name,gifts:[],guides:[],trades:[],profiles:[],dimensions:companionFeatures.map(()=>new Set()),dates:[],guidedDays:[]});
  return people.get(key);
 };
 for(const profile of x.profiles||[])ensure(profile.name)?.profiles.push(profile);
 for(const card of state.cards){
  const person=ensure(companionArrivalName(card));
  if(!person)continue;
  const role=card.origin==='booster'?'guides':card.origin==='trade_nomad'?'trades':'gifts';
  person[role].push(card);
  companionFeatureValues(card).forEach((values,i)=>{for(const v of values.filter(Boolean))person.dimensions[i].add(v)});
  const day=history.dates.get(String(card.id));
  if(day){person.dates.push(day);if(role==='guides')person.guidedDays.push(day);}
 }
 for(const person of people.values()){
  const {key,gifts,guides,trades,dates,guidedDays}=person;
  person.profile=person.profiles.find(p=>p.routeId)||person.profiles[0];
  person.arrival=history.arrivals.get(key);
  person.first=dates.sort()[0];person.last=dates.at(-1);person.firstGuide=guidedDays.sort()[0];
  const roles=[gifts,guides,trades];
  const dimensions=roles.map(cards=>{
   const groups=companionFeatures.map(()=>new Set());
   for(const card of cards)companionFeatureValues(card).forEach((values,i)=>{for(const v of values.filter(Boolean))groups[i].add(v)});
   return groups;
  });
  const months=roles.map(cards=>new Set(cards.map(card=>history.dates.get(String(card.id))?.slice(0,7)).filter(Boolean)));
  const discovery=history.discovery.get(key);
  person.months=new Set(dates.map(day=>day.slice(0,7))).size;
  person.discovery=discovery?.legacy||0;
  person.jewel=prestigeRanked(gifts,value)[0]?.card;
  person.pillars=companionInfluence({
   contributions:roles.map(cards=>cards.length),
   prestige:roles.map(cards=>cards.reduce((sum,card)=>sum+value(card),0)),
   discoveries:[discovery?.gift||0,discovery?.guide||0,discovery?.trade||0],
   variety:companionRoleVariety(dimensions),months:companionRoleCountsFor(months)
  });
  person.score=person.pillars.reduce((sum,n)=>sum+n,0);
 }
 return [...people.values()].sort((a,b)=>b.score-a.score||b.gifts.length-a.gifts.length||a.name.localeCompare(b.name,'fr'));
}

function companionTitleHistory(profile) {
 return Array.isArray(profile?.routeTitles)?profile.routeTitles.filter(item=>
  typeof item?.id==='string'&&typeof item.label==='string'&&Number.isFinite(Date.parse(item.at))):[];
}

function mergeCompanionTitleHistory(source,target) {
 const entries=[...companionTitleHistory(source),...companionTitleHistory(target)];
 if(entries.length)target.routeTitles=[...new Map(entries.map(item=>[item.id+'|'+item.at,item])).values()]
  .sort((a,b)=>a.at.localeCompare(b.at));
 if(target.routeId&&source.routeId&&target.routeId!==source.routeId)delete target.routeId;
 else if(!target.routeId&&source.routeId)target.routeId=source.routeId;
}

function refreshCompanionRoute() {
 companionRouteData=state.cards;
 companionRouteCardCount=state.cards.length;
 companionRouteJournal=state.journal;
 companionRouteModel=companionRouteRows();
 syncCompanionRouteTitles(companionRouteModel);
 return companionRouteModel;
}

function getCompanionRoute() {
 return companionRouteData===state.cards&&companionRouteCardCount===state.cards.length&&companionRouteJournal===state.journal
  ?companionRouteModel:refreshCompanionRoute();
}

function companionRouteTotals(people) {
 return [people.filter(p=>p.gifts.length||p.guides.length||p.trades?.length).length,people.reduce((sum,p)=>sum+p.gifts.length,0),people.filter(p=>p.guides.length).length,
  people.reduce((sum,p)=>sum+p.guides.length,0)];
}

function companionRouteCapsule() {
 const people=refreshCompanionRoute();
 return {version:1,influenceVersion:companionInfluenceVersion,rolePopulation:true,totals:companionRouteTotals(people),scores:Object.fromEntries(people.filter(p=>p.profile?.routeId).map(p=>[p.profile.routeId,p.score]))};
}

const companionHonorCatalog={
 "games": {
  "pokemon": [
   "Sentinelle de la Ligue",
   "Cartographe des Dresseurs",
   "Gardien de la Haute Ligue",
   "Émissaire des Arènes"
  ],
  "one piece card game": [
   "Amiral des Routes Perdues",
   "Navigateur du Nouveau Monde",
   "Capitaine du Dernier Cap",
   "Gardien du Log Pose"
  ],
  "star wars unlimited": [
   "Éclaireur de la Bordure",
   "Officier de l’Alliance",
   "Veilleur de l’Hyperespace",
   "Ambassadeur de la Bordure Extérieure"
  ],
  "magic the gathering": [
   "Archiviste des Plans",
   "Veilleur de la Toile",
   "Cartographe des Portails",
   "Arpenteur des Frontières"
  ],
  "disney lorcana": [
   "Gardien des Encres",
   "Veilleur du Grand Illuminarium",
   "Tisseur d’Illuminations",
   "Messager des Reflets"
  ],
  "yu gi oh": [
   "Gardien des Sceaux",
   "Veilleur du Duel",
   "Émissaire des Tablettes",
   "Scribe des Runes"
  ],
  "digimon card game": [
   "Passeur du Monde Digital",
   "Veilleur des Portails",
   "Archiviste du Réseau",
   "Gardien des Données"
  ],
  "riftbound": [
   "Éclaireur des Failles",
   "Veilleur de Runeterra",
   "Gardien des Runes",
   "Messager de la Faille"
  ],
  "final fantasy trading card game": [
   "Sentinelle des Cristaux",
   "Chantre des Épopées",
   "Veilleur des Invocations",
   "Messager des Cristaux"
  ],
  "world of warcraft tcg": [
   "Veilleur d’Azeroth",
   "Chroniqueur des Royaumes",
   "Gardien des Portails d’Azeroth",
   "Émissaire des Royaumes"
  ],
  "flesh and blood": [
   "Gardien de Rathe",
   "Veilleur des Arènes de Rathe",
   "Héraut de Rathe",
   "Éclaireur de Rathe"
  ]
 },
 "generic": [
  "Cartographe de",
  "Porte-étendard de",
  "Veilleur de",
  "Chroniqueur de",
  "Émissaire de",
  "Sentinelle de"
 ],
 "first": [
  "Allié de l’Expédition",
  "Compagnon des Premiers Pas",
  "Voyageur de la Première Page",
  "Hôte de l’Expédition"
 ],
 "guide": [
  "Aiguilleur du Destin",
  "Passeur de Découvertes",
  "Boussole des Rencontres",
  "Veilleur des Boosters",
  "Éclaireur du Hasard"
 ],
 "dual": [
  "Passeur aux Deux Voies",
  "Compagnon des Deux Routes",
  "Héraut des Croisements",
  "Équipier des Horizons Jumeaux"
 ],
 "loyal": [
  "Gardien des Saisons",
  "Compagnon des Longues Routes",
  "Témoin des Retours",
  "Archiviste des Saisons"
 ],
 "discovery": [
  "Veilleur des Frontières",
  "Éclaireur des Territoires Inconnus",
  "Pionnier des Cartes Blanches",
  "Gardien des Nouveaux Horizons"
 ],
 "versatile": [
  "Cartographe du Multivers",
  "Voyageur des Escales",
  "Passeur des Mondes",
  "Scribe des Horizons Mêlés"
 ],
 "age": [
  "Chasseur des Éditions d’Antan",
  "Gardien des Pages Anciennes",
  "Veilleur des Premiers Tirages",
  "Passeur des Âges"
 ],
 "language": [
  "Passeur des Langues",
  "Archiviste des Alphabets",
  "Émissaire des Voix Lointaines",
  "Interprète des Mondes"
 ],
 "finish": [
  "Gardien des Reflets",
  "Tisseur de Lumière",
  "Veilleur des Finitions",
  "Collectionneur des Éclats"
 ],
 "rarity": [
  "Archiviste des Pièces Singulières",
  "Dépositaire des Raretés",
  "Veilleur des Pièces d’Exception",
  "Passeur des Trouvailles"
 ]
};

function companionTitleCandidate(person) {
 const cards=[...person.gifts,...person.guides,...(person.trades||[])],counts=tcgCounts(cards).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
 const world=counts[0]?.[0],share=cards.length?counts[0]?.[1]/cards.length:0;
 if(!person.gifts.length&&!person.trades?.length&&person.guides.length)return {kind:'guide'};
 if(person.gifts.length>=2&&person.guides.length>=2)return {kind:'dual'};
 if(world&&cards.length>=3&&share>=.66)return {kind:'games',world};
 if(person.months>=4)return {kind:'loyal'};
 if(person.discovery>=7)return {kind:'discovery'};
 if(person.dimensions[2].size>=3)return {kind:'language'};
 if(person.dimensions[0].size>=4)return {kind:'versatile'};
 if(cards.filter(card=>validYear(card.year)&&Number(card.year)<2005).length>=2)return {kind:'age'};
 if(cards.filter(card=>['holo','shine'].includes(atlasFinish(card.type))).length>=3)return {kind:'finish'};
 if(person.gifts.filter(card=>rarityWeight(card.rarity)>=4).length>=2)return {kind:'rarity'};
 return {kind:'first'};
}

function syncCompanionRouteTitles(people) {
 const owner=state.companions;
 const migrating=owner.routeTitlesVersion!==1;
 const occupied=new Set(people.map(person=>companionTitleHistory(person.profile).at(-1)?.label).filter(Boolean));
 const now=new Date().toISOString();
 for(const person of people){
  const profile=person.profile;
  if(!profile)continue;
  profile.routeId??=globalThis.crypto?.randomUUID?.()||`companion-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const history=companionTitleHistory(profile),active=history.at(-1),{kind,world}=companionTitleCandidate(person);
  const family=kind==='games'?kind+':'+tcgCanonical(world):kind;
  if(active&&(active.family===family||kind==='first'||Date.now()-Date.parse(active.at)<86400000))continue;
  const catalog=companionHonorCatalog;
  const worldKey=kind==='games'?Object.keys(catalog.games).find(name=>tcgCanonical(name)===tcgCanonical(world)):null;
  const choices=kind==='games'?(catalog.games[worldKey]||catalog.generic.map(prefix=>prefix+' '+world)):catalog[kind];
  const hash=[...person.key].reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,0)%choices.length;
  const preferred=choices.slice(hash).concat(choices.slice(0,hash));
  const label=preferred.find(name=>!occupied.has(name))||preferred[0];
  occupied.add(label);
  profile.routeTitles=[...history,{id:family+':'+choices.indexOf(label),family,label,at:now}];
  if(!migrating)companionTitleFlashes.add(person.key);
 }
 owner.routeTitlesVersion=1;
}
