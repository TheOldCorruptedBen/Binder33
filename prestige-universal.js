'use strict';

const prestigeMinimumRepeatPercent=90;

let prestigeUniversalIndex;
let prestigeChronologyIndex;
let prestigeHistoryRevision=0;
let prestigeUniversalDetails;

// Store a compact fingerprint on historical entries. The source includes the
// stable pair identities and the coefficients, independently of display names.
function prestigeBasisFingerprint(value){
 let hash=0xcbf29ce484222325n;
 for(let i=0;i<value.length;i++){
  hash=BigInt.asUintN(64,(hash^BigInt(value.charCodeAt(i)))*0x100000001b3n);
 }
 return 'universal:'+hash.toString(16).padStart(16,'0');
}

function prestigeUniversalPolicy(){
 const revision=prestigeReferenceRevision, registry=state.prestigeReferences;
 if(prestigeUniversalIndex?.binder===state&&prestigeUniversalIndex.revision===revision&&
    prestigeUniversalIndex.registry===registry)return prestigeUniversalIndex;
 const basis=[], tables={};
 for(const kind of prestigeReferenceKinds){
  const section=registry?.[kind], names=new Map((section?.natives||[]).map(row=>[row.label,row.id]));
  const factors=new Map();
  for(const row of section?.associations||[]){
   if(row.tier===null)continue;
   const key=prestigeReferenceKey(row.universeId,row.nativeId);
   const value=prestigeReferenceTiers[kind][row.tier-1].value;
   factors.set(key,value);
   basis.push(JSON.stringify([kind,key,value]));
  }
  tables[kind]={names,factors};
 }
 return prestigeUniversalIndex={binder:state,revision,registry,tables,
  basis:prestigeBasisFingerprint([prestigeMinimumRepeatPercent,...basis.sort()].join('\n'))};
}

function prestigeCalibrationFactor(policy,kind,universe,label){
 const {names,factors}=policy.tables[kind];
 return factors.get(prestigeReferenceKey(universe,names.get(label)));
}

function prestigeUniversalRepetitions(){
 const cards=state.cards, entries=state.journal?.entries||[];
 const archives=state.capsules?.[journalUndatedPeriod]?.discoveries;
 const rules=JSON.stringify([state.tcgIdentities,state.setRegistry,state.setFamilies]);
 const saved=prestigeChronologyIndex;
 if(saved?.binder===state&&saved.collection===cards&&saved.rules===rules&&saved.entries===entries&&
    saved.archives===archives&&saved.revision===prestigeHistoryRevision&&saved.rows.length===cards.length&&cards.every((card,i)=>{
     const row=saved.rows[i];
     return card===row[0]&&card.id===row[1]&&card.tcg===row[2]&&card.set===row[3]&&card.ref===row[4]&&
      card.acquisitionDate===row[5]&&card.integrityUnavailable?.includes('acquisitionDate')===row[6];
    }))return saved.factors;
 const archiveCards=archives?.sealed===true?archives.cards:null;
 const ids=new Set((archiveCards||[]).map(card=>String(card.id)));
 const acquisitions=statsAcquisitionRows(entries,cards,ids);
 const order=binderAcquisitionChronology({acquisitions,archives:{cards:archiveCards}});
 const factors=new WeakMap(),counts=new Map(),editions=new Map();
 for(const {card} of order){
  const world=tcgCanonical(card.tcg), ref=norm(card.ref);
  if(!world||!ref||!norm(card.set))continue;
  const label=JSON.stringify([world,card.set]);
  if(!editions.has(label))editions.set(label,setGroupKey(card.tcg,card.set));
  const key=JSON.stringify([world,editions.get(label),ref]);
  const prior=counts.get(key)||0;
  factors.set(card,Math.max(prestigeMinimumRepeatPercent,100-prior)/100);
  counts.set(key,prior+1);
 }
 prestigeChronologyIndex={binder:state,collection:cards,rules,entries,archives,revision:prestigeHistoryRevision,
  rows:cards.map(card=>[card,card.id,card.tcg,card.set,card.ref,card.acquisitionDate,card.integrityUnavailable?.includes('acquisitionDate')]),factors};
 return factors;
}

function prestigeCurrentDetails(){
 const repetition=prestigeUniversalRepetitions();
 const policy=prestigeUniversalPolicy();
 const languageRules=JSON.stringify([state.prestigeNames?.lang,state.referenceAliases?.lang]);
 if(prestigeUniversalDetails?.binder!==state||prestigeUniversalDetails.languageRules!==languageRules){
  prestigeUniversalDetails={binder:state,languageRules,values:new WeakMap()};
 }
 const memo=prestigeUniversalDetails.values;
 return card=>{
  const universe=tcgCanonical(card.tcg);
  const rare=prestigeCalibrationFactor(policy,'rarity',universe,card.rarity);
  const finish=prestigeCalibrationFactor(policy,'type',universe,card.type);
  const reference=card.prestigeReference||prestigeFallback;
  const factor=repetition.get(card)??1;
  const edition=card.firstEdition===true?1.25:1;
  const format=card.oversize===true?2.5:1;
  const original=memo.get(card);
  if(original&&original.rare===rare&&original.finish===finish&&original.reference===reference&&
     original.factor===factor&&original.edition===edition&&original.format===format&&original.year===card.year&&
     original.month===card.month&&original.lang===card.lang&&original.condition===cardCondition(card))return original.detail;
  const rarity=rare??1,type=finish??1;
  const language=prestigeLanguages[prestigeToken('lang',card.lang,prestigeLanguages,norm)]??1;
  const age=prestigeAge(card,reference),condition=prestigeConditionFactor(card,reference);
  const detail={rarity,type,language,age,condition,format,reference,edition,repetition:factor,
   rarityPending:rare===undefined,typePending:finish===undefined,provisional:rare===undefined||finish===undefined,
   total:rarity*type*language*age*edition*factor*condition*format};
  memo.set(card,{rare,finish,reference,factor,edition,format,year:card.year,month:card.month,lang:card.lang,condition:cardCondition(card),detail});
  return detail;
 };
}

function prestigeCalibrationImpact(kind,universeId,nativeId,tier){
 const section=state.prestigeReferences[kind];
 const label=section.natives.find(row=>row.id===nativeId)?.label;
 const detail=prestigeDetailsFor();
 const replacement=tier===null?1:prestigeReferenceTiers[kind][tier-1].value;
 let before=0,after=0,count=0;
 for(const card of state.cards){
  const row=detail(card);
  before+=row.total;
  if(card[kind]===label&&tcgCanonical(card.tcg)===universeId){
   const rarity=kind==='rarity'?replacement:row.rarity;
   const type=kind==='type'?replacement:row.type;
   after+=rarity*type*row.language*row.age*row.edition*row.repetition*row.condition*row.format;
   count++;
  }else after+=row.total;
 }
 return {before,after,count};
}

function prestigeRefreshOpenCapsule(){
 const month=journalDay().slice(0,7), capsule=state.capsules?.[month];
 if(!capsule||capsule.discoveries?.sealed)return;
 const detail=prestigeDetailsFor(), value=card=>detail(card).total;
 const snapshot={...capsule,prestige:{...prestigeSnapshot(state.cards),monthlyJewel:prestigeMonthlyJewel(month)}};
 const discovery=capsule.discoveries;
 if(discovery){
  const current=new Map(state.cards.map(card=>[String(card.id),card]));
  const basis=prestigeUniversalPolicy().basis;
  const cards=discovery.cards.map(entry=>{
   const card=current.get(String(entry.id));
   if(!card||entry.prestigeSource!=='live')return entry;
   const valuation=detail(card);
   return {...entry,prestige:valuation.total,scale:prestigeScaleVersion,rarityBasis:basis,provisional:valuation.provisional};
  });
  snapshot.discoveries={...discovery,cards,summary:{...discovery.summary,prestige:journalDiscoveryPrestige(cards)}};
 }
 if(capsule.companionsRoute){
  const people=companionRouteRows();
  snapshot.companionsRoute={...capsule.companionsRoute,scores:Object.fromEntries(
   people.filter(person=>person.profile?.routeId).map(person=>[person.profile.routeId,person.score]))};
 }
 if(capsule.chronicles){
  const {shops}=chronicleCurrent();
  snapshot.chronicles={...capsule.chronicles,renown:Object.fromEntries(shops.map(shop=>['shop:'+shop.key,shop.score]))};
 }
 if(capsule.artisans){
  const totals=new Map();
  for(const card of state.cards)for(const publisher of cardPublishers(card)){
   const key='guild:'+norm(publisher);
   totals.set(key,(totals.get(key)||0)+value(card));
  }
  snapshot.artisans={...capsule.artisans,profiles:Object.fromEntries(Object.entries(capsule.artisans.profiles).map(([key,row])=>
   [key,totals.has(key)?{...row,prestige:totals.get(key)}:row]))};
 }
 state.capsules={...state.capsules,[month]:snapshot};
}
