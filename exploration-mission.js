'use strict';

function explorationShopControls(exploration) {
 return `<div class="exploration-shop"><span><small>Échoppe active</small>
  <strong>${esc(exploration.activeShop||'À choisir')}</strong></span>
  <button type="button" data-exploration-shop>${exploration.activeShop?'Changer d’échoppe':'Choisir une échoppe'}</button></div>`;
}

function explorationShopField(exploration) {
 return `<label for="ex-shop">Échoppe active</label>
  <input id="ex-shop" list="ex-shops" autocomplete="off" required
   placeholder="Choisir ou saisir une échoppe" value="${esc(exploration?.activeShop||'')}">
  <datalist id="ex-shops">${shopNames().map(name=>`<option value="${esc(name)}"></option>`).join('')}</datalist>`;
}

function explorationShopValue(input) {
 const name=input.value.trim();
 if(!name){
  input.setCustomValidity('Choisis ou saisis une échoppe.');
  input.reportValidity();
  input.setCustomValidity('');
  return '';
 }
 return shopNames().find(known=>norm(known)===norm(name))||name;
}

function explorationRegisterShop(exploration,name) {
 chronicleRegisterExplorationShops([name]);
 state.shopNames=exUnique([...shopNames(),name]);
 exploration.activeShop=name;
}

function explorationCommit(change) {
 const previous=state;
 state=structuredClone(state);
 try{
  change();
  save();
  return true;
 }catch(error){
  state=previous;
  alert(error.message);
  return false;
 }
}

function explorationChangeShop() {
 const exploration=exActive(),dialog=document.createElement('dialog');
 if(!exploration||checkBinderStorage())return;
 // This separate dialog can also sit over an existing card form.
 dialog.className='exploration-shop-dialog';
 dialog.innerHTML=`<form><h2>Choisir l’échoppe active</h2>${explorationShopField(exploration)}
  <div class="row"><button type="button" data-shop-cancel>Annuler</button>
   <button class="primary" type="submit">Enregistrer</button></div></form>`;
 dialog.querySelector('[data-shop-cancel]').onclick=()=>dialog.close();
 dialog.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const name=explorationShopValue(dialog.querySelector('input'));
  if(!name||exActive()!==exploration||checkBinderStorage())return;
  if(!explorationCommit(()=>explorationRegisterShop(exActive(),name)))return;
  dialog.close();
  render();
 };
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}

function explorationAcquisitionRows(exploration,ledger=prestigeExplorationAcquisitions(),live) {
 const id=String(exploration.id),start=Date.parse(exploration.start),end=Date.parse(exploration.end);
 const current=new Set(state.cards.map(card=>String(card.id)));
 const cards=live??prestigeExplorationAssociations([exploration],ledger).get(id);
 const removed=[...ledger.values()].filter(card=>{
  if(current.has(String(card.id))||String(card.explorationId)!==id)return false;
  const time=Date.parse(card.at);
  return Number.isFinite(time)&&time>=start&&(!Number.isFinite(end)||time<=end);
 });
 return {cards,removed,ledger,all:[...cards,...removed.map(record=>({...record,...record.discovery,id:record.id}))]};
}

function explorationMissionShops(cards) {
 return shopRows(cards).map(({name,cards:rows})=>[name,rows.length]);
}

function explorationMissionTreasures(cards,acquired) {
 const before=treasureGroups(cards.filter(card=>!acquired.has(String(card.id))));
 const after=treasureGroups(cards);
 const touches=members=>members.some(card=>acquired.has(String(card.id)));
 const trioSize=new Map(before.trios.map(({id,cards})=>[id,cards.length]));
 const trios=after.trios.filter(row=>touches(row.cards)&&(trioSize.get(row.id)||0)<3&&row.cards.length===3);
 const sublimed=after.trios.filter(row=>touches(row.cards)&&(trioSize.get(row.id)||0)<4&&row.cards.length>=4);
 const discoveries=(oldGroups,newGroups)=>{
  const prior=new Set(oldGroups.flat());
  return newGroups.filter(members=>touches(members)&&!members.some(card=>prior.has(card)));
 };
 const names=groups=>exUnique(groups.flatMap(members=>members.slice(0,1).map(card=>card.name)));
 return [
  ['Trio',trios.map(row=>row.cards[0].name)],
  ['Trio sublimé',sublimed.map(row=>row.cards[0].name)],
  ['Reflet',names(discoveries(before.ordinary,after.ordinary))],
  ['Reflet multiversel',names(discoveries(before.multiverse,after.multiverse))],
  ['Convergence des Mondes',names(discoveries(before.convergences.map(group=>group.cards),after.convergences.map(group=>group.cards)))]
 ];
}

function explorationMissionNarrative(exploration,report) {
 const roster=report.cards;
 const opening=(roster===0?[
  'Cette étape s’est achevée sans ajout au Binder.',
  'L’Explorateur a refermé son carnet sans y inscrire de nouvelle carte.'
 ]:roster===1?[
  'Une carte a rejoint le Binder au terme de cette exploration.',
  'L’Explorateur est revenu avec une seule découverte à consigner.'
 ]:[
  `Au retour, ${roster} cartes ont trouvé leur place dans le Binder.`,
  `Le carnet s’est refermé sur ${roster} nouvelles acquisitions.`,
  `L’Explorateur a rapporté ${roster} cartes de cette étape.`
 ])[Number(exploration.id)% (roster>1?3:2)];
 const worlds=report.highlights.find(([label])=>label==='Nouveaux mondes')?.[1];
 if(worlds?.length)return opening+' Le carnet s’est ouvert sur '+worlds.slice(0,3).join(', ')+'.';
 const highlight=report.highlights[0];
 if(highlight)return opening+' Le rapport retient '+highlight[1].slice(0,2).join(' et ')+' parmi les faits marquants.';
 if(report.shops.length)return opening+' Les acquisitions ont été enregistrées auprès de '+report.shops.map(([name])=>name).slice(0,2).join(' et ')+'.';
 return opening;
}

function explorationKnownWorlds(exploration){
 return new Set((exploration.knownTCG||[]).map(key=>
  /^(?:tcg|local-tcg|legacy-tcg):/.test(key)?key:tcgCanonical(key)));
}

function explorationCaptureMission(exploration,rows) {
 const {cards,removed,all}=rows;
 const acquired=new Set(all.map(card=>String(card.id)));
 const prestigeSeal=prestigeExplorationSeal(rows);
 const prestige=prestigeSealedExplorationSummary(prestigeSeal);
 const worlds=tcgCounts(all);
 const knownWorlds=explorationKnownWorlds(exploration);
 const knows=key=>Array.isArray(exploration[key]);
 const closed=Date.parse(exploration.end);
 const during=entry=>{
  const time=Date.parse(entry.at);
  return time>=Date.parse(exploration.start)&&time<=closed&&
   (exploration.journalStart==null||Number(entry.id)>=exploration.journalStart);
 };
 const events=journalVisibleEntries().filter(during);
 const highlights=[
  ['Nouveaux mondes',knows('knownTCG')?worlds.filter(([name])=>!knownWorlds.has(tcgCanonical(name))).map(([name])=>name):[]],
  ['Records de Prestige',events.filter(entry=>entry.kind==='prestige-record'&&acquired.has(String(entry.jewel?.id))).map(entry=>entry.jewel.name)],
  ['Exploits débloqués',events.filter(entry=>entry.kind==='achievement'&&entry.name).map(entry=>entry.name)],
  ...explorationMissionTreasures(state.cards,new Set(cards.map(card=>String(card.id)))),
  ['Vestiges du Passé',all.filter(card=>card.vestige===true).map(card=>card.name)],
  ['Joyau de l’exploration',prestige?.best?.value>=20?[prestige.best.card.name]:[]],
  ['Nouveaux sets',knows('knownSets')?[...new Map(all.filter(card=>card.set&&!explorationKnowsSet(exploration,card)).map(card=>[setEditionKey(card.tcg,card.set),card.set+' · '+card.tcg])).values()]:[]],
  ['Nouvelles langues',knows('knownLanguages')?exUnique(all.map(card=>card.lang).filter(lang=>lang&&!exploration.knownLanguages.includes(norm(lang)))):[]]
 ].filter(([,names])=>names.length);
 const report={version:1,duration:travelElapsed(exploration),cards:cards.length+removed.length,
  worlds:all.every(card=>tcgCanonical(card.tcg))?worlds.length:null,
  prestige:prestige?.total??null,prestigeSeal,shops:explorationMissionShops(all),highlights};
 return {...report,narrative:explorationMissionNarrative(exploration,report)};
}

function explorationHistoricalMission(exploration) {
 const {all,ledger}=explorationAcquisitionRows(exploration);
 const expected=exploration.acquiredCardIds;
 const roster=Array.isArray(expected)?expected.map(id=>all.find(card=>String(card.id)===String(id))):all;
 const start=Date.parse(exploration.start),end=Date.parse(exploration.end);
 const records=roster.map(card=>{
  const row=ledger.get(String(card?.id));
  const time=Date.parse(row?.at);
  return String(row?.explorationId)===String(exploration.id)&&time>=start&&time<=end?row:null;
 });
 const complete=Array.isArray(expected)?roster.every(Boolean):roster.length>0&&records.every(Boolean);
 const values=records.map(record=>record?.discovery?.prestige??record?.prestige);
 return {duration:travelElapsed(exploration),cards:complete?roster.length:null,
  worlds:complete&&roster.every(card=>tcgCanonical(card.tcg))?tcgCounts(roster).length:null,
  prestige:complete&&values.every(value=>Number.isFinite(value)&&value>=0)?values.reduce((sum,value)=>sum+value,0):null,
  shops:explorationMissionShops(records.filter(Boolean)),highlights:[]};
}

function explorationMissionHtml(entry,exploration) {
 const report=entry.mission?.version===1?entry.mission:exploration&&explorationHistoricalMission(exploration);
 const narrative=report?.narrative||entry.narrative||exploration?.narrative;
 const value=(n,format=statCountFormat.format)=>Number.isFinite(n)?format(n):'Non documenté';
 const metrics=report?[
  ['time','Durée',Number.isFinite(report.duration)?travelDuration(report.duration):'Non documentée'],
  ['cards','Cartes acquises',value(report.cards)],
  ['worlds','Mondes explorés',value(report.worlds)],
  ['jewel','Prestige acquis',Number.isFinite(report.prestige)?prestigeMark(report.prestige):'Non documenté']
 ]:[];
 return `<div class="jc-expedition">
  ${narrative?`<p class="jc-expedition-narrative">${esc(narrative)}</p>`:''}
  ${!entry.mission&&exploration?.note&&exploration.note!==entry.note?`<p class="jc-expedition-narrative">${esc(exploration.note)}</p>`:''}
  ${report?`<section class="jc-mission" aria-label="Rapport de mission"><h4>Rapport de mission</h4>
   <dl>${metrics.map(([icon,label,result])=>`<div>${travelGlyph(icon)}<dt>${label}</dt><dd>${result}</dd></div>`).join('')}</dl>
   ${report.shops.length?`<h5>Échoppes des acquisitions</h5><ul>${report.shops.map(([name,count])=>
    `<li><strong>${esc(name)}</strong><span>${exCount(count,'carte')}</span></li>`).join('')}</ul>`:''}
   ${report.highlights.length?`<h5>Faits marquants</h5><ul>${report.highlights.slice(0,6).map(([label,names])=>
    `<li><strong>${esc(label)}</strong><span>${esc(names.slice(0,3).join(', '))}${names.length>3?` · +${names.length-3}`:''}</span></li>`).join('')}</ul>`:''}
  </section>`:''}
  ${exploration?.end?`<button type="button" data-journal-trip-link="${esc(String(exploration.id))}">Consulter le carnet de voyage</button>`:''}
 </div>`;
}
