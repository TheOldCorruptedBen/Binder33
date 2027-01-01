/* Candidate integration. Activation remains disabled without a verified release epoch. */
const ascensionCore=B33Ascension;
const ascensionModels=B33AscensionModels.models;
let ascensionReleaseEpoch=null,ascensionEventSequence=0,ascensionPrompted=null,ascensionSanctionSignature='';
// Release-specific resource is version pinned by SRI in the final packaging process.
// A missing/unverified timestamp must not invent an activation date.
async function ascensionResolveRelease(){
 // Historical avènement verified by the 17 December publication record.
 ascensionReleaseEpoch=Date.parse('2026-12-17T16:12:16+01:00');
 ascensionJournalInstall();
}

function ascensionStore(){const r=state?.rpg;if(!r?.awake)return null;if(!r.ascension&&Number.isFinite(ascensionReleaseEpoch))r.ascension=ascensionCore.makeState(ascensionReleaseEpoch);return r.ascension||null;}
function ascensionLegacyDailyExtension(now=Date.now()){const r=state?.rpg,q=r?.quests?.daily,x=r?.dailyExtension;return Boolean(q&&q.kind!=='ascension'&&!q.done&&!q.failed&&x?.period===q.period&&now<x.until);}
function ascensionEnabled(c,now=Date.now()){const a=ascensionStore();return Boolean(a&&now>=ascensionCore.activation(c,a.releaseAt)&&!(c==='daily'&&ascensionLegacyDailyExtension(now)));}
const ascensionRetiredDescription='Cet artefact appartient à un ancien temps. Les lois qui lui donnaient sa force se sont éteintes ; il est conservé dans les Archives, sans possibilité d’utilisation.';
function ascensionArtifactRetired(id,now=Date.now()){if(!['hourglass','seal'].includes(id))return false;const at=state?.rpg?.ascension?.releaseAt??ascensionReleaseEpoch;return Number.isFinite(at)&&Number(now)>=ascensionCore.activation('daily',at)&&!ascensionLegacyDailyExtension(Number(now));}
function ascensionRetirementDay(id,entry,now=Date.now()){if(!ascensionArtifactRetired(id,now))return null;const at=state?.rpg?.ascension?.releaseAt??ascensionReleaseEpoch,day=ascensionCore.calendar(ascensionCore.activation('daily',at)),obtained=Date.parse(entry?.obtainedAt||'');return Number.isFinite(obtained)&&ascensionCore.calendar(obtained)>day?ascensionCore.calendar(obtained):day;}
function ascensionSnapshot(){return {cards:state.cards,explorations:state.explorations||[],journalHistory:state.journal?.entries||[],acquisitions:state.journal?.entries?.filter(e=>e.kind==='acquisitions')||[],callAvailable:false,adventureActive:['weekly','monthly'].some(c=>{const q=state.rpg?.ascension?.quests?.[c];return q&&!q.done&&q.end>Date.now();})};}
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
// Repair only unfinished instances of the old comparison, retaining their frozen counts.
function ascensionRepairComparison(q){
 if(!q||q.done||q.answerFailed||q.cadence!=='daily'||q.model!=='d-quick-truth-test')return false;
 let changed=false;
 for(const x of q.stages||[]){
  if(x.kind!=='answer'||x.completedAt!==null)continue;
  const m=/^Les effectifs de (.+) \((\d+)\) et (.+) \((\d+)\) sont-ils strictement égaux \?$/.exec(x.text);
  if(!m)continue;
  const [,a,v,b,w]=m,tie='Autant de cartes dans les deux';
  x.text='Entre '+a+' et '+b+', quel univers compte le plus de cartes dans ta collection ?';
  x.options=[a,b,tie];x.answer=Number(v)===Number(w)?tie:Number(v)>Number(w)?a:b;changed=true;
 }
 return changed;
}
// Replace the obsolete arithmetic task once; preserve attempts, timing and rewards.
function ascensionRepairNumberComparison(q){
 if(!q||q.done||q.failed||q.answerFailed||q.cadence!=='daily'||q.model!=='d-quick-inversions')return false;
 let changed=false;
 for(const x of q.stages||[]){
  if(x.kind!=='answer'||x.completedAt!==null||!x.text?.startsWith('Dans cette séquence, comptez les couples où le numéro de gauche dépasse celui de droite : '))continue;
  const fresh=ascensionModels.find(m=>m.id===q.model)?.build(ascensionSnapshot(),Date.now(),Math.random)?.stages?.[0];
  if(!fresh)continue;
  x.text=fresh.text;x.options=fresh.options;x.answer=fresh.answer;changed=true;
 }
 return changed;
}
// Reopen only an identifiable zero-XP, invalid premature verdict in the current
// adventure. Keep every stage, date, answer, note and the existing XP balance.
function ascensionRepairProgress(a,now=Date.now()){
 let changed=false;
 for(const q of Object.values(a.quests)){
  const restored=ascensionCore.repairHydratedTargets(q);changed=restored||changed;
  if(!restored||!['weekly','monthly'].includes(q.cadence)||q.kind!=='ascension'||!q.done||!q.failed||q.rewarded||q.xpEarned!==0||q.verdict!=='Échec'||q.period!==ascensionCore.period(q.cadence,now)||now>=q.end||!ascensionCore.validProgress(q))continue;
  const rec=a.receipts[q.id],invalid=v=>v===null||typeof v==='number'&&!Number.isFinite(v);
  if(!rec||rec.id!==q.id||rec.cadence!==q.cadence||rec.period!==q.period||rec.natural!==false||rec.xp!==0||rec.reward||rec.verdict!=='Échec'||!invalid(rec.ratio)||!invalid(q.ratio)||!Number.isFinite(rec.at)||rec.at<q.firstSublimation||rec.at>=q.end)continue;
  delete a.receipts[q.id];if(a.applied)delete a.applied[q.id];
  q.done=false;q.failed=false;q.rewarded=false;
  for(const key of ['completedAt','verdict','ratio'])delete q[key];
  for(const e of state.journal?.entries||[])if(e.kind==='ascension-adventure'&&e.questId===q.id&&e.verdict==='Échec'&&e.xp===0)e.verdict='Incident technique corrigé · aventure reprise';
 }
 return changed;
}
// Old choices omitted the variant. Enrich only unique matches; when the original
// exemplar is irrecoverable, renew this unanswered question rather than guess.
function ascensionRepairArchiveGap(q,now=Date.now()){
 if(!q||q.done)return false;let changed=false;
 for(const x of q.stages||[]){
  if(x.kind!=='answer'||x.text!=='Entre quelles balises l’écart d’archive est-il le plus grand ?'||x.openedAt===null||x.completedAt!==null||x.progress!==0||x.seen?.length||!Array.isArray(x.options)||!x.options.includes(x.answer))continue;
  const pairs=x.options.map(v=>v.split(' → ')),labels=[...new Set(pairs.flat())];
  if(pairs.length<2||pairs.length>3||pairs.some(p=>p.length!==2)||labels.length<2||labels.length>4||labels.some(v=>!ascensionLinkCard(v)))continue;
  const resolved=labels.map(label=>{const c=ascensionLinkCard(label),matches=state.cards.filter(v=>v.name===c.name&&v.ref===c.ref&&v.tcg===c.tcg&&(v.set||'')===c.set);return matches.length===1?{label,card:matches[0]}:null;});
  if(labels.length===4&&resolved.every(Boolean)){
   const identity=label=>{const c=resolved.find(v=>v.label===label).card;return label+' · '+(c.lang||'Non renseignée')+' · '+(c.type||'Non renseignée');};
   x.options=x.options.map(v=>v.split(' → ').map(identity).join(' → '));x.answer=x.answer.split(' → ').map(identity).join(' → ');delete x.techUnavailable;changed=true;
  }else{
   const model=ascensionModels.find(m=>m.id==='d-archive-gap');let fresh=null;
   for(let i=0;i<30&&!fresh;i++)fresh=model?.build(ascensionSnapshot(),now,Math.random)?.stages?.[0];
   if(fresh){x.text=fresh.text;x.options=fresh.options;x.answer=fresh.answer;delete x.techUnavailable;changed=true;}
   else if(!x.techUnavailable){x.techUnavailable=true;changed=true;}
  }
 }
 return changed;
}
function ascensionHydrate(q,now=Date.now()){
 if(!q||q.done)return false;let changed=ascensionRepairComparison(q);changed=ascensionRepairNumberComparison(q)||changed;changed=ascensionRepairArchiveGap(q,now)||changed;
 for(const stage of q.stages||[]){
  if(stage.openedAt===null||stage.completedAt!==null||(!stage.dynamicCandidates?.length&&!stage.dossierSpec)||stage.hydratedAt||stage.hydrateRetry>now)continue;
  const snapshot=ascensionSnapshot();let fresh=null;
  if(stage.dossierSpec){fresh=B33AscensionModels.buildDossier(stage.dossierSpec,snapshot,now,Math.random);if(!fresh&&stage.cases?.length){stage.hydratedAt=now;stage.openedAt=Math.max(stage.openedAt,now);changed=true;continue;}}
  else {const candidates=ascensionModels.filter(m=>stage.dynamicCandidates.includes(m.id));for(const m of candidates){const b=m.build(snapshot,now,Math.random);if(b?.stages?.[0]&&['answer','sequence'].includes(b.stages[0].kind)){fresh=b.stages[0];break;}}}
  if(!fresh&&q.kind!=='ascensionUrgent')fresh={kind:'visit',match:'journal',text:'La transmission prévue est devenue indisponible. Le Système vous invite à consulter le Journal pour poursuivre cette étape.',target:1};
  if(fresh){for(const k of ['answer','options','sequence','target','kind','text','context','cases','match']){const value=k==='target'?(fresh[k]??1):fresh[k];if(value===undefined)delete stage[k];else stage[k]=value;}stage.hydratedAt=now;stage.openedAt=Math.max(stage.openedAt,now);delete stage.techUnavailable;delete stage.hydrateRetry;changed=true;}
  else{stage.hydrateRetry=now+15*ascensionCore.MIN;stage.techUnavailable=true;changed=true;}
 }
 return changed;
}
function ascensionCredit(a,records,announce=false){const r=state.rpg;a.applied??={};a.rewards??=[];let changed=false;
 for(const rec of records){if(!rec||a.applied[rec.id])continue;
  // The balance and the ledger share the same Binder snapshot and storage lock.
  if(rec.cadence==='daily'&&rec.verdict==='Sublimation'){const q=a.quests.daily?.id===rec.id?a.quests.daily:a.archive.find(x=>x.id===rec.id);if(q)ascensionDailyStreak(q,rec);const favor=a.rewards.find(x=>x.family==='favor'&&x.charges>0&&x.at<=rec.at);if(favor){favor.charges--;const bonus=favor.xp*ascensionCore.xpFactor(rec.at)*(rec.xpMultiplier??1);rec.xp+=bonus;rec.favorBonus=bonus;if(q)q.xpEarned=rec.xp;}}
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
 const repaired=ascensionRepairProgress(a,now);
 const result=ascensionCore.tick(a,ascensionModels,now,()=>ascensionSnapshot(),Math.random,ascensionReward,c=>ascensionEnabled(c,now));
 let changed=repaired||result.changed||!before;if(Object.hasOwn(a,'availability')){delete a.availability;changed=true;}for(const q of Object.values(a.quests))changed=ascensionHydrate(q,now)||changed;changed=ascensionCredit(a,result.earned,true)||changed;changed=ascensionMirror(a)||changed;
 for(const q of result.issued.filter(q=>q.cadence==='daily'&&q.stages.some(x=>x.kind==='connect'&&x.openedAt!==null))){if(!document.hidden){const r=ascensionCore.dispatch(a,{kind:'connect',id:'connection:'+ascensionCore.day(now),quest:q.id,at:now},ascensionReward);changed=ascensionCredit(a,r.earned,true)||r.changed||changed;}}
 if(changed&&saveChanges)savePlayerBookkeeping();return changed;
}
function ascensionOnOpen(){if(!state?.rpg?.awake||document.hidden||checkBinderStorage())return false;ascensionSync();return ascensionEvent('connect',{id:'connection:'+ascensionCore.day(Date.now())});}
function ascensionQuest(c){return ascensionEnabled(c)?ascensionStore().quests[c]||null:undefined;}
function ascensionEvent(kind,props={},now=Date.now(),saveChanges=true){if(!state?.rpg?.ascension||checkBinderStorage())return false;const a=ascensionStore();if(!a)return false;
 const event={kind,at:now,id:`${now}:${++ascensionEventSequence}`,...props};if(kind==='acquire'){if(a.retry)delete a.retry.daily;for(const q of Object.values(a.quests))for(const x of q.stages||[])delete x.hydrateRetry;}const result=ascensionCore.dispatch(a,event,ascensionReward);let changed=result.changed;changed=ascensionCredit(a,result.earned,saveChanges)||changed;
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
 const d=document.createElement('dialog');d.className='rpg-modal rpg-emergency';const paint=()=>{const current=r.urgent;if(!d.open&&d.isConnected)return;d.classList.toggle('rpg-quest-complete',current.status==='passed');d.classList.toggle('ascension-urgent-failed',['failed','refused','ignored'].includes(current.status));if(current.status==='generated')d.innerHTML='<h2>Transmission urgente</h2><p>Une mission attend votre consultation.</p><button data-a-urgent="consult" class="primary">Consulter</button><button data-a-urgent="close">Plus tard</button>';
 else if(current.status==='pending')d.innerHTML=`<h2>${esc(current.title)}</h2><p>Échéance naturelle : prochain reset à 9 h.</p><p><small>Échec : restriction 30–60 min. Refus : jusqu’au reset. Sans réponse après consultation : cycle suivant.</small></p>${current.stages.filter(x=>!x.branch).map(x=>ascensionQuestionMarkup(x.text).html).join('')}<button class="primary" data-a-urgent="accept">Accepter la mission</button>${current.nature==='travel'?'<button data-a-urgent="substitute">Demander une dérogation</button>':''}<button data-a-urgent="refuse">Refuser la mission</button><button data-a-urgent="close">Revenir plus tard</button>`;
 else if(current.status==='accepted')d.innerHTML=`<h2>${esc(current.title)}</h2><p>La mission est engagée. Vous pouvez quitter cette fenêtre pour parcourir le Binder.</p>${ascensionStageMarkup(current)}<button data-a-urgent="close">Fermer</button>`;
 else {const rec=a.receipts[current.id],verdict=({passed:'Mission accomplie',failed:'Mission échouée',refused:'Mission refusée',ignored:'Transmission ignorée',technical:'Incident technique — aucune faute',notPresented:'Transmission non présentée'}[current.status]||'Transmission terminée');d.innerHTML=`<h2>${esc(verdict)}</h2>${rec?`${rec.xp>0?'<p>+'+rec.xp.toLocaleString('fr-FR')+' XP</p>':''}${(rec.discovered||[]).map(name=>'<p>'+esc(name)+'</p>').join('')}`:''}<button data-a-urgent="close">Fermer</button>`;}
 ascensionBind(d,()=>paint());};
 d.addEventListener('click',ev=>{const b=ev.target.closest('[data-a-urgent]');if(!b||b.disabled)return;const intent=b.dataset.aUrgent,current=r.urgent,now=Date.now();if(intent==='close'){if(current.done&&!current.resultShown){current.resultShown=true;savePlayerBookkeeping();}d.close();return;}if(checkBinderStorage()||current.kind!=='ascensionUrgent'||now>=current.end){d.close();ascensionUrgentSync();return;}b.disabled=true;
  try{if(intent==='consult'&&!ascensionCore.consult(a,r,current,now)){d.close();return;}if(intent==='accept'){ascensionCore.accept(current,now);ascensionHydrate(current,now);}if(intent==='refuse'){const rec=ascensionCore.resolveUrgent(a,current,'refused',now,ascensionTargets(a),Math.random,ascensionReward);ascensionCredit(a,[rec]);}if(intent==='substitute'){const next=ascensionCore.substitute(a,r,current,ascensionModels,now,ascensionSnapshot(),ascensionTargets(a),Math.random,ascensionReward);if(next)r.urgent={...next,legacySanction:current.legacySanction};else {const rec=ascensionCore.resolveUrgent(a,current,'technical',now,[],Math.random,ascensionReward);ascensionCredit(a,[rec]);rpgNotice('Transmission indisponible','La substitution ne peut pas être organisée. Aucune faute ne vous est imputée.');}}savePlayerBookkeeping();paint();}catch(e){ascensionIncident(state.rpg.urgent?.id===current.id?state.rpg.urgent:current);try{const current=state.rpg.urgent,store=ascensionStore();if(current?.kind==='ascensionUrgent'&&!current.done){const rec=ascensionCore.resolveUrgent(store,current,'technical',Date.now(),[],Math.random,ascensionReward);ascensionCredit(store,[rec]);savePlayerBookkeeping();ascensionClearIncident(current);}}catch(_){}d.close();console.error('Transmission interrompue',e);}
 });
 d.addEventListener('close',()=>{d.remove();render();},{once:true});document.body.append(d);d.showModal();paint();
}

// Presentation only: keep stored questions, values, evidence and fingerprints unchanged.
function ascensionDisplayDates(text){
 return String(text??'').replace(/(^|[^\p{L}\p{N}_-])(\d{4})-(\d{2})-(\d{2})(?=$|[^\p{L}\p{N}_-])/gu,(raw,prefix,year,month,day)=>{
  const iso=year+'-'+month+'-'+day,at=Date.parse(iso+'T12:00:00Z');
  return Number.isFinite(at)&&new Date(at).toISOString().slice(0,10)===iso?prefix+day+'/'+month+'/'+year:raw;
 });
}
function ascensionConsigne(text){
 let t=String(text??'');
 t=t.replace(/^Une seule inscription contredit la proposition « si la carte appartient à (.+), elle est en (.+) »\. Repérez le contre-exemple\.$/,'Parmi ces cartes, identifiez celle qui appartient à $1 mais qui n’est pas en $2.');
 t=t.replace(/^Sur ces cinq champs \(univers, extension, langue, finition, rareté\), combien diffèrent \?$/,'Comparez les deux cartes. Combien de leurs cinq caractéristiques sont différentes ? (TCG, Set, langue, Type, rareté.)');
 const replacements=[
  [/^Rétablissez l’identifiant exact de /,'Retrouvez la référence exacte de '],
  [/^Retrouvez le numéro d’ordre de /,'Quel est le numéro d’ordre de '],
  [/^Quel artisan est crédité sur /,'Quel illustrateur est crédité sur '],
  [/^Quel crédit relie /,'Quel illustrateur relie '],
  [/^Lequel de ces artisans /,'Lequel de ces illustrateurs '],
  [/^Quel artisan, parmi ces crédits, ne traverse actuellement qu’un seul monde \?$/,'Quel illustrateur n’est représenté que dans un seul TCG de la collection ?'],
  [/^À quel monde appartient /,'À quel TCG appartient '],
  [/^Un intrus vient d’un autre monde\. Identifiez-le\.$/,'Quelle carte appartient à un TCG différent des autres ?'],
  [/^Combien de mondes sont représentés par ces balises \?/,'Combien de TCG différents sont représentés par ces cartes ?'],
  [/^Combien de langues apparaissent dans les deux mondes /,'Combien de langues sont communes aux deux TCG '],
  [/^Classez ces mondes suivant leur première apparition/,'Classez ces TCG selon leur première apparition'],
  [/^Combien de cartes appartiennent à l’un ou l’autre des mondes /,'Combien de cartes appartiennent à l’un ou l’autre de ces TCG : '],
  [/^Quel monde possède /,'Quel TCG possède '],
  [/^Combien de cartes ne portent pas la finition /,'Combien de cartes ne sont pas du Type '],
  [/^Combien d’identifiants distincts /,'Combien de références différentes '],
  [/^Rétablissez la finition enregistrée de /,'Retrouvez le Type enregistré de '],
  [/^Combien de mondes différents partagent /,'Combien de TCG différents partagent '],
  [/^Quelle carte ouvre les archives de l’Expédition \?$/,'Quelle est la première carte enregistrée dans le Binder ?'],
  [/^Rejoignez le registre de collection\.$/,'Ouvrez la page Collection.'],
  [/^Identifiez la balise dont le crédit d’illustration est absent du registre\.$/,'Quelle carte n’a pas d’illustrateur renseigné dans le Binder ?'],
  [/^Quelle balise ne partage ni monde ni langue avec les trois autres \?$/,'Quelle carte ne partage ni son TCG ni sa langue avec aucune des trois autres ?'],
  [/^Classez les balises par identifiant, selon l’ordre numérique du registre\.$/,'Classez ces cartes par référence, dans l’ordre numérique du registre.'],
  [/^Combien de langues sont présentes dans exactement un des deux mondes /,'Combien de langues sont présentes dans un seul de ces deux TCG : '],
  [/^Combien de paires, parmi ces cartes, partagent leur langue mais pas leur monde \?/,'Combien de paires de cartes ont la même langue mais des TCG différents ?'],
  [/^Sélectionnez uniquement les cartes qui satisfont une seule des conditions, jamais les deux : univers /,'Sélectionnez les cartes qui respectent une seule de ces deux conditions (pas les deux) : TCG '],
  [/^Formez le plus petit groupe couvrant ensemble ces deux conditions : univers /,'Sélectionnez le plus petit groupe de cartes qui couvre ces deux conditions : TCG '],
  [/^Trois identités sont comparées\. Deux portent le même cartouche, malgré leurs univers distincts\. Quelle est la référence commune \?$/,'Deux des trois cartes appartiennent à des TCG différents mais ont la même référence. Laquelle ?'],
  [/^Un seul de ces couples univers \/ extension figure /,'Une seule de ces associations TCG / Set figure '],
  [/^Sélectionnez les deux cartes qui appartiennent aux univers suivants/,'Sélectionnez les deux cartes qui appartiennent aux TCG suivants'],
  [/^À identité, langue et finition identiques/,'À identité, langue et Type identiques'],
  [/^Combien d’univers distincts apparaissent dans ces pièces \?$/,'Combien de TCG différents apparaissent dans ce dossier ?'],
  [/^Combien de pièces partagent l’univers de /,'Combien de cartes appartiennent au même TCG que la pièce '],
  [/^Combien ne partagent ni l’univers de (.+), ni celui de (.+) \?$/,'Combien de cartes n’appartiennent ni au TCG de la pièce $1 ni à celui de la pièce $2 ?'],
  [/^Combien partagent exactement une des deux propriétés de (.+) : univers et langue \?$/,'Combien de cartes partagent une seule des deux caractéristiques de la pièce $1 (TCG ou langue, mais pas les deux) ?'],
  [/^Combien partagent simultanément l’univers et la langue de /,'Combien de cartes partagent à la fois le TCG et la langue de la pièce '],
  [/^Scellez la synthèse : univers distincts \/ langues distinctes \/ éditeurs distincts\.$/,'Choisissez le bilan dans cet ordre : nombre de TCG, nombre de langues, nombre d’éditeurs différents.'],
  [/^Examinez les pièces de cette transmission et établissez ses preuves successives\. Vous pouvez reprendre le dossier à votre prochaine ouverture\.$/,'Consultez les cartes du dossier et répondez aux questions une par une. Vous pouvez reprendre plus tard.'],
  [/^Consultez le registre indiqué par la transmission : /,'Ouvrez la page indiquée : '],
  [/^Traversez les registres dans l’ordre indiqué : /,'Ouvrez ces pages dans l’ordre indiqué : '],
  [/^Revenez au Binder lors de /,'Ouvrez le Binder pendant '],
  [/^Ajoutez une carte éligible issue de votre réserve, sans achat\.$/,'Ajoutez une carte admissible de votre réserve, sans achat.']
 ];
 for(const [from,to] of replacements)t=t.replace(from,to);
 return ascensionDisplayDates(t);
}
function ascensionRows(text,dossier=false){
 const parts=String(text).split(' · ');
 if(dossier){
  let n=parts.length;if(![12,13].includes(n)||!/^[A-Z]$/.test(parts[0])||!/^#\d+$/.test(parts[1]))return null;
  let k=n-7;if(parts[4]!==parts[k])return null;
  return {code:parts[0]+' '+parts[1],name:parts[2],ref:parts[3],tcg:parts[4],set:n===13?parts[5]:'',lang:parts[k+1],type:parts[k+2],rarity:parts[k+3],illustrator:parts[k+4],publisher:parts[k+5],year:parts[k+6],label:parts.slice(2,k).join(' · ')};
 }
 // Historical cardLines format repeats TCG, Set, and reference. Only parse when the repetition proves the shape.
 const n=parts.length;if(![9,10].includes(n))return null;
 const k=n-6;
 if(parts[1]!==parts[n-1]||parts[2]!==parts[k]||(k===4&&parts[3]!==parts[k+1]))return null;
 return {name:parts[0],ref:parts[1],tcg:parts[2],set:parts[k+1],lang:parts[k+2],type:parts[k+3],rarity:parts[k+4],label:parts.slice(0,k).join(' · ')};
}
function ascensionCardRow(c,fields,interactive=false){
 const names={tcg:'TCG',set:'Set',lang:'Langue',type:'Type',rarity:'Rareté',illustrator:'Illustrateur',publisher:'Éditeur',year:'Année'};
 if(interactive)return '<strong>'+esc(c.name)+'</strong><span class="ascension-card-ref">'+esc(c.ref)+'</span><span class="ascension-card-fields">'+fields.map(k=>'<span class="ascension-card-field"><span class="ascension-card-field-label">'+names[k]+'</span><span>'+esc(c[k]&&!['undefined','null'].includes(c[k])?c[k]:'Non renseigné')+'</span></span>').join('')+'</span>';
 const fieldMarkup=fields.map(k=>'<div><dt>'+names[k]+'</dt><dd>'+esc(c[k]&& !['undefined','null'].includes(c[k])?c[k]:'Non renseigné')+'</dd></div>').join('');
 return '<div class="ascension-card-evidence">'+(c.code?'<small>'+esc(c.code)+'</small>':'')+'<strong>'+esc(c.name)+'</strong><span class="ascension-card-ref">'+esc(c.ref)+'</span>'+(fieldMarkup?'<dl>'+fieldMarkup+'</dl>':'')+'</div>';
}
function ascensionOptionLabel(value,rows=[]){
 const raw=String(value),match=rows.find(c=>c.label===raw);
 if(match){
  // When the evidence already contains the full card, identify it without repeating the metadata.
  const ambiguous=rows.some(c=>c!==match&&c.name===match.name&&c.ref===match.ref);
  return '<strong>'+esc(match.name)+'</strong><span class="ascension-card-ref">'+esc(match.ref)+'</span>'+(ambiguous?'<span class="ascension-option-meta">'+esc(match.tcg)+'</span>'+(match.set?'<span class="ascension-option-meta">'+esc(match.set)+'</span>':''):'');
 }
 // Do not infer fields from opaque answer values. Only format a label whose identity is verifiable.
 const dated=raw.match(/^(\d{4}-\d{2}-\d{2})( : .+)?$/);
 if(dated)return esc(ascensionDisplayDates(dated[1]))+esc(dated[2]||'');
 const supplied=ascensionLinkCard(raw);
 if(supplied)return ascensionLinkCardMarkup(supplied);
 const located=raw.match(/^(#\d+) · (.+)$/),card=located&&ascensionLinkCard(located[2]);
 if(card)return '<small>'+esc(located[1])+'</small>'+ascensionLinkCardMarkup(card);
 return esc(raw);
}
// Historic question strings are immutable. Parse only the explicitly known
// templates and their already supplied labels; never enrich them from state.
function ascensionEmbeddedQuestion(text){
 const labels=(source,count,separator=' / ')=>{
  const parts=source.split(separator);
  if(parts.length!==count)return null;
  const cards=parts.map(raw=>{const c=ascensionLinkCard(raw);return c?{...c,label:raw}:null;});
  return cards.every(Boolean)?cards:null;
 };
 const promptHtml=prompt=>'<p class="ascension-consigne">'+esc(ascensionDisplayDates(prompt))+'</p>';
 const section=(title,cards,ordered=false,reference=false)=>{
  const rows=cards.map((c,i)=>({...c,code:ordered?String(i+1):undefined}));
  const fields=cards.some(c=>c.set)?['tcg','set']:cards.some(c=>c.tcg)?['tcg']:[];
  return '<section class="ascension-evidence-section'+(reference?' ascension-reference-group':'')+'"><h4 class="ascension-evidence-caption">'+esc(title)+'</h4>'+ascensionEvidenceGallery(rows,fields)+'</section>';
 };
 const result=(prompt,groups,range)=>({rows:groups.flatMap(g=>g.cards),html:promptHtml(prompt)+groups.map(g=>section(g.title,g.cards,g.ordered,g.reference)).join(''),numberRange:range});
 const grouped=(prompt,ref,others,count,range)=>{
  const anchor=labels(ref,1),cards=labels(others,count);
  if(!anchor||!cards)return null;
  return result(prompt,[{title:'Carte de référence',cards:anchor,reference:true},{title:'Cartes à examiner',cards}],range);
 };
 // Format the persisted constraint template without changing its answer tokens.
 const chain=text.match(/^Composez une chaîne de lecture indépendante de l’ordre historique : (.+) précède (.+) ; (.+) doit suivre \2\.$/);
 if(chain){
  const cards=[chain[1],chain[2],chain[3]].map(raw=>ascensionLinkCard(raw));
  if(cards.every(Boolean)){
   const identity=c=>'<strong class="ascension-constraint-name">'+esc(c.name)+'</strong>'+(cards.some(other=>other!==c&&other.name===c.name)?'<span class="ascension-card-ref">'+esc(c.ref+' · '+c.tcg+(c.set?' · '+c.set:''))+'</span>':'');
   const clue=(a,relation,b)=>'<div class="ascension-constraint">'+identity(a)+'<span class="ascension-constraint-relation">doit être placée <strong>'+relation+'</strong></span>'+identity(b)+'</div>';
   return {rows:[],html:promptHtml('Remets les trois cartes dans l’ordre en suivant les indices.')+'<div class="ascension-constraints" role="group" aria-label="Indices d’ordre">'+clue(cards[0],'avant',cards[1])+clue(cards[2],'après',cards[1])+'</div><p class="ascension-instruction">L’ordre d’acquisition ne compte pas.</p>'};
  }
 }
 let repair=text.match(/^Le cartouche de (.+) contient une lacune : (.+)\. Quel caractère a disparu \?$/);
 if(repair){const c=ascensionLinkCard(repair[1]);if(c)return result('Quel caractère a disparu de cette référence ?',[{title:'Référence à compléter',cards:[{...c,ref:repair[2]}],reference:true}]);return {rows:[],html:promptHtml('Quel caractère a disparu de cette référence ?')+'<div class="ascension-text-evidence"><p>'+esc(repair[2])+'</p></div>'};}
 const membership=text.match(/^À quel monde appartient (.+) · ([^·]+) \?$/);
 if(membership)return result('À quel TCG appartient cette carte ?',[{title:'Carte de référence',cards:[{name:membership[1],ref:membership[2],tcg:'',set:''}],reference:true}]);
 let m=text.match(/^Combien des deux balises (.+) partagent le libellé de set de (.+) mais proviennent d’un autre monde \?$/);
 if(m)return grouped('Parmi les deux cartes ci-dessous, combien appartiennent à une extension portant le même nom que celle de la carte de référence, mais à un TCG différent ?',m[2],m[1],2,[0,2]);
 m=text.match(/^Combien des balises (.+) partagent exactement un des deux attributs \(langue, monde\) de (.+) \?$/);
 if(m)return grouped('Combien de cartes partagent une seule des deux caractéristiques de la carte de référence (langue ou TCG, mais pas les deux) ?',m[2],m[1],3,[0,3]);
 m=text.match(/^Combien des trois dernières balises partagent simultanément l’éditeur ET le crédit d’illustration de (.+) \? (.+)$/);
 if(m)return grouped('Combien des trois cartes à examiner ont à la fois le même éditeur et le même illustrateur que la carte de référence ?',m[1],m[2],3,[0,3]);
 m=text.match(/^Combien des trois autres balises partagent à la fois la langue et la finition de (.+) : (.+) \?$/);
 if(m)return grouped('Combien des trois cartes à examiner partagent à la fois la langue et le Type de la carte de référence ?',m[1],m[2],3,[0,3]);
 const listTemplates=[
  [/^Combien de ces entrées occupent une position paire \? (.+)$/,'Combien de ces cartes occupent une position paire dans le Binder ?',3,' / ',[0,3]],
  [/^Les balises suivantes ont été mélangées\. Combien changeraient de position si elles étaient classées par nom \? (.+)$/,'Combien de ces cartes changeraient de position si vous les classiez par nom ?',4,' / ',[0,4],true],
  [/^Combien d’illustrateurs différents sont crédités dans ce groupe \? (.+)$/,'Combien d’illustrateurs différents sont crédités sur ces cartes ?',5,' / ',[1,5]],
  [/^Combien de mondes sont représentés par ces balises \? (.+)$/,'Combien de TCG différents sont représentés par ces cartes ?',5,' / ',[1,5]],
  [/^Quelle est l’année médiane de sortie de ces trois cartes \? (.+)$/,'Quelle est l’année médiane de sortie de ces trois cartes ?',3],
  [/^Combien de décennies différentes couvrent les dates de sortie des quatre cartes \? (.+)$/,'Combien de décennies différentes sont représentées par les années de sortie de ces cartes ?',4,' / ',[1,4]],
  [/^Additionnez les numéros d’ordre des deux balises : (.+)$/,'Additionnez les numéros d’ordre de ces deux cartes dans le Binder.',2],
  [/^Combien de paires, parmi ces cartes, partagent leur langue mais pas leur monde \? (.+)$/,'Combien de paires de cartes ont la même langue mais des TCG différents ?',4,' / ',[0,6]],
  [/^Combien de pages théoriques séparent les deux positions de (.+) \?$/,'Combien de pages théoriques séparent ces deux cartes ?',2,' et '],
  [/^Quelle est l’année moyenne de sortie, arrondie à l’unité, de (.+) \?$/,'Quelle est l’année moyenne de sortie de ces cartes, arrondie à l’unité ?',4],
  [/^Quelle langue occupe le plus de positions dans (.+) \?$/,'Quelle langue est la plus représentée parmi ces cartes ?',5],
  [/^Combien de ces quatre cartes sont strictement antérieures à (\d{4}) : (.+) \?$/,m=>'Combien de ces cartes sont sorties avant '+m[1]+' ?',4,' / ',[0,4]],
  [/^Combien de couleurs distinctes couvre l’ensemble (.+) \?$/,'Combien de couleurs différentes sont représentées par ces cartes ?',4,' / ',[1,8]],
  [/^Combien de changements d’origine observe-t-on le long des cinq balises (.+) \?$/,'Combien de changements d’origine d’acquisition observez-vous entre ces cartes, dans l’ordre indiqué ?',5,' / ',[0,4],true],
  [/^Classez ces cartes selon la date de sortie, de la plus ancienne à la plus récente : (.+)\.$/,'Classez ces cartes selon leur date de sortie, de la plus ancienne à la plus récente.',3],
  [/^Combien de paires sont inversées par rapport à l’ordre historique dans la séquence (.+) \?$/,'Combien de paires de cartes sont dans l’ordre inverse de leur ordre historique dans le Binder ?',4,' → ',[0,6],true],
  [/^Combien d’années de sortie apparaissent exactement deux fois parmi (.+) \?$/,'Combien d’années de sortie sont représentées exactement deux fois parmi ces cartes ?',5,' / ',[0,2]],
  [/^Une seule permutation de deux inscriptions a altéré cette séquence historique : (.+)\. Sélectionnez les deux inscriptions à échanger pour retrouver l’ordre\.$/,'Deux cartes ont été échangées. Sélectionnez celles qu’il faut permuter pour retrouver l’ordre historique.',3,' → ',undefined,true],
  [/^L’extrait du (\d{4}-\d{2}-\d{2}) a perdu une de ces inscriptions : (.+)\. Retrouvez la troisième inscription attestée\.$/,m=>'Quelle autre carte figure dans l’entrée du '+m[1]+' avec ces deux cartes ?',2,' ; ']
 ];
 for(const [pattern,prompt,count,separator,range,ordered] of listTemplates){
  m=text.match(pattern);if(!m)continue;
  const cards=labels(m.at(-1),count,separator);if(!cards)return null;
  return result(typeof prompt==='function'?prompt(m):prompt,[{title:ordered?'Cartes dans l’ordre indiqué':'Cartes à examiner',cards,ordered}],range);
 }
 // Also separate a single full card label from its question without supplying
 // the missing field the player is being asked to find.
 const singleTemplates=[
  [/^Retrouvez le numéro d’ordre de (.+) dans le registre\.$/,'Quel est le numéro d’ordre de cette carte dans le Binder ?'],
  [/^Quelle carte précède immédiatement (.+) dans les archives \?$/,'Quelle carte précède immédiatement cette carte dans le Binder ?'],
  [/^Quelle carte se trouve deux positions après (.+) \?$/,'Quelle carte se trouve deux positions après cette carte ?'],
  [/^Quel artisan est crédité sur (.+) \?$/,'Quel illustrateur est crédité sur cette carte ?'],
  [/^Quel éditeur a publié (.+) \?$/,'Quel éditeur a publié cette carte ?'],
  [/^Parmi ces cartes, laquelle partage le crédit de (.+) \?$/,'Quelle carte partage le même illustrateur que cette carte ?'],
  [/^Quelle couleur est renseignée pour (.+) \?$/,'Quelle couleur est renseignée pour cette carte ?'],
  [/^Retrouvez la rareté native de (.+)\.$/,'Quelle est la rareté native de cette carte ?'],
  [/^Rétablissez la finition enregistrée de (.+)\.$/,'Quel est le Type enregistré pour cette carte ?'],
  [/^Quelle origine a été enregistrée pour (.+) \?$/,'Quelle origine d’acquisition a été enregistrée pour cette carte ?'],
  [/^Quelle langue est imprimée sur (.+) \?$/,'Dans quelle langue cette carte est-elle imprimée ?'],
  [/^En quelle année l’extension de (.+) est-elle sortie \?$/,'En quelle année l’extension de cette carte est-elle sortie ?'],
  [/^Dans quelle poche \(1 à 12\) se trouve (.+) selon l’ordre historique par pages de douze \?$/,'Dans quelle poche (1 à 12) se trouve cette carte selon l’ordre historique par pages de douze ?',[1,12]],
  [/^Dans quel intervalle de cinq ans se situe la sortie de (.+) \?$/,'Dans quel intervalle de cinq ans se situe la sortie de cette carte ?'],
  [/^Retrouvez (.+) dans la collection et consultez son véritable détail de Prestige\.$/,'Retrouvez cette carte dans la collection et consultez son détail de Prestige.']
 ];
 for(const [pattern,prompt,range] of singleTemplates){
  m=text.match(pattern);if(!m)continue;
  const cards=labels(m[1],1);if(!cards)return null;
  return result(prompt,[{title:'Carte de référence',cards,reference:true}],range);
 }
 return null;
}
function ascensionEvidenceGallery(rows,fields){
 if(rows.length<=2)return '<div class="ascension-evidence-grid">'+rows.map(c=>ascensionCardRow(c,fields)).join('')+'</div>';
 return '<section class="ascension-dossier-file ascension-evidence-gallery" aria-label="Cartes à examiner"><div class="ascension-dossier-track" data-a-carousel-track tabindex="0" aria-label="Cartes à examiner">'+rows.map((c,i)=>'<div class="ascension-dossier-sheet" role="group" aria-label="Carte '+(i+1)+' sur '+rows.length+'">'+ascensionCardRow(c,fields)+'</div>').join('')+'</div><div class="ascension-dossier-nav"><button type="button" data-a-carousel-move="-1" aria-label="Carte précédente" disabled>←</button><small data-a-carousel-count aria-live="polite">Carte 1 / '+rows.length+'</small><button type="button" data-a-carousel-move="1" aria-label="Carte suivante">→</button></div></section>';
}
function ascensionQuestionMarkup(text,{dossier=false,memory=false}={}){
 let raw=String(text??''),lines=raw.split('\n'),rows=[],prompt=lines.shift()||'';
 const discriminant=prompt.match(/^Un seul de ces trois critères isole (.+) parmi les inscriptions suivantes\. Lequel \?$/);
 if(!dossier&&!memory&&discriminant&&lines.length===3){
  const parsed=lines.map(line=>{
   const p=line.split(' · '),n=p.length,k=n-3;
   if(![6,7].includes(n)||p.some(v=>!v)||p[2]!==p[n-1])return null;
   return {name:p[0],ref:p[1],tcg:p[2],set:n===7?p[3]:'',illustrator:p[k],publisher:p[k+1],label:p.slice(0,k).join(' · ')};
  });
  const targets=parsed.filter(c=>c?.label===discriminant[1]);
  if(parsed.every(Boolean)&&targets.length===1){
   const target=targets[0],fields=['illustrator','publisher','tcg'],ambiguous=parsed.some(c=>c!==target&&c.name===target.name&&c.ref===target.ref);
   const identity=target.name+' · '+target.ref+(ambiguous?' · '+target.tcg+(target.set?' · '+target.set:''):'');
   const promptHtml='<p class="ascension-consigne">'+esc('Quel critère distingue '+identity+' des deux autres cartes ?')+'</p>';
   return {rows:parsed,fields,promptHtml,html:promptHtml+ascensionEvidenceGallery(parsed,fields)};
  }
 }
 // The comparison template historically joins its question and first row on the same line.
 const comparison=prompt.match(/^(Sur ces cinq champs \(univers, extension, langue, finition, rareté\), combien diffèrent \?) (.+)$/);
 if(comparison){prompt=comparison[1];lines.unshift(comparison[2]);}
 if(dossier){lines=raw.split('\n');prompt='';}
 if(!dossier&&!memory&&!lines.length){const embedded=ascensionEmbeddedQuestion(prompt);if(embedded)return embedded;}
 const parsed=lines.map(l=>ascensionRows(l,dossier));
 if(lines.length&&parsed.every(Boolean)){
  rows=/^Combien de paires de cartes sont dans l’ordre inverse de leur ordre d’ajout/.test(prompt)?parsed.map((c,i)=>({...c,code:String(i+1)})):parsed;
  const fields=dossier?['tcg','set','lang','type','rarity','illustrator','publisher','year']:
   /^Une seule inscription contredit|^Sélectionnez uniquement les cartes qui satisfont|^Formez le plus petit groupe/.test(prompt)?['tcg','lang']:
   /^Trois identités sont comparées/.test(prompt)?['tcg']:['tcg','set','lang','type','rarity'];
  const promptHtml=prompt?'<p class="ascension-consigne">'+esc(ascensionConsigne(prompt))+'</p>':'';
  return {rows,fields,promptHtml,html:promptHtml+ascensionEvidenceGallery(rows,fields),...(comparison?{numberRange:[0,5]}:{})};
 }
 // Separate supplied evidence and ordered memory excerpts; never consult the live collection for hidden information.
 if(memory){
  const items=raw.split(/\n| → /);
  return {rows,html:'<p class="ascension-consigne">Mémorisez ces informations, puis appuyez sur « Je suis prêt ».</p><ol class="ascension-memory-list">'+items.map(v=>'<li>'+ascensionOptionLabel(v)+'</li>').join('')+'</ol>'};
 }
 const list=prompt.split(' / ');
 // Only split known card-list forms (not ratios or reference slashes).
 if(list.length>1&&list.every(v=>v.includes(' · '))){
  const first=list.shift(),before=first.match(/^(.*?(?:\? |: ))(.+)$/);
  if(before){prompt=before[1].trim();list.unshift(before[2]);return {rows,html:'<p class="ascension-consigne">'+esc(ascensionConsigne(prompt))+'</p><ul class="ascension-memory-list">'+list.map(v=>'<li>'+ascensionOptionLabel(v)+'</li>').join('')+'</ul>'};}
 }
 return {rows,html:(prompt?'<p class="ascension-consigne">'+esc(ascensionConsigne(prompt))+'</p>':'')+(lines.length?'<div class="ascension-text-evidence">'+lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'</div>':'')};
}
function ascensionNextDaily(q){
 const completed=Date.parse(q.completedAt),end=Number(q.end);
 const next=Number.isFinite(completed)?Math.min(completed+3*ascensionCore.HOUR,end):end;
 if(!Number.isFinite(next))return '';
 const date=new Date(next),today=ascensionCore.calendar(Date.now()),tomorrow=ascensionCore.shift(today,1),day=ascensionCore.calendar(next);
 const when=day===today?'aujourd’hui':day===tomorrow?'demain':date.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',day:'numeric',month:'long'});
 const time=date.toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).replace(':',' h ');
 return '<div class="rpg-quest-next"><div><span class="rpg-quest-next-label">Prochaine quête journalière</span>Disponible '+esc(when)+' à <time datetime="'+date.toISOString()+'">'+esc(time)+'</time></div></div>';
}
function ascensionNextAdventure(q,cadence=q?.cadence){
 if(!q||!(q.done||q.failed)||!['weekly','monthly'].includes(cadence))return '';
 const monthly=cadence==='monthly',key=String(q.period||''),first=monthly?key+'-01':key;
 if(!(monthly?/^\d{4}-\d{2}$/:/^\d{4}-\d{2}-\d{2}$/).test(key))return '';
 const firstAt=Date.parse(first+'T12:00:00Z');if(!Number.isFinite(firstAt)||new Date(firstAt).toISOString().slice(0,10)!==first)return '';
 let next;try{next=ascensionCore.range(cadence,key).end;}catch(_){return '';}
 if(!Number.isFinite(next))return '';
 const date=new Date(next),nextYear=ascensionCore.calendar(next).slice(0,4),thisYear=ascensionCore.calendar(Date.now()).slice(0,4);
 const when=date.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',weekday:'long',day:'numeric',month:'long',...(nextYear!==thisYear?{year:'numeric'}:{})}).replace(/\b1 /,'1er ');
 const time=date.toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).replace(/^0/,'').replace(':',' h ').replace(/ h 00$/,' h');
 return '<div class="rpg-quest-next"><div><span class="rpg-quest-next-label">Prochaine quête '+(monthly?'mensuelle':'hebdomadaire')+'</span>Disponible '+esc(when)+' à <time datetime="'+date.toISOString()+'">'+esc(time)+'</time></div></div>';
}
// Association views are derived only from the already revealed strings and raw choices.
// Never consult answer/sequence, the live collection, or unrevealed stages to build them.
function ascensionLinkCard(raw,extra=0){
 const parts=String(raw).split(' · '),n=parts.length-extra;
 if(![3,4].includes(n)||parts.some(v=>!v))return null;
 return {name:parts[0],ref:parts[1],tcg:parts[2],set:n===4?parts[3]:'',extra:parts.slice(n)};
}
function ascensionLinkCardMarkup(c){
 return '<strong>'+esc(c.name)+'</strong><span class="ascension-card-ref">'+esc(c.ref)+' · '+esc(c.tcg)+'</span>'+(c.set?'<span class="ascension-option-meta">'+esc(c.set)+'</span>':'');
}
function ascensionLinkFields(values,labels){
 return '<span class="ascension-link-fields">'+values.map((v,i)=>'<span><small>'+esc(labels[i])+'</small><strong>'+esc(v)+'</strong></span>').join('')+'</span>';
}
function ascensionLinkView(x,button){
 const options=x.options;
 if(!Array.isArray(options)||!options.length||options.some(v=>typeof v!=='string')||new Set(options).size!==options.length)return null;
 const text=String(x.text||'');
 const wrap=(prompt,controls)=>({prompt:'<p class="ascension-consigne">'+esc(prompt)+'</p>',controls,custom:true});
 const group=(pairs,prompt,field)=>{
  if(pairs.some(v=>!v))return null;
  const cards=[...new Set(pairs.map(p=>p.card))],values=[...new Set(pairs.map(p=>p.value))];
  if(cards.length!==2||values.length!==2||pairs.length!==4||!cards.every(c=>values.every(v=>pairs.filter(p=>p.card===c&&p.value===v).length===1)))return null;
  const parsed=cards.map(c=>ascensionLinkCard(c));if(parsed.some(c=>!c))return null;
  const html=cards.map((c,i)=>'<fieldset class="ascension-link-group" data-a-link-group><legend>'+esc(field)+'</legend><div class="ascension-link-subject">'+ascensionLinkCardMarkup(parsed[i])+'</div><div class="ascension-link-options">'+values.map(v=>{const p=pairs.find(p=>p.card===c&&p.value===v);return '<button type="button" class="ascension-link-option" data-a-choice="'+esc(p.raw)+'" aria-pressed="false">'+esc(field==='Date d’acquisition'?ascensionDisplayDates(v):v)+'<span class="ascension-link-radio" aria-hidden="true"></span></button>';}).join('')+'</div></fieldset>').join('');
  return wrap(prompt,'<div class="ascension-link-matching" data-a-link-matching>'+html+'<div class="ascension-link-count" role="status">Associations sélectionnées : <strong data-a-link-count>0 / '+cards.length+'</strong></div>'+button('','Valider les associations').replace('<button ','<button disabled data-a-link-submit ')+'</div>');
 };
 if(x.kind==='multi'&&text==='Rétablissez les deux associations exactes. Sélectionnez les deux liens, puis validez.'){
  return group(options.map(raw=>{const p=raw.split(' ↔ ');return p.length===2?{card:p[0],value:p[1],raw}:null;}),'Associez chaque carte à son illustrateur.','Illustrateur');
 }
 if(x.kind==='multi'&&text==='Rattachez les deux inscriptions à leur journée véritable.'){
  return group(options.map(raw=>{const m=raw.match(/^(\d{4}-\d{2}-\d{2}) : (.+)$/);return m?{card:m[2],value:m[1],raw}:null;}),'Associez chaque carte à sa date d’acquisition.','Date d’acquisition');
 }
 if(x.kind==='sequence'&&text.startsWith('Associez successivement chaque balise à son couple monde / langue : ')){
  const labels=text.slice('Associez successivement chaque balise à son couple monde / langue : '.length).split(' / '),cards=labels.map(v=>ascensionLinkCard(v)),pairs=options.map(v=>v.split(' · ')),i=Number(x.progress);
  if(cards.length!==options.length||cards.some(c=>!c)||pairs.some(p=>p.length!==2)||!Number.isInteger(i)||i<0||i>=cards.length)return null;
  // The original sequential validation is deliberately retained (no new atomic submission).
  const html='<div class="ascension-link-subject ascension-link-current ascension-association-card" tabindex="-1"><small>Carte '+(i+1)+' sur '+cards.length+'</small>'+'<strong>'+esc(cards[i].name)+'</strong><span class="ascension-card-ref">'+esc(cards[i].ref)+'</span></div>';
  const buttons=options.slice().sort((a,b)=>a.localeCompare(b,'fr')).map(v=>{const [tcg,lang]=v.split(' · ');return button(v,'<strong>'+esc(tcg)+'</strong><span class="ascension-association-lang"><small>Langue</small> '+esc(lang)+'</span>',x.kind,true);}).join('');
  return {prompt:'<p class="ascension-consigne">Retrouvez le TCG et la langue de cette carte.</p>'+html,controls:buttons,sequential:true,custom:true};
 }
 if(x.kind!=='answer')return null;
 if(text==='Entre quelles balises l’écart d’archive est-il le plus grand ?'){
  const parse=raw=>{const old=ascensionLinkCard(raw);if(old)return old;const c=ascensionLinkCard(raw,2);return c?{...c,lang:c.extra[0],type:c.extra[1]}:null;};
  const pairs=options.map(raw=>raw.split(' → '));
  if(pairs.length!==3||pairs.some(p=>p.length!==2||p.some(v=>!parse(v))))return null;
  const labels=[...new Set(pairs.flat())],cards=labels.map(raw=>({...parse(raw),label:raw}));
  if(cards.length!==4)return null;
  // Alphabetical presentation conveys no Binder position or distance. Use only
  // the identities already supplied by the stored choices, never the collection.
  cards.sort((a,b)=>a.label.localeCompare(b.label,'fr'));
  const short=raw=>{
   const c=cards.find(c=>c.label===raw),sameName=cards.filter(v=>v.name===c.name);
   let name=c.name;if(sameName.length>1){name+=' · '+c.ref;if(sameName.some(v=>v!==c&&v.ref===c.ref)){if(sameName.every(v=>v.tcg===c.tcg&&v.set===c.set)&&c.lang&&c.type)name+=' · '+c.lang+' · '+c.type;else name+=' · '+c.tcg+(c.set?' · '+c.set:'');}}
   return name;
  };
  return {prompt:'<p class="ascension-consigne">Entre quelles cartes l’écart dans l’ordre d’ajout au Binder est-il le plus grand ?</p>'+ascensionEvidenceGallery(cards,['tcg','set','lang','type']),controls:'<div class="ascension-link-single">'+options.map((raw,i)=>button(raw,esc(pairs[i].map(short).join(' → ')),x.kind,true)).join('')+'</div>',custom:true};
 }
 if(text==='Un seul de ces couples univers / extension figure dans votre collection. Retrouvez le lien attesté.'||text==='Une seule combinaison de cette matrice univers/langue est absente de votre collection. Identifiez-la.'){
  const matrix=text.includes('matrice'),sep=matrix?' · ':' / ',pairs=options.map(v=>v.split(sep));
  if(pairs.some(p=>p.length!==2||p.some(v=>!v)))return null;
  return wrap(matrix?'Quelle association TCG / langue est absente de votre collection ?':'Quelle association TCG / Set existe dans votre collection ?','<div class="ascension-link-single">'+options.map((v,i)=>button(v,ascensionLinkFields(pairs[i],['TCG',matrix?'Langue':'Set']),x.kind,true)).join('')+'</div>');
 }
 if(text.startsWith('Deux exemplaires strictement identiques ne peuvent être enregistrés séparément. Quelle empreinte serait identique à ')&&text.endsWith(' ?')){
  const raw=text.slice('Deux exemplaires strictement identiques ne peuvent être enregistrés séparément. Quelle empreinte serait identique à '.length,-2),base=raw.split(' · '),choices=options.map(v=>v.split(' · '));
  if(base.length!==5||choices.some(v=>v.length!==5))return null;
  const details=v=>ascensionLinkFields(v,['TCG','Référence','Nom','Type','Langue']);
  return {prompt:'<p class="ascension-consigne">Quelle fiche décrit exactement le même exemplaire ?</p><div class="ascension-link-subject"><small>Exemplaire de référence</small>'+details(base)+'</div>',controls:'<div class="ascension-link-single">'+options.map((v,i)=>button(v,details(choices[i]),x.kind,true)).join('')+'</div>',custom:true};
 }
 if(text==='Identifiez la paire réellement liée par une variante légitime.'){
  const pairs=options.map(v=>v.split(' / '));
  if(pairs.some(p=>p.length!==2||p[0]!==pairs[0][0]))return null;
  const base=ascensionLinkCard(pairs[0][0],2),cards=pairs.map(p=>ascensionLinkCard(p[1],2));
  if(!base||cards.some(c=>!c))return null;
  const detail=c=>ascensionLinkCardMarkup(c)+ascensionLinkFields(c.extra,['Langue','Type']);
  return {prompt:'<p class="ascension-consigne">Quelle carte forme une variante légitime avec la carte de référence ?</p><div class="ascension-link-subject"><small>Carte de référence</small>'+detail(base)+'</div>',controls:'<div class="ascension-link-single">'+options.map((v,i)=>button(v,detail(cards[i]),x.kind,true)).join('')+'</div>',custom:true};
 }
 // Audit/reconciliation: the displayed evidence may intentionally contain incorrect
 // credits. Preserve those exact strings, not the live card's correct data.
 if(text.startsWith('Une ligne associe un crédit exact à un crédit erroné. Repérez-la dans cet extrait :\n')||text.startsWith('Une seule référence a été déplacée. Comparez au registre :\n')){
  const credit=text.startsWith('Une ligne'),rows=text.split('\n').slice(1).map(l=>l.split(credit?' / ':' — '));
  if(rows.length!==options.length||rows.some(p=>p.length!==(credit?3:2)||!ascensionLinkCard(p[0]))||!options.every(v=>rows.filter(p=>p[0]===v).length===1))return null;
  return wrap(credit?'Quelle carte présente un crédit erroné ?':'Quelle carte présente une référence erronée ?','<div class="ascension-link-single">'+options.map(v=>{const p=rows.find(p=>p[0]===v);return button(v,ascensionLinkCardMarkup(ascensionLinkCard(v))+ascensionLinkFields(p.slice(1),credit?['Illustrateur affiché','Éditeur affiché']:['Référence affichée']),x.kind,true);}).join('')+'</div>');
 }
 return null;
}
// Dossier presentation is transient; stored evidence and answer tokens stay unchanged.
function ascensionDossierMarkup(q,x,question,proof,evidence,controls){
 const cards=evidence.rows?.length?'<div class="ascension-dossier-track" data-a-carousel-track tabindex="0" aria-label="Cartes du dossier">'+evidence.rows.map((c,i)=>'<div class="ascension-dossier-sheet" role="group" aria-label="Carte '+(i+1)+' sur '+evidence.rows.length+'">'+ascensionCardRow(c,evidence.fields)+'</div>').join('')+'</div><div class="ascension-dossier-nav"><button type="button" data-a-carousel-move="-1" aria-label="Carte précédente" disabled>←</button><small data-a-carousel-count aria-live="polite">Carte 1 / '+evidence.rows.length+'</small><button type="button" data-a-carousel-move="1" aria-label="Carte suivante"'+(evidence.rows.length<2?' disabled':'')+'>→</button></div>':evidence.html;
 const options=x.cases?.[x.progress]?.options||[],short=options.length===4&&options.every(v=>String(v).length<=8);
 return `<div class="ascension-stage ascension-dossier" data-a-dossier="${esc(x.id)}" data-a-dossier-quest="${esc(q.id)}"><div>${!x.required?'<small class="ascension-optional">Objectif facultatif</small>':''}<div class="ascension-dossier-status" role="status"><span>✓ Questions validées</span><strong>${x.progress} / ${x.target}</strong></div><div class="ascension-dossier-intro">${question.html}</div><div class="ascension-dossier-question" tabindex="-1"><small>Question ${x.progress+1} sur ${x.target}</small>${proof.html}</div><section class="ascension-dossier-file" aria-label="Cartes du dossier"><h4 class="ascension-evidence-caption">Cartes du dossier</h4>${cards}</section><div class="ascension-actions ascension-dossier-answers${short?' ascension-dossier-answers-short':''}">${controls}</div></div></div>`;
}
function ascensionBindCarousels(root){
 root.querySelectorAll('[data-a-carousel-track]').forEach(track=>{
  const file=track.closest('.ascension-dossier-file'),sheets=[...track.children];
  const index=()=>sheets.reduce((best,sheet,i)=>Math.abs(sheet.offsetLeft-track.scrollLeft)<Math.abs(sheets[best].offsetLeft-track.scrollLeft)?i:best,0);
  const update=()=>{const i=index();file.querySelector('[data-a-carousel-count]').textContent='Carte '+(i+1)+' / '+sheets.length;file.querySelector('[data-a-carousel-move="-1"]').disabled=i===0;file.querySelector('[data-a-carousel-move="1"]').disabled=i===sheets.length-1;};
  track.addEventListener('scroll',update,{passive:true});
  file.querySelectorAll('[data-a-carousel-move]').forEach(b=>b.onclick=()=>{const next=Math.max(0,Math.min(sheets.length-1,index()+Number(b.dataset.aCarouselMove)));track.scrollTo({left:sheets[next].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
 });
}
function ascensionStepTransition(b,q,x,callback,root){
 const stage=b.closest('.ascension-stage');if(!stage)return callback();
 const action=b.dataset.aAction,association=stage.classList.contains('ascension-association');
 const title=action==='memoryStart'?'Observation terminée':action==='memoryRetry'?'Relecture de la transmission':x.kind==='choice'?'Choix enregistré':x.kind==='attest'?'Confirmation enregistrée':'Réponse validée';
 const message=action==='memoryStart'?'Chargement de l’épreuve…':action==='memoryRetry'?'Chargement des informations à mémoriser…':q.done?'Finalisation de la transmission…':x.completedAt!==null?'Chargement de l’étape suivante…':association?'Chargement de la carte suivante…':'Chargement de la question suivante…';
 stage.querySelector(':scope > div').innerHTML='<div class="ascension-dossier-loading" role="status"><strong>✓ '+title+'</strong><span class="ascension-dossier-loader" aria-hidden="true"></span><span>'+message+'</span></div>';
 stage.scrollIntoView({block:'nearest'});
 setTimeout(()=>{if(!stage.isConnected||!root.isConnected)return;callback();const candidates=[...root.querySelectorAll('[data-a-view-stage]')].filter(el=>el.dataset.aViewQuest===q.id&&el.querySelector('.ascension-stage'));const next=candidates.find(el=>el.dataset.aViewStage===x.id)||candidates[0];const target=next?.querySelector('.ascension-association-card,.ascension-dossier-question,.ascension-consigne');if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});}},1000);
}
function ascensionStageMarkup(q){return q.stages.filter(x=>x.openedAt!==null&&!ascensionCore.branchExcluded(q,x)).map(x=>'<section class="ascension-step" data-a-view-stage="'+esc(x.id)+'" data-a-view-quest="'+esc(q.id)+'">'+ascensionStageContent(q,x)+'</section>').join('');}
function ascensionStageContent(q,x){
 const status=x.completedAt!==null?'done':'active';if(x.techUnavailable)return '<div class="ascension-stage-status" role="status">Étape temporairement indisponible. Le Système recherche une transmission faisable.</div>';if(x.completedAt!==null)return `<div class="ascension-stage-status" data-objective-state="done" role="status">✓ Objectif accompli${x.required?'':' (facultatif)'}</div>`;
 const memorizing=['memory','memorySequence'].includes(x.kind)&&!x.memoryStartedAt;
 const question=ascensionQuestionMarkup(memorizing?x.memoryEvidence:x.text,{memory:memorizing});
 const proof=x.kind==='dossier'?ascensionQuestionMarkup(x.cases?.[x.progress]?.text||''):null;
 const evidence=x.kind==='dossier'?ascensionQuestionMarkup(x.context||'',{dossier:true}):null;
 const button=(v,txt,action=x.kind,formatted=false,card=false)=>`<button type="button"${card?' class="ascension-card-evidence ascension-card-choice"':''} data-a-action="${esc(action)}" data-a-quest="${esc(q.id)}" data-a-stage="${esc(x.id)}" data-a-value="${esc(v)}" data-a-progress="${x.progress}" data-a-mistakes="${q.answerMistakes||0}" data-a-case="${x.kind==='dossier'?x.progress:''}">${formatted?txt:esc(txt)}</button>`;let controls='';
 const answerButton=v=>{const label=ascensionOptionLabel(v,question.rows),html=button(v,label,x.kind,true);return label.includes('ascension-card-ref')?html.replace('<button ','<button class="ascension-identity-choice" '):html;};
 let displayedOptions=x.options;
 if(x.kind==='answer'&&question.numberRange&&Array.isArray(displayedOptions)&&displayedOptions.every(v=>/^\d+$/.test(v))){
  const [min,max]=question.numberRange,valid=displayedOptions.filter(v=>Number(v)>=min&&Number(v)<=max);if(valid.length>=2)displayedOptions=valid;
 }
 const numericAnswers=x.kind==='answer'&&Array.isArray(displayedOptions)&&displayedOptions.length>1&&displayedOptions.every(v=>/^\d+$/.test(v));
 const compactAnswers=x.kind==='answer'&&Array.isArray(displayedOptions)&&displayedOptions.length>=2&&displayedOptions.length<=4&&displayedOptions.every(v=>String(v).length<=25&&!ascensionOptionLabel(v,question.rows).includes('<'));
 if(['answer','choice','sequence'].includes(x.kind)){const values=x.kind==='sequence'?x.options.slice().sort((a,b)=>a.localeCompare(b,'fr')):displayedOptions;controls=values.map(answerButton).join('');}
 if(x.kind==='dossier'&&x.cases?.[x.progress])controls=x.cases[x.progress].options.map(answerButton).join('');
 if(x.kind==='attest')controls=button('confirm','Confirmer');
 if(['memory','memorySequence'].includes(x.kind)){if(!x.memoryStartedAt)controls=button('start','Je suis prêt','memoryStart');else controls=x.options.map(answerButton).join('')+button('retry','Relire la transmission','memoryRetry');}
 if(x.kind==='multi')controls=x.options.map(v=>'<button type="button" data-a-choice="'+esc(v)+'" aria-pressed="false">'+ascensionOptionLabel(v,question.rows)+'</button>').join('')+button('','Valider la sélection');
 const directCards=['answer','multi'].includes(x.kind)&&question.fields&&x.options?.length===question.rows.length&&new Set(question.rows.map(c=>c.label)).size===question.rows.length&&x.options.every(v=>question.rows.some(c=>c.label===v));
 if(directCards){
  controls=x.options.map(v=>{const c=question.rows.find(c=>c.label===v),inner=ascensionCardRow(c,question.fields,true);return x.kind==='multi'?'<button type="button" class="ascension-card-evidence ascension-card-choice" data-a-choice="'+esc(v)+'" aria-pressed="false">'+inner+'</button>':button(v,inner,x.kind,true,true);}).join('')+(x.kind==='multi'?button('','Valider la sélection'):'');
 }
 if(x.kind==='dossier')return ascensionDossierMarkup(q,x,question,proof,evidence,controls);
 const link=ascensionLinkView(x,button);if(link)controls=link.controls;
 if(link?.sequential)return `<div class="ascension-stage ascension-association" data-a-association="${esc(x.id)}" data-a-association-quest="${esc(q.id)}"><div>${!x.required?'<small class="ascension-optional">Objectif facultatif</small>':''}<div class="ascension-dossier-status" role="status"><span>✓ Associations validées</span><strong>${x.progress} / ${x.target}</strong></div>${link.prompt}<div class="ascension-actions ascension-association-answers">${controls}</div></div></div>`;
 const actionLabel=({connect:'Présence',visit:'Navigation',route:'Parcours',acquire:'Acquisition',explore:'Exploration',inspect:'Consultation',quiz:'Épreuve du Quiz',call:'Appel du Système',actionSequence:'Actions successives',evidenceBundle:'Preuves à réunir',either:'Action au choix'})[x.kind];
 const instruction=link?'':x.kind==='multi'?'Sélectionnez toutes les réponses demandées, puis validez.':(['sequence','memorySequence'].includes(x.kind)&&!memorizing?'Appuyez sur les réponses dans l’ordre demandé.': '');
 return `<div class="ascension-stage" data-objective-state="${status}"><div>${!x.required?'<small class="ascension-optional">Objectif facultatif</small>':''}${actionLabel?'<div class="ascension-stage-status">'+actionLabel+' · En cours</div>':''}${['memory','memorySequence'].includes(x.kind)?'<div class="ascension-stage-status">'+(memorizing?'Phase 1 / 2 · Observation':'Phase 2 / 2 · Réponse')+'</div>':''}${link?link.prompt:directCards?question.promptHtml:question.html}${proof?proof.html:''}${x.target>1&&!memorizing?`<div class="ascension-progress ascension-step-status" role="status">${x.kind==='dossier'?'Questions validées : ':['sequence','memorySequence'].includes(x.kind)?'Réponses validées : ':'Progression : '}${x.progress} / ${x.target}</div>`:''}${evidence?'<details class="ascension-evidence" open><summary>Cartes du dossier</summary>'+evidence.html+'</details>':''}${instruction?'<p class="ascension-instruction">'+esc(instruction)+'</p>':''}${x.kind==='multi'&&!link?'<p class="ascension-selection-count" role="status">Sélection : <strong data-a-selection-count>0</strong></p>':''}${controls?(!link?'<h4 class="ascension-evidence-caption ascension-answer-caption">'+(x.kind==='choice'?'Choix':x.kind==='multi'?'Sélection':x.kind==='attest'?'Confirmation':'Réponse')+'</h4>':'')+'<div class="ascension-actions'+(numericAnswers&&!link?' ascension-actions-numeric':compactAnswers&&!link?' ascension-actions-compact':'')+'">'+controls+'</div>':''}</div></div>`;
}
function ascensionAttemptMarkup(q){
 if(q.done||!ascensionCore.dailyAnswerLimited(q))return '';
 const binary=q.stages.some(x=>x.openedAt!==null&&x.completedAt===null&&!ascensionCore.branchExcluded(q,x)&&ascensionCore.binaryAnswer(x));
 if(binary)return '<div class="ascension-attempts ascension-attempts-last" role="status"><strong>Récompense : '+(q.answerMistakes?'50':'100')+' %</strong><span>Question Vrai/Faux ou Oui/Non : une seule tentative. Une erreur fait échouer la quête.</span></div>';
 return '<div class="ascension-attempts'+(q.answerMistakes?' ascension-attempts-last':'')+'" role="status">'+(q.answerMistakes?'<strong>Dernière tentative · Récompense réduite à 50 %</strong><span>Une nouvelle erreur fera échouer cette quête.</span>':'<strong>Récompense : 100 %</strong><span>Première erreur : XP divisée par deux. Deuxième erreur : quête échouée.</span>')+'</div>';
}
function ascensionPanel(q,label){
 const locked=q.stages.some(x=>x.openedAt===null&&!ascensionCore.branchExcluded(q,x)),ratio=ascensionCore.progress(q);
 const success=q.done&&!q.failed&&['Accomplissement','Sublimation'].includes(q.verdict),partial=q.done&&!q.failed&&!success;
 const classes=' ascension-panel'+(success?' rpg-quest-complete':q.done&&q.failed?' rpg-quest-failed':partial?' ascension-partial':'')+(q.done&&q.cadence==='daily'?' rpg-quest-waiting':'');
 let rest=q.done?`<div class="ascension-result"><strong>${esc(q.cadence==='daily'&&success?'Quête accomplie':q.cadence==='daily'&&q.answerFailed?'Quête échouée':q.verdict||'Terminée')}</strong><span>+${Number(q.xpEarned||0).toLocaleString('fr-FR')} XP</span></div>`:ascensionStageMarkup(q)+(locked?'<p><small>La suite de votre chemin demeure scellée.</small></p>':'');
 if(q.cadence==='daily'&&q.answerFailed)rest+='<p class="ascension-feedback">'+(q.answerFailureReason==='binary'?'Une réponse incorrecte à une question Vrai/Faux ou Oui/Non a mis fin à cette quête.':'Deux erreurs ont mis fin à cette quête.')+' Aucun XP attribué.</p>';
 if(q.cadence==='daily'&&q.done)rest+=ascensionNextDaily(q);
 rest+=ascensionNextAdventure(q);
 return `<section class="rpg-panel rpg-quest-card${classes}">${questCardHeader(q.cadence,label,q.title,success)}${q.cadence!=='daily'?`<div class="ascension-quest-progress"><progress aria-label="Progression de la quête" max="100" value="${Math.floor(ratio*100)}"></progress><small>${Math.floor(ratio*100)} %</small></div>`:''}${ascensionAttemptMarkup(q)}${rest}${systemFooter('MOD_Q_'+q.cadence.toUpperCase())}</section>`;
}
function ascensionBind(root,callback=()=>render()){ascensionBindCarousels(root);root.querySelectorAll('[data-a-choice]').forEach(b=>b.onclick=()=>{
 const group=b.closest('[data-a-link-group]'),matching=group?.closest('[data-a-link-matching]');
 const selected=b.getAttribute('aria-pressed')!=='true';
 if(group)group.querySelectorAll('[data-a-choice]').forEach(other=>other.setAttribute('aria-pressed','false'));
 b.setAttribute('aria-pressed',String(selected));const stage=b.closest('.ascension-stage'),count=stage?.querySelector('[data-a-selection-count]');if(count)count.textContent=String(stage.querySelectorAll('[data-a-choice][aria-pressed=true]').length);
 if(matching){const total=matching.querySelectorAll('[data-a-link-group]').length,count=matching.querySelectorAll('[data-a-choice][aria-pressed=true]').length;matching.querySelector('[data-a-link-count]').textContent=count+' / '+total;matching.querySelector('[data-a-link-submit]').disabled=count!==total;b.closest('.ascension-stage')?.querySelector('.ascension-feedback')?.remove();}
 });root.querySelectorAll('[data-a-action]').forEach(b=>b.onclick=()=>{if(!b.isConnected||b.disabled||checkBinderStorage())return;const a=ascensionStore(),q=Object.values(a?.quests||{}).find(x=>x.id===b.dataset.aQuest)||state.rpg.urgent;if(!q||q.id!==b.dataset.aQuest||q.done)return;const x=q.stages.find(x=>x.id===b.dataset.aStage);if(!x||x.openedAt===null||x.completedAt!==null)return;if(Number(b.dataset.aProgress)!==x.progress||Number(b.dataset.aMistakes)!==(q.answerMistakes||0)){callback();return;}const mistakesBefore=q.answerMistakes||0;b.disabled=true;
 let changed=false;try{changed=ascensionEvent(b.dataset.aAction,{quest:q.id,stage:x.id,expectedMistakes:mistakesBefore,progressIndex:x.progress,caseIndex:b.dataset.aCase===''?undefined:Number(b.dataset.aCase),value:b.dataset.aAction==='multi'?[...b.closest('.ascension-stage').querySelectorAll('[data-a-choice][aria-pressed=true]')].map(x=>x.dataset.aChoice):b.dataset.aValue});}catch(error){if(q.kind==='ascensionUrgent'){ascensionIncident(state.rpg.urgent?.id===q.id?state.rpg.urgent:q);try{ascensionUrgentSync();}catch(_){}}b.disabled=false;return;}if(!changed){b.disabled=false;const p=b.closest('.ascension-stage')?.querySelector(':scope > div');if(p&&!p.querySelector('.ascension-feedback'))p.insertAdjacentHTML('beforeend','<small class="ascension-feedback" role="status">Réponse non validée. Vous pouvez réessayer.</small>');return;}if((q.answerMistakes||0)>mistakesBefore){callback();return;}if(x.kind==='dossier'||b.closest('.ascension-association')||!q.done&&['answer','multi','sequence','memory','memorySequence','choice','attest'].includes(x.kind))ascensionStepTransition(b,q,x,callback,root);else callback();});}
// Read-only views of the existing archive and reward ledger. Filters and page
// numbers are transient UI preferences, never changes to the player save.
let ascensionRegisterFilter='all',ascensionRegisterPage=1;
const ascensionRegisterPageSize=10;
function ascensionAdventureHistory(){
 const a=state?.rpg?.ascension;if(!a)return [];
 const unique=new Map();
 for(const q of [...(a.archive||[]),...Object.values(a.quests||{}).filter(q=>q?.done)]){
  if(!q||!['weekly','monthly'].includes(q.cadence))continue;
  unique.set(q.id||[q.cadence,q.period,q.title].join(':'),q);
 }
 return [...unique.values()].map(q=>{
  const receipt=a.receipts?.[q.id],xp=Number(receipt?.xp??q.xpEarned??0);
  const fallback=q.cadence==='monthly'?q.period+'-01':q.period;
  const stamp=Number.isFinite(receipt?.at)?receipt.at:Date.parse(q.completedAt||fallback+'T12:00:00Z');
  return {id:q.id,cadence:q.cadence,title:q.title||receipt?.title||'Aventure de l’Expédition',period:q.period||receipt?.period||'',verdict:receipt?.verdict||q.verdict||'Terminée',xp:Number.isFinite(xp)&&xp>=0?xp:0,stamp:Number.isFinite(stamp)?stamp:0,rewards:Array.isArray(receipt?.discovered)?receipt.discovered:[]};
 }).sort((a,b)=>b.stamp-a.stamp||String(b.period).localeCompare(String(a.period))||String(a.id).localeCompare(String(b.id)));
}
function ascensionAdventurePeriod(row){
 const monthly=row.cadence==='monthly',key=String(row.period),day=monthly?key+'-01':key;
 if(!(monthly?/^\d{4}-\d{2}$/:/^\d{4}-\d{2}-\d{2}$/).test(key))return 'Période non renseignée';
 const at=Date.parse(day+'T12:00:00Z');if(!Number.isFinite(at)||new Date(at).toISOString().slice(0,10)!==day)return 'Période non renseignée';
 const value=new Date(at).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',...(monthly?{}:{day:'numeric'}),month:'long',year:'numeric'});
 return monthly?value.charAt(0).toUpperCase()+value.slice(1):'Semaine du '+value;
}
function ascensionAdventureSummary(rows){const count=rows.length,xp=rows.reduce((n,row)=>n+row.xp,0);return count.toLocaleString('fr-FR')+' aventure'+(count===1?'':'s')+' terminée'+(count===1?'':'s')+' · '+xp.toLocaleString('fr-FR')+' XP remportés';}
function ascensionPlayerExtra(){
 const a=state?.rpg?.ascension;if(!a)return '';const u=state.rpg.urgent,rows=ascensionAdventureHistory();
 return `<section class="rpg-panel ascension-register-card">${u?.kind==='ascensionUrgent'&&['generated','pending','accepted'].includes(u.status)?'<button id="ascension-urgent-open" class="primary">Consulter la transmission urgente</button>':''}<button type="button" id="ascension-register-open" class="ascension-register-entry"><span><strong>Registre des aventures</strong><small>${esc(ascensionAdventureSummary(rows))}</small></span><span aria-hidden="true">›</span></button>${a.rewards?.length?`<details class="ascension-register-rewards"><summary>Récompenses découvertes</summary>${a.rewards.map(x=>`<p>${esc(x.name)}${x.family==='favor'?' · '+x.charges+' utilisation(s) restante(s)':''}</p>`).join('')}</details>`:''}</section>`;
}
function ascensionRegisterPagination(pages,position){
 if(pages<=1)return '';
 return `<nav class="ascension-register-pagination" aria-label="Pagination du registre, ${position}"><button type="button" data-a-register-page="${ascensionRegisterPage-1}" ${ascensionRegisterPage===1?'disabled':''}>Précédente</button><span>Page ${ascensionRegisterPage} / ${pages}</span><button type="button" data-a-register-page="${ascensionRegisterPage+1}" ${ascensionRegisterPage===pages?'disabled':''}>Suivante</button></nav>`;
}
function ascensionAdventureCardMarkup(row){
 const monthly=row.cadence==='monthly',sublimation=row.verdict==='Sublimation',complete=sublimation||row.verdict==='Accomplissement',failed=['Échec','failed'].includes(row.verdict),partial=['Contribution','Réussite partielle'].includes(row.verdict);
 const cadence=monthly?'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/>':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h1M15 15h1M8 18h1M15 18h1"/>';
 const mark=sublimation?'<path fill="currentColor" stroke="none" d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z"/>':failed?'<path d="m6 6 12 12M18 6 6 18"/>':complete?'<path d="m5 12 4 4L19 6"/>':partial?'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>':'<circle cx="12" cy="12" r="7"/>';
 const icon=(shape,kind)=>'<svg class="ascension-register-'+kind+'-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shape+'</svg>';
 return `<section class="ascension-register-adventure${complete?' is-complete':''}${sublimation?' is-sublimation':''}${partial?' is-partial':''}${failed?' is-failed':''}" data-a-adventure-id="${esc(row.id||'')}" data-a-adventure-cadence="${row.cadence}"><div class="ascension-register-adventure-body"><div class="ascension-register-cadence">${icon(cadence,'cadence')}<span>${monthly?'Mensuelle':'Hebdomadaire'}</span></div><h3>${esc(row.title)}</h3><p class="ascension-register-period">${esc(ascensionAdventurePeriod(row))}</p>${row.rewards.length?'<p class="ascension-register-discoveries">'+row.rewards.map(esc).join(' · ')+'</p>':''}</div><div class="ascension-register-result"><strong>${icon(mark,'result')}<span>${esc(row.verdict)}</span></strong><span class="ascension-register-xp">+${row.xp.toLocaleString('fr-FR')} <small>XP</small></span></div></section>`;
}
function renderAscensionRegister(){
 const all=ascensionAdventureHistory(),rows=all.filter(row=>ascensionRegisterFilter==='all'||row.cadence===ascensionRegisterFilter),pages=Math.max(1,Math.ceil(rows.length/ascensionRegisterPageSize));
 ascensionRegisterPage=Math.max(1,Math.min(pages,ascensionRegisterPage));const start=(ascensionRegisterPage-1)*ascensionRegisterPageSize,visible=rows.slice(start,start+ascensionRegisterPageSize);
 const filters=[['all','Toutes'],['weekly','Hebdomadaires'],['monthly','Mensuelles']];
 const root=document.querySelector('#view');
 root.innerHTML=`<section class="rpg-panel ascension-register" aria-labelledby="ascension-register-title"><button type="button" id="ascension-register-back" class="ascension-register-back">← Retour au Joueur</button><header class="ascension-register-heading"><small>Les Voies de l’Ascension</small><h2 id="ascension-register-title">Registre des aventures</h2><p>${esc(ascensionAdventureSummary(all))}</p></header><div class="ascension-register-filters" role="group" aria-label="Filtrer les aventures">${filters.map(([key,label])=>`<button type="button" data-a-register-filter="${key}" aria-pressed="${ascensionRegisterFilter===key}">${label}</button>`).join('')}</div><p class="ascension-register-count" role="status">${rows.length?`${start+1}–${Math.min(start+ascensionRegisterPageSize,rows.length)} sur ${rows.length.toLocaleString('fr-FR')} aventure${rows.length===1?'':'s'}`:'Aucune aventure'+(ascensionRegisterFilter==='weekly'?' hebdomadaire':ascensionRegisterFilter==='monthly'?' mensuelle':'')+' terminée pour le moment.'}</p>${ascensionRegisterPagination(pages,'haut')}<div class="ascension-register-list">${visible.map(ascensionAdventureCardMarkup).join('')}</div>${ascensionRegisterPagination(pages,'bas')}${systemFooter('MOD_ADVENTURES')}</section>`;
 root.querySelector('#ascension-register-back').onclick=()=>{
  const back=()=>{navigateBinder('player');binderRestoreReading(binderReadingHistory.get(binderRouteEntry?.id));document.getElementById('ascension-register-open')?.focus({preventScroll:true});};
  if(!binderBackTo('#/joueur',back))back();
 };
 root.querySelectorAll('[data-a-register-filter]').forEach(button=>button.onclick=()=>{ascensionRegisterFilter=button.dataset.aRegisterFilter;ascensionRegisterPage=1;renderAscensionRegister();root.querySelector('[data-a-register-filter="'+ascensionRegisterFilter+'"]').focus({preventScroll:true});});
 root.querySelectorAll('[data-a-register-page]').forEach(button=>button.onclick=()=>{const next=Number(button.dataset.aRegisterPage);if(!Number.isInteger(next)||next<1||next>pages)return;ascensionRegisterPage=next;renderAscensionRegister();root.querySelector('.ascension-register-count').scrollIntoView({block:'start'});root.querySelector('[data-a-register-filter="'+ascensionRegisterFilter+'"]').focus({preventScroll:true});});
}
function ascensionBindPlayer(){const root=document.querySelector('#view');if(!root)return;ascensionBind(root);root.querySelector('#ascension-urgent-open')?.addEventListener('click',ascensionUrgentDialog);root.querySelector('#ascension-register-open')?.addEventListener('click',()=>{ascensionRegisterFilter='all';ascensionRegisterPage=1;navigateBinder('ascension-register');});}
function ascensionEchoPending(){const a=state?.rpg?.ascension;if(!a)return null;return Object.keys(a.echoes).sort().find(d=>!a.echoAcknowledged?.[d]&&a.echoes[d]?.length)||null;}
function ascensionEchoMarkup(d){const a=state?.rpg?.ascension;return (a?.echoes[d]||[]).filter(r=>r.xp>0).map(r=>`<div>Quête ${r.cadence==='weekly'?'hebdomadaire':'mensuelle'} terminée : +${r.xp.toLocaleString('fr-FR')} XP.</div>`).join('');}
function ascensionEchoAcknowledge(d){const a=state?.rpg?.ascension;if(!a?.echoes[d]?.length||a.echoAcknowledged?.[d])return; (a.echoAcknowledged??={})[d]=true;savePlayerBookkeeping();}
function ascensionJournalInstall(){if(!Number.isFinite(ascensionReleaseEpoch))return;const date=new Date(ascensionReleaseEpoch),parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'longOffset'}).formatToParts(date).map(p=>[p.type,p.value]));const offset=parts.timeZoneName.replace('GMT','');if(!/^[-+]\d\d:\d\d$/.test(offset))return;const at=`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;journalEras['3.12.0']={title:'Les Voies de l’Ascension',at,art:'ascension-ways',story:['Le Système ne se contentait plus d’observer le Joueur. Les Archives s’ouvrirent sur des chemins que nul registre ne pouvait encore décrire.','Le Joueur conservait chaque trésor, chaque trace et chaque victoire. Au-delà des Fondations, des lois nouvelles scellaient les passages de l’Expédition.','Les voies ne se révéleraient qu’à celui qui les traverserait.']};}
function ascensionJournalContent(e){if(e.kind!=='ascension-adventure')return null;return [esc(e.title||'Aventure de l’Expédition'),`<p>${esc(e.cadence==='weekly'?'Hebdomadaire':'Mensuelle')} · ${esc(e.period||'')}</p><p>${esc(e.verdict||'Terminée')} · +${Number(e.xp||0)} XP</p>${(e.rewards||[]).map(name=>'<p>'+esc(name)+'</p>').join('')}`];}

function ascensionGlobalBanner(){const u=state?.rpg?.urgent,header=document.querySelector('header');let b=document.querySelector('#ascension-transmission');const show=u?.kind==='ascensionUrgent'&&(['pending','accepted'].includes(u.status)||u.status==='generated'&&(u.substitute||ascensionCore.urgentWindow(u.nature,Date.now()))||u.done&&u.status!=='notPresented'&&!u.resultShown);if(!show){b?.remove();return;}if(!b){b=document.createElement('button');b.id='ascension-transmission';b.className='rpg-emergency';b.onclick=ascensionUrgentDialog;header?.after(b);}b.textContent=u.done?'Transmission résolue : consulter le verdict':'Transmission urgente disponible';}
function ascensionSanctionClock(){if(document.hidden||document.querySelector('dialog[open]'))return;const sig=['add','exploration','stats','journal','portrait'].map(t=>ascensionSanction(t)?t:'').join('|');if(sig!==ascensionSanctionSignature){ascensionSanctionSignature=sig;if(state?.rpg?.awake)render();}}
