const knowledgeDateFormat=new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const knowledgeClockFormat=new Intl.DateTimeFormat('fr-FR',{timeZone:statsTimeZone,dateStyle:'medium',timeStyle:'short'});
const knowledgeNumber=statsDisplayNumber(2);
let knowledgeReading='volume',knowledgeGraphDomain='';

const knowledgeDisplay=value=>Number.isFinite(value)?knowledgeNumber.format(value):'Indisponible';
const knowledgeSuccess=rate=>rate===null?'Non évalué':statPercent(rate);
const knowledgeSample=total=>atlasPlural(total,'réponse évaluée','réponses évaluées');
const knowledgeDay=day=>knowledgeDateFormat.format(new Date(day+'T00:00:00Z'));

function knowledgeDelta(variation,points=false){
 if(!points||variation.points===null)return statsHomeChangeMarkup(variation);
 const trend=variation.points===0?'same':variation.points>0?'up':'down';
 return `<small class="b33-month-change b33-month-${trend}">${statsPeriodVariationMarkup(variation,'points')}</small>`;
}

function knowledgeFold(key,label,body){
 return `<details class="knowledge-detail" data-stat-fold="knowledge-${key}" ${openStatSections.has('knowledge-'+key)?'open':''}>
  <summary>${label}</summary><div>${body}</div></details>`;
}

function knowledgeFact(label,value){
 return `<div><strong>${value}</strong><small>${label}</small></div>`;
}

function knowledgeBilan(model){
 const {metrics,compare,monthly,selection,detailed,streak}=model;
 const revealed=model.documented||!monthly;
 const represented=measure=>[...measure.domains.keys()].filter(key=>key!=='unknown').length;
 const rows=[
  ['Réponses validées et évaluées',metrics.total,compare.prior.metrics.total,model.documented,compare.eligible],
  ['Bonnes réponses',metrics.correct,compare.prior.metrics.correct,model.documented,compare.eligible],
  ['Mauvaises réponses',metrics.wrong,compare.prior.metrics.wrong,model.documented,compare.eligible],
  ['Taux de réussite',metrics.rate,compare.prior.metrics.rate,model.documented,compare.eligible,true],
  ['Domaines étudiés',model.represented,represented(compare.prior),model.documented,compare.eligible],
  ['Meilleure série évaluée',streak.best,null,streak.best!==null,false],
  ['Sessions terminées documentées',model.source.since===null?null:selection.ended.included.length,compare.pair.previous.ended.included.length,model.documented,compare.sessionsEligible]
 ];
 return `<h4>Bilan général</h4><div class="b33-knowledge-kpis knowledge-balanced">
  ${rows.map(([label,value,prior,,eligible,points],i)=>{
   const display=!revealed?'Indisponible':points?knowledgeSuccess(value):knowledgeDisplay(value);
   const detail=i===3&&revealed?`<small>${knowledgeSample(metrics.total)}</small>`:'';
   return `<div><strong>${display}</strong><small>${label}</small>${detail}
    ${monthly&&i!==5?knowledgeDelta(statsMeasures.variation(value,prior,{eligible,proportions:points}),points):''}</div>`;
  }).join('')}</div>
  ${monthly?`<p class="knowledge-note">${!model.documented?'Aucun historique exploitable pour ce mois.':
   selection.coverage!=='covered'||selection.answers.uncertain.length?'Seules les validations datées disponibles sont affichées. La couverture du mois est partielle.':
   !metrics.total?'Aucune réponse évaluée pendant la période documentée.':''}</p>`:
   `<p class="knowledge-note">${knowledgeSample(model.source.undated)} sans date exploitable, incluses dans le total global.</p>
    <p class="knowledge-note">Quiz libre historique · ${atlasPlural(knowledgeCount(state.binderQuizRuns),'partie lancée','parties lancées')} · record officiel
     ${state.binderQuizRecord==null?'indisponible':knowledgeCount(state.binderQuizRecord)}.
     Le score officiel peut inclure des aides.</p>`}
  ${model.source.since===null?'<p class="knowledge-note">Le suivi détaillé commence à la prochaine partie enregistrée.</p>':
   `<p class="knowledge-note">Suivi détaillé depuis le ${knowledgeDay(statsParisDay(model.source.since))}.</p>`}
  ${model.source.gap?'<p class="knowledge-note">Continuité de l’historique incertaine. Les comparaisons sont suspendues.</p>':''}
  ${detailed.assisted?`<p class="knowledge-note">${atlasPlural(detailed.assisted,'validation assistée documentée','validations assistées documentées')}, hors taux de réussite.</p>`:''}`;
}

function knowledgeDomainLine(row,model){
 const {label,total,rate,correct,wrong,status,change}=row;
 return `<div class="b33-knowledge-row" data-knowledge-domain="${esc(row.key)}">
  <div class="b33-knowledge-line"><strong>${esc(label)}</strong><span>${knowledgeSuccess(rate)}</span></div>
  ${rate===null?'':`<div class="b33-knowledge-track" aria-hidden="true"><div style="width:${rate*100}%"></div></div>`}
  <small>${knowledgeSample(total)} · ${correct} bonnes · ${wrong} mauvaises
  ${total&&model.metrics.total?' · '+statPercent(total/model.metrics.total)+' du périmètre':''}</small>
  <small>${status?esc(status)+' · ':''}${total<knowledgeMinimum?'Maîtrise encore peu évaluée':'Maîtrise évaluée'}</small>
  ${model.monthly?knowledgeDelta(change,true):''}</div>`;
}

function knowledgeDomainList(model){
 const rows=model.domainRows;
 if(!rows.length)return '<p class="knowledge-note">Aucun domaine évalué dans les données disponibles.</p>';
 const represented=rows.filter(row=>row.total);
 const idle=rows.filter(row=>!row.total);
 return `<div>${represented.map(row=>knowledgeDomainLine(row,model)).join('')}</div>
  ${idle.length?knowledgeFold('domain-idle','Domaines sans réponse évaluée dans la période',
   idle.map(row=>knowledgeDomainLine(row,model)).join('')):''}
  <p class="knowledge-note">Le seuil de classement est de ${knowledgeMinimum} réponses par domaine et par période comparée. Les scores décrivent les questions réellement rencontrées.</p>`;
}

function knowledgeSummaryRank(rows,score,display){
 const ranked=statsMeasures.rank(rows.filter(row=>row.key!=='unknown'),score);
 const leaders=ranked.filter(({rank})=>rank===1);
 return leaders.length?`<ul class="knowledge-leaders">${leaders.map(({row,value})=>
  `<li><strong>${esc(row.label)}</strong><small>${display(row,value)}${leaders.length>1?' · Ex æquo':''}</small></li>`).join('')}</ul>`:
  '<p class="knowledge-note">Aucun résultat éligible.</p>';
}

function knowledgeMastery(model){
 const rows=model.domainRows;
 const mastered=rows.filter(row=>row.total>=knowledgeMinimum);
 const progressed=rows.filter(row=>row.eligibleConfident&&row.change.points>0);
 const compare=model.compare.pair;
 const note=model.monthly?'Comparaison au même avancement du mois.':
  `Périodes de progression · ${statMonth(compare.previous.month)} et ${statMonth(compare.period.month)}, au même avancement.`;
 const withSample=row=>knowledgeSuccess(row.rate)+' · '+knowledgeSample(row.total);
 const minimum=Math.min(...mastered.filter(row=>row.key!=='unknown').map(row=>row.rate));
 const maximum=Math.max(...mastered.filter(row=>row.key!=='unknown').map(row=>row.rate));
 const improve=minimum<maximum?mastered.filter(row=>row.rate===minimum&&row.key!=='unknown'):[];
 const early=rows.filter(row=>row.key!=='unknown'&&row.total>0&&row.total<knowledgeMinimum);
 return `<h5>Mieux maîtrisés</h5>${knowledgeSummaryRank(mastered,row=>row.rate,withSample)}
  <h5>Les plus étudiés</h5>${knowledgeSummaryRank(rows.filter(row=>row.total),row=>row.total,row=>knowledgeSample(row.total))}
  <h5>Meilleure progression observée</h5><p class="knowledge-note">${note}</p>
  ${knowledgeSummaryRank(progressed,row=>row.change.points,(row,value)=>{
   const a=model.compare.current.domains.get(row.key),b=model.compare.prior.domains.get(row.key);
   return '+'+knowledgeDisplay(value)+' points · '+b.total+' puis '+a.total+' réponses';
  })}
  <h5>À approfondir</h5>
  ${improve.length?improve.map(row=>knowledgeDomainLine(row,model)+(model.monthly?'':knowledgeDelta(row.change,true))).join(''):
   '<p class="knowledge-note">Aucun domaine suffisamment évalué ne se démarque ici.</p>'}
  <h5>Encore peu explorés</h5>
  ${early.length?early.map(row=>knowledgeDomainLine(row,model)).join(''):'<p class="knowledge-note">Aucun domaine dans ce groupe.</p>'}`;
}

function knowledgeGraph(model){
 const {monthly,timeline}=model;
 const options=model.domainRows.filter(row=>row.key!=='unknown').map(row=>
  `<option value="${esc(row.key)}" ${row.key===knowledgeGraphDomain?'selected':''}>${esc(row.label)}</option>`).join('');
 const selection=model.selection.answers.included.filter(row=>!knowledgeGraphDomain||row.domain===knowledgeGraphDomain);
 const groups=knowledgeGroups(selection.filter(knowledgeEvaluated),row=>monthly?row.time.day:row.time.day.slice(0,7));
 const entries=timeline.filter(row=>row.status!=='future').map(row=>{
  const data=knowledgeTally(groups.get(row.key)||[]);
  const documented=row.status!=='unknown'||data.total>0;
  const value=documented?(knowledgeReading==='volume'?data.total:data.rate):null;
  return {...row,data,documented,value};
 });
 const max=knowledgeReading==='volume'?Math.max(1,...entries.map(row=>row.value||0)):1;
 const markup=entries.map(({key,data,documented,value})=>{
  const label=monthly?knowledgeDay(key):statMonth(key);
  const count=knowledgeReading==='volume'?knowledgeSample(data.total):
   value===null?'Non évalué':statPercent(value)+' · '+knowledgeSample(data.total);
  const number=!documented?'Historique indisponible':count+(entries.length&&model.source.gap?' · suivi incomplet':'')+
   (documented&&value!==null&&model.source.since!==null&&key===statsParisDay(model.source.since).slice(0,key.length)?' · début du suivi':'');
  return `<li class="${documented?'':'knowledge-unknown'}">
   <time datetime="${key}">${label}</time><span>${number}</span>
   ${Number.isFinite(value)?`<div class="b33-knowledge-track" aria-hidden="true"><div style="width:${100*value/max}%"></div></div>`:''}</li>`;
 }).join('');
 return `<div class="knowledge-chart-controls"><label>Mesure <select data-knowledge-control="reading">
   <option value="volume" ${knowledgeReading==='volume'?'selected':''}>Réponses évaluées</option>
   <option value="success" ${knowledgeReading==='success'?'selected':''}>Taux de réussite</option></select></label>
  <label>Domaine <select data-knowledge-control="domain"><option value="">Tous les domaines</option>${options}</select></label></div>
  <p class="knowledge-note">${monthly?'Par journée de validation.':'Par mois de validation.'} Les compteurs non datés sont hors graphique.</p>
  <ul class="knowledge-chart" aria-label="Progression documentée">${markup}</ul>`;
}

function knowledgeActivity(model){
 const {documented,monthly,detailed,selection,compare}=model;
 const open=model.source.sessions.filter(session=>!session.finished&&!session.abandoned&&Number.isFinite(session.started)&&
  session.started<model.context.asOf&&(!monthly||session.started<selection.end&&session.rows.some(row=>
   statsTimePosition(row.time,selection)==='inside'))).length;
 const available=monthly?documented:selection.answers.included.length>0||model.source.since!==null;
 const days=detailed.days.size,completed=selection.ended.included.length;
 const averages=model.sessionAverages;
 const sessionValue=(key)=>knowledgeDisplay(statsMeasures.mean(averages.map(row=>row[key])));
 const stats=[
  ['Journées d’activité intellectuelle',available?knowledgeDisplay(days):'Indisponible',
   monthly?knowledgeDelta(statsMeasures.variation(days,compare.prior.days.size,{eligible:compare.eligible})):null],
  ['Réponses par journée active',knowledgeDisplay(statsMeasures.proportion(detailed.metrics.total,days))],
  ['Bonnes réponses par journée active',knowledgeDisplay(statsMeasures.proportion(detailed.metrics.correct,days))],
  ['Sessions terminées documentées',available?knowledgeDisplay(completed):'Indisponible',
   monthly?knowledgeDelta(statsMeasures.variation(completed,compare.pair.previous.ended.included.length,{eligible:compare.sessionsEligible})):null],
  ['Réponses par session complète',sessionValue('total')],
  ['Domaines par session complète',sessionValue('domains')]
 ];
 const detail=selection.ended.included.slice().reverse().sort((a,b)=>b.time.start-a.time.start).slice(0,30).map(session=>{
  const tally=knowledgeTally(session.rows);
  const missing=!session.trustworthy?' · Début ou ordre non documenté':'';
  const type=session.mode==='free'?'Quiz libre':'Épreuve du Binder';
  return `<li><strong>${knowledgeClockFormat.format(session.time.start)}</strong><small>${type} · ${knowledgeSample(tally.total)} ·
   ${knowledgeSuccess(tally.rate)}${missing}</small></li>`;
 }).join('');
 return `<div class="b33-knowledge-kpis knowledge-balanced">${stats.map(([label,value,delta])=>knowledgeFact(label,value+(delta||''))).join('')}</div>
  <p class="knowledge-note">Les réponses suivent leur date de validation. Une session figure au mois de sa clôture et ses moyennes portent sur les sessions entièrement documentées.
   Base des moyennes · ${atlasPlural(averages.length,'session')}.</p>
  ${open?`<p class="knowledge-note">${atlasPlural(open,'session sans clôture enregistrée','sessions sans clôture enregistrée')}. Les réponses déjà évaluées restent visibles.</p>`:''}
  ${detail?knowledgeFold('session-list','Sessions documentées récentes',`<ul class="knowledge-leaders">${detail}</ul>`):''}
  ${monthly||!model.source.store?'':`<p class="knowledge-note">${atlasPlural(model.source.sessions.filter(session=>session.abandoned).length,'session close avant la fin','sessions closes avant la fin')}. Une question laissée ouverte est hors taux de réussite.</p>`}`;
}

function knowledgeRecords(model){
 const {detailed,streak,monthly,source,selection}=model;
 const historical=monthly?knowledgeAggregate(source.all.filter(row=>!row.uncertain&&row.time.end<=selection.start)).days:null;
 const priorComplete=monthly&&source.undated===0&&!source.gap&&!selection.answers.uncertain.length&&source.since!==null;
 const days=[...detailed.days];
 const record=(key,label)=>{
  const leaders=statsMeasures.rank(days,([,value])=>value[key]).filter(item=>item.rank===1&&item.value>0);
  return `<h5>${label}</h5>${leaders.length?`<ul class="knowledge-leaders">${leaders.map(({row:[day,counts],value})=>{
   const prior=[...(historical?.values()||[]),...days.filter(([date])=>date<day).map(([,row])=>row)];
   const improved=priorComplete&&prior.length&&prior.every(row=>row[key]<value);
   return `<li><strong>${knowledgeDay(day)}${leaders.length>1?' · Ex æquo':''}${improved?' · Nouveau record documenté':''}</strong>
    <small>${knowledgeSample(counts.total)} · ${counts.correct} bonnes · ${knowledgeSuccess(counts.rate)} ·
     ${atlasPlural(counts.domains,'domaine')}</small></li>`;
  }).join('')}</ul>`:'<p class="knowledge-note">Aucun record documenté.</p>'}`;
 };
 return `<div class="b33-knowledge-kpis knowledge-balanced">
  ${knowledgeFact('Meilleure série évaluée',knowledgeDisplay(streak.best))}
  ${knowledgeFact('Meilleure série au score officiel',knowledgeDisplay(streak.assistedBest))}</div>
  <p class="knowledge-note">Les séries proviennent des validations ordonnées du quiz libre. Le score officiel peut inclure des aides. Le mode Mensuel retient la portion de série réalisée dans le mois.</p>
  ${record('total','Journée la plus studieuse')}${record('correct','Journée la plus fructueuse')}`;
}

function knowledgePanel(context){
 const model=knowledgePeriodModel(context),icon=statsKnowledgeIcon();
 if(!model.domainRows.some(row=>row.key===knowledgeGraphDomain))knowledgeGraphDomain='';
 const body=knowledgeBilan(model)+`<div data-binder-fold-group>
  ${knowledgeFold('domains','Domaines de connaissances',knowledgeDomainList(model))}
  ${knowledgeFold('mastery','Maîtrise et pistes d’apprentissage',knowledgeMastery(model))}
  ${knowledgeFold('progress','Progression des connaissances',`<div data-knowledge-graph>${knowledgeGraph(model)}</div>`)}
  ${knowledgeFold('activity','Activité intellectuelle',knowledgeActivity(model))}
  ${knowledgeFold('records','Records des connaissances',knowledgeRecords(model))}
 </div>`;
 const headline=model.monthly&&!model.documented?'Historique indisponible':knowledgeSample(model.metrics.total);
 return `<div data-knowledge-period="${esc(statsHomePeriodKey(context))}">
  <details class="stat-panel stat-fold system-knowledge-module" data-stat-fold="quiz-knowledge" ${openStatSections.has('quiz-knowledge')?'open':''}>
   <summary>${icon}<span class="system-knowledge-title"><small>Module d’analyse</small>Maîtrise des connaissances</span>
    <span class="system-knowledge-meta"><span>Quiz du Binder 33</span><strong>${headline}</strong></span></summary>
   <div class="system-knowledge-body">${body}${systemFooter('MOD_KNOWLEDGE')}</div>
  </details></div>`;
}

function binderQuizKnowledgeStats(context){
 return `<section class="b33-knowledge" aria-labelledby="knowledge-heading">
  <h3 id="knowledge-heading" tabindex="-1">${statsKnowledgeIcon()} Les Archives du Savoir</h3>
  ${knowledgePanel(context)}${arcadePanel()}</section>`;
}

function bindKnowledge(panel){
 if(!panel)return;
 panel.querySelectorAll('[data-stat-fold]').forEach(fold=>fold.ontoggle=()=>{
  if(fold.open)openStatSections.add(fold.dataset.statFold);
  else openStatSections.delete(fold.dataset.statFold);
 });
 panel.onchange=event=>{
  const key=event.target.dataset.knowledgeControl;
  if(!key)return;
  if(key==='reading')knowledgeReading=event.target.value;
  else if(key==='domain')knowledgeGraphDomain=event.target.value;
  const graph=panel.querySelector('[data-knowledge-graph]');
  graph.innerHTML=knowledgeGraph(knowledgePeriodModel());
  graph.querySelector(`[data-knowledge-control="${key}"]`)?.focus({preventScroll:true});
 };
}

function refreshKnowledgePeriod(context){
 const panel=$('.b33-knowledge'),block=panel?.querySelector('[data-knowledge-period]');
 if(page!=='stats'||statsSection!=='knowledge'||!block||block.dataset.knowledgePeriod===statsHomePeriodKey(context))return;
 replaceStatsHomeBlock(block,knowledgePanel(context));
 bindKnowledge(panel);
}
