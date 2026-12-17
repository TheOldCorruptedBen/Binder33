/* Candidate integration. Activation remains disabled without a verified release epoch. */
const ascensionCore=B33Ascension;
const ascensionModels=B33AscensionModels.models;
let ascensionReleaseEpoch=null,ascensionEventSequence=0,ascensionPrompted=null,ascensionSanctionSignature='';
// Release-specific resource is version pinned by SRI in the final packaging process.
// A missing/unverified timestamp must not invent an activation date.
async function ascensionResolveRelease(){
 if(Number.isFinite(state?.rpg?.ascension?.releaseAt)){ascensionReleaseEpoch=state.rpg.ascension.releaseAt;ascensionJournalInstall();return;}
 try{
  const response=await fetchBinderData('ascension-v3.12.0-release.json');
  if(!response.ok)return;
  const marker=await response.json(),stamp=Date.parse(response.headers.get('Last-Modified')||'');
  if(marker.release!=='3.12.0'||!Number.isFinite(stamp)||stamp>Date.now())return;
  ascensionReleaseEpoch=stamp;ascensionJournalInstall();
 }catch(_){/* Offline: do not infer a production date. */}
}
function ascensionStore(){const r=state?.rpg;if(!r?.awake)return null;if(!r.ascension&&Number.isFinite(ascensionReleaseEpoch))r.ascension=ascensionCore.makeState(ascensionReleaseEpoch);return r.ascension||null;}
function ascensionLegacyDailyExtension(now=Date.now()){const r=state?.rpg,q=r?.quests?.daily,x=r?.dailyExtension;return Boolean(q&&q.kind!=='ascension'&&!q.done&&!q.failed&&x?.period===q.period&&now<x.until);}
function ascensionEnabled(c,now=Date.now()){const a=ascensionStore();return Boolean(a&&now>=ascensionCore.activation(c,a.releaseAt)&&!(c==='daily'&&ascensionLegacyDailyExtension(now)));}
const ascensionRetiredDescription='Cet artefact appartient à un ancien temps. Les lois qui lui donnaient sa force se sont éteintes ; il est conservé dans les Archives, sans possibilité d’utilisation.';
function ascensionArtifactRetired(id,now=Date.now()){if(!['hourglass','seal'].includes(id))return false;const at=state?.rpg?.ascension?.releaseAt??ascensionReleaseEpoch;return Number.isFinite(at)&&Number(now)>=ascensionCore.activation('daily',at)&&!ascensionLegacyDailyExtension(Number(now));}
function ascensionRetirementDay(id,entry,now=Date.now()){if(!ascensionArtifactRetired(id,now))return null;const at=state?.rpg?.ascension?.releaseAt??ascensionReleaseEpoch,day=ascensionCore.calendar(ascensionCore.activation('daily',at)),obtained=Date.parse(entry?.obtainedAt||'');return Number.isFinite(obtained)&&ascensionCore.calendar(obtained)>day?ascensionCore.calendar(obtained):day;}
function ascensionSnapshot(){const avail=state.rpg?.ascension?.availability||{};return {cards:state.cards,explorations:state.explorations||[],journalHistory:state.journal?.entries||[],acquisitions:state.journal?.entries?.filter(e=>e.kind==='acquisitions')||[],acquireAvailable:avail.reserve===true&&avail.day===ascensionCore.day(Date.now()),homeAvailable:avail.home===true&&avail.day===ascensionCore.day(Date.now()),travelAvailable:avail.travel===true&&avail.day===ascensionCore.day(Date.now()),callAvailable:false,adventureActive:['weekly','monthly'].some(c=>{const q=state.rpg?.ascension?.quests?.[c];return q&&!q.done&&q.end>Date.now();})};}
function ascensionReward(q,grade){
 const monthly=q.cadence==='monthly';
 const table=monthly?[
  {family:'title',name:'Gardien des voies'}, {family:'title',name:'Témoin des horizons'}, {family:'title',name:'Veilleur des chroniques'},
  {family:'relic',name:'Fragment de traversée'},{family:'relic',name:'Empreinte de l’Épopée'},{family:'relic',name:'Éclat des Archives'},
  {family:'artifact',id:'knot'}, {family:'artifact',id:'ornament'},
  {family:'favor',name:'Grâce du passage',charges:1,xp:5},{family:'favor',name:'Clarté du chemin',charges:2,xp:3}
 ]:[{family:'title',name:'Sentinelle de l’imprévu'},{family:'title',name:'Témoin de la faille'},{family:'title',name:'Veilleur des signaux'},
 {family:'relic',name:'Sceau d’interférence'},{family:'relic',name:'Trace de déflagration'},{family:'relic',name:'Écho du seuil'},
 {family:'artifact',id:'pass'}, {family:'favor',name:'Accalmie du signal',charges:1,xp:3},{family:'favor',name:'Répit de la brèche',charges:1,xp:4}];
 const r=state.rpg;for(let i=table.length-1;i>=0;i--){const x=table[i];if(x.family==='title'&&r.expeditionTitles?.includes(x.name)||x.family==='artifact'&&artifactDefinition(x.id)?.type!=='stock'&&r.artifacts?.[x.id])table.splice(i,1);}
 const count=monthly&&grade===4?2:1,items=[];for(let i=0;i<count&&table.length;i++){const j=Math.floor(Math.random()*table.length),item=table[j];items.push({...item});for(let k=table.length-1;k>=0;k--)if(table[k].family===item.family)table.splice(k,1);}
 return {items};
}
function ascensionDailyStreak(q,record){if(record.verdict!=='Sublimation')return;const r=state.rpg,d=q.period,p=r.dailyStreak?.lastDay,prev=ascensionCore.shift(d,-1);if(p&&p>d)return;const current=p===d?(r.dailyStreak?.current||1):p===prev?(r.dailyStreak?.current||0)+1:1;r.dailyStreak={lastDay:d,current,best:Math.max(current,r.dailyStreak?.best||0)};}
function ascensionHydrate(q,now=Date.now()){
 if(!q||q.done)return false;let changed=false;
 for(const stage of q.stages||[]){
  if(stage.openedAt===null||stage.completedAt!==null||(!stage.dynamicCandidates?.length&&!stage.dossierSpec)||stage.hydratedAt||stage.hydrateRetry>now)continue;
  const snapshot=ascensionSnapshot();let fresh=null;
  if(stage.dossierSpec){fresh=B33AscensionModels.buildDossier(stage.dossierSpec,snapshot,now,Math.random);if(!fresh&&stage.cases?.length){stage.hydratedAt=now;stage.openedAt=Math.max(stage.openedAt,now);changed=true;continue;}}
  else {const candidates=ascensionModels.filter(m=>stage.dynamicCandidates.includes(m.id));for(const m of candidates){const b=m.build(snapshot,now,Math.random);if(b?.stages?.[0]&&['answer','sequence'].includes(b.stages[0].kind)){fresh=b.stages[0];break;}}}
  if(!fresh&&q.kind!=='ascensionUrgent')fresh={kind:'visit',match:'journal',text:'La transmission prévue est devenue indisponible. Le Système vous invite à consulter le Journal pour poursuivre cette étape.',target:1};
  if(fresh){for(const k of ['answer','options','sequence','target','kind','text','context','cases','match']){if(fresh[k]===undefined)delete stage[k];else stage[k]=fresh[k];}stage.hydratedAt=now;stage.openedAt=Math.max(stage.openedAt,now);delete stage.techUnavailable;delete stage.hydrateRetry;changed=true;}
  else{stage.hydrateRetry=now+15*ascensionCore.MIN;stage.techUnavailable=true;changed=true;}
 }
 return changed;
}
function ascensionCredit(a,records,announce=false){const r=state.rpg;a.applied??={};a.rewards??=[];let changed=false;
 for(const rec of records){if(!rec||a.applied[rec.id])continue;
  // The balance and the ledger share the same Binder snapshot and storage lock.
  if(rec.cadence==='daily'&&rec.verdict==='Sublimation'){const q=a.quests.daily?.id===rec.id?a.quests.daily:a.archive.find(x=>x.id===rec.id);if(q)ascensionDailyStreak(q,rec);const favor=a.rewards.find(x=>x.family==='favor'&&x.charges>0&&x.at<=rec.at);if(favor){favor.charges--;const bonus=favor.xp*ascensionCore.xpFactor(rec.at);rec.xp+=bonus;rec.favorBonus=bonus;if(q)q.xpEarned=rec.xp;}}
  r.bonus=(r.bonus||0)+rec.xp;
  const discovered=[];
  for(const x of rec.reward?.items||[]){if(x.family==='title'){r.expeditionTitles??=[];if(!r.expeditionTitles.includes(x.name))r.expeditionTitles.push(x.name);discovered.push(x.name);}else if(x.family==='artifact'&&artifactDefinition(x.id)){awardArtifact(x.id,'Les Voies de l’Ascension');discovered.push(artifactDefinition(x.id).name);}else if(x.family==='relic'||x.family==='favor'){a.rewards.push({...x,receipt:rec.id,at:rec.at});discovered.push(x.name);}}
  if(discovered.length)rec.discovered=discovered;
  if(rec.effect==='opportunity'){const active=['weekly','monthly'].map(c=>a.quests[c]).find(q=>q&&!q.done&&q.end>rec.at);if(active&&!active.stages.some(x=>x.id==='opportunity:'+rec.id)){active.stages.push({id:'opportunity:'+rec.id,kind:'visit',match:'journal',text:'Une transmission secondaire vient de rejoindre votre aventure. Consultez le Journal si vous souhaitez l’honorer.',required:false,bonusXp:5,gate:rec.at,openedAt:rec.at,completedAt:null,progress:0,target:1,weight:1,seen:[]});}}

  if(discovered.length&&(rec.cadence==='monthly'||rec.cadence==='urgent'))queueMicrotask(()=>{if(state?.rpg?.ascension?.applied?.[rec.id])rpgNotice('Distinction du Système',discovered.join(' · '));});
  if(['weekly','monthly'].includes(rec.cadence)){journalAdd('ascension-adventure',{questId:rec.id,cadence:rec.cadence,title:rec.title,period:rec.period,verdict:rec.verdict,xp:rec.xp,rewards:rec.discovered||[],day:ascensionCore.calendar(rec.at),at:new Date(rec.at).toISOString()});}
  a.applied[rec.id]=true;changed=true;
  if(announce&&!rec.natural&&rec.xp>0)queueMicrotask(()=>{if(state?.rpg?.ascension?.applied?.[rec.id])rpgNotice('Quête accomplie','+'+rec.xp.toLocaleString('fr-FR')+' XP');});
 }return changed;
}
function ascensionMirror(a){const r=state.rpg;let changed=false;r.questArchive??=[];r.quests??={};
 for(const c of ['daily','weekly','monthly']){
  if(!ascensionEnabled(c))continue;
  const old=r.quests[c],q=a.quests[c];
  if(old&&old.kind!=='ascension'){
   if(!old.rewarded){old.failed=true;if(c==='monthly'&&['cycle','expedition'].includes(old.kind))journalAdd('expedition',{title:old.title||'Les Sentiers de l’Expédition',period:old.period,completed:false,steps:old.index,xp:old.xpEarned??(old.stepRewards||0)*50});}
   if(!r.questArchive.some(x=>x.type===c&&x.quest?.period===old.period&&(c!=='daily'||(x.quest?.dailyNumber||1)===(old.dailyNumber||1))))r.questArchive.push({type:c,quest:old,archivedAt:new Date().toISOString()});
   changed=true;
  }
  if(q){q.qs??=[];q.index=q.stages.filter(x=>x.completedAt!==null).length;q.correct=q.index;if(r.quests[c]!==q){r.quests[c]=q;changed=true;}}
  else if(old){delete r.quests[c];changed=true;}
 }
 for(const q of a.archive.slice(a.mirrorCursor||0))if(!r.questArchive.some(x=>x.quest?.id===q.id)){r.questArchive.push({type:q.cadence,quest:{id:q.id,kind:q.kind,cadence:q.cadence,period:q.period,title:q.title,dailyNumber:q.dailyNumber,done:q.done,rewarded:q.rewarded,failed:q.failed,completedAt:q.completedAt,xpEarned:q.xpEarned,verdict:q.verdict,qs:[],index:q.stages.filter(x=>x.completedAt!==null).length,correct:q.stages.filter(x=>x.completedAt!==null).length},archivedAt:new Date().toISOString()});changed=true;}if(a.mirrorCursor!==a.archive.length){a.mirrorCursor=a.archive.length;changed=true;}
 return changed;
}
function ascensionSync(now=Date.now(),saveChanges=true){if(!state?.rpg?.awake||checkBinderStorage())return false;const before=!!state.rpg.ascension,a=ascensionStore();if(!a)return false;
 const result=ascensionCore.tick(a,ascensionModels,now,()=>ascensionSnapshot(),Math.random,ascensionReward,c=>ascensionEnabled(c,now));
 let changed=result.changed||!before;for(const q of Object.values(a.quests))changed=ascensionHydrate(q,now)||changed;changed=ascensionCredit(a,result.earned,true)||changed;changed=ascensionMirror(a)||changed;
 for(const q of result.issued.filter(q=>q.cadence==='daily'&&q.stages.some(x=>x.kind==='connect'&&x.openedAt!==null))){if(!document.hidden){const r=ascensionCore.dispatch(a,{kind:'connect',id:'connection:'+ascensionCore.day(now),quest:q.id,at:now},ascensionReward);changed=ascensionCredit(a,r.earned,true)||r.changed||changed;}}
 if(changed&&saveChanges)savePlayerBookkeeping();return changed;
}
function ascensionOnOpen(){if(!state?.rpg?.awake||document.hidden||checkBinderStorage())return false;ascensionSync();return ascensionEvent('connect',{id:'connection:'+ascensionCore.day(Date.now())});}
function ascensionQuest(c){return ascensionEnabled(c)?ascensionStore().quests[c]||null:undefined;}
function ascensionEvent(kind,props={},now=Date.now(),saveChanges=true){if(!state?.rpg?.ascension||checkBinderStorage())return false;const a=ascensionStore();if(!a)return false;
 const event={kind,at:now,id:`${now}:${++ascensionEventSequence}`,...props};if(kind==='acquire'){if(a.availability)a.availability.reserve=false;if(a.retry)delete a.retry.daily;for(const q of Object.values(a.quests))for(const x of q.stages||[])delete x.hydrateRetry;}const result=ascensionCore.dispatch(a,event,ascensionReward);let changed=result.changed;changed=ascensionCredit(a,result.earned,saveChanges)||changed;
 const u=state.rpg.urgent;if(u?.kind==='ascensionUrgent'&&u.status==='accepted'&&ascensionCore.apply(u,event)){changed=true;if(ascensionCore.progress(u)===1){const rec=ascensionCore.resolveUrgent(a,u,'success',now,ascensionTargets(a),Math.random,ascensionReward);changed=ascensionCredit(a,[rec])||changed;}}
 for(const q of Object.values(a.quests))changed=ascensionHydrate(q,now)||changed;if(u?.kind==='ascensionUrgent'&&u.status==='accepted')changed=ascensionHydrate(u,now)||changed;if(changed){ascensionMirror(a);if(saveChanges)savePlayerBookkeeping();}return changed;
}
function ascensionTickDue(now=Date.now()){const a=state?.rpg?.ascension;if(!a)return false;for(const c of ['daily','weekly','monthly']){if(!ascensionEnabled(c,now))continue;const q=a.quests[c],retry=a.retry?.[c];if(retry?.period===ascensionCore.period(c,now)&&retry.at>now)continue;if(!q||q.period!==ascensionCore.period(c,now)||!q.done&&q.stages.some(x=>x.openedAt===null&&ascensionCore.branchActive(q,x)&&x.gate<=now&&!(x.after||[]).some(id=>!q.stages.find(y=>y.id===String(id))?.completedAt))||c==='daily'&&q.done&&Date.parse(q.completedAt)+3*ascensionCore.HOUR<=now&&now<q.end)return true;}return false;}
function ascensionTargetNeeded(target){const a=state.rpg?.ascension;if(!a)return false;for(const q of [...Object.values(a.quests),state.rpg.urgent].filter(q=>q&&(!q.done)&&(q.kind==='ascension'||q.kind==='ascensionUrgent'))){for(const x of q.stages||[]){if(!x.required||x.completedAt!==null||ascensionCore.branchExcluded(q,x))continue;if(target==='add'&&x.kind==='acquire'||target==='exploration'&&x.kind==='explore'||x.kind==='visit'&&x.match===target||x.kind==='route'&&x.sequence?.includes(target))return true;if([...(x.inputs||[]),...(x.alternatives||[])].some(req=>target==='add'&&req.kind==='acquire'||target==='exploration'&&req.kind==='explore'||req.kind==='visit'&&req.match===target))return true;}}return false;}
function ascensionTargets(a){return ['add','exploration','stats','journal','portrait'].filter(t=>!ascensionTargetNeeded(t));}
function ascensionSanction(target,now=Date.now()){const a=state?.rpg?.ascension;if(!a)return null;const arr=ascensionCore.sanctions(a,target,now);if(!arr.length||ascensionTargetNeeded(target))return null;if(target==='add'&&!state.journal?.entries?.some(e=>e.kind==='acquisitions'&&e.day===ascensionCore.calendar(now)&&e.cards?.length))return null;return {...arr[0],until:Math.max(...a.sanctions.filter(x=>x.target===target&&x.until>now).map(x=>x.until))};}
const ascensionIncidentKey='binder33-ascension-technical-incident';
function ascensionIncidentStorage(){
 const stores=[];try{stores.push(sessionStorage);}catch(_){}try{stores.push(localStorage);}catch(_){}return stores;
}
function ascensionIncident(u){
 if(!u||u.kind!=='ascensionUrgent'||u.done)return;
 const marker=JSON.stringify({id:u.id,period:u.period});
 for(const storage of ascensionIncidentStorage())try{storage.setItem(ascensionIncidentKey,marker);}catch(_){}
}
function ascensionIncidentPending(u){
 if(!u||u.kind!=='ascensionUrgent'||u.done)return false;
 return ascensionIncidentStorage().some(storage=>{try{const m=JSON.parse(storage.getItem(ascensionIncidentKey));return m?.id===u.id&&m?.period===u.period;}catch(_){return false;}});
}
function ascensionClearIncident(u){
 for(const storage of ascensionIncidentStorage())try{const m=JSON.parse(storage.getItem(ascensionIncidentKey));if(m?.id===u?.id&&m?.period===u?.period)storage.removeItem(ascensionIncidentKey);}catch(_){}
}
function ascensionUrgentSync(){const r=state?.rpg;if(!r?.awake||!ascensionEnabled('urgent')||checkBinderStorage())return false;const a=ascensionStore(),now=Date.now(),old=r.urgent;
 // A previously assigned legacy urgent continues with its original implementation.
 if(old&&old.kind!=='ascensionUrgent'&&(['pending','quiz'].includes(old.status)||['passed','failed'].includes(old.status)&&!old.resultShown))return false;
 let changed=false;if(old?.kind==='ascensionUrgent'&&!old.done&&(ascensionIncidentPending(old)||old.stages?.some(x=>x.required&&x.techUnavailable))){const rec=ascensionCore.resolveUrgent(a,old,'technical',now,[],Math.random,ascensionReward);changed=ascensionCredit(a,[rec])||changed;}if(old?.kind==='ascensionUrgent'&&!old.done&&now>=old.end){const receipt=ascensionCore.expireUrgent(a,old,now,ascensionTargets(a),Math.random,ascensionReward);changed=ascensionCredit(a,[receipt])||changed;}
 const legacySanction=old?.kind!=='ascensionUrgent'?old?.sanction:old?.legacySanction;
 const d=ascensionCore.drawUrgent(r,now);changed=d.changed||changed;
 if(!r.urgent||r.urgent.period!==d.key){r.urgent={period:d.key,kind:'ascensionUrgent',status:d.draw.selected?'scheduled':'none',triggerAt:d.draw.triggerAt,legacySanction};changed=true;}
 else if(r.urgent.kind!=='ascensionUrgent'&&['scheduled','none'].includes(r.urgent.status)){r.urgent={...r.urgent,kind:'ascensionUrgent',legacySanction};changed=true;}
 let u=r.urgent;if(u.kind==='ascensionUrgent'&&u.status==='scheduled'&&now>=u.triggerAt){const next=ascensionCore.openUrgent(a,ascensionModels,now,ascensionSnapshot());r.urgent=next?{...next,legacySanction}: {period:d.key,kind:'ascensionUrgent',status:'none',legacySanction};changed=true;}
 if(changed){savePlayerBookkeeping();if(old?.done)ascensionClearIncident(old);}return true;
}
function ascensionUrgentNeedsPrompt(){const u=state?.rpg?.urgent;return u?.kind==='ascensionUrgent'&&u.status==='generated'&&(u.substitute||ascensionCore.urgentWindow(u.nature,Date.now()))&&ascensionPrompted!==u.id&&!document.hidden;}
function ascensionUrgentDialog(){const r=state?.rpg,u=r?.urgent,a=r?.ascension;if(!u||!a||u.kind!=='ascensionUrgent'||!['generated','pending','accepted','passed','failed','refused','ignored','technical','notPresented'].includes(u.status)||document.querySelector('dialog[open]'))return;ascensionPrompted=u.id;
 const d=document.createElement('dialog');d.className='rpg-modal rpg-emergency';const paint=()=>{const current=r.urgent;if(!d.open&&d.isConnected)return;if(current.status==='generated')d.innerHTML='<h2>Transmission urgente</h2><p>Une mission attend votre consultation.</p><button data-a-urgent="consult" class="primary">Consulter</button><button data-a-urgent="close">Plus tard</button>';
 else if(current.status==='pending')d.innerHTML=`<h2>${esc(current.title)}</h2><p>Échéance naturelle : prochain reset à 9 h.</p><p><small>Échec : restriction 30–60 min. Refus : jusqu’au reset. Sans réponse après consultation : cycle suivant.</small></p>${current.stages.filter(x=>!x.branch).map(x=>`<p>${esc(x.text)}</p>`).join('')}<button class="primary" data-a-urgent="accept">Accepter la mission</button>${current.nature==='travel'?'<button data-a-urgent="substitute">Demander une dérogation</button>':''}<button data-a-urgent="refuse">Refuser la mission</button><button data-a-urgent="close">Revenir plus tard</button>`;
 else if(current.status==='accepted')d.innerHTML=`<h2>${esc(current.title)}</h2><p>La mission est engagée. Vous pouvez quitter cette fenêtre pour parcourir le Binder.</p>${ascensionStageMarkup(current)}<button data-a-urgent="close">Fermer</button>`;
 else {const rec=a.receipts[current.id],verdict=({passed:'Mission accomplie',failed:'Mission échouée',refused:'Mission refusée',ignored:'Transmission ignorée',technical:'Incident technique — aucune faute',notPresented:'Transmission non présentée'}[current.status]||'Transmission terminée');d.innerHTML=`<h2>${esc(verdict)}</h2>${rec?`${rec.xp>0?'<p>+'+rec.xp.toLocaleString('fr-FR')+' XP</p>':''}${(rec.discovered||[]).map(name=>'<p>'+esc(name)+'</p>').join('')}`:''}<button data-a-urgent="close">Fermer</button>`;}
 ascensionBind(d,()=>paint());};
 d.addEventListener('click',ev=>{const b=ev.target.closest('[data-a-urgent]');if(!b||b.disabled)return;const intent=b.dataset.aUrgent,current=r.urgent,now=Date.now();if(intent==='close'){if(current.done&&!current.resultShown){current.resultShown=true;savePlayerBookkeeping();}d.close();return;}if(checkBinderStorage()||current.kind!=='ascensionUrgent'||now>=current.end){d.close();ascensionUrgentSync();return;}b.disabled=true;
  try{if(intent==='consult'&&!ascensionCore.consult(a,r,current,now)){d.close();return;}if(intent==='accept'){ascensionCore.accept(current,now);ascensionHydrate(current,now);}if(intent==='refuse'){const rec=ascensionCore.resolveUrgent(a,current,'refused',now,ascensionTargets(a),Math.random,ascensionReward);ascensionCredit(a,[rec]);}if(intent==='substitute'){const next=ascensionCore.substitute(a,r,current,ascensionModels,now,ascensionSnapshot(),ascensionTargets(a),Math.random,ascensionReward);if(next)r.urgent={...next,legacySanction:current.legacySanction};else {const rec=ascensionCore.resolveUrgent(a,current,'technical',now,[],Math.random,ascensionReward);ascensionCredit(a,[rec]);rpgNotice('Transmission indisponible','La substitution ne peut pas être organisée. Aucune faute ne vous est imputée.');}}savePlayerBookkeeping();paint();}catch(e){ascensionIncident(state.rpg.urgent?.id===current.id?state.rpg.urgent:current);try{const current=state.rpg.urgent,store=ascensionStore();if(current?.kind==='ascensionUrgent'&&!current.done){const rec=ascensionCore.resolveUrgent(store,current,'technical',Date.now(),[],Math.random,ascensionReward);ascensionCredit(store,[rec]);savePlayerBookkeeping();ascensionClearIncident(current);}}catch(_){}d.close();console.error('Transmission interrompue',e);}
 });
 d.addEventListener('close',()=>{d.remove();render();},{once:true});document.body.append(d);d.showModal();paint();
}
function ascensionStageMarkup(q){return q.stages.filter(x=>x.openedAt!==null&&!ascensionCore.branchExcluded(q,x)).map(x=>{
 const status=x.completedAt!==null?'done':'active';if(x.techUnavailable)return '<p><small>Étape temporairement indisponible. Le Système recherche une transmission faisable.</small></p>';if(x.completedAt!==null)return `<div class="rpg-quest-objective" data-objective-state="done">${questObjectiveMarker('done')}<p>Objectif accompli${x.required?'':' (facultatif)'}</p></div>`;
 const button=(v,txt,action=x.kind)=>`<button type="button" data-a-action="${esc(action)}" data-a-quest="${esc(q.id)}" data-a-stage="${esc(x.id)}" data-a-value="${esc(v)}" data-a-case="${x.kind==='dossier'?x.progress:''}">${esc(txt)}</button>`;let controls='';
 if(['answer','choice','sequence'].includes(x.kind)){const values=x.kind==='sequence'?x.options.slice().sort((a,b)=>a.localeCompare(b,'fr')):x.options;controls=values.map(v=>button(v,v)).join('');}
 if(x.kind==='dossier'&&x.cases?.[x.progress])controls=x.cases[x.progress].options.map(v=>button(v,v)).join('');
 if(x.kind==='attest')controls=button('confirm','Confirmer');
 if(x.kind==='memory'||x.kind==='memorySequence'){if(!x.memoryStartedAt)controls=button('start','Je suis prêt','memoryStart');else controls=x.options.map(v=>button(v,v)).join('')+button('retry','Relire la transmission','memoryRetry');}
 if(x.kind==='multi')controls=x.options.map(v=>'<button type="button" data-a-choice="'+esc(v)+'" aria-pressed="false">'+esc(v)+'</button>').join('')+button('','Valider la sélection');
 return `<div class="rpg-quest-objective ascension-stage" data-objective-state="${status}">${questObjectiveMarker(status)}<div><p>${esc((x.kind==='memory'||x.kind==='memorySequence')&&!x.memoryStartedAt?x.memoryEvidence:x.kind==='dossier'?x.text+'\n'+(x.cases?.[x.progress]?.text||''):x.text)}${x.required?'':' · Facultatif'}</p>${x.target>1?`<small>${x.progress} / ${x.target}</small>`:''}${x.kind==='dossier'?'<details class="ascension-evidence" open><summary>Pièces du dossier</summary><p>'+esc(x.context||'')+'</p></details>':''}<div class="ascension-actions">${controls}</div></div></div>`;
 }).join('');}
function ascensionPanel(q,label){const locked=q.stages.some(x=>x.openedAt===null&&!ascensionCore.branchExcluded(q,x));const ratio=ascensionCore.progress(q);let rest=q.done?`<p>${esc(q.verdict||'Terminée')} · +${q.xpEarned||0} XP</p>`:ascensionStageMarkup(q)+(locked?'<p><small>La suite de votre chemin demeure scellée.</small></p>':'');
 if(q.cadence==='daily'&&q.done)rest+=`<small>La prochaine épreuve sera disponible trois heures après la validation, avant le reset.</small>`;
 return `<section class="rpg-panel rpg-quest-card">${questCardHeader(q.cadence,label,q.title,q.done)}${q.cadence!=='daily'?`<progress max="100" value="${Math.floor(ratio*100)}"></progress><small> ${Math.floor(ratio*100)} %</small>`:''}${rest}${systemFooter('MOD_Q_'+q.cadence.toUpperCase())}</section>`;}
function ascensionBind(root,callback=()=>render()){root.querySelectorAll('[data-a-choice]').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')));root.querySelectorAll('[data-a-action]').forEach(b=>b.onclick=()=>{if(!b.isConnected||b.disabled||checkBinderStorage())return;const a=ascensionStore(),q=Object.values(a?.quests||{}).find(x=>x.id===b.dataset.aQuest)||state.rpg.urgent;if(!q||q.id!==b.dataset.aQuest||q.done)return;const x=q.stages.find(x=>x.id===b.dataset.aStage);if(!x||x.openedAt===null||x.completedAt!==null)return;b.disabled=true;
 let changed=false;try{changed=ascensionEvent(b.dataset.aAction,{quest:q.id,stage:x.id,caseIndex:b.dataset.aCase===''?undefined:Number(b.dataset.aCase),value:b.dataset.aAction==='multi'?[...b.closest('.ascension-stage').querySelectorAll('[data-a-choice][aria-pressed=true]')].map(x=>x.dataset.aChoice):b.dataset.aValue});}catch(error){if(q.kind==='ascensionUrgent'){ascensionIncident(state.rpg.urgent?.id===q.id?state.rpg.urgent:q);try{ascensionUrgentSync();}catch(_){}}b.disabled=false;return;}if(!changed){b.disabled=false;const p=b.closest('.ascension-stage');if(p&&!p.querySelector('.ascension-feedback'))p.insertAdjacentHTML('beforeend','<small class="ascension-feedback" role="status">Réponse non validée. Vous pouvez réessayer.</small>');return;}callback();});}
function ascensionPlayerExtra(){const a=state?.rpg?.ascension;if(!a)return '';const u=state.rpg.urgent,available=a.availability||{},day=ascensionCore.day(Date.now());const history=[...a.archive,...Object.values(a.quests).filter(q=>q.done&&!a.archive.some(x=>x.id===q.id))].filter(q=>['weekly','monthly'].includes(q.cadence)).slice().reverse();return `<section class="rpg-panel"><h3>Les Voies de l’Ascension</h3>${u?.kind==='ascensionUrgent'&&['generated','pending','accepted'].includes(u.status)?'<button id="ascension-urgent-open" class="primary">Consulter la transmission urgente</button>':''}<details><summary>Disponibilité pour les missions</summary>${[['reserve','Une carte éligible est déjà disponible, sans achat.'],['home','Une interaction physique à domicile est actuellement possible.'],['travel','Un court déplacement extérieur sûr est actuellement possible.']].map(([key,text])=>`<label class="ascension-availability"><input type="checkbox" data-a-availability="${key}" ${available.day===day&&available[key]?'checked':''}> ${text}</label>`).join('')}</details><details><summary>Registre des aventures</summary>${history.length?history.map(q=>`<p><strong>${esc(q.title)}</strong> · ${esc(q.period)} · ${esc(q.verdict||'Terminée')} · +${q.xpEarned||0} XP${(a.receipts[q.id]?.discovered||[]).length?' · '+a.receipts[q.id].discovered.map(esc).join(' · '):''}</p>`).join(''):'<p>Aucune aventure achevée.</p>'}</details>${a.rewards?.length?`<details><summary>Récompenses découvertes</summary>${a.rewards.map(x=>`<p>${esc(x.name)}${x.family==='favor'?' · '+x.charges+' utilisation(s) restante(s)':''}</p>`).join('')}</details>`:''}</section>`;}
function ascensionBindPlayer(){const root=document.querySelector('#view');if(!root)return;ascensionBind(root);root.querySelector('#ascension-urgent-open')?.addEventListener('click',ascensionUrgentDialog);root.querySelectorAll('[data-a-availability]').forEach(x=>x.onchange=()=>{if(checkBinderStorage())return;const a=ascensionStore(),d=ascensionCore.day(Date.now());if(a.availability?.day!==d)a.availability={day:d};a.availability[x.dataset.aAvailability]=x.checked;if(a.retry)a.retry={};savePlayerBookkeeping();});}
function ascensionEchoPending(){const a=state?.rpg?.ascension;if(!a)return null;return Object.keys(a.echoes).sort().find(d=>!a.echoAcknowledged?.[d]&&a.echoes[d]?.length)||null;}
function ascensionEchoMarkup(d){const a=state?.rpg?.ascension;return (a?.echoes[d]||[]).filter(r=>r.xp>0).map(r=>`<div>Quête ${r.cadence==='weekly'?'hebdomadaire':'mensuelle'} terminée : +${r.xp.toLocaleString('fr-FR')} XP.</div>`).join('');}
function ascensionEchoAcknowledge(d){const a=state?.rpg?.ascension;if(!a?.echoes[d]?.length||a.echoAcknowledged?.[d])return; (a.echoAcknowledged??={})[d]=true;savePlayerBookkeeping();}
function ascensionJournalInstall(){if(!Number.isFinite(ascensionReleaseEpoch))return;const date=new Date(ascensionReleaseEpoch),parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'longOffset'}).formatToParts(date).map(p=>[p.type,p.value]));const offset=parts.timeZoneName.replace('GMT','');if(!/^[-+]\d\d:\d\d$/.test(offset))return;const at=`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;journalEras[binderRelease]={title:'Les Voies de l’Ascension',at,art:'ascension-ways',story:['Le Système ne se contentait plus d’observer le Joueur. Les Archives s’ouvrirent sur des chemins que nul registre ne pouvait encore décrire.','Le Joueur conservait chaque trésor, chaque trace et chaque victoire. Au-delà des Fondations, des lois nouvelles scellaient les passages de l’Expédition.','Les voies ne se révéleraient qu’à celui qui les traverserait.']};}
function ascensionJournalContent(e){if(e.kind!=='ascension-adventure')return null;return [esc(e.title||'Aventure de l’Expédition'),`<p>${esc(e.cadence==='weekly'?'Hebdomadaire':'Mensuelle')} · ${esc(e.period||'')}</p><p>${esc(e.verdict||'Terminée')} · +${Number(e.xp||0)} XP</p>${(e.rewards||[]).map(name=>'<p>'+esc(name)+'</p>').join('')}`];}

function ascensionGlobalBanner(){const u=state?.rpg?.urgent,header=document.querySelector('header');let b=document.querySelector('#ascension-transmission');const show=u?.kind==='ascensionUrgent'&&(['pending','accepted'].includes(u.status)||u.status==='generated'&&(u.substitute||ascensionCore.urgentWindow(u.nature,Date.now()))||u.done&&u.status!=='notPresented'&&!u.resultShown);if(!show){b?.remove();return;}if(!b){b=document.createElement('button');b.id='ascension-transmission';b.className='rpg-emergency';b.onclick=ascensionUrgentDialog;header?.after(b);}b.textContent=u.done?'Transmission résolue : consulter le verdict':'Transmission urgente disponible';}
function ascensionSanctionClock(){if(document.hidden||document.querySelector('dialog[open]'))return;const sig=['add','exploration','stats','journal','portrait'].map(t=>ascensionSanction(t)?t:'').join('|');if(sig!==ascensionSanctionSignature){ascensionSanctionSignature=sig;if(state?.rpg?.awake)render();}}
