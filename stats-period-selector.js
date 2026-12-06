const statsTemporalStorage='binder33-stats-period';

function readStatsTemporalSelection(){
 try{
  const saved=JSON.parse(localStorage.getItem(statsTemporalStorage));
  return {mode:saved?.mode==='monthly'?'monthly':'global',month:typeof saved?.month==='string'?saved.month:''};
 }catch{return {mode:'global',month:''}}
}

let statsTemporalSelection=readStatsTemporalSelection();
let statsTemporalDisplayedDay='';

function statsTemporalAccessible(){
 return ['stats','sky','shop-map'].includes(page)&&!rpgSanctionActive('stats');
}

function bindStatsTemporalSelector(root){
 root.dataset.statsPeriodSelector='';
 root.setAttribute('role','group');
 root.setAttribute('aria-label','Référentiel des statistiques');
 root.innerHTML=`<div class="stats-period-controls">
  <select data-period-mode aria-label="Référentiel statistique">
   <option value="global">Global</option><option value="monthly">Mensuel</option>
  </select>
  <div class="stats-period-month" hidden>
   <button type="button" data-period-step="1" aria-label="Mois précédent">‹</button>
   <select data-period-month aria-label="Mois des statistiques"></select>
   <button type="button" data-period-step="-1" aria-label="Mois suivant">›</button>
  </div>
 </div><p class="stats-period-note" role="status" hidden></p>`;
 root.querySelector('[data-period-mode]').onchange=event=>{
  setStatsTemporalSelection(event.target.value,statsTemporalSelection.month);
 };
 root.querySelector('[data-period-month]').onchange=event=>setStatsTemporalSelection('monthly',event.target.value);
 for(const button of root.querySelectorAll('[data-period-step]')){
  button.onclick=()=>{
   const select=root.querySelector('[data-period-month]');
   const option=select.options[select.selectedIndex+Number(button.dataset.periodStep)];
   if(option)setStatsTemporalSelection('monthly',option.value);
  };
 }
}

function setStatsTemporalSelection(mode,month){
 const months=statsAvailableMonths();
 statsTemporalSelection={mode,month:months.includes(month)?month:months[0]};
 try{localStorage.setItem(statsTemporalStorage,JSON.stringify(statsTemporalSelection))}catch{}
 refreshStatsTemporalSelectors();
 document.dispatchEvent(new CustomEvent('binder:stats-period',{detail:{...statsTemporalSelection}}));
}

function syncStatsTemporalHeader(){
 const header=document.querySelector('#stats-period-header');
 header.hidden=!statsTemporalAccessible();
 if(header.hidden)return;
 if(!header.hasAttribute('data-stats-period-selector'))bindStatsTemporalSelector(header);
 refreshStatsTemporalSelectors();
}

function mountStatsTemporalInDialog(dialog){
 if(!statsTemporalAccessible())return;
 const control=document.createElement('div');
 control.className='stats-period-dialog-control';
 bindStatsTemporalSelector(control);
 const anchor=dialog.querySelector('.viz-report-heading,.prestige-dialog > h2');
 if(anchor)anchor.after(control);
 else dialog.prepend(control);
 updateStatsTemporalSelector(control,statsTemporalContext());
}

function refreshStatsTemporalSelectors(){
 const roots=[...document.querySelectorAll('[data-stats-period-selector]')].filter(root=>!root.hidden);
 if(!roots.length)return;
 const context=statsTemporalContext();
 statsTemporalDisplayedDay=statsParisDay(context.asOf);
 roots.forEach(root=>updateStatsTemporalSelector(root,context));
 refreshStatsHomePeriod(context);
 refreshWorldsAtlas(context);
 refreshCompanionPeriod(context);
 refreshTreasurePeriod(context);
 refreshArtisanPeriod(context);
 refreshTimeEchoes(context);
 refreshChroniclePeriod(context);
 refreshKnowledgePeriod(context);
}

function updateStatsTemporalSelector(root,context){
 const monthly=context.mode==='monthly';
 root.querySelector('[data-period-mode]').value=context.mode;
 root.querySelector('.stats-period-month').hidden=!monthly;
 const note=root.querySelector('.stats-period-note');
 note.hidden=!monthly;
 if(!monthly)return;
 const select=root.querySelector('[data-period-month]');
 const signature=context.months.join(',');
 if(select.dataset.months!==signature){
  select.replaceChildren(...context.months.map(month=>new Option(statMonth(month),month)));
  select.dataset.months=signature;
 }
 select.value=context.month;
 const position=context.months.indexOf(context.month);
 root.querySelector('[data-period-step="1"]').disabled=position===context.months.length-1;
 root.querySelector('[data-period-step="-1"]').disabled=position===0;
 const knowledge=page==='stats'&&statsSection==='knowledge';
 const period=knowledge?knowledgeWindow(knowledgeSources(),context.period):context.period;
 const previous=knowledge?knowledgeWindow(knowledgeSources(),context.previous):context.previous;
 const coverage=period.coverage==='partial'?'Historique incomplet.':
  period.coverage==='unknown'?'Couverture historique inconnue.':
  previous.coverage!=='covered'&&period.fraction>0?'Comparaison indisponible.':'';
 const home=root.id==='stats-period-header'&&(page==='shop-map'||page==='stats'&&(!statsSection||['worlds','companions','treasures','artisans','time','chronicles','knowledge'].includes(statsSection)));
 const sky=root.id==='stats-period-header'&&page==='sky';
 const globalNote=sky?'Le Ciel représente la collection actuelle.':'Valeurs globales · Vue mensuelle à venir.';
 const label=home?(context.period.fraction<1?`${statPercentFormat.format(context.period.fraction)} du mois écoulé.`:''):globalNote;
 const message=[label,!sky&&coverage].filter(Boolean).join(' ');
 note.hidden=!message;
 if(note.textContent!==message)note.textContent=message;
}

window.addEventListener('focus',refreshStatsTemporalSelectors);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshStatsTemporalSelectors()});

setInterval(()=>{
 const header=document.querySelector('#stats-period-header');
 if(!document.hidden&&!header.hidden&&statsParisDay(Date.now())!==statsTemporalDisplayedDay){
  refreshStatsTemporalSelectors();
 }
},60000);
