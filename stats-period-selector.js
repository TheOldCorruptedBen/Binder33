const statsTemporalStorage='binder33-stats-period';

function readStatsTemporalSelection(){
 try{
  const saved=JSON.parse(localStorage.getItem(statsTemporalStorage));
  return {mode:saved?.mode==='monthly'?'monthly':'global',month:typeof saved?.month==='string'?saved.month:''};
 }catch{return {mode:'global',month:''}}
}

let statsTemporalSelection=readStatsTemporalSelection();
let statsTemporalDisplayedDay='',statsTemporalDisplayedMonth='';

function statsTemporalAccessible(){
 return ['stats','sky','shop-map'].includes(page)&&!(page==='stats'&&statsSection==='constellations')&&!rpgSanctionActive('stats');
}

const statsPrismGlyphs={
 global:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c-5.3 4.6-5.3 12.4 0 17 5.3-4.6 5.3-12.4 0-17Z"/>',
 monthly:'<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3.5v5M16 3.5v5M4 10.5h16M8 14h2m4 0h2m-8 3h2"/>',
 earlier:'<path d="m14 6-6 6 6 6"/>',
 later:'<path d="m10 6 6 6-6 6"/>'
};
const statsPrismGlyph=key=>`<svg viewBox="0 0 24 24" aria-hidden="true">${statsPrismGlyphs[key]}</svg>`;

function closeStatsPrismPicker(root,restoreFocus=false){
 const toggle=root.querySelector('[data-prism-choose]');
 const picker=root.querySelector('[data-prism-picker]');
 if(picker.hidden)return;
 picker.hidden=true;
 toggle.setAttribute('aria-expanded','false');
 if(restoreFocus)toggle.focus({preventScroll:true});
}

function bindStatsTemporalSelector(root){
 root.dataset.statsPeriodSelector='';
 root.setAttribute('role','group');
 root.setAttribute('aria-label','Le Prisme temporel');
 const mode=(key,label)=>`<button type="button" class="prism-mode" data-period-mode="${key}" aria-label="${label}" aria-pressed="false">${statsPrismGlyph(key)}</button>`;
 const step=(delta,key,label)=>`<button type="button" class="prism-arrow" data-period-step="${delta}" aria-label="${label}" hidden>${statsPrismGlyph(key)}</button>`;
 root.innerHTML=`<div class="prism-frame">
  <p class="prism-kicker">Périmètre d’observation</p>
  <div class="prism-controls">
   ${mode('global','Vue globale')}${step(1,'earlier','Mois précédent')}
   <div class="prism-period">
    <div class="prism-global"><strong>L’intégralité de l’Expédition</strong><small>Vue globale</small></div>
    <button type="button" data-prism-choose aria-expanded="false" hidden>
     <span class="prism-month-caption"><strong data-prism-month></strong><span aria-hidden="true">⌄</span></span>
     <small data-prism-status></small>
    </button>
   </div>
   ${step(-1,'later','Mois suivant')}${mode('monthly','Vue mensuelle')}
  </div>
  <progress class="prism-progress" max="1" value="0" aria-label="Temps écoulé dans le mois" hidden></progress>
  <p class="stats-period-note" role="status" hidden></p>
  <div class="prism-picker" data-prism-picker role="group" aria-label="Choisir une période disponible" hidden></div>
 </div>`;
 const picker=root.querySelector('[data-prism-picker]');
 const toggle=root.querySelector('[data-prism-choose]');
 root.onclick=event=>{
  const button=event.target.closest('button');
  if(!button||!root.contains(button))return;
  const {periodMode:mode,periodStep:delta,periodMonth:month}=button.dataset;
  if(mode){
   closeStatsPrismPicker(root);
   if(mode===statsTemporalSelection.mode)cancelBinderDestinationPresentation();
   else presentBinderDestination(event,()=>setStatsTemporalSelection(mode,statsTemporalSelection.month));
  }else if(delta){
   closeStatsPrismPicker(root);
   const options=[...picker.children];
   const index=options.findIndex(option=>option.hasAttribute('aria-current'));
   const next=options[index+Number(delta)];
   if(next)presentBinderDestination(event,()=>{
    setStatsTemporalSelection('monthly',next.dataset.periodMonth);
    if(button.disabled)toggle.focus({preventScroll:true});
   });
  }else if(month){
   closeStatsPrismPicker(root,true);
   presentBinderDestination(event,()=>setStatsTemporalSelection('monthly',month));
  }else if(button===toggle){
   if(!picker.hidden){closeStatsPrismPicker(root);return;}
   picker.hidden=false;
   toggle.setAttribute('aria-expanded','true');
   picker.querySelector('[aria-current]')?.focus();
  }
 };
 root.onkeydown=event=>{
  if(event.key!=='Escape'||picker.hidden)return;
  event.preventDefault();
  event.stopPropagation();
  closeStatsPrismPicker(root,true);
 };
 root.onfocusout=event=>{
  if(event.relatedTarget&&!root.contains(event.relatedTarget))closeStatsPrismPicker(root);
 };
}

document.addEventListener('pointerdown',event=>{
 document.querySelectorAll('[data-prism-picker]:not([hidden])').forEach(picker=>{
  const root=picker.closest('[data-stats-period-selector]');
  if(!root.contains(event.target))closeStatsPrismPicker(root);
 });
});

function setStatsTemporalSelection(mode,month){
 const months=statsAvailableMonths();
 statsTemporalSelection={mode,month:months.includes(month)?month:months[0]};
 try{localStorage.setItem(statsTemporalStorage,JSON.stringify(statsTemporalSelection))}catch{}
 refreshStatsTemporalSelectors();
 document.dispatchEvent(new CustomEvent('binder:stats-period',{detail:{...statsTemporalSelection}}));
}

function syncStatsTemporalHeader(context){
 const header=document.querySelector('#stats-period-header');
 header.hidden=!statsTemporalAccessible();
 if(header.hidden){
  if(header.hasAttribute('data-stats-period-selector'))closeStatsPrismPicker(header);
  return;
 }
 if(!header.hasAttribute('data-stats-period-selector'))bindStatsTemporalSelector(header);
 refreshStatsTemporalSelectors(context);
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

function refreshStatsTemporalSelectors(context){
 const roots=[...document.querySelectorAll('[data-stats-period-selector]')].filter(root=>!root.hidden);
 if(!roots.length)return;
 context??=statsTemporalContext();
 statsTemporalDisplayedDay=statsParisDay(context.asOf);
 statsTemporalDisplayedMonth=context.month;
 roots.forEach(root=>updateStatsTemporalSelector(root,context));
 if(page==='shop-map'){refreshChroniclePeriod(context);return;}
 if(page!=='stats')return;
 switch(statsSection){
  case '': refreshStatsHomePeriod(context); break;
  case 'worlds': refreshWorldsAtlas(context); break;
  case 'companions': refreshCompanionPeriod(context); break;
  case 'treasures': refreshTreasurePeriod(context); break;
  case 'artisans': refreshArtisanPeriod(context); break;
  case 'time': refreshTimeEchoes(context); break;
  case 'chronicles': refreshChroniclePeriod(context); break;
  case 'knowledge': refreshKnowledgePeriod(context); break;
 }
}

function updateStatsPrismProgress(root,fraction){
 const progress=root.querySelector('progress');
 progress.value=fraction;
 progress.setAttribute('aria-valuetext',`${statPercentFormat.format(fraction)} du mois écoulé`);
}

function updateStatsTemporalSelector(root,context){
 const monthly=context.mode==='monthly',header=root.id==='stats-period-header';
 const theme=header?(page==='shop-map'?'chronicles':page==='stats'?statsSection:''):'prestige';
 root.dataset.prismTheme=theme||'general';
 root.dataset.prismMode=context.mode;
 for(const button of root.querySelectorAll('[data-period-mode]')){
  button.setAttribute('aria-pressed',String(button.dataset.periodMode===context.mode));
 }
 root.querySelector('.prism-global').hidden=monthly;
 const toggle=root.querySelector('[data-prism-choose]');
 const steps=root.querySelectorAll('[data-period-step]');
 const note=root.querySelector('.stats-period-note');
 const status=root.querySelector('[data-prism-status]');
 root.querySelector('progress').hidden=toggle.hidden=!monthly;
 for(const step of steps)step.hidden=!monthly;
 status.textContent=monthly?(context.period.fraction<1?'Période en cours':'Période terminée'):'';
 note.hidden=true;
 if(!monthly){closeStatsPrismPicker(root);return;}
 const title=statMonth(context.month);
 toggle.querySelector('[data-prism-month]').textContent=title[0].toLocaleUpperCase('fr-FR')+title.slice(1);
 const picker=root.querySelector('[data-prism-picker]');
 const signature=context.months.join(',');
 if(picker.dataset.months!==signature){
  picker.innerHTML=context.months.map(month=>`<button type="button" data-period-month="${esc(month)}">${esc(statMonth(month))}</button>`).join('');
  picker.dataset.months=signature;
 }
 for(const button of picker.children){
  if(button.dataset.periodMonth===context.month)button.setAttribute('aria-current','date');
  else button.removeAttribute('aria-current');
 }
 const position=context.months.indexOf(context.month);
 for(const step of steps){
  const next=position+Number(step.dataset.periodStep);
  step.disabled=next<0||next>=context.months.length;
 }
 updateStatsPrismProgress(root,context.period.fraction);
 const knowledge=page==='stats'&&statsSection==='knowledge';
 const period=knowledge?knowledgeWindow(knowledgeSources(),context.period):context.period;
 const previous=knowledge?knowledgeWindow(knowledgeSources(),context.previous):context.previous;
 const coverage=period.coverage==='partial'?'Historique incomplet.':
  period.coverage==='unknown'?'Couverture historique inconnue.':
  previous.coverage!=='covered'&&period.fraction>0?'Comparaison indisponible.':'';
 const sky=header&&page==='sky';
 const message=sky?'Le Ciel représente la collection actuelle.':coverage;
 note.hidden=!message;
 if(note.textContent!==message)note.textContent=message;
}

window.addEventListener('focus',()=>refreshStatsTemporalSelectors());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshStatsTemporalSelectors()});

setInterval(()=>{
 const header=document.querySelector('#stats-period-header');
 if(document.hidden||header.hidden)return;
 const now=Date.now();
 if(statsParisDay(now)!==statsTemporalDisplayedDay){refreshStatsTemporalSelectors();return;}
 if(statsTemporalSelection.mode!=='monthly')return;
 const {period}=statsPeriodWindows(statsTemporalDisplayedMonth,now);
 for(const root of document.querySelectorAll('[data-prism-mode="monthly"]:not([hidden])')){
  updateStatsPrismProgress(root,period.fraction);
 }
},60000);
