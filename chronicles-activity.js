const chronicleFormat=value=>Number.isFinite(value)?renownFrench.format(value):'Indisponible';
const chronicleTime=value=>Number.isFinite(value)?travelDuration(value):'Indisponible';
const chroniclePercent=value=>Number.isFinite(value)?statPercent(value):'Indisponible';
let chronicleHeatYear='',chronicleHeatDay='',chronicleWeekday=null;

function chronicleScope(cards,label,source,count){
 return `<button type="button" class="chronicle-link" data-chronicle-ids="${esc(JSON.stringify(cards.map(row=>String(row.id))))}"
  data-chronicle-label="${esc(label)}" data-chronicle-source="${esc(source)}" ${cards.length?'':'disabled'}>
  <span>${esc(label)}</span>${count===undefined?'':`<strong>${atlasCount(count)}</strong>`}${chronicleChevron}</button>`;
}

function chronicleChange(value,reference,eligible,unit=''){
 const change=statsMeasures.variation(value,reference,{eligible,proportions:unit==='points'});
 if(!unit||change.absolute===null)return statsHomeChangeMarkup(change);
 const trend=change.absolute===0?'same':change.absolute>0?'up':'down';
 const delta=unit==='points'?statsPeriodVariationMarkup(change,'points'):
  (change.absolute>0?'+':change.absolute<0?'−':'')+chronicleTime(Math.abs(change.absolute));
 return `<small class="b33-month-change b33-month-${trend}">${delta}</small>`;
}

function chronicleBilan(model){
 const {monthly,cards,shops,closed,time,rhythm,previous:p,unknownDates}=model;
 const sealCount=monthly?null:new Set([...journalCapsules().map(c=>c.month).filter(month=>month<=model.context.months[0]),
  model.context.months[0]]).size;
 const metrics=monthly?[
  ['Cartes acquises',rhythm.volume,p.old.volume,p.acquisitionComparable],
  ['Échoppes fréquentées',shops.length||model.shopEvidence?shops.length:null,p.shops,p.acquisitionComparable&&p.shopComparable],
  ['Explorations clôturées',closed.length,p.closed,p.sessionsComparable],
  ['Journées actives',rhythm.days,p.old.days,p.acquisitionComparable],
  ['Taux d’activité',rhythm.rate,p.old.rate,p.acquisitionComparable,'points'],
  ['Temps d’exploration dans la période',time.total,p.time.total,p.comparable&&!time.incomplete&&!p.time.incomplete,'duration']
 ]:[
  ['Cartes collectionnées',cards.length],['Échoppes représentées',shops.length],
  ['Explorations clôturées',closed.length],['Journées actives documentées',rhythm.days],
  ['Capsules temporelles',sealCount],['Durée des explorations documentées',time.total,null,false,'duration']
 ];
 const icons=['cards','shop','road','sun',monthly?'trophy':'archive','compass'];
 const metric=([label,value,prior,eligible,unit],i)=>`<div class="atlas-metric">
  ${i?chronicleIcon(icons[i]):''}<strong>${
  unit==='points'?chroniclePercent(value):unit==='duration'?
   (time.incomplete?(value?'≥ '+chronicleTime(value):'Indisponible'):chronicleTime(value)):
   value===null||model.partial&&value===0?'—':atlasCount(value)}</strong><span class="b33-stat-metric-label">${label}</span>
   ${unit==='points'?statMetricBar(value):''}
   ${monthly?chronicleChange(value,prior,eligible,unit):''}</div>`;

 return `<section class="atlas-summary chronicle-summary" aria-label="Bilan des Chroniques" data-atlas-animate="summary">
  <div class="atlas-summary-main">${metric(metrics[0],0)}</div>
  <div class="atlas-metric-row">${metrics.slice(1,4).map((row,i)=>metric(row,i+1)).join('')}</div>
  <div class="atlas-metric-row">${metrics.slice(4).map((row,i)=>metric(row,i+4)).join('')}</div>
  ${monthly?'':`<p class="chronicle-note">${statCardCount(rhythm.volume)} dans les acquisitions datées. Collection actuelle sans acquisition datée attestée · ${statCardCount(unknownDates)}.</p>`}
  ${model.partial?'<p class="chronicle-note">Période ou acquisitions partiellement documentées.</p>':''}</section>`;
}

function chronicleSeries(run){
 return run?atlasPlural(run.count,'jour')+' · '+chronicleRecordDate(run.first)+
  (run.first===run.last?'':' au '+chronicleRecordDate(run.last)):'0 jour';
}

function chronicleRhythmMarkup(model){
 const {rhythm:r,previous:p,monthly}=model;
 const data=[
  ['Journées actives',r.first?r.days:null,p?.old.first?p.old.days:null,chronicleFormat],
  ['Jours écoulés',r.elapsed,p?.old.elapsed,chronicleFormat],
  ['Cartes par jour écoulé',r.cadence,p?.old.cadence,chronicleFormat],
  ['Cartes par journée active',r.activeCadence,p?.old.activeCadence,chronicleFormat],
  ['Taux d’activité',r.rate,p?.old.rate,chroniclePercent,'points']
 ];
 const range=run=>run?chronicleRecordDate(run.first)+(run.first===run.last?'':' au '+chronicleRecordDate(run.last)):'';
 const streak=(label,run,uncertain=false)=>`<div class="chronicle-streak">${chronicleIcon('sun')}
  <div><small>${label}</small><strong>${uncertain?'Indéterminée':atlasPlural(run?.count??0,'jour')}</strong>
  ${run?`<small>${range(run)}</small>`:''}</div>
  ${run?`<span>${chronicleScope([...r.byDay].filter(([day])=>day>=run.first&&day<=run.last)
   .flatMap(([,rows])=>rows),'Voir les acquisitions','streak-'+label+'-'+run.first)}</span>`:''}</div>`;
 return `<div class="chronicle-metric-grid">${data.map(([label,value,prior,format,unit])=>`<div class="atlas-metric">
  <strong>${format(value)}</strong><span>${label}</span>${unit==='points'?statMetricBar(value):''}
  ${monthly?chronicleChange(value,prior,p.acquisitionComparable,unit):''}</div>`).join('')}</div>
  <div class="chronicle-streaks">
   ${!monthly||model.window.fraction<1?streak('Série en cours',r.runs.current,r.uncertainVolume&&!r.runs.current):''}
   ${r.runs.longest.length?r.runs.longest.map(run=>streak('Plus longue série documentée',run)).join(''):
    '<p class="chronicle-note">Aucune série documentée.</p>'}
  </div>
  <p class="chronicle-note">${r.observable===null?'Journées observables indéterminées.':
   `${atlasPlural(r.observable,'journée civile observable','journées civiles observables')} pour le calcul du taux d’activité.`}</p>`;
}

function chronicleHeatDays(model,year){
 const {monthly,context,rhythm:r}=model;
 const prefix=monthly?context.month:year;
 const first=prefix+(monthly?'-01':'-01-01');
 const end=statsShiftDay(first,{months:monthly?1:12});
 const days=[];
 for(let day=first;day<end;day=statsShiftDay(day,{days:1})){
  const rows=r.byDay.get(day)||[],ongoing=day===r.today;
  const status=day>r.today?'future':rows.length?'active':!r.first||day<r.first||day>r.last||r.missing||
   r.incompleteDays.has(day)?'unknown':'rest';
  days.push({day,rows,status,ongoing,weekday:(new Date(day+'T00:00:00Z').getUTCDay()+6)%7});
 }
 return days;
}

function chronicleWeekStats(model){
 const {rhythm:r}=model;
 if(model.weekdays)return model.weekdays;
 const result=chronicleWeekdays.map(label=>({label,occurrences:0,volume:0,active:0}));
 if(!r.first)return result;
 for(let day=r.first;day<=r.last;day=statsShiftDay(day,{days:1})){
  const index=(new Date(day+'T00:00:00Z').getUTCDay()+6)%7;
  const count=r.byDay.get(day)?.length||0;
  if(!r.missing&&(count||!r.incompleteDays.has(day)))result[index].occurrences++;
  result[index].volume+=count;
  result[index].active+=Number(count>0);
 }
 return (model.weekdays=result);
}

function chronicleHeatReport(model,day){
 if(!day||!/^\d{4}-\d{2}-\d{2}$/.test(day))return '';
 const {rhythm:r}=model;
 const rows=r.byDay.get(day)||[];
 const partial=r.incompleteDays.has(day)||r.missing;
 const status=day>r.today?'Journée future':partial||!r.first||day<r.first||day>r.last?
  'Journée insuffisamment documentée':statCardCount(rows.length);
 const prestige=partial||!rows.length?null:model.archive.valuesFor(rows).total;
 return `<div class="chronicle-day-card">
  ${chronicleIcon('sun')}<div><h4>${chronicleRecordDate(day)}</h4>
   ${day===r.today?'<small>Aujourd’hui</small>':''}</div>
  <strong>${rows.length?statCardCount(rows.length):status}</strong>
  ${rows.length&&partial?'<small>Suivi incomplet</small>':''}
  ${Number.isFinite(prestige)?`<span>${prestigeMark(prestige)} <small>Prestige historique</small></span>`:''}
  ${rows.length?chronicleScope(rows,'Consulter les acquisitions','heat-'+day):''}
 </div>`;
}

function chronicleWeekDetail({label,volume,active,occurrences}){
 return `<strong>${label}</strong><dl>
  <div><dt>Cartes acquises</dt><dd>${atlasCount(volume)}</dd></div>
  <div><dt>Jours actifs</dt><dd>${atlasCount(active)}</dd></div>
  <div><dt>Jours observables</dt><dd>${atlasCount(occurrences)}</dd></div>
  <div><dt>Cartes par occurrence</dt><dd>${chronicleFormat(statsMeasures.proportion(volume,occurrences))}</dd></div>
 </dl>`;
}

function chronicleWeekGraph(model){
 const rows=chronicleWeekStats(model);
 const max=Math.max(...rows.map(row=>row.volume));
 const selected=chronicleWeekday??rows.findIndex(row=>row.volume===max);
 return `<div class="chronicle-week-graph">
  <div class="chronicle-week-columns" role="group" aria-label="Total des cartes acquises par jour de semaine">
   ${rows.map((row,i)=>{
    const peak=max>0&&row.volume===max;
    return `<button type="button" class="chronicle-week-column${peak?' chronicle-week-peak':''}"
     data-chronicle-weekday="${i}" aria-pressed="${i===selected}"
     aria-label="${row.label} · ${statCardCount(row.volume)}${peak?' · Maximum':''}">
     <span aria-hidden="true">${atlasCount(row.volume)}</span>
     <i aria-hidden="true" style="--weekday-share:${max?row.volume/max:0}"></i>
     <span aria-hidden="true">${row.label.slice(0,2)}</span>
    </button>`;
   }).join('')}
  </div>
  <div class="chronicle-week-detail" data-chronicle-week-detail aria-live="polite">${chronicleWeekDetail(rows[selected])}</div>
 </div>`;
}

function chronicleHeatMarkup(model){
 const first=model.rhythm.first;
 const current=model.rhythm.today.slice(0,4);
 const years=first?Array.from({length:Number(current)-Number(first.slice(0,4))+1},(_,i)=>String(Number(current)-i)):[];
 if(!model.monthly&&!years.length)return '<p class="chronicle-note">Aucune année de suivi documentée.</p>';
 if(!years.includes(chronicleHeatYear))chronicleHeatYear=years[0]||'';
 const days=chronicleHeatDays(model,chronicleHeatYear);
 const maximum=Math.max(1,...days.map(row=>row.rows.length));
 const half=Math.max(1,Math.floor(maximum/2)),quarter=Math.max(1,Math.floor(maximum/4));
 const legend=[...new Set([1,quarter+1,half+1])].filter(n=>n<=maximum);
 const levels=legend.map((n,i)=>n===maximum?String(n):`${n}–${(legend[i+1]??(maximum+1))-1}`.replace(/^([^–]+)–\1$/,'$1'));
 const chosen=days.find(row=>row.day===chronicleHeatDay);
 return `${model.monthly?'':`<label class="chronicle-year">Année <select data-chronicle-year>
  ${years.map(y=>`<option value="${y}" ${y===chronicleHeatYear?'selected':''}>${y}</option>`).join('')}</select></label>`}
  <div class="chronicle-heat-scroll" tabindex="0" aria-label="Calendrier des acquisitions">
  <div class="chronicle-heat ${model.monthly?'monthly':'annual'}">
  ${model.monthly?chronicleWeekdays.map(day=>`<span aria-label="${day}">${day.slice(0,2)}</span>`).join(''):chronicleWeekdays.map(day=>
   `<span class="chronicle-heat-weekday">${day.slice(0,2)}</span>`).join('')}
  ${Array.from({length:days[0]?.weekday??0},()=>'<i></i>').join('')}
  ${days.map(({day,rows,status,ongoing})=>{
   const level=rows.length?legend.findLastIndex(n=>rows.length>=n)+1:0;
   const name={future:'Jour futur',unknown:'Suivi incomplet',rest:'Aucune acquisition',active:statCardCount(rows.length)}[status];
   return `<button type="button" data-chronicle-day="${day}" class="heat-${status} level-${level}${ongoing?' today':''}"
    aria-pressed="${day===chronicleHeatDay}" aria-label="${chronicleRecordDate(day)} · ${name}${ongoing?' · En cours':''}">
    ${model.monthly?Number(day.slice(-2)):''}</button>`;
  }).join('')}</div></div>
  <ul class="chronicle-heat-legend" aria-label="Légende du calendrier">
   <li><i class="heat-rest" aria-hidden="true"></i>Repos</li>
   <li><i class="heat-unknown" aria-hidden="true"></i>Suivi incomplet</li>
   <li><i class="heat-future" aria-hidden="true"></i>Jour futur</li>
   <li><i class="today" aria-hidden="true"></i>Aujourd’hui</li>
   <li class="chronicle-heat-intensity"><span aria-hidden="true">${levels.map((_,i)=>`<i class="heat-active level-${i+1}"></i>`).join('')}</span>
    ${days.some(row=>row.rows.length)?levels.join(' / ')+(levels.length===1&&levels[0]==='1'?' carte par jour':' cartes par jour'):'Aucune acquisition documentée'}</li>
  </ul>
  <div class="chronicle-heat-report" data-chronicle-day-report aria-live="polite">${chosen?chronicleHeatReport(model,chosen.day):''}</div>`;

}

let chronicleOutsidePress=null;
function chronicleClearHeatDay(panel){
 chronicleHeatDay='';
 panel.querySelector('[data-chronicle-day][aria-pressed="true"]')?.setAttribute('aria-pressed','false');
 panel.querySelector('[data-chronicle-day-report]')?.replaceChildren();
}
document.addEventListener('pointerdown',event=>{
 chronicleOutsidePress=null;
 if(page!=='stats'||statsSection!=='chronicles'||!chronicleHeatDay||!event.isPrimary||
  event.target.closest('[data-chronicle-pulsations],dialog'))return;
 chronicleOutsidePress={id:event.pointerId,x:event.clientX,y:event.clientY};
},true);
document.addEventListener('pointerup',event=>{
 const pointer=chronicleOutsidePress;
 chronicleOutsidePress=null;
 if(!pointer||event.pointerId!==pointer.id||Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>8||
  page!=='stats'||statsSection!=='chronicles'||event.target.closest('[data-chronicle-pulsations],dialog'))return;
 const panel=document.querySelector('.chronicles-view');
 if(panel)chronicleClearHeatDay(panel);
},true);
document.addEventListener('pointercancel',()=>{chronicleOutsidePress=null},true);

function chronicleRecordPanel(model){
 const days=[...model.rhythm.byDay].map(([day,rows])=>({
  day,rows,volume:rows.length,worlds:tcgCounts(rows.map(row=>row.fields)).length,
  discoveries:model.discoveries.awards.filter(item=>item.category===0&&item.date===day).length,
  score:model.monthly?chroniclePrestigeGroup(rows,model.prestige):model.archive.valuesFor(rows)
 }));
 const havePrestige=model.monthly?model.prestige.complete:model.archive.valuesFor(days.flatMap(day=>day.rows)).comparable;
 const measures=[
  ['La plus fructueuse',row=>row.volume,statCardCount],
  ['La plus prestigieuse',row=>havePrestige?row.score.total:null,n=>chronicleFormat(n)+' Prestige'],
  ['La plus diversifiée',row=>row.worlds,n=>atlasPlural(n,'TCG','TCG')],
  ['Premières découvertes de TCG',row=>model.discoveries.complete[0]?row.discoveries:null,n=>atlasPlural(n,'TCG','TCG')]
 ];
 const prior=model.monthly?chronicleGroup(model.archive.selection.included.filter(row=>row.time.end<=model.window.start),row=>row.time.day):null;
 const content=measures.map(([label,score,display],i)=>{
  const leaders=statsMeasures.rank(days,score,{ties:true}).filter(({rank,value})=>rank===1&&value>0);
  return `<div class="chronicle-record ${['bronze','silver','gold','bronze'][i]}"><h4>${label}</h4>
   ${leaders.length?leaders.map(({row,value})=>{
    const verified=i===0&&prior?.size&&!model.partial&&!model.archive.selection.uncertain.length&&
     [...prior.values()].every(group=>group.length<value)&&days.every(day=>day.day>=row.day||day.volume<value);
    return chronicleScope(row.rows,`${chronicleRecordDate(row.day)} · ${display(value)}${verified?' · Nouveau record documenté':''}`,'record-'+i+'-'+row.day);
   }).join(''):`<p class="chronicle-note">Aucun record documenté</p>`}</div>`;
 }).join('');
 const annual=model.monthly?'':[['Mois les plus fructueux',7],['Années les plus fructueuses',4]].map(([label,length])=>{
  const groups=[...chronicleGroup(model.archive.selection.included,row=>row.time.day.slice(0,length))];
  const winners=statsMeasures.rank(groups,([,rows])=>rows.length,{ties:true}).filter(row=>row.rank===1);
  return `<h4>${label}</h4>${winners.length?winners.map(({row:[period,rows],value})=>
   chronicleScope(rows,`${chronicleRecordDate(period)} · ${statCardCount(value)}`,'record-period-'+period)).join(''):statEmpty}`;
 }).join('');
 return `<div class="chronicle-records chronicle-day-records">${content}</div>
  <p class="chronicle-note">Plus longue série · ${chronicleSeries(model.rhythm.runs.longest[0])}.</p>${annual}`;
}
