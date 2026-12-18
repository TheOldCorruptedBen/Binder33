const renownVersion=1;
const renownPillars=[
 {label:'Richesse',cap:30,knee:55},
 {label:'Découverte',cap:30,knee:25},
 {label:'Diversité',cap:20,knee:18},
 {label:'Volume',cap:15,knee:18},
 {label:'Fidélité',cap:5,knee:6}
];
const renownFeatures=[
 {label:'TCG',weight:10},
 {label:'Langue',weight:8},
 {label:'Rareté',weight:5},
 {label:'Type',weight:4},
 {label:'Couleur',weight:3},
 {label:'Set',weight:2}
];
const renownEligible=card=>personalOrigins.includes(card.origin)&&!!norm(card.shop);
const renownRound=value=>Math.round((value+Number.EPSILON)*100)/100;
const renownFrench=statsDisplayNumber(2);

function renownScore(raw){
 const points=renownPillars.map(({cap,knee},i)=>cap*raw[i]/(knee+raw[i]));
 return {points,score:renownRound(points.reduce((sum,n)=>sum+n,0))};
}

function renownCharacteristics(card){
 const tcg=card.tcg&&tcgCanonical(card.tcg);
 const family=card.set&&setFamilyFor(card.tcg,card.set);
 const one=(key,label)=>key?[[key,label]]:[];
 return [one(tcg,tcg&&tcgLabel(tcg,card.tcg)),one(norm(card.lang),card.lang),
  card.rarity?one(rarityKey(card.rarity),rarityLabel(rarityKey(card.rarity))):[],
  one(norm(card.type),card.type),cardColors(card).map(name=>[norm(name),name]),
  card.set?one(setGroupKey(card.tcg,card.set),family?.name||card.set):[]];
}

function renownHistory(){
 const journal=state.journal?.entries||[],live=new Map(state.cards.map(card=>[String(card.id),card]));
 const entries=[],ids=new Set(),dates=new Map();
 let complete=true;
 for(const event of journal){
  if(event.kind!=='acquisitions')continue;
  if(!prestigeValidDate(event.day)||event.day.length!==10||!Array.isArray(event.cards)){
   complete=false;
   continue;
  }
  for(const record of event.cards){
   const matches=record.id==null?state.cards.filter(card=>
    norm(card.name)===norm(record.name)&&norm(card.ref)===norm(record.ref)&&
    tcgCanonical(card.tcg)===tcgCanonical(record.tcg)&&
    setGroupKey(card.tcg,card.set)===setGroupKey(record.tcg,record.set)&&
    norm(card.lang)===norm(resolveReference('lang',record.lang))&&
    norm(card.type)===norm(resolveReference('type',record.type))):[];
   const id=record.id==null?(matches.length===1?String(matches[0].id):null):String(record.id);
   if(id!==null&&ids.has(id)){complete=false;continue;}
   if(id!==null)ids.add(id);
   const current=live.get(id);
   const historical={...current,...record};
   // Journal records did not always retain every characteristic. The linked
   // card supplies missing fields, but a missing card cannot prove them.
   const available=['tcg','lang','rarity','type','colors','set'].map(field=>
    field==='colors'?Array.isArray(record.colors)||!!current:Object.hasOwn(record,field)||!!current);
   historical.lang=resolveReference('lang',historical.lang);
   historical.type=resolveReference('type',historical.type);
   historical.set=resolveSetName(historical.tcg,historical.set);
   historical.rarity=resolveReference('rarity',historical.rarity);
   const shop=Object.hasOwn(record,'shop')?(renownEligible(historical)?norm(historical.shop):''):
    current&&renownEligible(current)&&(!record.origin||personalOrigins.includes(record.origin))?norm(current.shop):'';
   const entry={id,record,current,shop,date:event.day,time:Date.parse(record.at),available,features:renownCharacteristics(historical)};
   entries.push(entry);
   if(current)dates.set(id,entry);
  }
 }
 const foundation=journal.find(event=>event.kind==='foundation');
 const undated=state.cards.filter(card=>!dates.has(String(card.id)));
 return {entries,dates,undated,complete,foundation};
}

function renownDiscoveries(history,entries=history.entries){
 const seen=renownFeatures.map(()=>new Set()),discoveries=new Map();
 if(!history.complete||history.undated.length!==(history.foundation?.count??-1))return discoveries;
 for(const card of history.undated){
  renownCharacteristics(card).forEach((values,i)=>values.forEach(([key])=>seen[i].add(key)));
 }
 const uncertain=renownFeatures.map(()=>false);
 const locations=new Map(state.cards.map((card,index)=>[String(card.id),binderSlot(index+1)]));
 const time=entry=>statsDocumentedTime(entry.record.at,entry.date);
 const location=entry=>locations.get(entry.id);
 const ordered=statsSortAcquisitions(entries,time,location);
 const sameMoment=(first,next)=>first.date===next.date&&
  (!Number.isFinite(first.time)||!Number.isFinite(next.time)||first.time===next.time)&&
  (!location(first)||!location(next));
 for(let i=0;i<ordered.length;){
  const first=ordered[i],claims=renownFeatures.map(()=>new Map());
  do{
   const entry=ordered[i++];
   for(const [category,values] of entry.features.entries()){
    if(!entry.available[category])uncertain[category]=true;
    for(const [key,label] of values){
     if(seen[category].has(key))continue;
     const group=claims[category];
     if(!group.has(key))group.set(key,[]);
     group.get(key).push({entry,label});
    }
   }
  }while(i<ordered.length&&sameMoment(first,ordered[i]));
  for(const [category,group] of claims.entries()){
   for(const [key,contenders] of group){
    seen[category].add(key);
    if(uncertain[category]||contenders.length!==1)continue;
    const [{entry,label}]=contenders;
    if(!entry.shop)continue;
    if(!discoveries.has(entry.shop))discoveries.set(entry.shop,[]);
    discoveries.get(entry.shop).push({category,label,date:entry.date,card:entry.current,record:entry.record});
   }
  }
 }
 return discoveries;
}

function renownShops(cards,history,discoveries,values,registered=[]){
 const rows=new Map(shopRows(cards).filter(row=>norm(row.name)).map(row=>[norm(row.name),row]));
 for(const name of registered){
  const key=norm(name);
  if(key&&!rows.has(key))rows.set(key,{name,cards:[]});
 }
 return [...rows].map(([key,row])=>{
  const dimensions=renownFeatures.map(()=>new Set()),months=new Set();
  for(const card of row.cards){
   renownCharacteristics(card).forEach((values,i)=>values.forEach(([value])=>dimensions[i].add(value)));
   const entry=history.dates.get(String(card.id));
   if(entry)months.add(entry.date.slice(0,7));
  }
  // Five dimensions count towards diversity. Colours contribute to discoveries.
  const diversity=dimensions.reduce((n,set,i)=>n+(i===4?0:set.size),0);
  const wealth=row.cards.reduce((sum,card)=>sum+values.get(card.id),0);
  const footprint=discoveries.get(key)||[];
  const discovery=footprint.reduce((sum,{category})=>sum+renownFeatures[category].weight,0);
  const raw=[wealth,discovery,diversity,row.cards.length,months.size];
  return {...row,key,raw,footprint,worlds:dimensions[0].size,sets:dimensions[5].size,...renownScore(raw)};
 });
}

function renownAtSeal(capsule,history){
 const cut=Date.parse(capsule.at);
 if(!Number.isFinite(cut))return null;
 const day=journalDay(new Date(cut)),entries=[];
 for(const entry of history.entries){
  if(!Number.isFinite(entry.time)&&entry.date===day)return null;
  if(Number.isFinite(entry.time)?entry.time<=cut:entry.date<day)entries.push(entry);
 }
 return entries;
}

function renownSealedPrestige(capsule,cards){
 const sealed=capsule.prestige;
 if(!Number.isFinite(sealed?.total)||!Number.isInteger(sealed.scale)||sealed.scale<1||
  sealed.scale>prestigeScaleVersion||sealed.count!==cards.length)return null;
 const universal=sealed.scale>=prestigeUniversalScale;
 const rarities=sealed.rarityFactors;
 if(!universal&&sealed.scale>=prestigeGroupedRarityScale&&(!rarities||cards.some(card=>{
  const factor=Object.hasOwn(rarities,card.rarity)&&rarities[card.rarity];
  return !Array.isArray(factor)||!Number.isFinite(factor[0])||factor[0]<=0||typeof factor[1]!=='string';
 })))return null;
 const equal=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-6;
 const options=[];
 for(const edition of new Set(universal?[sealed.scale]:[sealed.scale,1])){
  const detail=universal?null:archivedPrestigeDetailsFor(cards,sealed.scale,edition,rarities);
  const values=new Map(cards.map(card=>[card.id,universal?
   (Object.hasOwn(sealed.cardValues||{},card.id)?sealed.cardValues[card.id]:undefined):detail(card).total]));
  if([...values.values()].some(value=>!Number.isFinite(value)||value<0))continue;
  if(!equal([...values.values()].reduce((sum,n)=>sum+n,0),sealed.total))continue;
  if(sealed.jewel&&!equal(values.get(sealed.jewel.id),sealed.jewel.value))continue;
  const byWorld=new Map();
  for(const card of cards){
   const key=tcgCanonical(card.tcg);
   if(key)byWorld.set(key,(byWorld.get(key)||0)+values.get(card.id));
  }
  if(Array.isArray(sealed.tcgs)&&(byWorld.size!==sealed.tcgs.length||
    sealed.tcgs.some(([label,value])=>!equal(byWorld.get(tcgCanonical(label)),value))))continue;
  options.push(values);
 }
 const [result]=options;
 return result&&options.every(values=>cards.every(card=>equal(values.get(card.id),result.get(card.id))))?result:null;
}

const renownTreasureGoal=20;
const renownTitleCatalogue=[
 {id:'route',label:'Comptoir des Longues Routes',earned:shop=>shop.raw[4]>=6&&shop.cards.length>=12},
 {id:'crossing',label:'Carrefour des Mondes',earned:shop=>shop.worlds>=5&&shop.sets>=10},
 {id:'atlas',label:'Éclaireur des Comptoirs',earned:shop=>shop.footprint.length>=9&&shop.raw[1]>=25},
 {id:'treasure',label:'Écrin des Trésors',earned:(shop,values)=>shop.cards.some(card=>values.get(card.id)>=renownTreasureGoal)},
 {id:'craft',label:'Maison de Tradition',earned:shop=>shop.worlds===1&&shop.cards.length>=9&&shop.sets>=4},
 {id:'counter',label:'Comptoir de l’Expédition',earned:shop=>shop.cards.length>=4},
 {id:'sign',label:'Enseigne de l’Horizon',earned:shop=>shop.cards.length>0}
];

function renownTitleHistory(key){
 const log=state.renownTitles?.['shop:'+key];
 return Array.isArray(log)?log.filter(row=>row&&typeof row.label==='string'&&typeof row.id==='string'&&Number.isFinite(Date.parse(row.at))):[];
}

function renownSyncTitles(shops,values,treasureCrossed=false){
 for(const shop of shops){
  const history=renownTitleHistory(shop.key);
  const hadTreasure=history.some(row=>row.id==='treasure');
  const selected=renownTitleCatalogue.find(title=>title.id==='treasure'
   ? hadTreasure||treasureCrossed&&title.earned(shop,values)
   : title.earned(shop,values));
  if(!selected||history.at(-1)?.id===selected.id||selected.id==='treasure'&&hadTreasure)continue;
  if(!state.renownTitles||typeof state.renownTitles!=='object'||Array.isArray(state.renownTitles))state.renownTitles={};
  state.renownTitles['shop:'+shop.key]=[...history,{id:selected.id,label:selected.label,at:new Date().toISOString()}];
 }
}

function renownScoresAfterRenames(scores,cutoff){
 if(!scores||!Number.isFinite(cutoff)||!Array.isArray(state.renownRenames))return scores;
 const changes=state.renownRenames.filter(change=>change&&Number.isFinite(change.at)&&change.at>cutoff);
 if(!changes.length)return scores;
 const mapped=Object.create(null);
 for(const [key,score] of Object.entries(scores)){
  let name=key.slice(5);
  for(const change of changes)if(change.from===name)name=change.to;
  const target='shop:'+name;
  // A merged score requires the underlying cards and cannot be added.
  mapped[target]=Object.hasOwn(mapped,target)?null:score;
 }
 return mapped;
}

function renownRenameShop(from,to){
 const key=norm(from),next=norm(to);
 for(const event of state.journal?.entries||[]){
  if(event.kind!=='acquisitions')continue;
  for(const record of event.cards||[])if(norm(record.shop)===key)record.shop=to;
 }
 if(key===next)return;
 if(!Array.isArray(state.renownRenames))state.renownRenames=[];
 state.renownRenames.push({from:key,to:next,at:Date.now()});
 const history=[...renownTitleHistory(key),...renownTitleHistory(next)].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
 if(history.length)state.renownTitles['shop:'+next]=history.filter((row,i)=>!i||row.id!==history[i-1].id);
 if(state.renownTitles)delete state.renownTitles['shop:'+key];
 if(state.renownRegistered){
  const known=[state.renownRegistered['shop:'+key],state.renownRegistered['shop:'+next]].filter(Number.isFinite);
  if(known.length)state.renownRegistered['shop:'+next]=Math.min(...known);
  delete state.renownRegistered['shop:'+key];
 }
}
