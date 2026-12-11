'use strict';

const prestigeTierNumbers = ['I','II','III','IV','V','VI','VII','VIII','IX'];
const prestigeSettingsCopy = {
 rarity:{title:'Rareté', native:'Rareté native', of:'d’une rareté', add:'Ajouter une rareté', empty:'Aucune rareté associée.', coefficient:'Base Prestige'},
 type:{title:'Type', native:'Type natif', of:'d’un type', add:'Ajouter un type', empty:'Aucun type associé.', coefficient:'Multiplicateur'}
};
const prestigeSettingsSort = new Intl.Collator('fr-FR',{sensitivity:'variant',numeric:true});

function prestigeSettingsValue(kind,value){
 if(kind==='rarity')return value.toLocaleString('fr-FR');
 return '×'+value.toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(value)?0:2});
}

function prestigeSettingsTierLabel(kind,tier,withValue=true){
 if(tier===null)return 'Non calibré';
 const level=prestigeReferenceTiers[kind][tier-1];
 const label=prestigeTierNumbers[tier-1]+' · '+level.label;
 return withValue?label+' · '+prestigeSettingsValue(kind,level.value):label;
}

function prestigeSettingsIndex(){
 const universeLabels=new Map();
 for(const label of options('tcg')){
  const id=tcgCanonical(label);
  if(!universeLabels.has(id))universeLabels.set(id,label);
 }
 const counts={rarity:new Map(),type:new Map()};
 for(const card of state.cards){
  const id=tcgCanonical(card.tcg);
  if(!universeLabels.has(id))universeLabels.set(id,card.tcg);
  for(const kind of prestigeReferenceKinds){
   const key=prestigeReferenceKey(id,card[kind]);
   counts[kind].set(key,(counts[kind].get(key)||0)+1);
  }
 }
 return Object.fromEntries(prestigeReferenceKinds.map(kind=>[
  kind,prestigeReferenceRows(state,kind).map(row=>({
   ...row,world:universeLabels.get(row.universeId),
   cards:counts[kind].get(prestigeReferenceKey(row.universeId,row.label))||0
  })).sort((a,b)=>prestigeSettingsSort.compare(a.world,b.world)||
    prestigeSettingsSort.compare(a.label,b.label)||
    a.nativeId-b.nativeId)
 ]));
}

function bindPrestigeSettings(view){
 const content=document.createElement('div');
 const status=document.createElement('p');
 status.className='prestige-settings-status';
 status.setAttribute('role','status');
 const pane=settingsAccordion('Prestige','prestige-settings',[content,status]);
 pane.id='prestige-settings';
 pane.querySelector('summary').innerHTML=prestigeDiamond+'<span>Prestige</span>';
 view.append(pane);

 let index,started=false;
 const rows=()=>index??=prestigeSettingsIndex();
 const sections={};
 for(const kind of prestigeReferenceKinds){
  const copy=prestigeSettingsCopy[kind];
  const section=settingsAccordion(copy.title,'prestige-'+kind,[]);
  const body=section.querySelector('.settings-body');
  section.querySelector('summary').classList.add('prestige-settings-kind');
  content.append(section);
  sections[kind]=section;
  for(const level of prestigeReferenceTiers[kind]){
   const label=prestigeTierNumbers[level.tier-1]+' · '+level.label;
   const fold=settingsAccordion(label,'prestige-'+kind+'-'+level.tier,[]);
   fold.dataset.tier=level.tier;
   const summary=fold.querySelector('summary');
   summary.classList.add('prestige-settings-tier');
   summary.innerHTML=`<span>${esc(label)}</span><span class="prestige-mark">${prestigeDiamond}
    ${esc(prestigeSettingsValue(kind,level.value))}</span><small data-count></small>`;
   body.append(fold);
  }
  const pending=settingsAccordion('Sans palier','prestige-'+kind+'-pending',[]);
  pending.dataset.tier='pending';
  pending.hidden=true;
  body.append(pending);

  section.addEventListener('toggle',event=>{
   const fold=event.target;
   if(fold===section){
    if(!section.open)for(const child of body.querySelectorAll('details'))child.open=false;
   }else if(fold.parentElement===body){
    if(fold.open&&section.open)draw(kind,fold);
    else fold.querySelector('.settings-body').replaceChildren();
   }
  },true);
 }
 pane.addEventListener('toggle',event=>{
  if(event.target!==pane)return;
  if(pane.open)start();
  else{
   for(const section of Object.values(sections))section.open=false;
  }
 });

 function start(){
  if(started)return;
  started=true;
  for(const kind of prestigeReferenceKinds)refresh(kind);
 }
 function matches(kind,tier){
  return rows()[kind].filter(row=>row.tier===tier);
 }
 function refresh(kind){
  const section=sections[kind];
  const counts=new Map();
  for(const row of rows()[kind])counts.set(row.tier,(counts.get(row.tier)||0)+1);
  const pending=counts.get(null)||0;
  section.querySelector(':scope > summary').innerHTML=
   `<span>${prestigeSettingsCopy[kind].title}</span>${pending?`<small>${pending} sans palier</small>`:''}`;
  for(const fold of section.querySelectorAll('[data-tier]')){
   const summary=fold.querySelector('summary');
   if(fold.dataset.tier==='pending'){
    fold.hidden=!pending;
    if(!pending)fold.open=false;
   }else{
    const count=counts.get(Number(fold.dataset.tier))||0;
    const label=count===1?'association':'associations';
    const badge=summary.querySelector('[data-count]');
    badge.textContent=String(count);
    badge.setAttribute('aria-label',count+' '+label);
   }
   if(fold.open&&section.open)draw(kind,fold);
  }
 }
 function draw(kind,fold){
  const tier=fold.dataset.tier==='pending'?null:Number(fold.dataset.tier);
  const copy=prestigeSettingsCopy[kind];
  const list=matches(kind,tier);
  const body=fold.querySelector('.settings-body');
  const action=tier===null?'Affecter':'Retirer';
  body.innerHTML=`${list.length?`<ul class="prestige-settings-pairs">${list.map((row,i)=>`<li>
   <div><strong>${esc(row.label)}</strong><small>${esc(row.world)}</small></div>
   <button type="button" data-pair="${i}" aria-label="${esc(action+' · '+row.label+' · '+row.world)}">${action}</button></li>`).join('')}</ul>`
   :`<p class="muted">${copy.empty}</p>`}${tier===null?'':`<button type="button" data-add>+ ${copy.add}</button>`}`;
  body.onclick=event=>{
   const button=event.target.closest('button');
   if(!button)return;
   const focus=()=> (fold.hidden?sections[kind]:fold).querySelector('summary').focus();
   const commit=(row,target)=>{
    setPrestigeReferenceTier(kind,row.universeId,row.nativeId,row.tier,target);
    row.tier=target;
    refresh(kind);
    status.textContent=target===null?'Association retirée.': 'Association enregistrée.';
   };
   if(button.hasAttribute('data-add')){
    prestigeSettingsChoose(kind,rows()[kind].filter(row=>row.tier!==tier),tier,commit,focus);
   }else if(button.hasAttribute('data-pair')){
    const row=list[Number(button.dataset.pair)];
    if(tier===null)prestigeSettingsAssign(kind,row,commit,focus);
    else prestigeSettingsConfirm(kind,row,null,commit,focus);
   }
  };
 }
 function open(kind){
  binderOpenFold(pane);
  start();
  if(kind){
   const section=sections[kind];
   binderOpenFold(section);
   const pending=section.querySelector('[data-tier="pending"]');
   if(!pending.hidden){
    binderOpenFold(pending);
    draw(kind,pending);
   }
  }
  const target=(kind?sections[kind]:pane).querySelector('summary');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
 }
 return {open, uncalibrated:kind=>matches(kind,null)};
}

function prestigeSettingsDialog(title,content,onSubmit,afterSave,initialFocus){
 if(document.querySelector('dialog[open]'))return;
 const dialog=document.createElement('dialog');
 dialog.className='prestige-dialog prestige-settings-dialog';
 dialog.setAttribute('aria-labelledby','prestige-settings-dialog-title');
 dialog.innerHTML=`<form>
  <h2 id="prestige-settings-dialog-title">${prestigeDiamond} ${esc(title)}</h2>
  <div data-dialog-fields></div>
  <p role="alert" hidden></p>
  <div class="prestige-settings-actions">
   <button type="button" data-cancel>Annuler</button>
   <button type="submit" class="primary" data-save>Valider</button>
  </div>
 </form>`;
 const form=dialog.querySelector('form');
 const fields=form.querySelector('[data-dialog-fields]');
 const submit=form.querySelector('[data-save]');
 const cancel=form.querySelector('[data-cancel]');
 const errorMessage=form.querySelector('[role="alert"]');
 let saving=false,saved=false;
 cancel.onclick=()=>dialog.close();
 // A rapid second click on “Continuer” must not confirm the movement.
 submit.addEventListener('click',event=>{if(event.detail>1)event.preventDefault()});
 form.onsubmit=event=>{
  event.preventDefault();
  if(saving||submit.disabled)return;
  saving=true;
  submit.disabled=true;
  errorMessage.hidden=true;
  try{
   if(onSubmit(fields,submit)!==false){
    saved=true;
    dialog.close();
   }
  }catch(error){
   errorMessage.textContent=error.name==='QuotaExceededError'?'Le stockage local est plein. Réessayez après avoir libéré de l’espace.':
    (error.name==='InvalidStateError'?'Cette fenêtre ne détient plus le verrou d’écriture.':error.message);
   errorMessage.hidden=false;
  }finally{
   saving=false;
   if(dialog.open&&!saved)submit.disabled=false;
  }
 };
 dialog.addEventListener('close',()=>{
  dialog.remove();
  if(saved&&afterSave)afterSave();
 },{once:true});
 content(fields,submit);
 document.body.append(dialog);
 dialog.showModal();
 (fields.querySelector(initialFocus||'[autofocus]')||cancel).focus();
}

function prestigeSettingsConfirmation(fields,submit,kind,row,target){
 const copy=prestigeSettingsCopy[kind];
 const movement=target!==null;
 const {before,after,count}=prestigeCalibrationImpact(kind,row.universeId,row.nativeId,target);
 const delta=after-before, sign=delta>0?'+':'';
 const cards=count+' '+(count===1?'carte concernée':'cartes concernées');
 fields.innerHTML=`<p class="prestige-settings-identity"><strong>${esc(row.label)}</strong><span>${esc(row.world)}</span></p>
  <dl><dt>Palier actuel</dt><dd>${esc(prestigeSettingsTierLabel(kind,row.tier,false))}</dd>
  <dt>${movement?'Nouveau palier':'Après retrait'}</dt><dd>${esc(prestigeSettingsTierLabel(kind,target,false))}</dd>
  ${movement?`<dt>${copy.coefficient} avant et après</dt><dd>
   ${esc(prestigeSettingsValue(kind,prestigeReferenceTiers[kind][row.tier-1].value))} →
   ${esc(prestigeSettingsValue(kind,prestigeReferenceTiers[kind][target-1].value))}</dd>`:''}</dl>
  <p>${cards}</p>
  <dl aria-label="Incidence estimée sur le Prestige global"><dt>Prestige global actuel</dt><dd>${prestigeNumber(before)}</dd>
  <dt>Prestige global estimé</dt><dd>${prestigeNumber(after)}</dd>
  <dt>Variation</dt><dd>${sign}${prestigeNumber(delta)}</dd></dl>`;
 fields.prestigeSnapshot=savedBinderState;
 submit.textContent=movement?'Valider le déplacement':'Valider le retrait';
}

function prestigeSettingsConfirm(kind,row,target,commit,focus){
 const copy=prestigeSettingsCopy[kind];
 prestigeSettingsDialog('Retrait '+copy.of,
  (fields,submit)=>prestigeSettingsConfirmation(fields,submit,kind,row,target),
  fields=>prestigeSettingsCommitPreview(fields,()=>commit(row,target)),focus);
}

function prestigeSettingsCommitPreview(fields,commit){
 if(fields.prestigeSnapshot!==savedBinderState)throw new Error('Le Binder a changé depuis la prévisualisation. Annulez puis rouvrez cette opération.');
 return commit();
}

function prestigeSettingsAssign(kind,row,commit,focus){
 prestigeSettingsDialog('Affecter un palier',fields=>{
  fields.innerHTML=`<p class="prestige-settings-identity"><strong>${esc(row.label)}</strong><span>${esc(row.world)}</span></p>
   <label for="prestige-target-tier">Palier</label><select required id="prestige-target-tier">
   <option value="">Choisir un palier</option>${prestigeReferenceTiers[kind].map(({tier})=>
    `<option value="${tier}">${esc(prestigeSettingsTierLabel(kind,tier))}</option>`).join('')}</select>`;
 },fields=>commit(row,Number(fields.querySelector('select').value)),focus,'select');
}

function prestigeSettingsChoose(kind,available,target,commit,focus){
 const copy=prestigeSettingsCopy[kind];
 let selected;
 prestigeSettingsDialog(copy.add,(fields,submit)=>{
  if(!available.length){
   fields.textContent='Aucun autre couple disponible.';
   submit.hidden=true;
   return;
  }
  const worlds=new Map();
  for(const row of available){
   if(!worlds.has(row.universeId))worlds.set(row.universeId,[]);
   worlds.get(row.universeId).push(row);
  }
  fields.innerHTML=`<label for="prestige-world">Univers</label>
   <select required id="prestige-world"><option value="">Choisir un univers</option></select>
   <label for="prestige-native">${copy.native}</label><select required disabled id="prestige-native"></select>
   <p role="status" data-current-tier></p>`;
  const world=fields.querySelector('#prestige-world');
  const native=fields.querySelector('#prestige-native');
  const current=fields.querySelector('[data-current-tier]');
  world.append(...[...worlds].map(([id,list])=>new Option(list[0].world,id)));
  function selectPair(){
   selected=(worlds.get(world.value)||[]).find(row=>String(row.nativeId)===native.value);
   current.textContent=selected?prestigeSettingsTierLabel(kind,selected.tier):'';
   submit.textContent=selected?.tier!=null?'Continuer':'Ajouter';
   submit.disabled=!selected;
  }
  world.onchange=()=>{
   native.replaceChildren(new Option('Choisir '+(kind==='rarity'?'une rareté':'un type'),''),
    ...(worlds.get(world.value)||[]).map(row=>new Option(row.label+' · '+prestigeSettingsTierLabel(kind,row.tier),row.nativeId)));
   native.disabled=!world.value;
   selectPair();
  };
  native.onchange=selectPair;
  world.onchange();
 },(fields,submit)=>{
  if(!selected)return false;
  if(selected.tier!==null&&!fields.querySelector('dl')){
   fields.closest('form').querySelector('h2').innerHTML=prestigeDiamond+' Déplacement '+copy.of;
   prestigeSettingsConfirmation(fields,submit,kind,selected,target);
   fields.closest('form').querySelector('[data-cancel]').focus();
   return false;
  }
  if(selected.tier!==null)prestigeSettingsCommitPreview(fields,()=>commit(selected,target));
  else commit(selected,target);
 },focus,'#prestige-world');
}
