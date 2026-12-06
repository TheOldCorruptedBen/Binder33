const progressionNoticeStorage='binder33-pending-progression-notices';
let progressionBaseline=null;
let progressionBatch=null;

function startProgressionTracking() {
 progressionBatch=null;
 progressionBaseline=state.rpg?.awake?rpgMetrics():false;
}

function savedProgression(quiet=false) {
 if(!progressionBaseline){
  if(progressionBaseline===false && state.rpg?.awake)startProgressionTracking();
  return;
 }
 const current=rpgMetrics(),previous=progressionBaseline;
 progressionBaseline=current;
 if(quiet)return;
 if(!progressionBatch){
  const batch={previous,current};
  progressionBatch=batch;
  queueMicrotask(()=>{
   if(progressionBatch!==batch)return;
   progressionBatch=null;
   const notices=progressionNotices(batch.previous,batch.current);
   if(!notices.length)return;
   savePendingProgression([...pendingProgression(),...notices]);
   achievementQueue.push(...notices);
   showAchievementToast();
  });
 }else progressionBatch.current=current;
}

function progressionNotices(previous,current) {
 const changes=[['player',previous.level,current.level],...rpgCharacteristics.map(({name},i)=>[name,previous.stats[i],current.stats[i]])];
 return changes.filter(([,from,to])=>to>from)
  .map(([progression,from,to])=>({id:'progression:'+crypto.randomUUID(),progression,from,to}));
}

function pendingProgression() {
 try {
  const events=JSON.parse(sessionStorage.getItem(progressionNoticeStorage));
  return Array.isArray(events)?events.filter(event=>event?.id?.startsWith('progression:')&&
   (event.progression==='player'||Object.hasOwn(rpgStatIcons,event.progression))&&
   Number.isInteger(event.from)&&Number.isInteger(event.to)&&event.to>event.from):[];
 }catch{return []}
}

function savePendingProgression(events) {
 try{sessionStorage.setItem(progressionNoticeStorage,JSON.stringify(events))}catch{}
}

function restoreProgressionNotices() {
 const queued=new Set(achievementQueue.map(notice=>notice.id));
 achievementQueue.push(...pendingProgression().filter(notice=>!queued.has(notice.id)));
}

function resetProgressionForImport() {
 progressionBaseline=progressionBatch=null;
 savePendingProgression([]);
 for(let i=achievementQueue.length-1;i>=0;i--){
  if(achievementQueue[i].progression)achievementQueue.splice(i,1);
 }
 document.querySelector('.b33-progression-notice')?.remove();
}

function progressionNoticeContent(el,event) {
 const player=event.progression==='player';
 const icon=player?'<path d="m3 13 9-9 9 9M6 17l6-6 6 6M9 21l3-3 3 3"/>':rpgStatIcons[event.progression];
 const level=n=>String(n).padStart(2,'0');
 el.classList.add('b33-progression-notice',player?'is-player-level':'is-characteristic-level');
 el.innerHTML=`
  <div class="b33-notice-stage" aria-hidden="true">
   <svg class="b33-progression-icon b33-notice-medal" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>
  </div>
  <div class="b33-notice-copy" role="status">
   <small>Système · ${player?'SYS://LEVEL_UP':'SYS://STAT_UP'}</small>
   <strong>${player?'NIVEAU SUPÉRIEUR':'CARACTÉRISTIQUE AMÉLIORÉE'}</strong>
   ${player?'':'<span>'+esc(event.progression)+'</span>'}
   <span class="b33-progression-level">${level(event.from)} → ${level(event.to)}</span>
   ${player?'<span>Votre progression a été enregistrée.</span>':''}
  </div>
  <button type="button" class="b33-notice-dismiss" aria-label="Fermer la notification de progression"><span aria-hidden="true">×</span></button>`;
}
