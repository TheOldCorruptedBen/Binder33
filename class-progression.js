'use strict';

// Class reviews follow player levels. Mastery follows the active class's stats.
const classStrataThresholds=[0,5,10,15,20,25];
const classMasteryGoals=[[0,0],[2,5],[3,8],[4,11],[5,14],[6,17]];
const classStratumLabel=rank=>['','I','II','III','IV','V'][rank]||'';
function classCharacteristics(target){
 return String(target||'').split(' + ').map(name=>rpgCharacteristics.find(x=>x.className===name)).filter(Boolean);
}
function classEligibleRank(target,metrics){
 const traits=classCharacteristics(target);
 return traits.length?Math.min(...traits.map(x=>rpgClassRank(metrics.stats[rpgCharacteristics.indexOf(x)]))):0;
}
function classFreshCards(q){
 const baseline=new Set((q?.ids||[]).map(String));
 return q?state.cards.filter(c=>!baseline.has(String(c.id))).length:0;
}
function classProgressionSync(metrics=rpgMetrics()){
 const r=state.rpg;
 if(!r?.awake)return;
 let changed=false;
 if(!r.classJudgments){r.classJudgments={lastLevel:metrics.level>=5?Math.floor((metrics.level-1)/5)*5:0,pending:[]};changed=true;}
 if(!r.classRanks){r.classRanks={};changed=true;}
 // Keep every acquired stratum, including classes recorded in older histories.
 for(const entry of r.history||[]){
  if(classCharacteristics(entry.name).length&&Number.isInteger(entry.rank)&&entry.rank>=0&&entry.rank<=5&&
     (!Object.hasOwn(r.classRanks,entry.name)||entry.rank>r.classRanks[entry.name])){
   r.classRanks[entry.name]=entry.rank;changed=true;
  }
 }
 // The initial way has a base form even below its first stat threshold.
 if(!classCharacteristics(r.className).length&&!r.classQuest){
  const max=Math.max(...metrics.stats.slice(1));
  const leaders=rpgCharacteristics.slice(1).filter((x,i)=>metrics.stats[i+1]===max);
  const trait=leaders.find(x=>x.className===metrics.className)||leaders[0];
  if(trait){r.className=trait.className;changed=true;}
 }
 if(classCharacteristics(r.className).length&&!Object.hasOwn(r.classRanks,r.className)){
  r.classRanks[r.className]=0;changed=true;
 }
 // Keep the baseline and objective of existing quests. A class change restores
 // an earned stratum, or the base form; only a mastery can unlock a new stratum.
 if(!r.classProgression){r.classProgression={schema:1,masteries:{}};changed=true;}
 const j=r.classJudgments,boundary=Math.floor(metrics.level/5)*5;
 for(let level=j.lastLevel+5;level<=boundary;level+=5){
  if(!j.pending.includes(level))j.pending.push(level);
  changed=true;
 }
 if(boundary>j.lastLevel){j.lastLevel=boundary;changed=true;}
 if(r.classQuest&&r.classQuest.type!=='rank'&&!r.classQuest.baseClass){
  r.classQuest.rank=r.classRanks[r.classQuest.target]||0;
  r.classQuest.baseClass=true;changed=true;
 }
 if(r.classQuest?.type==='rank'&&r.classQuest.rank<=0){
  const q=r.classQuest,eligible=classEligibleRank(q.target,metrics);
  if(eligible>0){q.rank=Math.min((r.classRanks[q.target]||0)+1,eligible);q.eligibleRank=eligible;changed=true;}
 }
 if(!r.classQuest){
  const eligible=rpgCharacteristics.slice(1).map((trait,i)=>({name:trait.className,level:metrics.stats[i+1]}));
  const max=Math.max(...eligible.map(x=>x.level)),leaders=eligible.filter(x=>x.level===max);
  const current=String(r.className||'').split(' + ');
  while(j.pending.length){
   const level=j.pending[0];
   // Keep the current way on ties, including an already acquired dual class.
   if(current.some(name=>leaders.some(x=>x.name===name))){
    j.pending.shift();changed=true;continue;
   }
   const offset=Math.floor(level/5)%leaders.length;
   const rotated=leaders.slice(offset).concat(leaders.slice(0,offset));
   const dual=rotated.length>=2&&max>=10;
   const target=rotated.slice(0,dual?2:1).map(x=>x.name).join(' + ');
   r.classQuest={target,type:dual?'dual':'class',judgmentLevel:level,
    ids:state.cards.map(c=>String(c.id)),need:dual?5:3,
    rank:r.classRanks[target]||0,eligibleRank:classEligibleRank(target,metrics),
    tiedCandidates:leaders.map(x=>x.name),separated:true,baseClass:true};
   changed=true;break;
  }
 }
 // A pending class judgment has priority. Its existing progress is untouched.
 if(!r.classQuest&&classCharacteristics(r.className).length){
  const rank=r.classRanks[r.className]||0,eligible=classEligibleRank(r.className,metrics);
  const active=r.classProgression.masteries[r.className];
  if(rank<5&&eligible>rank&&(!active||active.rank<=rank)){
   const next=rank+1,[specialNeed,freeNeed]=classMasteryGoals[next];
   r.classProgression.masteries[r.className]={target:r.className,rank:next,specialNeed,freeNeed,
    openedAt:new Date().toISOString(),firstId:state.nextId,
    ids:state.cards.map(c=>String(c.id)),references:[...new Set(state.cards.map(trioKey))],cards:[]};
   changed=true;
  }
 }
 if(changed)savePlayerBookkeeping();
}
function classActiveMastery(){
 const r=state.rpg,q=r?.classProgression?.masteries?.[r.className];
 return r?.awake&&!r.classQuest&&q&&q.rank>(r.classRanks?.[r.className]||0)?q:null;
}
function classMasteryInProgress(){return !!classActiveMastery()||state.rpg?.classQuest?.type==='rank';}
function classSpecialOrigins(target){
 return [...new Set(classCharacteristics(target).flatMap(x=>x.name==='Agilité'?['purchase','trade_nomad']:x.name==='Charisme'?['gift',...tradeOrigins]:x.origin?[x.origin]:[]))];
}
function classMasterySpecial(q,card){
 const traits=classCharacteristics(q.target);
 // Dual ways accept cards contributing to either of their characteristics.
 return classSpecialOrigins(q.target).includes(card.origin)||traits.some(x=>x.name==='Intelligence')&&
  !!String(card.ref||'').trim()&&!q.references.includes(trioKey(card))&&!q.cards.some(c=>c.reference===trioKey(card));
}
function classMasteryAcquired(card){
 const q=classActiveMastery();
 if(!q||!card||q.ids.includes(String(card.id))||Number(card.id)<q.firstId||q.cards.some(c=>c.id===String(card.id)))return;
 // Record provenance at the actual addition; later corrections cannot mint progress.
 q.cards.push({id:String(card.id),special:classMasterySpecial(q,card),reference:trioKey(card)});
}
function classMasteryProgress(q){
 const present=new Set(state.cards.map(c=>String(c.id))),cards=q.cards.filter(c=>present.has(c.id));
 return {special:Math.min(q.specialNeed,cards.filter(c=>c.special).length),free:Math.min(q.freeNeed,cards.length)};
}
function classMasterySpecialText(q){
 const names={booster:'boosters',bulk:'bulk',purchase:'achats',trade_nomad:'Trades nomades',gift:'dons',trade_shop:'Trades de comptoir'};
 const origins=classSpecialOrigins(q.target).map(x=>names[x]);
 if(classCharacteristics(q.target).some(x=>x.name==='Intelligence'))origins.push('références inédites');
 return origins.join(' / ');
}
function classProgressCards(fresh,need,small=false){
 const count=Math.max(0,Math.min(fresh,need));
 return `<div class="class-card-progress${small?' class-card-progress-small':''}" role="img" aria-label="${count} cartes ajoutées sur ${need}" data-count="${count}" data-total="${need}">${Array.from({length:need},(_,i)=>`<span aria-hidden="true" class="class-card-slot${i<count?' is-filled':''}"><svg viewBox="0 0 32 44" fill="none"><rect x="1" y="1" width="30" height="42" rx="3"/><path d="m16 13 7 9-7 9-7-9Z"/><path d="M7 6h5M20 38h5"/>${i<count?'<rect class="class-card-spark" x="1" y="1" width="30" height="42" rx="3" pathLength="100"/>':''}</svg></span>`).join('')}</div>`;
}
function classJudgmentPanel(q){
 if(!q)return '';
 const fresh=classFreshCards(q),legacyMastery=q.type==='rank';
 return `<section class="rpg-panel system-class"><small>${legacyMastery?'ÉPREUVE DE MAÎTRISE':'ÉPREUVE DE CLASSE'}</small><h3>${legacyMastery?'Maîtrise des strates':'Jugement de classe'} · Niveau ${q.judgmentLevel||'?'}</h3><p>Ajoutez ${q.need} nouvelles cartes à votre Expédition, quelle que soit leur origine.</p><small>${esc(q.target)}${q.rank>0?' · Strate '+classStratumLabel(q.rank):' · Classe de base'}</small>${classProgressCards(fresh,q.need)}<button id="rpg-class" ${fresh<q.need||legacyMastery&&q.rank<=0?'disabled':''}>Accepter la révélation</button>${systemFooter('MOD_CLASS')}</section>`;
}
function classMasteryPanel(){
 const q=classActiveMastery();if(!q)return '';
 const p=classMasteryProgress(q),traits=classCharacteristics(q.target),metrics=rpgMetrics();
 const stat=traits.map(x=>`${x.name} ${metrics.stats[rpgCharacteristics.indexOf(x)]} / ${classStrataThresholds[q.rank]}`).join(' · ');
 return `<section class="rpg-panel system-class class-mastery"><small>ÉPREUVE DE MAÎTRISE</small><h3>Maîtrise des strates</h3><p class="class-mastery-target">${esc(q.target)} · Strate ${classStratumLabel(q.rank)}</p><div class="class-mastery-stat">${esc(stat)}</div><p>Accomplis l’une des deux voies.</p><div class="class-mastery-special"><h4>Voie spécialisée</h4><p>Ajouter ${q.specialNeed} cartes · ${esc(classMasterySpecialText(q))}</p>${classProgressCards(p.special,q.specialNeed)}<small>${p.special} / ${q.specialNeed} cartes</small></div><div class="class-mastery-or" aria-hidden="true">OU</div><div class="class-mastery-free"><h4>Voie libre</h4><p>Ajouter ${q.freeNeed} cartes, toutes provenances</p>${classProgressCards(p.free,q.freeNeed,true)}<small>${p.free} / ${q.freeNeed} cartes</small></div><p class="class-mastery-hint">Une seule voie suffit pour accéder à la strate ${classStratumLabel(q.rank)}.</p><button id="rpg-mastery" ${classEligibleRank(q.target,metrics)<q.rank||p.special<q.specialNeed&&p.free<q.freeNeed?'disabled':''}>Valider la maîtrise</button>${systemFooter('MOD_MASTERY')}</section>`;
}
function classJudgmentComplete(q){
 const r=state.rpg;
 if(checkBinderStorage()||r?.classQuest!==q||classFreshCards(q)<q.need||q.type==='rank'&&q.rank<=0)return;
 r.className=q.target;
 // Retain already acquired mastery; a base-class judgment never grants I.
 r.classRanks[q.target]=Math.max(r.classRanks[q.target]||0,q.rank);
 r.history??=[];r.history.push({name:q.target,type:q.type||'class',rank:r.classRanks[q.target],at:new Date().toISOString(),level:q.judgmentLevel});
 if(r.classJudgments.pending[0]===q.judgmentLevel)r.classJudgments.pending.shift();
 delete r.classQuest;
 savePlayerBookkeeping();render();
 rpgNotice('Jugement accompli',q.target+(r.classRanks[q.target]>0?' · Strate '+classStratumLabel(r.classRanks[q.target]):' · Classe de base'));
}
function classMasteryComplete(q){
 if(checkBinderStorage()||classActiveMastery()!==q)return;
 const p=classMasteryProgress(q);
 if(p.special<q.specialNeed&&p.free<q.freeNeed)return;
 const r=state.rpg,metrics=rpgMetrics();
 if(classEligibleRank(q.target,metrics)<q.rank)return;
 r.classRanks[q.target]=q.rank;
 q.completedAt=new Date().toISOString();q.path=p.special>=q.specialNeed?'special':'free';
 r.history??=[];r.history.push({name:q.target,type:'mastery',rank:q.rank,path:q.path,at:q.completedAt,level:metrics.level});
 savePlayerBookkeeping();render();
 rpgNotice('Maîtrise accomplie',q.target+' · Strate '+classStratumLabel(q.rank));
}
function classBindMastery(){
 const button=document.querySelector('#rpg-mastery'),q=classActiveMastery();
 if(button&&q)button.onclick=()=>{if(button.isConnected)classMasteryComplete(q)};
}
