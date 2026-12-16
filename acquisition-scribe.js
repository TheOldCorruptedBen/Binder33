/* Le Scribe des Explorations — acquisition document 1.0.
 * A queue is metadata only. The existing card editor is the sole writer of cards.
 */
const scribeFormat='B33-Acquisition',scribeSchemaVersion='1.0',scribeLimit=500,scribeByteLimit=512*1024;
const scribeCore=['tcg','set','name','ref','rarity','type','lang'];
const scribeText=[...scribeCore,'publisher','publisherSecondary','illustrator','illustratorSecondary','cardDetail'];
const scribeFlags=['illustratorUncredited','selfPublished','firstEdition'];
const scribeAllowed=new Set([...scribeText,...scribeFlags,'setAcronym','month','year','colors','releaseDate']);
function scribeRecord(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype}
function scribeString(v){return typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=500&&!/[\u0000-\u001f]/u.test(v)}
function scribeValidate(doc){
 const fail=msg=>{throw new Error(msg)};
 if(!scribeRecord(doc)||Object.keys(doc).some(k=>!['format','schemaVersion','cards'].includes(k))||doc.format!==scribeFormat||doc.schemaVersion!==scribeSchemaVersion)fail('Format d’acquisition B33 ou version de schéma incompatible.');
 if(!Array.isArray(doc.cards)||!doc.cards.length||doc.cards.length>scribeLimit)fail('Le fichier doit contenir de 1 à '+scribeLimit+' fiches.');
 doc.cards.forEach((card,i)=>{
  const at='Fiche '+(i+1)+' : ',bad=msg=>fail(at+msg);
  if(!scribeRecord(card)||Object.keys(card).some(k=>!scribeAllowed.has(k)))bad('champ inconnu ou interdit.');
  if(scribeCore.some(k=>!Object.hasOwn(card,k)))bad('champ obligatoire absent.');
  if(!scribeString(card.name)||!scribeString(card.ref))bad('nom et référence imprimée obligatoires (texte).');
  for(const k of scribeText)if(Object.hasOwn(card,k)&&card[k]!==null&&!scribeString(card[k]))bad(k+' doit être un texte non vide ou null.');
  for(const k of scribeFlags)if(Object.hasOwn(card,k)&&card[k]!==null&&typeof card[k]!=='boolean')bad(k+' doit être un booléen ou null.');
  if(card.year!=null&&(!Number.isInteger(card.year)||card.year<1800||card.year>9999))bad('année invalide.');
  if(card.month!=null&&(!Number.isInteger(card.month)||card.month<1||card.month>12||card.year==null))bad('mois invalide ou année absente.');
  if(card.releaseDate!=null&&(!scribeString(card.releaseDate)||!/^\d{4}-\d{2}-\d{2}$/.test(card.releaseDate)||!prestigeValidDate(card.releaseDate)||Number(card.releaseDate.slice(0,4))<1800||card.year!==Number(card.releaseDate.slice(0,4))||card.month!==Number(card.releaseDate.slice(5,7))))bad('date exacte incohérente avec le mois et l’année.');
  if(card.colors!=null&&(!Array.isArray(card.colors)||card.colors.length>2||card.colors.some(v=>!scribeString(v)||v==='Sans')||new Set(card.colors).size!==card.colors.length))bad('couleurs : tableau de deux noms distincts maximum, [] pour sans couleur.');
  if(card.illustratorUncredited===true&&(card.illustrator!=null||card.illustratorSecondary!=null))bad('crédit et absence de crédit contradictoires.');
  if(card.selfPublished===true&&(card.publisher!=null||card.publisherSecondary!=null))bad('éditeur et auto-édition contradictoires.');
  if(card.illustratorSecondary!=null&&card.illustrator==null||card.publisherSecondary!=null&&card.publisher==null)bad('crédit secondaire sans crédit principal.');
  if(card.setAcronym!=null){
   const a=card.setAcronym;
   if(!scribeRecord(a)||!['known','absent','unknown'].includes(a.status)||Object.keys(a).some(k=>!['status','value'].includes(k))||(a.status==='known'?(!scribeString(a.value)||/^(\[\s*[?—]\s*\]|[?—])$/u.test(a.value)):Object.hasOwn(a,'value')))bad('acronyme : statut ou valeur invalide.');
  }
 });
 return doc.cards;
}
function scribeCanonical(v){if(Array.isArray(v))return v.map(scribeCanonical);if(scribeRecord(v))return Object.fromEntries(Object.keys(v).sort().map(k=>[k,scribeCanonical(v[k])]));return v}
async function scribeFingerprint(doc){
 const bytes=new TextEncoder().encode(JSON.stringify(scribeCanonical(doc)));
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
function scribeValidateStored(store){
 if(store===undefined)return;
 const integer=n=>Number.isSafeInteger(n)&&n>=0,hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
 if(!scribeRecord(store)||!Array.isArray(store.history)||store.history.some(h=>!scribeRecord(h)||!hash(h.hash)))throw Error('Métadonnées d’import assisté invalides.');
 const b=store.batch;
 if(b===undefined)return;
 if(!scribeRecord(b)||!scribeString(b.id)||!hash(b.hash)||typeof b.name!=='string'||!integer(b.cursor)||!integer(b.saved)||!integer(b.skipped)||b.saved+b.skipped!==b.cursor||typeof b.paused!=='boolean')throw Error('File d’import assisté invalide.');
 scribeValidate({format:scribeFormat,schemaVersion:scribeSchemaVersion,cards:b.rows});
 if(b.cursor>=b.rows.length)throw Error('Position d’import assisté invalide.');
 if(b.draft!=null){
  const d=b.draft;
  if(!scribeRecord(d)||!scribeRecord(d.fields)||Object.values(d.fields).some(v=>typeof v!=='string'&&typeof v!=='boolean')||!Array.isArray(d.colors)||d.colors.length>2||d.colors.some(v=>!scribeString(v))||!Array.isArray(d.staged)||d.staged.some(c=>!scribeRecord(c)||!scribeString(c.name)||!/^#[0-9a-f]{6}$/i.test(c.hex)))throw Error('Brouillon d’acquisition invalide.');
 }
}
function scribeStore(){return state.scribeAcquisition}
function scribeBatch(){
 const b=scribeStore()?.batch;
 return b&&Array.isArray(b.rows)&&Number.isInteger(b.cursor)&&b.cursor>=0&&b.cursor<b.rows.length&&typeof b.id==='string'&&typeof b.hash==='string'?b:null;
}
function scribeSame(session){const b=scribeBatch();return !!b&&b.id===session.id&&b.cursor===session.index}
function scribeMetadata(change){
 binderAssertWriter();if(checkBinderStorage())throw Error('La collection a changé. Rechargez le Binder.');
 const before=state.scribeAcquisition;
 const next=structuredClone(before||{history:[]});
 change(next);
 state.scribeAcquisition=next;
 try{persistBinderMetadata()}catch(err){if(before===undefined)delete state.scribeAcquisition;else state.scribeAcquisition=before;throw err}
}
function scribeError(err){return err?.name==='QuotaExceededError'?'Espace de sauvegarde insuffisant. Aucune nouvelle fiche n’a été confirmée.':err?.message||'Import assisté impossible.'}
function scribeFinish(store,abandoned=false){
 const b=store.batch;
 const summary={name:b.name,hash:b.hash,total:b.rows.length,saved:b.saved,skipped:b.skipped,abandoned:abandoned?b.rows.length-b.cursor:0};
 store.history=Array.isArray(store.history)?store.history:[];
 store.history.push({hash:b.hash,date:new Date().toISOString(),saved:b.saved,skipped:b.skipped,abandoned:summary.abandoned});
 store.summary=summary;
 delete store.batch;
}
function scribeAdvance(store,skip=false){
 const b=store.batch;
 b.cursor++;if(skip)b.skipped++;else b.saved++;
 b.draft=null;
 if(b.cursor===b.rows.length)scribeFinish(store);
}
let scribeLoading=false,scribeTimer=0;
function scribeStopTimer(){clearTimeout(scribeTimer);scribeTimer=0}
function scribePanel(){
 const pane=document.createElement('details');pane.className='settings-accordion';pane.id='scribe-acquisition';pane.open=!!scribeBatch();
 pane.innerHTML='<summary>Import assisté</summary><div class="settings-body"><p class="muted">Préparez vos acquisitions à partir d’un fichier JSON B33-Acquisition. Chaque carte exige votre validation.</p><div id="scribe-status" role="status"></div><button type="button" id="scribe-load">Choisir un fichier JSON</button><input id="scribe-file" type="file" accept=".json,application/json" hidden><div id="scribe-actions"></div></div>';
 $('#view').append(pane);
 const status=pane.querySelector('#scribe-status'),actions=pane.querySelector('#scribe-actions'),load=pane.querySelector('#scribe-load'),file=pane.querySelector('#scribe-file');
 function draw(){
  const b=scribeBatch(),summary=scribeStore()?.summary;
  load.disabled=!!b||scribeLoading;
  if(b){
   status.innerHTML='<p><strong>'+esc(b.name)+'</strong></p><p>'+b.rows.length+' fiches · '+b.saved+' enregistrées · '+(b.rows.length-b.cursor)+' restantes'+(b.skipped?' · '+b.skipped+' ignorées':'')+'</p><progress aria-label="Progression de l’import" max="'+b.rows.length+'" value="'+b.cursor+'"></progress>';
   actions.innerHTML='<button type="button" class="primary" id="scribe-resume">Reprendre — fiche '+(b.cursor+1)+' / '+b.rows.length+'</button><button type="button" id="scribe-abandon">Abandonner les fiches restantes</button>';
   actions.querySelector('#scribe-resume').onclick=scribeResume;
   actions.querySelector('#scribe-abandon').onclick=()=>{
    if(!confirm('Abandonner les fiches restantes ? Les cartes déjà enregistrées sont conservées.'))return;
    try{scribeStopTimer();scribeMetadata(s=>scribeFinish(s,true));draw()}catch(error){alert(scribeError(error))}
   };
  }else if(summary){
   status.textContent=(summary.abandoned?'Import abandonné. ':'Import terminé. ')+summary.saved+' / '+summary.total+' cartes enregistrées'+(summary.skipped?' · '+summary.skipped+' ignorées':'')+(summary.abandoned?' · '+summary.abandoned+' abandonnées':'')+'.';
   actions.replaceChildren();
  }else{status.replaceChildren();actions.replaceChildren()}
 }
 draw();load.onclick=()=>file.click();
 file.onchange=async()=>{
  const selected=file.files[0];file.value='';if(!selected||scribeLoading||scribeBatch())return;
  scribeLoading=true;load.disabled=true;
  try{
   if(selected.size>scribeByteLimit)throw Error('Fichier trop volumineux (512 Kio maximum).');
   let doc;try{doc=JSON.parse(await selected.text())}catch{throw Error('Fichier JSON illisible.')}
   const rows=scribeValidate(doc),hash=await scribeFingerprint(doc);
   if(scribeBatch())throw Error('Un import est déjà en cours.');
   if(scribeStore()?.history?.some(h=>h.hash===hash)&&!confirm('Ce fichier a déjà été traité. Recommencer volontairement ? Les doublons restent interdits.')){draw();return}
   scribeMetadata(s=>{s.batch={id:crypto.randomUUID(),hash,name:selected.name,rows,cursor:0,saved:0,skipped:0,paused:false,draft:null};delete s.summary});
   draw();scribeResume();
  }catch(error){status.textContent=scribeError(error)}
  finally{scribeLoading=false;load.disabled=!!scribeBatch()}
 };
}
function scribeResume(){
 const b=scribeBatch();if(!b)return;
 if(rpgSanctionActive('add')){rpgNotice('ACCÈS REFUSÉ','Le Système interdit temporairement l’ajout de cartes.');return}
 try{if(b.paused)scribeMetadata(s=>{s.batch.paused=false});scribeSchedule()}catch(error){alert(scribeError(error))}
}
function scribeSchedule(report=false){
 scribeStopTimer();
 const b=scribeBatch();
 if(!b){
  if(report&&scribeStore()?.summary){const summary=scribeStore().summary;const ready=()=>{
   scribeTimer=0;
   if(document.hidden||archivePending||achievementQueue.length||document.querySelector('dialog[open],.archive-animation,.achievement-toast,.daily-echo')||rpgNoticeBusy||rpgNoticeQueue.length){scribeTimer=setTimeout(ready,200);return}
   alert('Import terminé : '+summary.saved+' / '+summary.total+' cartes enregistrées'+(summary.skipped?' · '+summary.skipped+' ignorées':'')+'.');
  };scribeTimer=setTimeout(ready,300)}
  return;
 }
 if(b.paused)return;
 const id=b.id,index=b.cursor;
 const tryOpen=()=>{
  scribeTimer=0;
  const live=scribeBatch();if(!live||live.id!==id||live.cursor!==index||live.paused)return;
  if(document.hidden||archivePending||achievementQueue.length||document.querySelector('dialog[open],.archive-animation,.achievement-toast,.daily-echo')||rpgNoticeBusy||rpgNoticeQueue.length){scribeTimer=setTimeout(tryOpen,200);return}
  if(rpgSanctionActive('add')){try{scribeMetadata(s=>{s.batch.paused=true})}catch{};return}
  const session={id,index,row:live.rows[index],draft:live.draft||{},staged:structuredClone(live.draft?.staged||[]),positionTouched:live.draft?.positionTouched===true,originTouched:live.draft?.originTouched===true,shopTouched:live.draft?.shopTouched===true,busy:false};
  edit(null,session.row,null,null,session);$('#editor').scrollTop=0;
 };
 // Let archive and achievement animations run before opening a new modal.
 scribeTimer=setTimeout(tryOpen,300);
}
function scribePause(session,dialog){
 if(!scribeSame(session)){dialog.close();return}
 if(!scribeSaveDraft(session,true))return;
 scribeStopTimer();dialog.close();
}
const scribeFieldMap={'card-detail':'cardDetail','first-edition':'firstEdition','illustrator-uncredited':'illustratorUncredited','self-published':'selfPublished','publisher-secondary':'publisherSecondary','illustrator-secondary':'illustratorSecondary','release-date':'releaseDate'};
function scribeSetField(el,value){if(el.type==='checkbox')el.checked=value===true;else el.value=value??''}
function scribeFill(session,dialog){
 const form=dialog.querySelector('#form'),draft=session.draft.fields||{};
 for(const el of form.querySelectorAll('input[id^="f-"],select[id^="f-"],textarea[id^="f-"]')){
  const key=el.id.slice(2),field=scribeFieldMap[key]||key;
  if(Object.hasOwn(draft,key))scribeSetField(el,draft[key]);
  else if(Object.hasOwn(session.row,field))scribeSetField(el,session.row[field]);
 }
}
function scribeInitialColors(session){return (session.draft.colors??session.row.colors??[]).filter(n=>Object.hasOwn(scribePalette(session),n))}
function scribePalette(session){return {...cardPalette(),...Object.fromEntries(session.staged.map(c=>[c.name,c.hex]))}}
function scribeUnknownColors(session){return (session.row.colors||[]).filter(n=>!Object.hasOwn(cardPalette(),n)&&!session.readColors?.().includes(n))}
function scribeSaveDraft(session,paused=false){
 if(!scribeSame(session)||session.busy)return false;
 const form=$('#form');
 if(!form||!session.readColors)return false;
 const fields=Object.fromEntries([...form.querySelectorAll('input[id^="f-"],select[id^="f-"],textarea[id^="f-"],input[id^="scribe-"],select[id^="scribe-"]')].filter(el=>
  !((el.id==='f-position'&&!session.positionTouched)||(el.id==='f-origin'&&!session.originTouched)||(el.id==='f-shop'&&!session.shopTouched))).map(el=>[el.id.startsWith('f-')?el.id.slice(2):el.id,el.type==='checkbox'?el.checked:el.value]));
 const draft={fields,colors:[...session.readColors()],staged:structuredClone(session.staged),positionTouched:session.positionTouched,originTouched:session.originTouched,shopTouched:session.shopTouched};
 try{scribeMetadata(s=>{s.batch.draft=draft;s.batch.paused=paused});return true}
 catch(error){$('#error').textContent=scribeError(error);return false}
}
function scribeAcronym(session){
 const status=$('#scribe-acronym-status').value;
 const value=$('#scribe-acronym-code').value.trim();
 return status==='known'?{status,value}:{status};
}
function scribeSetStatus(tcg,set){return setAcronymStatuses().get(setEntry(tcg,set,true)?.id)}
function scribeWarnings(session){
 const warnings=[];
 for(const field of [...keys,'publisher-secondary','illustrator-secondary']){
  const input=$('#f-'+field),k=field.replace(/-secondary$/,'');
  if(!input||input.disabled||!input.value.trim())continue;
  const v=input.value.trim(),t=$('#f-tcg').value.trim(),resolved=cardReferenceValue(k,v,t);
  const known=k==='set'?setNamesFor(t):options(k);
  if(resolved!==v)warnings.push(fields[k]+' : « '+v+' » → « '+resolved+' » (alias du référentiel)');
  else if(!known.includes(v))warnings.push(fields[k]+' : nouvelle valeur « '+v+' »');
 }
 return warnings;
}
function scribeBindEditor(session,dialog,readColors){
 session.readColors=readColors;
 const form=dialog.querySelector('#form'),b=scribeBatch();
 dialog.querySelector('h2').textContent='Nouvelle carte';
 const top=document.createElement('section');top.className='scribe-editor-progress';
 top.innerHTML='<p role="status"><strong>Import assisté · fiche '+(b.cursor+1)+' / '+b.rows.length+'</strong><br><small>'+b.saved+' enregistrées · '+(b.rows.length-b.cursor)+' restantes'+(b.skipped?' · '+b.skipped+' ignorées':'')+'</small></p><progress aria-label="Progression de l’import" max="'+b.rows.length+'" value="'+b.cursor+'"></progress>';
 const unknownFields=[...scribeText,...scribeFlags,'month','year','colors'].filter(k=>Object.hasOwn(session.row,k)&&session.row[k]===null);
 if(unknownFields.length){
  const names={cardDetail:'Détail',publisherSecondary:'Éditeur secondaire',illustratorSecondary:'Illustrateur secondaire',firstEdition:'Première édition',selfPublished:'Auto-édition',illustratorUncredited:'Absence de crédit',month:'Mois',year:'Année',colors:'Couleurs'};
  const note=document.createElement('small');note.textContent='Informations inconnues dans le fichier, à vérifier : '+unknownFields.map(k=>names[k]||fields[k]||k).join(' · ')+'.';top.append(note);
 }
 form.before(top);
 const details=document.createElement('div');details.className='scribe-reference';
 const a=session.row.setAcronym||{status:'unknown'},draft=session.draft.fields||{};
 details.innerHTML='<label for="scribe-acronym-status">Acronyme officiel du set</label><select id="scribe-acronym-status"><option value="unknown">Non renseigné / conserver le référentiel</option><option value="known">Acronyme officiel</option><option value="absent">Pas d’acronyme officiel</option></select><input id="scribe-acronym-code" autocomplete="off" placeholder="Acronyme imprimé officiel"><p id="scribe-acronym-hint" class="muted" role="status"></p><p id="scribe-ref-warnings" role="status" class="muted"></p><label id="scribe-color-review" class="relic-check" hidden><input type="checkbox" id="scribe-color-ack"><span></span></label>';
 $('#choices-set').after(details);
 $('#cardColors').after($('#scribe-color-review'));
 $('#scribe-acronym-status').value=draft['scribe-acronym-status']??a.status;
 $('#scribe-acronym-code').value=draft['scribe-acronym-code']??a.value??'';
 $('#scribe-color-ack').checked=draft['scribe-color-ack']===true;
 function refresh(){
  if(!scribeSame(session))return;
  const ac=scribeAcronym(session),tcg=cardReferenceValue('tcg',$('#f-tcg').value.trim()),set=cardReferenceValue('set',$('#f-set').value.trim(),tcg);
  $('#scribe-acronym-code').hidden=ac.status!=='known';
  const stored=scribeSetStatus(tcg,set);
  $('#scribe-acronym-hint').textContent=stored?.conflict?'Le référentiel contient un conflit d’acronyme. Corrigez-le dans les Réglages ou conservez-le sans modification.':stored?.status==='filled'?'Acronyme enregistré : '+stored.codes[0]:stored?.status==='absent'?'Absence officielle déjà enregistrée.':'Aucun acronyme officiel enregistré.';
  const warnings=scribeWarnings(session);
  $('#scribe-ref-warnings').textContent=warnings.length?warnings.join(' · ')+' — sélectionnez une valeur existante ou confirmez volontairement à l’enregistrement.':'';
  const unknown=scribeUnknownColors(session),label=$('#scribe-color-review');
  label.hidden=!unknown.length;
  label.querySelector('span').textContent='Couleur(s) hors palette : '+unknown.join(', ')+'. Je confirme les couleurs sélectionnées en remplacement.';
 }
 session.refresh=refresh;
 const pause=document.createElement('button');pause.type='button';pause.textContent='Interrompre la saisie';form.append(pause);
 const skip=document.createElement('button');skip.type='button';skip.hidden=true;skip.textContent='Ignorer cette fiche (doublon)';form.append(skip);
 session.skip=skip;
 skip.onclick=()=>{
  if(session.busy||!scribeSame(session)||!confirm('Ignorer cette fiche sans enregistrer la carte ?'))return;
  try{scribeMetadata(s=>scribeAdvance(s,true));dialog.close();render();scribeSchedule(true)}catch(error){$('#error').textContent=scribeError(error)}
 };
 form.querySelector('button[type="submit"]').textContent='Enregistrer et poursuivre';
 const more=$('#more');more.hidden=true;more.disabled=true;
 pause.onclick=()=>scribePause(session,dialog);
 $('#close').onclick=()=>scribePause(session,dialog);
 const cancel=event=>{event.preventDefault();scribePause(session,dialog)};
 dialog.addEventListener('cancel',cancel);
 dialog.addEventListener('close',()=>dialog.removeEventListener('cancel',cancel),{once:true});
 function changed(event){
  if(!scribeSame(session)||session.busy)return;
  const el=event.target;
  if(el.id==='f-position')session.positionTouched=true;
  if(el.id==='f-origin')session.originTouched=true;
  if(el.id==='f-shop'||el.closest?.('#shop-choices'))session.shopTouched=true;
  if(session.skip)session.skip.hidden=true;
  refresh();scribeSaveDraft(session);
 }
 form.addEventListener('click',event=>{if(event.target.closest?.('#shop-choices'))session.shopTouched=true},true);
 form.addEventListener('input',changed);
 form.addEventListener('change',changed);
 form.addEventListener('click',event=>{if(event.target.closest('button:not([type="submit"])')&&!event.target.closest('button[hidden]')&&event.target!==pause&&event.target!==skip)changed(event)});
 refresh();
 // Persist the draft only after explicit edits. Merely opening is read-only.
}
function scribeConfirm(session,x){
 const ac=scribeAcronym(session),stored=scribeSetStatus(x.tcg,x.set);
 const err=msg=>{$('#error').textContent=msg;return false};
 if(ac.status==='known'&&(!scribeString(ac.value)||/^(\[\s*[?—]\s*\]|[?—])$/u.test(ac.value)))return err('Indiquez un acronyme officiel valide.');
 if(ac.status!=='unknown'&&(stored?.conflict||stored?.status==='absent'&&ac.status!=='absent'||stored?.status==='filled'&&(ac.status!=='known'||stored.codes[0]!==ac.value)))return err('Acronyme incompatible avec le référentiel. Sélectionnez sa valeur existante ou choisissez de le conserver sans modification.');
 if(scribeUnknownColors(session).length&&!$('#scribe-color-ack').checked)return err('Vérifiez les couleurs hors palette et confirmez leur remplacement.');
 const warnings=scribeWarnings(session);
 if(ac.status!=='unknown'&&(!stored||stored.status==='missing'))warnings.push('Acronyme : '+(ac.status==='known'?ac.value:'absence officielle'));
 if(session.staged.length)warnings.push('Nouvelles couleurs : '+session.staged.map(c=>c.name).join(', '));
 if(warnings.length&&!confirm('Confirmez ces choix du référentiel pour cette carte :\n\n'+warnings.join('\n')))return false;
 session.acronym=ac;
 return true;
}
function scribeFamilyCompatible(session,family,tcg){
 if(!session||session.acronym?.status==='unknown')return true;
 const info=combineSetAcronyms(tcg,family.members),a=session.acronym;
 if(info.conflict||info.abbr&&(a.status!=='known'||a.value!==info.abbr)||info.absent&&a.status!=='absent'){
  alert('L’acronyme importé est incompatible avec ce regroupement : le set restera indépendant.');return false;
 }
 return true;
}
function scribeApplyReference(session,x){
 const a=session.acronym,status=scribeSetStatus(x.tcg,x.set);
 if(a&&a.status!=='unknown'&&(!status||status.status==='missing')){
  const family=setFamilyFor(x.tcg,x.set);
  syncSetAcronym(x.tcg,family?family.members:[x.set],a.status==='known'?a.value:'',a.status==='absent');
 }
 if(session.staged.length)state.customCardColors=[...(state.customCardColors||[]),...session.staged.filter(c=>!Object.hasOwn(cardPalette(),c.name))];
}
function scribeMarkSaved(session){
 if(!scribeSame(session))throw Error('La fiche a déjà été traitée.');
 // Same snapshot as the acquisition, not a second write after it.
 scribeAdvance(state.scribeAcquisition);
}

function scribeRecover(session,dialog,error){
 // The durable snapshot is authoritative even when a later notification throws.
 state=JSON.parse(savedBinderState);binderLifecycle=null;
 invalidateSetIndex();invalidateStatsPeriods();journalDiscoveryKey='';treasureTrackingBinder=null;
 if(!scribeSame(session)){dialog.close();render();scribeSchedule(true)}
 else $('#error').textContent=scribeError(error);
}
