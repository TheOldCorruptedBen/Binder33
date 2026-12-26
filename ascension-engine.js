/* B33 - isolated time and quest domain. No access to DOM, storage or production data. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.B33Ascension=api;})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const HOUR=3600000,DAY=86400000,MIN=60000;
 const clock=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const parts=at=>Object.fromEntries(clock.formatToParts(new Date(at)).map(p=>[p.type,p.value]));
 const calendar=at=>{const p=parts(at);return `${p.year}-${p.month}-${p.day}`};
 const shift=(day,n)=>new Date(Date.parse(day+'T12:00Z')+n*DAY).toISOString().slice(0,10);
 const day=at=>{const p=parts(at),d=`${p.year}-${p.month}-${p.day}`;return Number(p.hour)<9?shift(d,-1):d};
 const dayDistance=(a,b)=>(Date.parse(b)-Date.parse(a))/DAY;
 function at9(d){
  const target=Date.parse(d+'T09:00:00Z');let guess=target;
  for(let i=0;i<3;i++){const p=parts(guess),actual=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);guess+=target-actual;}
  return guess;
 }
 function monthShift(month,n){const d=new Date(month+'-01T12:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7);}
 function period(c,at){const d=day(at);if(c==='daily'||c==='urgent')return d;if(c==='weekly')return shift(d,-((new Date(d+'T12:00Z').getUTCDay()+6)%7));return d.slice(0,7);}
 function range(c,key){const first=c==='monthly'?key+'-01':key;const end=c==='monthly'?monthShift(key,1)+'-01':shift(first,c==='weekly'?7:1);return {start:at9(first),end:at9(end),firstSublimation:c==='weekly'?at9(shift(first,5)):c==='monthly'?at9(shift(first,24)):at9(first)};}
 function activation(c,releaseAt){const key=period(c,releaseAt);return c==='urgent'?releaseAt:range(c,key).end;}
 const dailyRewards=[10,15,20,30],dailyWeights=[.50,.30,.15,.05];
 const urgentRewards=[25,50,75,150],urgentWeights=[.50,.30,.15,.05];
 const grades=['Échec','Contribution','Réussite partielle','Accomplissement','Sublimation'];
 const rewards={weekly:[0,35,65,110,150],monthly:[0,140,260,440,600]};
 const grade=p=>p>=1?4:p>=.8?3:p>=.6?2:p>=.4?1:0;
 function makeState(releaseAt){if(!Number.isFinite(releaseAt))throw Error('Missing verified release epoch');return {schema:1,releaseAt,quests:{},archive:[],history:{daily:[],weekly:[],monthly:[],urgent:[]},receipts:{},echoes:{},sanctions:[],urgentArchive:[],retry:{},sequence:0};}
 const clone=v=>JSON.parse(JSON.stringify(v));
 const randomInt=(rnd,min,max)=>min+Math.floor(Math.min(.999999999,Math.max(0,rnd()))*(max-min+1));
 function weighted(items,weights,rnd){const total=weights.reduce((a,b)=>a+b,0);if(!items.length||!total)return null;let x=rnd()*total;for(let i=0;i<items.length;i++){x-=weights[i];if(x<0)return items[i];}return items.at(-1);}
 function distance(c,old,now){if(c==='monthly'){const n=s=>Number(s.slice(0,4))*12+Number(s.slice(5,7));return n(period(c,now))-n(old.period);}if(c==='weekly')return dayDistance(old.period,period(c,now))/7;return (now-old.at)/DAY;}
 const cooldown={daily:{model:7,family:1,fingerprint:30},weekly:{model:26,family:4},monthly:{model:12,family:3},urgent:{model:30,family:2}};
 const mechanicalIdentity=m=>m.mechanic||m.id;
 function eligibleModel(c,m,h,now){
  const rule=cooldown[c];if(h.some(x=>x.model===mechanicalIdentity(m)&&distance(c,x,now)<rule.model))return false;
  if(c==='daily'||c==='urgent')return !h.slice(-rule.family).some(x=>x.family===m.family);
  return !h.some(x=>x.family===m.family&&distance(c,x,now)<rule.family);
 }
 function select(c,models,history,now,snapshot,rnd=Math.random,predicate=()=>true){
  const compatible=models.filter(m=>m.cadence===c&&eligibleModel(c,m,history,now)&&predicate(m));
  const attempt=model=>{for(let tries=0;tries<(c==='daily'?5:1);tries++){let built;try{built=model.build(snapshot,now,rnd);}catch(_){continue;}if(!built||!Array.isArray(built.stages)||!built.stages.length)continue;
   if(c==='daily'&&history.some(x=>(x.fingerprint===built.fingerprint||x.statement===built.stages.map(v=>v.text).join('\n'))&&(now-x.at)<30*DAY))continue;
   return {model,built};}return null;};
  const pools=[0,1,2,3].map(d=>compatible.filter(v=>v.difficulty===d));
  const drawFrom=pool=>{while(pool.length){const keys=[...new Set(pool.map(mechanicalIdentity))],key=keys[randomInt(rnd,0,keys.length-1)],variants=pool.filter(x=>mechanicalIdentity(x)===key);for(let i=pool.length-1;i>=0;i--)if(mechanicalIdentity(pool[i])===key)pool.splice(i,1);while(variants.length){const model=variants.splice(randomInt(rnd,0,variants.length-1),1)[0],built=attempt(model);if(built)return built;}}return null;};
  if(c==='weekly'||c==='monthly')return drawFrom(compatible);
  const intensity=c==='daily'?dailyWeights:urgentWeights;
  while(pools.some(p=>p.length)){const selected=weighted(pools,intensity.map((w,i)=>pools[i].length?w:0),rnd);const picked=drawFrom(selected);if(picked)return picked;}
  return null;
 }
 function uid(s,c){return `${c}:${++s.sequence}`;}
 function open(s,c,models,now,snapshot,rnd=Math.random){
  const key=period(c,now),r=range(c,key);if(now<activation(c,s.releaseAt))return null;
  const selected=select(c,models,s.history[c],now,snapshot,rnd);if(!selected)return null;
  const {model,built}=selected;
  const q={id:uid(s,c),version:1,kind:'ascension',cadence:c,period:key,model:model.id,mechanic:mechanicalIdentity(model),family:model.family,title:built.title||model.family,difficulty:model.difficulty,createdAt:now,end:r.end,firstSublimation:r.firstSublimation,fingerprint:built.fingerprint||model.id,stages:built.stages.map((x,i)=>({...clone(x),id:String(x.id??i),gate:x.gate??now,required:x.required!==false,weight:x.weight??1,target:x.target??1,progress:0,openedAt:null,completedAt:null,seen:[]})),done:false,rewarded:false,xpEarned:0};
  if(c==='daily')q.dailyNumber=(s.quests.daily?.period===key?s.quests.daily.dailyNumber||1:0)+1;
  if((c==='weekly'||c==='monthly')&&!q.stages.some(x=>x.required&&x.gate>=r.firstSublimation))throw Error('Last required stage is not temporally gated');
  s.quests[c]=q;s.history[c].push({model:q.mechanic||q.model,family:q.family,fingerprint:q.fingerprint,statement:built.stages.map(v=>v.text).join('\n'),at:now,period:key});retainSchedulingHistory(s,c,now);unlock(q,now);return q;
 }
 function branchActive(q,stage){if(!stage.branch)return true;const parent=q.stages.find(x=>x.id===String(stage.branch.from));return Boolean(parent&&parent.completedAt!==null&&parent.selected===stage.branch.value);}
 function branchExcluded(q,stage){if(!stage.branch)return false;const parent=q.stages.find(x=>x.id===String(stage.branch.from));return Boolean(parent&&parent.completedAt!==null&&parent.selected!==stage.branch.value);}
 function unlock(q,now){let changed=false;if(q.done||now>=q.end)return changed;for(const stage of q.stages){if(stage.openedAt!==null||now<stage.gate||!branchActive(q,stage))continue;const parents=(stage.after||[]).map(id=>q.stages.find(x=>x.id===String(id)));if(parents.some(p=>!p||p.completedAt===null))continue;stage.openedAt=Math.max(q.createdAt,stage.gate,...parents.map(x=>x.completedAt));changed=true;}return changed;}
 // Old hydration deleted the implicit single-answer target. Restore only that
 // identifiable shape; other malformed progress must never produce a verdict.
 function repairHydratedTargets(q){let changed=false;for(const x of q.stages||[])if(x.kind==='answer'&&Number.isFinite(x.hydratedAt)&&!Object.hasOwn(x,'target')){x.target=1;changed=true;}return changed;}
 function validProgress(q){return Array.isArray(q.stages)&&q.stages.length>0&&q.stages.filter(s=>s.required&&!branchExcluded(q,s)).every(s=>Number.isFinite(s.weight)&&s.weight>0&&Number.isFinite(s.target)&&s.target>0&&Number.isFinite(s.progress)&&s.progress>=0);}
 function progress(q){if(!validProgress(q))return 0;const stages=q.stages.filter(s=>s.required&&!branchExcluded(q,s));const total=stages.reduce((n,s)=>n+s.weight,0);if(!total)return 0;if(stages.every(x=>x.completedAt!==null))return 1;return Math.min(1-Number.EPSILON,stages.reduce((n,s)=>n+s.weight*Math.min(1,s.progress/s.target),0)/total);}
 function optionalXp(q){return q.stages.filter(x=>!x.required&&x.completedAt!==null).reduce((n,x)=>n+(x.bonusXp||0),0);}
 // Only explicit, valid submissions to verifiable daily questions consume attempts.
 const dailyAnswerKinds=new Set(['answer','multi','sequence','memory','memorySequence','dossier']);
 function dailyAnswerLimited(q){return q?.cadence==='daily'&&q.stages.some(x=>dailyAnswerKinds.has(x.kind)&&x.openedAt!==null&&x.completedAt===null&&!branchExcluded(q,x));}
 function binaryAnswer(stage){
  if(!['answer','memory','dossier'].includes(stage?.kind))return false;
  const options=(stage.kind==='dossier'?stage.cases?.[stage.progress]:stage)?.options;
  if(!Array.isArray(options)||options.length!==2)return false;
  const labels=options.map(x=>String(x).trim().toLocaleLowerCase('fr')).sort().join('|');
  return labels==='non|oui'||labels==='faux|vrai';
 }
 function dailyAnswerOutcome(q,stage,event){
  if(q.cadence!=='daily'||!dailyAnswerKinds.has(stage.kind)||event.kind!==stage.kind||event.quest!==q.id||event.stage!==stage.id||!event.id||stage.seen.includes(String(event.id)))return null;
  if((event.expectedMistakes!==undefined&&event.expectedMistakes!==(q.answerMistakes||0))||(event.progressIndex!==undefined&&event.progressIndex!==stage.progress))return null;
  if(['memory','memorySequence'].includes(stage.kind)&&!stage.memoryStartedAt)return null;
  const item=stage.kind==='dossier'?stage.cases?.[stage.progress]:stage,options=item?.options;
  if(!Array.isArray(options)||stage.kind==='dossier'&&Number(event.caseIndex)!==stage.progress)return null;
  if(stage.kind==='multi'){
   if(!Array.isArray(event.value)||!event.value.length||new Set(event.value).size!==event.value.length||event.value.some(v=>!options.includes(v))||!Array.isArray(stage.answer))return null;
   return JSON.stringify([...event.value].sort())===JSON.stringify([...stage.answer].sort());
  }
  if(!options.includes(event.value))return null;
  const expected=['sequence','memorySequence'].includes(stage.kind)?stage.sequence?.[stage.progress]:item.answer;
  return expected===event.value;
 }
 function apply(q,event){
  if(q.done||q.answerFailed||q.kind==='ascensionUrgent'&&q.status!=='accepted'||event.quest&&event.quest!==q.id||event.at<q.createdAt||event.at>=q.end)return false;let changed=unlock(q,event.at);
  for(const stage of q.stages){if(stage.openedAt===null||stage.techUnavailable||stage.completedAt!==null||event.at<stage.openedAt||event.stage&&event.stage!==stage.id)continue;
   if(q.cadence==='daily'&&dailyAnswerKinds.has(stage.kind)&&event.kind===stage.kind){
    if((event.expectedMistakes!==undefined&&event.expectedMistakes!==(q.answerMistakes||0))||(event.progressIndex!==undefined&&event.progressIndex!==stage.progress))continue;
    if(q.answerMistakeEvents?.includes(String(event.id))||stage.seen.includes(String(event.id)))continue;
    if(dailyAnswerOutcome(q,stage,event)===false){
     (q.answerMistakeEvents??=[]).push(String(event.id));q.answerMistakes=(q.answerMistakes||0)+1;
     if(binaryAnswer(stage)||q.answerMistakes>=2){q.answerFailed=true;q.answerFailureReason=binaryAnswer(stage)?'binary':'mistakes';}
     return true;
    }
   }
   let special=false;
   const eventMatches=req=>req&&req.kind===event.kind&&(req.match===undefined||String(req.match)===String(event.value))&&(req.kind!=='acquire'||event.eligible===true);
   if(stage.kind==='either'){
    const alt=stage.alternatives?.find(eventMatches);if(!alt||!event.id||stage.seen.includes(String(event.id)))continue;stage.selected=alt.path;special=true;
   }
   if(stage.kind==='actionSequence'||stage.kind==='evidenceBundle'){
    const inputs=stage.inputs||[];const indices=stage.completedInputs??=[];
    const i=stage.kind==='actionSequence'?stage.progress:inputs.findIndex((req,i)=>!indices.includes(i)&&eventMatches(req));
    if(i<0||!eventMatches(inputs[i])||!event.id||stage.seen.includes(String(event.id)))continue;
    if(!indices.includes(i))indices.push(i);special=true;
   }
   if(stage.kind==='dossier'){
    const item=stage.cases?.[stage.progress];
    if(!item||event.kind!=='dossier'||event.quest!==q.id||event.stage!==stage.id||Number(event.caseIndex)!==stage.progress||event.value!==item.answer)continue;
    special=true;
   }
   if(stage.kind==='memory' || stage.kind==='memorySequence'){
    if(event.quest!==q.id||event.stage!==stage.id)continue;
    if(event.kind==='memoryStart'){if(!stage.memoryStartedAt){stage.memoryStartedAt=event.at;changed=true;}continue;}
    if(event.kind==='memoryRetry'){if(stage.memoryStartedAt){delete stage.memoryStartedAt;stage.progress=0;stage.seen=[];changed=true;}continue;}
    if(!stage.memoryStartedAt)continue;
    if(stage.kind==='memory'&&event.value!==stage.answer)continue;
    if(stage.kind==='memorySequence'&&event.value!==stage.sequence[stage.progress])continue;
   }
   if(!special&&stage.kind!==event.kind&&!(stage.kind==='route'&&event.kind==='visit'))continue;
   if(stage.match!==undefined&&stage.match!==event.value)continue;
   if(stage.kind==='answer'&&(!event.stage||event.quest!==q.id||event.value!==stage.answer))continue;
   if(stage.kind==='multi'){if(!event.stage||event.quest!==q.id||!Array.isArray(event.value)||!Array.isArray(stage.answer)||event.value.length!==new Set(event.value).size||JSON.stringify([...event.value].sort())!==JSON.stringify([...stage.answer].sort()))continue;}
   if(stage.kind==='choice'){if(!event.stage||event.quest!==q.id||!stage.options?.includes(event.value))continue;stage.selected=event.value;}
   if(stage.kind==='acquire'&&(event.eligible!==true||(!stage.required&&stage.criteria&&!([].concat((event.attributes||{})[stage.criteria.field]??[]).some(v=>String(v)===String(stage.criteria.value))))))continue;
   if(stage.kind==='sequence'||stage.kind==='route'){if(stage.kind==='sequence'&&(!event.stage||event.quest!==q.id))continue;const expected=stage.sequence[stage.progress];if(event.value!==expected)continue;}
   const eventId=String(event.id??'');if(!eventId||stage.seen.includes(eventId))continue;
   const key=stage.distinctDay?day(event.at):eventId;if(stage.seen.includes(key))continue;
   stage.seen.push(key);stage.progress=Math.min(stage.target,stage.progress+1);changed=true;
   if(stage.progress>=stage.target)stage.completedAt=event.at;
  }
  if(changed)unlock(q,event.at);return changed;
 }
 function xpFactor(at){const p=parts(at);return Number(p.day)+Number(p.month)===33?2:1;}
 function receipt(s,q,{at,natural=false,xp,reward=null,verdict,ratio}){
  if(s.receipts[q.id])return s.receipts[q.id];
  const record={id:q.id,cadence:q.cadence,period:q.period,title:q.title,at,natural,xp,reward,verdict,ratio};
  if(q.cadence==='daily'&&q.answerMistakes){record.answerMistakes=q.answerMistakes;record.xpMultiplier=verdict==='Sublimation'?0.5:0;}
  s.receipts[q.id]=record;q.done=true;q.rewarded=xp>0||Boolean(reward);q.failed=verdict==='Échec'||verdict==='failed';q.completedAt=new Date(at).toISOString();q.xpEarned=xp;q.verdict=verdict;q.ratio=ratio;
  if(natural&&['weekly','monthly'].includes(q.cadence)&&xp>0){const echo=shift(day(at),-1);(s.echoes[echo]??=[]).push({id:q.id,cadence:q.cadence,xp});}
  return record;
 }
 function settle(s,q,now,rewardFor=()=>null){
  if(!q||q.done||!validProgress(q))return null;const ratio=progress(q),natural=now>=q.end;let xp=0,verdict=0;
  if(q.cadence==='daily'){if(ratio<1&&!natural&&!q.answerFailed)return null;verdict=ratio===1&&!q.answerFailed?4:0;xp=verdict===4?(dailyRewards[q.difficulty]+optionalXp(q))*(q.answerMistakes?0.5:1):0;}
  else{if(!natural&&(ratio<1||now<q.firstSublimation))return null;verdict=grade(ratio);xp=rewards[q.cadence][verdict]+optionalXp(q);}
  const at=natural?q.end:now;return receipt(s,q,{at,natural,xp:xp*xpFactor(at),reward:q.cadence==='monthly'&&verdict>=3?rewardFor(q,verdict):null,verdict:grades[verdict],ratio});
 }
 // Preserve permanent verdicts, acquisition evidence and progression, without
 // copying unopened content to the historical registry. No legacy archive is altered.
 function archiveEvidence(q){const out=clone(q);delete out.fingerprint;out.stages=(q.stages||[]).map(x=>({id:x.id,kind:x.kind,required:x.required,gate:x.gate,openedAt:x.openedAt,completedAt:x.completedAt,progress:x.progress,target:x.target,weight:x.weight}));return out;}
 function archive(s,q){if(q&&!s.archive.some(x=>x.id===q.id))s.archive.push(archiveEvidence(q));}
 function retainSchedulingHistory(s,c,now){const h=s.history[c],keepLast=c==='urgent'?2:c==='daily'?1:0,limit=c==='weekly'?26:c==='monthly'?12:30;s.history[c]=h.filter((x,i)=>i>=h.length-keepLast||distance(c,x,now)<limit);}

 function tick(s,models,now,snapshot,rnd=Math.random,rewardFor=()=>null,allowed=()=>true){const issued=[],earned=[];let changed=false;for(const c of ['daily','weekly','monthly']){
  if(now<activation(c,s.releaseAt)||!allowed(c))continue;
   let q=s.quests[c];if(q){changed=repairHydratedTargets(q)||changed;changed=unlock(q,now)||changed;const r=settle(s,q,now,rewardFor);if(r){earned.push(r);changed=true;}}
  const rollover=q&&q.period!==period(c,now),dailyNext=q&&c==='daily'&&q.done&&Number.isFinite(Date.parse(q.completedAt))&&now>=Date.parse(q.completedAt)+3*HOUR&&now<q.end;
  if(rollover||dailyNext||!q){s.retry??={};const key=period(c,now),retry=s.retry[c];if(retry?.period===key&&retry.at>now)continue;if(q)archive(s,q);const next=open(s,c,models,now,typeof snapshot==='function'?snapshot():snapshot,rnd);if(next){delete s.retry[c];issued.push(next);changed=true;}else{if(rollover)delete s.quests[c];s.retry[c]={period:key,at:now+15*MIN};changed=true;}}
 }return {changed,issued,earned};}
 function dispatch(s,event,rewardFor=()=>null){let changed=false,earned=[];for(const q of Object.values(s.quests)){if(apply(q,event)){changed=true;const r=settle(s,q,event.at,rewardFor);if(r)earned.push(r);}}return {changed,earned};}
 // Exact historical occurrence kernel; no changes to probability or trigger distribution.
 function drawUrgent(r,now,rnd=Math.random){const key=period('urgent',now),end=range('urgent',key).end,next=shift(key,1);let changed=false;
  if(!r.urgentChanceStart){r.urgentChanceStart=r.urgent?.period===key&&r.urgent.presentedAt?next:key;changed=true;}
  r.urgentDraws??={};if(r.urgentDraws[key]===undefined){const daysWithoutUrgent=Math.max(0,dayDistance(r.urgentChanceStart,key));const chance=Math.min(.58,.055+daysWithoutUrgent*.029);const remaining=end-now-60000;const selected=remaining>60000&&rnd()<chance;const triggerAt=selected?now+60000+Math.floor(rnd()*Math.max(1,remaining-60000)):null;r.urgentDraws[key]={selected,triggerAt};for(const d of Object.keys(r.urgentDraws))if(d<key.slice(0,7)+'-01')delete r.urgentDraws[d];changed=true;}
  return {key,end,changed,draw:r.urgentDraws[key]};
 }
 function urgentWindow(nature,at){const p=parts(at),minutes=Number(p.hour)*60+Number(p.minute);const end={digital:22,home:21,travel:17}[nature];return end!==undefined&&minutes>=9*60&&minutes<end*60;}
 function openUrgent(s,models,now,snapshot,rnd=Math.random,{substitute=false,excluded=null}={}){
  const key=period('urgent',now),end=range('urgent',key).end;
  const selected=select('urgent',models,s.history.urgent,now,snapshot,rnd,m=>m.id!==excluded&&mechanicalIdentity(m)!==excluded&&(substitute?m.nature!=='travel':urgentWindow(m.nature,now))&&(end-now)>=(m.minimumMinutes||3)*MIN);
  if(!selected)return null;const {model,built}=selected;
  return {id:uid(s,'urgent'),kind:'ascensionUrgent',cadence:'urgent',period:key,model:model.id,mechanic:mechanicalIdentity(model),family:model.family,nature:model.nature,difficulty:model.difficulty,title:built.title||model.family,effect:built.effect||null,createdAt:now,end,status:'generated',substitute,consultedAt:null,presentedAt:null,stages:built.stages.map((x,i)=>({...clone(x),id:String(x.id??i),required:x.required!==false,weight:x.weight??1,target:x.target??1,progress:0,gate:now,openedAt:null,completedAt:null,seen:[]})),rewardMode:weighted(['xp','mystery','both'],[.7,.2,.1],rnd),done:false,rewarded:false,resultShown:false};
 }
 function consult(s,r,u,now){if(!u||u.status!=='generated'||now>=u.end||!u.substitute&&!urgentWindow(u.nature,now))return false;u.status='pending';u.consultedAt=now;u.presentedAt=new Date(now).toISOString();r.urgentChanceStart=shift(u.period,1);s.history.urgent.push({model:u.mechanic||u.model,family:u.family,at:now,period:u.period,fingerprint:u.model});retainSchedulingHistory(s,'urgent',now);return true;}
 function accept(u,now){if(!u||u.status!=='pending'||now>=u.end)return false;u.status='accepted';u.decidedAt=now;for(const stage of u.stages){stage.gate=Math.max(stage.gate,now);stage.openedAt=null;}unlock(u,now);return true;}
 function sanction(s,u,reason,at,targets,rnd=Math.random){
  const id=`${u.id}:${reason}`;if(s.sanctions.some(x=>x.id===id)||!targets.length)return null;
  const target=targets[randomInt(rnd,0,targets.length-1)],end=range('urgent',period('urgent',at)).end;
  const startsAt=reason==='ignored'?u.end:at;
  const duration=reason==='failure'?randomInt(rnd,30,60)*MIN:reason==='derogation'?randomInt(rnd,15,20)*MIN:reason==='refused'?Math.max(0,end-at):reason==='ignored'?range('urgent',shift(u.period,1)).end-u.end:0;
  if(!duration)return null;const preceding=s.sanctions.filter(x=>x.target===target&&x.until>startsAt).reduce((n,x)=>Math.max(n,x.until),startsAt);
  const family=['stats','journal'].includes(target)?'restriction':['add','exploration'].includes(target)?'inhibition':rnd()<.5?'corruption':'occultation';const record={id,target,family,variant:randomInt(rnd,0,2),reason,pronouncedAt:at,startsAt:preceding,until:preceding+duration};s.sanctions.push(record);return record;
 }
 function sanctions(s,target,now){return s.sanctions.filter(x=>x.target===target&&x.startsAt<=now&&now<x.until);}
 function resolveUrgent(s,u,outcome,now,targets,rnd=Math.random,rewardFor=()=>null){
  if(!u||u.done)return null;if(outcome==='success'&&(u.status!=='accepted'||progress(u)<1||now>=u.end))return null;
  if(outcome==='refused'&&u.status!=='pending')return null;
  if(outcome==='ignored'&&(u.status!=='pending'||now<u.end))return null;
  if(outcome==='failure'&&(u.status!=='accepted'||now<u.end))return null;
  if(outcome==='notPresented'&&(u.status!=='generated'||now<u.end))return null;
  const at=['ignored','failure','notPresented'].includes(outcome)?u.end:now;
  const xp=outcome==='success'?((u.rewardMode==='mystery'?0:urgentRewards[u.difficulty])+optionalXp(u))*xpFactor(at):0;
  const reward=outcome==='success'&&u.rewardMode!=='xp'?rewardFor(u,4):null;
  const k={success:'passed',failure:'failed',refused:'refused',ignored:'ignored',notPresented:'notPresented',technical:'technical',derogation:'derogation'}[outcome];if(!k)return null;
  const result=receipt(s,u,{at,natural:false,xp,reward,verdict:k,ratio:progress(u)});if(outcome==='success'&&u.effect)result.effect=u.effect;u.status=k;
  if(['failure','refused','ignored'].includes(outcome))sanction(s,u,outcome,at,targets,rnd);
  if(u.substitute&&outcome!=='technical')sanction(s,u,'derogation',at,targets,rnd);
  s.urgentArchive.push(archiveEvidence(u));return result;
 }
 function expireUrgent(s,u,now,targets,rnd,rewardFor){if(!u||u.done||now<u.end)return null;return resolveUrgent(s,u,u.stages?.some(x=>x.required&&x.techUnavailable)?'technical':u.status==='generated'?'notPresented':u.status==='pending'?'ignored':'failure',now,targets,rnd,rewardFor);}
 function substitute(s,r,u,models,now,snapshot,targets,rnd=Math.random,rewardFor=()=>null){if(!u||u.status!=='pending'||u.nature!=='travel'||u.substitute||now>=u.end)return null;
  const replacement=openUrgent(s,models,now,snapshot,rnd,{substitute:true,excluded:u.mechanic||u.model});if(!replacement)return null;
  resolveUrgent(s,u,'derogation',now,targets,rnd,rewardFor);return replacement;
 }
 return Object.freeze({HOUR,DAY,MIN,calendar,day,shift,at9,period,range,activation,grade,grades,rewards,dailyRewards,dailyWeights,urgentRewards,urgentWeights,makeState,eligibleModel,select,open,unlock,branchActive,branchExcluded,repairHydratedTargets,validProgress,progress,dailyAnswerLimited,binaryAnswer,apply,settle,tick,dispatch,xpFactor,drawUrgent,urgentWindow,openUrgent,consult,accept,resolveUrgent,expireUrgent,substitute,sanctions,sanction});
});
