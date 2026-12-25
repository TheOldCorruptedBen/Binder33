const integrityFields={
 name:'Nom',ref:'Référence',tcg:'TCG ou TCC',set:'Set',lang:'Langue',rarity:'Rareté',type:'Type',
 colors:'Couleurs',releaseDate:'Date de sortie',illustrator:'Illustrateur ou studio',publisher:'Éditeur',
 acquisitionDate:'Date d’acquisition',origin:'Mode d’acquisition',shop:'Échoppe',donor:'Compagnon',position:'Emplacement physique'
};
const integrityFieldTargets={
 ...Object.fromEntries(['name','ref','tcg','set','lang','rarity','type','illustrator','publisher','origin','shop','donor'].map(key=>[key,'f-'+key])),
 colors:'cardColors',releaseDate:'f-release-date',acquisitionDate:'f-acquisition-date',position:'f-position'
};
const integrityStatus={missing:'Absent',partial:'Partiel',invalid:'Invalide'};
const integrityEmpty=value=>value==null||(typeof value==='string'&&!value.trim());

function integrityUnavailable(card){
 return [...new Set(Array.isArray(card.integrityUnavailable)?
  card.integrityUnavailable.filter(key=>Object.hasOwn(integrityFields,key)):[])];
}

function retainIntegrityDeclarations(previous,card){
 const dependencies={
  tcg:['tcg','tcc'],releaseDate:['year','month','releaseDate'],
  illustrator:['illustrator','illustratorSecondary','illustratorUncredited'],publisher:['publisher','publisherSecondary'],
  shop:['shop','origin'],donor:['donor','boosterChooser','origin']
 };
 const remaining=integrityUnavailable(previous).filter(field=>(dependencies[field]||[field]).every(key=>
  JSON.stringify(previous[key]??'')===JSON.stringify(card[key]??'')));
 if(remaining.length)card.integrityUnavailable=remaining;
 else delete card.integrityUnavailable;
}

function integrityCardIssues(card,{location,archive,acquisitionDate,today}){
 const issues=[];
 const issue=(field,kind,detail='')=>issues.push({field,kind,detail});
 function text(field,value){
  if(integrityEmpty(value))issue(field,'missing');
  else if(typeof value!=='string')issue(field,'invalid');
 }
 for(const field of ['name','ref',...keys.filter(key=>!optionalCardLists.has(key))])text(field,card[field]);
 if(card.tcc!==undefined&&typeof card.tcc!=='boolean'&&!issues.some(item=>item.field==='tcg'))issue('tcg','invalid','nature de la carte invalide');
 for(const [field,credits] of [['illustrator',cardIllustrators],['publisher',cardPublishers]]){
  if((field==='illustrator'&&card.illustratorUncredited===true)||(field==='publisher'&&card.selfPublished===true))continue;
  if([card[field],card[field+'Secondary']].some(value=>!integrityEmpty(value)&&typeof value!=='string'))issue(field,'invalid');
  else if(!credits(card).length)issue(field,'missing');
 }
 if(card.colors==null)issue('colors','missing');
 else if(!Array.isArray(card.colors)||card.colors.length!==cardColors(card).length)issue('colors','invalid');
 const year=card.year,month=card.month,exact=card.releaseDate;
 if(!validYear(year)||!validMonth(month)){
  const release=echoRelease(card);
  if((!integrityEmpty(year)&&!validYear(year))||(!integrityEmpty(month)&&!validMonth(month))||
   (!integrityEmpty(exact)&&release?.precision!=='day')){
   issue('releaseDate','invalid','date invalide ou incohérente');
  }else if(release?.precision==='year')issue('releaseDate','partial','année uniquement');
  else if(!release){
   if(validMonth(month))issue('releaseDate','invalid','mois seul, année manquante');
   else issue('releaseDate','missing');
  }
 }
 if(!archive||!integrityEmpty(acquisitionDate)){
  if(integrityEmpty(acquisitionDate))issue('acquisitionDate','missing');
  else if(typeof acquisitionDate!=='string'||!validYear(acquisitionDate.slice(0,4))||
   (acquisitionDate.length!==4&&!prestigeValidDate(acquisitionDate))||acquisitionDate>today)issue('acquisitionDate','invalid');
  else if(acquisitionDate.length<10)issue('acquisitionDate','partial',acquisitionDate.length===4?'année uniquement':'mois et année uniquement');
 }
 if(integrityEmpty(card.origin))issue('origin','missing');
 else if(!Object.hasOwn(originLabels,card.origin))issue('origin','invalid');
 if(['purchase','trade_shop'].includes(card.origin)||(shopOrigins.includes(card.origin)&&!integrityEmpty(card.shop)))text('shop',card.shop);
 if((card.origin==='gift'&&!anonymousGift(card)||card.origin==='trade_nomad'&&!integrityEmpty(card.donor)))text('donor',card.donor);
 if(card.origin==='booster'&&!integrityEmpty(card.boosterChooser))text('donor',card.boosterChooser);
 if(!location)issue('position','missing');
 return issues;
}

function integrityCollection(){
 const today=journalDay();
 return binderAcquisitionChronology().map(row=>{
  const issues=integrityCardIssues(row.card,{...row,acquisitionDate:row.day,today});
  const unavailable=integrityUnavailable(row.card);
  const pending=issues.filter(issue=>!unavailable.includes(issue.field));
  const status=pending.some(issue=>issue.kind!=='partial')?'incomplete':pending.length?'partial':'complete';
  return {...row,pending,unavailable,status};
 }).sort((a,b)=>binderCompareLocations(a.location,b.location));
}

const integrityPosition=location=>location?[location.binder,location.page,location.slot].join('.'):'Emplacement inconnu';
const integrityCardLabel=({card,location})=>
 [card.name||'Nom inconnu',card.ref||'Référence inconnue',card.lang||'Langue inconnue',integrityPosition(location)].join(' · ');
const integrityIssueText=({field,kind,detail})=>
 integrityFields[field]+(detail?' · '+detail:kind==='missing'?' à renseigner':'');

let integritySelectedId='';
function integrityPlayerAccess(){
 return page==='settings'&&!document.querySelector('dialog[data-companion-quiz][open]');
}

function bindBinderIntegrity(prestige){
 if(!integrityPlayerAccess())return;
 const view=$('#view');
 const pane=document.createElement('details');
 pane.id='binder-integrity';
 pane.className='settings-accordion';
 pane.innerHTML=`
  <summary><span class="integrity-title">
   <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 12V5h7m16 0h7v7m0 16v7h-7m-16 0H5v-7M12 12h16v16H12z"/>
    <path d="m15.5 20 3 3 6-7M8 20h4m16 0h4M20 8v4m0 16v4"/>
   </svg>
   <span><strong>L’Intégrité du Binder</strong><small>Chaque carte mérite une histoire complète.</small></span>
  </span></summary>
  <div class="settings-body">
   <div class="integrity-score" role="status"><strong></strong><span></span></div>
   <progress max="100" aria-label="Taux d’intégrité de la collection"></progress>
   <p class="integrity-complete" hidden>Toutes les connaissances disponibles ont été consignées.</p>
   <div class="integrity-work" hidden>
    <label for="integrity-card">Cartes incomplètes</label><select id="integrity-card"></select>
    <div class="integrity-issues" aria-live="polite"></div>
    <button class="primary" type="button" id="integrity-edit">Modifier la fiche</button>
   </div>
   <section class="integrity-condition">
    <h3>Expertise des états</h3>
    <p id="condition-progress-label" role="status"></p>
    <progress id="condition-progress" max="100" aria-label="Cartes dont l’état est renseigné"></progress>
    <p class="muted">Facultatif · sans incidence sur l’intégrité du Binder.</p>
    <button type="button" id="condition-review">Cartes à expertiser</button>
   </section>
   <details class="settings-accordion settings-subaccordion" id="integrity-unavailable" hidden>
    <summary>Informations déclarées indisponibles</summary>
    <div class="settings-body">
     <label for="integrity-reviewed-card">Carte vérifiée</label><select id="integrity-reviewed-card"></select>
     <ul class="integrity-list" id="integrity-reviewed-fields"></ul>
    </div>
   </details>
   <details class="settings-accordion settings-subaccordion" id="integrity-acronyms">
    <summary>Acronymes des sets</summary>
    <div class="settings-body">
     <p id="integrity-acronym-summary" role="status"></p>
     <label for="integrity-acronym-set">Set à vérifier</label>
     <select id="integrity-acronym-set"></select>
     <button type="button" id="integrity-open-set">Ouvrir le réglage de l’acronyme</button>
    </div>
   </details>
   <details class="settings-accordion settings-subaccordion" id="integrity-prestige">
    <summary>Calibration du Prestige</summary>
    <div class="settings-body">
     <p data-calibration="rarity"></p>
     <p data-calibration="type"></p>
     <button type="button" id="integrity-open-prestige">Ouvrir le réglage Prestige</button>
    </div>
   </details>
  </div>`;
 view.querySelector('h2').after(pane);
 const get=selector=>pane.querySelector(selector);
 const acronymFold=get('#integrity-acronyms'),acronymChoice=get('#integrity-acronym-set');
 const acronymButton=get('#integrity-open-set');
 function refreshSetAcronyms(){
  if(!acronymFold.open)return;
  const statuses=setAcronymStatuses(),previous=acronymChoice.value;
  const toReview=setEntries().filter(entry=>{
   const row=statuses.get(entry.id);
   return row.status==='missing'||row.conflict;
  }).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
  const conflicts=toReview.filter(entry=>statuses.get(entry.id).conflict).length;
  const missing=toReview.length-conflicts;
  get('#integrity-acronym-summary').textContent=toReview.length?
   missing+' à renseigner · '+conflicts+' en conflit':'Tous les statuts d’acronyme sont renseignés.';
  acronymChoice.replaceChildren(...toReview.map(entry=>{
   const status=statuses.get(entry.id);
   return new Option(setChoiceLabel(entry,status)+(status.conflict?' · Conflit':''),entry.id);
  }));
  if(toReview.some(entry=>entry.id===previous))acronymChoice.value=previous;
  acronymChoice.disabled=acronymButton.disabled=!toReview.length;
 }
 acronymFold.addEventListener('toggle',refreshSetAcronyms);
 pane.refreshSetAcronyms=refreshSetAcronyms;
 acronymButton.onclick=()=>{
  const sets=$('#sets-v2');
  if(!sets||!acronymChoice.value)return;
  binderOpenFold(sets);
  sets.selectAcronymSet(acronymChoice.value);
  const target=$('#sv-abbr');
  binderOpenFold(target.closest('details'));
  (target.disabled?$('#sv-no-acronym'):target).focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
 };
 const calibration=get('#integrity-prestige');
 calibration.addEventListener('toggle',()=>{
  if(!calibration.open)return;
  get('[data-calibration="rarity"]').textContent='Raretés non calibrées · '+prestige.uncalibrated('rarity').length;
  get('[data-calibration="type"]').textContent='Types non calibrés · '+prestige.uncalibrated('type').length;
 });
 get('#integrity-open-prestige').onclick=()=>{
  const first=prestigeReferenceKinds.find(kind=>prestige.uncalibrated(kind).length);
  calibration.open=false;
  prestige.open(first);
 };
 get('#condition-review').onclick=()=>{
  if(questSearchRequest())return;
  if(atlasCollectionScope)atlasRestoreCollectionPreferences();
  filters={condition:'unknown'};query='';sort='binder';currentPage=1;
  navigateBinder('collection');
  binderDocumentScroller().scrollTop=0;
 };
 const choice=get('#integrity-card'),reviewed=get('#integrity-reviewed-card');
 let pending=[],declared=[],loaded=false;
 const option=row=>new Option(integrityCardLabel(row),String(row.card.id));
 const selected=()=>pending.find(row=>String(row.card.id)===choice.value);
 const editButton=get('#integrity-edit');
 function update(preferred=integritySelectedId,after=null){
  const rows=integrityCollection();
  pending=rows.filter(row=>row.status!=='complete');
  declared=rows.filter(row=>row.unavailable.length);
  const count=pending.length,rate=rows.length?(1-count/rows.length)*100:100;
  const displayed=count?Math.min(99.9,rate):100;
  get('.integrity-score strong').textContent=displayed.toLocaleString('fr-FR',{maximumFractionDigits:1})+
   ' %'+(count?'':' · Intégrité préservée');
  get('.integrity-score span').textContent=count+' '+(count===1?'carte à vérifier':'cartes à vérifier');
  get('progress').value=rate;
  const assessed=state.cards.filter(card=>cardCondition(card)).length,total=state.cards.length;
  get('#condition-progress-label').textContent=assessed+' / '+total+' cartes expertisées';
  get('#condition-progress').value=total?100*assessed/total:0;
  get('#condition-review').disabled=assessed===total;
  get('.integrity-complete').hidden=Boolean(count);
  get('.integrity-work').hidden=!count;
  get('#integrity-unavailable').hidden=!declared.length;
  choice.replaceChildren(...pending.map(option));
  const next=pending.find(row=>String(row.card.id)===preferred)||
   (after&&pending.find(row=>binderCompareLocations(row.location,after)>0))||pending[0];
  integritySelectedId=next?String(next.card.id):'';
  choice.value=integritySelectedId;
  drawIssues();
  const prior=reviewed.value;
  reviewed.replaceChildren(...declared.map(option));
  if(declared.some(row=>String(row.card.id)===prior))reviewed.value=prior;
  drawUnavailable();
  loaded=true;
 }
 function drawIssues(){
  const row=selected();
  get('.integrity-issues').replaceChildren();
  editButton.disabled=!row;
  if(!row)return;
  get('.integrity-issues').innerHTML=`<h3>Informations à compléter · ${row.pending.length}</h3>
   <ul class="integrity-list">${row.pending.map(issue=>`<li>
    <div><small data-kind="${issue.kind}">${integrityStatus[issue.kind]}</small><span>${esc(integrityIssueText(issue))}</span></div>
    <button type="button" data-unavailable="${issue.field}" aria-label="${esc('Déclarer indisponible · '+integrityFields[issue.field])}">Indisponible</button>
   </li>`).join('')}</ul>`;
 }
 function drawUnavailable(){
  const row=declared.find(item=>String(item.card.id)===reviewed.value);
  get('#integrity-reviewed-fields').innerHTML=(row?.unavailable||[]).map(field=>`<li>
   <span>${esc(integrityFields[field])}</span>
   <button type="button" data-restore="${field}" aria-label="${esc('Annuler l’indication · '+integrityFields[field])}">Annuler</button>
  </li>`).join('');
 }
 function changeUnavailable(row,field,mark){
  if(!row||!integrityPlayerAccess()||checkBinderStorage())return;
  const card=row.card,previous=card.integrityUnavailable;
  const unavailable=new Set(integrityUnavailable(card));
  if(mark)unavailable.add(field);
  else unavailable.delete(field);
  if(unavailable.size)card.integrityUnavailable=[...unavailable];
  else delete card.integrityUnavailable;
  try{save(true);}
  catch{
   if(previous===undefined)delete card.integrityUnavailable;
   else card.integrityUnavailable=previous;
   alert('Impossible d’enregistrer cette vérification.');
   return;
  }
  update(mark?String(card.id):integritySelectedId,mark?row.location:null);
  (get('.integrity-work').hidden?get(':scope > summary'):choice).focus({preventScroll:true});
 }
 choice.onchange=()=>{integritySelectedId=choice.value;drawIssues();};
 reviewed.onchange=drawUnavailable;
 get('.integrity-issues').onclick=event=>{
  const button=event.target.closest('[data-unavailable]');
  if(button)changeUnavailable(selected(),button.dataset.unavailable,true);
 };
 get('#integrity-reviewed-fields').onclick=event=>{
  const button=event.target.closest('[data-restore]');
  if(button)changeUnavailable(declared.find(row=>String(row.card.id)===reviewed.value),button.dataset.restore,false);
 };
 editButton.onclick=()=>{
  const row=selected();
  if(!row||!integrityPlayerAccess()||document.querySelector('dialog[open]'))return;
  edit(row.card,{},null,row.pending);
  const editor=$('#editor');
  editor.addEventListener('close',()=>{
   if(!integrityPlayerAccess())return;
   const current=$('#binder-integrity');
   if(!current)return;
   current.refreshIntegrity(String(row.card.id),row.location);
   binderOpenFold(current);
   const target=current.querySelector(current.querySelector('.integrity-work').hidden?':scope > summary':'#integrity-card');
   target.focus({preventScroll:true});
   current.scrollIntoView({block:'nearest'});
  },{once:true});
 };
 pane.refreshIntegrity=update;
 pane.addEventListener('toggle',()=>{
  if(pane.isConnected&&pane.open&&!loaded)update();
 });
}

function bindIntegrityEditor(form,issues){
 const hint=document.createElement('section');
 hint.className='integrity-editor-hint';
 hint.innerHTML=`<h3>Informations à compléter · ${issues.length}</h3><ul>${issues.map(issue=>{
  const target=issue.field==='donor'&&form.querySelector('#f-origin').value==='booster'?'f-chooser':integrityFieldTargets[issue.field];
  const selector=target&&form.querySelector('#'+target)?target:null;
  return `<li>${selector?`<button type="button" data-integrity-target="${selector}">${esc(integrityIssueText(issue))}</button>`:
   `<span>${esc(integrityIssueText(issue))} · Date issue du Journal.</span>`}</li>`;
 }).join('')}</ul>`;
 hint.onclick=event=>{
  const button=event.target.closest('[data-integrity-target]');
  if(!button)return;
  const target=form.querySelector('#'+button.dataset.integrityTarget);
  (target?.querySelector('button')||target)?.focus();
 };
 form.prepend(hint);
}
