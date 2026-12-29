'use strict';

const binderRoutes = new Map([
 ['#/collection',{page:'collection'}],
 ['#/statistiques',{page:'stats',stats:''}],
 ['#/statistiques/mondes',{page:'stats',stats:'worlds'}],
 ['#/statistiques/compagnons',{page:'stats',stats:'companions'}],
 ['#/statistiques/tresors',{page:'stats',stats:'treasures'}],
 ['#/statistiques/tresors/constellations',{page:'stats',stats:'constellations'}],
 ['#/statistiques/artisans',{page:'stats',stats:'artisans'}],
 ['#/statistiques/echos-du-temps',{page:'stats',stats:'time'}],
 ['#/statistiques/chroniques',{page:'stats',stats:'chronicles'}],
 ['#/statistiques/carte-des-echoppes',{page:'shop-map'}],
 ['#/salle33',{page:'stats',stats:'knowledge'}],
 ['#/journal',{page:'journal',journal:'home'}],
 ['#/journal/chroniques',{page:'journal',journal:'chronicles'}],
 ['#/journal/explorations',{page:'journal',journal:'travel'}],
 ['#/journal/empreintes-du-temps',{page:'journal',journal:'time'}],
 ['#/journal/heritage',{page:'journal',journal:'heritage'}],
 ['#/exploits',{page:'achievements'}],
 ['#/joueur',{page:'player'}],
 ['#/joueur/aventures',{page:'ascension-register'}],
 ['#/joueur/maitrise',{page:'mastery-adventure'}],
 ['#/joueur/jeux',{page:'passage'}],
 ['#/joueur/jeux/comptoirs',{page:'passage-trade'}],
 ['#/joueur/jeux/comptoirs/preparer',{page:'passage-trade-select'}],
 ['#/joueur/jeux/archives',{page:'passage-archives'}],
 ['#/joueur/jeux/archives/preparer',{page:'passage-archives-select'}],
 ['#/joueur/jeux/dossier',{page:'passage-dossier'}],
 ['#/joueur/jeux/dossier/preparer',{page:'passage-dossier-select'}],
 ['#/joueur/jeux/table',{page:'passage-table'}],
 ['#/joueur/jeux/table/preparer',{page:'passage-table-select'}],
 ['#/joueur/jeux/sentiers',{page:'passage-sentiers'}],
 ['#/joueur/jeux/sentiers/preparer',{page:'passage-sentiers-select'}],
 ['#/parametres',{page:'settings'}]
]);
const binderRouteAlias = new Map([['#/statistiques/savoir','#/salle33']]);
const binderRoutePaths = new Map([...binderRoutes].map(([path,route])=>[[
 route.page,route.stats??route.journal??''
].join(':'),path]));
const binderReadingTracks = [
 '.atlas-histogram-columns','.atlas-miniatures','.echo-histogram','.chronicle-heat-scroll',
 '[data-podium-carousel]','[data-time-track]','.viz-history-track'
].join(',');
const binderReadingHistory = new Map();
const binderReloadPosition = 'binder33-reload-position';
let binderRouteEntry, binderRouteRevision=0, binderRouteApplying=false, binderRouteReturn, binderRouteReplace;

function binderDocumentScroller(){
 return document.scrollingElement||document.documentElement;
}

function binderCurrentPath(){
 const section=page==='stats'?statsSection:page==='journal'?journalSection:'';
 return binderRoutePaths.get(page+':'+section);
}

function binderRequestedPath(){
 const path=binderRouteAlias.get(location.hash)||location.hash;
 if((path==='#/joueur'||path==='#/joueur/aventures'||path==='#/joueur/maitrise'||path.startsWith('#/joueur/jeux'))&&!state.rpg?.awake)return '#/collection';
 return binderRoutes.has(path)?path:'#/collection';
}

function binderTemporalRouteKey(){
 return statsTemporalSelection.mode+'|'+statsTemporalSelection.month;
}

function binderCaptureReading(){
 if(!binderRouteEntry||binderRouteApplying)return;
 const route=binderRoutes.get(binderRouteEntry.path);
 const reading={
  top:binderDocumentScroller().scrollTop,revision:binderRouteRevision,period:binderTemporalRouteKey()
 };
 if(route.page==='collection'){
  reading.collection={filters:{...filters},query,sort,currentPage};
  reading.scope=atlasCollectionScope;
  reading.returns={atlasReturn,companionReturn,echoReturn,treasureReturn,artisanCollectionReturn,chronicleReturn};
 }
 if(route.page==='shop-map')reading.mapRegion=shopMapRegion;
 if(route.page==='journal')journalCaptureFolds(document.getElementById('view'));
 if(route.page==='stats'||route.page==='journal'){
  reading.tracks=[...document.getElementById('view').querySelectorAll(binderReadingTracks)].map(element=>element.scrollLeft);
 }
 // Reinsert to bound retention by recent use, including scoped Collection views.
 binderReadingHistory.delete(binderRouteEntry.id);
 binderReadingHistory.set(binderRouteEntry.id,reading);
 if(binderReadingHistory.size>32)binderReadingHistory.delete(binderReadingHistory.keys().next().value);
}

function binderRestoreReading(reading){
 binderDocumentScroller().scrollTop=reading?.top||0;
 if(reading?.period!==binderTemporalRouteKey()||reading?.revision!==binderRouteRevision)return;
 if(reading.tracks)document.getElementById('view').querySelectorAll(binderReadingTracks).forEach((element,index)=>{
  if(reading.tracks[index])element.scrollLeft=reading.tracks[index];
 });
}

function binderWriteRoute(path,mode,entry){
 const url=new URL(location.href);
 url.hash=path;
 history[mode+'State']({...history.state,binder:entry},'',url);
 binderRouteEntry=entry;
}

function binderCommitRoute(){
 if(!binderRouteEntry||binderRouteApplying)return;
 const path=binderCurrentPath();
 if(!path||path===binderRouteEntry.path)return;
 const prior=binderRouteEntry;
 if(binderRoutes.get(prior.path).page!=='collection')binderCaptureReading();
 const replace=binderRouteReplace===path;
 binderRouteReplace=null;
 binderWriteRoute(path,replace?'replace':'push',{path,id:crypto.randomUUID(),previous:replace?prior.previous:prior.path});
 binderDocumentScroller().scrollTop=0;
}

function binderApplyRoute(route,reading){
 if(route.page!=='collection'&&questSearchRequest())activeQuestAction=null;
 if(route.page==='collection'&&reading?.collection){
  atlasRestoreCollectionPreferences();
  ({filters,query,sort,currentPage}=structuredClone(reading.collection));
  if(reading.scope&&!questSearchRequest()&&reading.revision===binderRouteRevision&&reading.period===binderTemporalRouteKey()){
   atlasCollectionScope=reading.scope;
   ({atlasReturn,companionReturn,echoReturn,treasureReturn,artisanCollectionReturn,chronicleReturn}=reading.returns);
  }else if(reading.scope){
   const original=Object.values(reading.returns).find(value=>value?.preferences)?.preferences;
   if(original)({filters,query,sort,currentPage}=structuredClone(original));
  }
 }
 if(route.page==='stats'&&page==='stats'&&statsVisit&&!rpgSanctionActive('stats')){
  showStatsSection(route.stats);
  return;
 }
 if(route.page==='stats'){
  resetStatsHomeVisit();
  statsSection=route.stats;
  statsHomeScroll=0;
 }
 if(route.page==='journal'){
  journalSection=route.journal;
  journalHomeScroll=0;
 }
 if(route.page==='shop-map')shopMapRegion=reading?.revision===binderRouteRevision&&reading.period===binderTemporalRouteKey()?reading.mapRegion:null;
 page=route.page;
 render();
}

function binderNavigateFromURL(){
 if(!binderRouteEntry)return;
 const path=binderRequestedPath(),stored=history.state?.binder;
 if(stored?.id===binderRouteEntry.id&&location.hash===binderRouteEntry.path)return;
 cancelBinderDestinationPresentation();
 binderCaptureReading();
 const pending=binderRouteReturn;
 binderRouteReturn=null;
 const entry=stored?.path===path?stored:{path,id:crypto.randomUUID()};
 if(stored?.path===path&&location.hash===path)binderRouteEntry=stored;
 else binderWriteRoute(path,'replace',entry);
 const reading=binderReadingHistory.get(entry.id);
 binderRouteApplying=true;
 try{
  if(pending?.path===path)pending.action();
  else{
   binderApplyRoute(binderRoutes.get(path),reading);
   binderRestoreReading(reading);
  }
 }finally{binderRouteApplying=false;}
}

function binderBackTo(path,action){
 if(binderRouteApplying||!binderRouteEntry)return false;
 if(binderRouteEntry.path===path)return true;
 if(binderRouteEntry.previous!==path){
  binderRouteReplace=path;
  return false;
 }
 if(!binderRouteReturn){
  binderCaptureReading();
  binderRouteReturn={path,action};
  history.back();
 }
 return true;
}

function binderStartRoute(){
 history.scrollRestoration='manual';
 const path=binderRequestedPath(),stored=history.state?.binder;
 const entry=stored?.path===path?stored:{path,id:crypto.randomUUID()};
 binderWriteRoute(path,'replace',entry);
 const route=binderRoutes.get(path);
 page=route.page;
 if(route.stats!==undefined)statsSection=route.stats;
 if(route.journal!==undefined)journalSection=route.journal;
 try{
  const position=JSON.parse(sessionStorage.getItem(binderReloadPosition));
  if(position?.id===entry.id&&position.path===path)return position;
 }catch{}
 return null;
}

window.addEventListener('popstate',binderNavigateFromURL);
window.addEventListener('hashchange',binderNavigateFromURL);
document.addEventListener('click',event=>{
 if(binderRouteEntry&&page==='collection'&&event.target instanceof Element&&event.target.closest('nav button,#atlas-collection-back'))binderCaptureReading();
},true);
window.addEventListener('pagehide',()=>{
 if(!binderRouteEntry)return;
 const {id,path}=binderRouteEntry;
 try{sessionStorage.setItem(binderReloadPosition,JSON.stringify({id,path,top:binderDocumentScroller().scrollTop}));}catch{}
});
