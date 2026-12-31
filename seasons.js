const seasonDayMs = 86400000;
const seasonDate = (year, month, day) => new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
const seasonAdd = (day, offset) => new Date(Date.parse(day) + offset * seasonDayMs).toISOString().slice(0, 10);

function seasonEaster(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const date = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return seasonDate(year, Math.floor(date / 31), date % 31 + 1);
}

const seasonDefinitions = [
  ['epiphany','Épiphanie',1,6,7,'#e5b865','La table des couronnes','Choisir cette part'],
  ['chandeleur','Chandeleur',2,2,3,'#e99459','La chaleur du foyer','Retourner la crêpe'],
  ['links','Saint-Valentin',2,14,1,'#e68caa','Les liens du Binder','Saluer ces liens'],
  ['easter','Pâques',0,0,7,'#9ddd83','Le passage du printemps','Explorer la trace'],
  ['april','Poisson d’avril',4,1,1,'#94d6ef','Une anomalie de protocole','Examiner le rapport'],
  ['music','Fête de la musique',6,21,1,'#c6a9ff','La partition du solstice','Jouer la note'],
  ['freedom','Fête nationale',7,14,1,'#ffb892','Le ciel du Joueur','Allumer une étincelle'],
  ['birthday','Anniversaire du Joueur',8,9,7,'#f1cd74','Une année de plus','Tourner la page'],
  ['halloween','Halloween',10,25,7,'#fa9162','Les ombres du Binder','Approcher'],
  ['origins','Semaine des Origines',11,14,7,'#97dfd1','La mémoire des Origines','Lire la trace'],
  ['advent','Avent',12,1,24,'#95d7bf','Les lumières de décembre','Ouvrir cette case'],
  ['newyear','Nouvel An',12,31,2,'#d9bce9','Le passage des années','Feuilleter le bilan']
].map(([id,title,month,day,length,color,intro,action]) => ({id,title,month,day,length,color,intro,action,first: id==='newyear'||id==='advent'?2026:2027}));

function seasonEdition(definition, year) {
  const {id, month, day, length, first} = definition;
  if(year < first) return null;
  const from = month ? seasonDate(year, month, day) : seasonEaster(year);
  return {...definition, year, from, until:seasonAdd(from,length), key:id+'-'+year};
}

function seasonEditions(today) {
  const year = Number(today.slice(0,4));
  return seasonDefinitions.flatMap(definition => [year-1,year].map(y=>seasonEdition(definition,y)).filter(Boolean));
}

function seasonActive(today) {
  return seasonEditions(today).filter(event=>event.from<=today&&today<event.until);
}

function seasonRecord(event) {
  state.rpg.seasons??={};
  return state.rpg.seasons[event.key]??={opened:{},introduced:false};
}

function seasonJournalOnce(kind,key,data) {
  if(!state.journal.entries.some(entry=>entry.kind===kind&&entry.seasonKey===key))
    journalAdd(kind,{seasonKey:key,...data});
}

function seasonLookup(key) {
  const match=/^([a-z]+)-(\d{4})$/.exec(key);
  const definition=match&&seasonDefinitions.find(item=>item.id===match[1]);
  return definition?seasonEdition(definition,Number(match[2])):null;
}

function seasonAnnual(event,record,now) {
  if(record.annual) return record.annual;
  if(record.recap) return annualLegacyEdition(event.year,record.recap,record.opened);
  return annualSnapshot(event.year,now);
}

function seasonStory(event, step, choice, record) {
  switch(event.id) {
    case 'epiphany': return step===3 ? 'Le Système compte '+state.cards.length+' cartes. Il compte aussi les miettes.' :
      ['La pâte craque sous la lame.', 'Une couronne de papier attend son heure.', 'Il reste du sucre sur les archives.'][choice%3];
    case 'chandeleur': return ['Une crêpe s’envole et revient intacte.', 'La suivante dessine un croissant.', 'La dernière est pour le Système. Il prétend ne pas avoir faim.'][step-1];
    case 'links': {
      const gifts=state.cards.filter(card=>card.origin==='gift'||card.source==='gift'||card.source==='Cadeau').length;
      return gifts ? 'Derrière '+gifts+' cartes offertes, il y a autant de moments qui méritent un merci.' : 'Une collection se tisse aussi de rencontres, de conseils et de cartes choisies ensemble.';
    }
    case 'easter': return ['Une empreinte fraîche longe les archives.', 'La lumière passe sous la porte.', 'Quelque chose a changé de place pendant l’hiver.'][(step-1+choice)%3];
    case 'april': return 'Rapport rectifié. La gravité administrative a été rétablie.';
    case 'music': return ['Do · Mi · Sol. La partition s’illumine.', 'Sol · Mi · Do. La partition répond.'][choice%2];
    case 'freedom': return choice ? 'Un éclat d’ambre traverse le ciel du Joueur.' : 'Un éclat de cuivre traverse le ciel du Joueur.';
    case 'birthday': return step===1 ?
      'Le 9 août '+event.year+', le Joueur fête ses '+(event.year-1987)+' ans. Il porte une collection de '+state.cards.length+' cartes.' :
      ['Chaque carte trouvée prolonge le voyage.', 'Les rencontres ont laissé leur empreinte.', 'Le prochain chapitre attend encore son titre.'][(step-2)%3];
    case 'halloween': return step===7 ? 'Le Binder reprend son souffle.' : 'Dans le silence, une ombre s’est rapprochée.';
    case 'origins': return [
      'Le 14 novembre 2026, la première entrée donne naissance au Binder.',
      'Le logo suivait déjà le Joueur le 27 septembre 2026, bien avant la première entrée.',
      'Les premières cartes ont donné leur poids aux premières pages.',
      'Des mondes différents ont appris à partager le même numéro.',
      'Le Journal a retenu ce que les chiffres ne savent pas dire.',
      'Aujourd’hui, '+state.cards.length+' cartes prolongent cette histoire.',
      'Le 20 novembre 2026 à 17h45, le Joueur s’est éveillé.'
    ][step-1];
    case 'advent': return ['Une lumière se reflète dans la vitre.', 'Un mot attendait derrière cette case.', 'Une étoile traverse la marge du Journal.', 'Le givre cède sous les doigts.'][(step+event.year)%4];
    case 'newyear': return step===1?'La rétrospective rejoint le Journal.':'Le passage des années est consigné.';
  }
}

function seasonReward(event, step, choice) {
  if(event.id==='epiphany') return [0,10,5,0,12,8,15][(choice+event.year)%7];
  if(event.id==='advent') return step%3===0?8:0;
  return event.length>1&&step===event.length?12:0;
}

function seasonArtifact(event, now) {
  if(!['epiphany','origins'].includes(event.id)) return;
  const id='season-'+event.key;
  if(artifactInventory()[id]) return;
  const definition=event.id==='epiphany'?
    {name:'La Couronne des miettes '+event.year,description:'Accorde 20 XP en un seul éclat.',art:'ornament'}:
    {name:'Le Témoin des Origines '+event.year,description:'Accorde 20 XP en un seul éclat.',art:'trace'};
  artifactInventory()[id]={
    definition, quantity:1, obtainedAt:now.toISOString(), source:'season',
    breakDay:seasonAdd(event.until,7)
  };
  if(artifactDay(now)>=artifactInventory()[id].breakDay) syncArtifactBreaks(now);
  seasonJournalOnce('season-discovery',id,{artifactName:definition.name,day:artifactDay(now)});
}

function seasonCommit(event, step, choice, now=new Date()) {
  const today=artifactDay(now);
  if(!state.rpg?.awake||today<event.from||checkBinderStorage()||
    !Number.isInteger(step)||step<1||step>event.length||
    step>1+(Date.parse(today)-Date.parse(event.from))/seasonDayMs) return false;
  if(today>=event.until) seasonSync(now);
  const record=seasonRecord(event);
  if(record.opened[step]||event.id==='epiphany'&&Object.values(record.opened).some(entry=>entry.choice===choice)) return false;
  const annual=event.id==='newyear'?seasonAnnual(event,record,now):null;
  const xp=binder33Xp(seasonReward(event,step,choice),now);
  const previousAnnual=record.annual, previousBonus=state.rpg.bonus;
  if(annual) record.annual=annual;
  record.opened[step]={choice,xp,day:today,text:seasonStory(event,step,choice,record)};
  state.rpg.bonus=(state.rpg.bonus||0)+xp;
  if(annual) {
    try { save(); }
    catch {
      delete record.opened[step];
      if(previousAnnual) record.annual=previousAnnual;
      else delete record.annual;
      state.rpg.bonus=previousBonus;
      return false;
    }
    return true;
  }
  if(Object.keys(record.opened).length===event.length) seasonArtifact(event,now);
  save();
  return true;
}

const seasonIllustrations = {
  chandeleur:'M2 32Q26 57 45 32M45 32l14-10M10 24q14-14 28 0z',
  links:'M32 52 9 30C-5 11 22 5 32 22 42 5 69 11 55 30Z',
  easter:'M32 7C21 7 11 30 11 43a21 17 0 0 0 42 0C53 30 43 7 32 7ZM14 38l10-6 8 6 8-6 10 6',
  april:'M10 32Q32 9 49 32L61 21v22L49 32Q30 55 10 32ZM22 29h1',
  music:'M25 47V15l29-6v31M25 47c-6-9-24-3-18 6 5 6 18 2 18-6ZM54 40c-6-9-24-3-18 6 5 6 18 2 18-6Z',
  freedom:'M32 7v16m0 18v16M7 32h16m18 0h16M14 14l10 10m16 16 10 10m0-36L40 24M24 40 14 50',
  birthday:'M12 52h40V35H12zm4-17V24h32v11M32 24V14m0 0q-8-4 0-12 8 8 0 12',
  halloween:'M32 11C7 3 0 29 11 46q21 19 42 0C64 29 57 3 32 11Zm0 0 4-9M17 29l8-5 2 9zm30 0-8-5-2 9zM22 42h20',
  origins:'M12 54V14l20-8 20 8v40l-20 5zm20-48v53M18 24l7-3m-7 12 7-3m14-9 7 3m-7 6 7 3',
  advent:'M13 25h38v30H13zm-3-8h44v8H10zm22 0v38m0-38C8 16 16-2 32 17c16-19 24-1 0 0Z'
};

function seasonGalette(used) {
  const edge=index=>{
    const angle=(2*index/7-.5)*Math.PI;
    return (32+25*Math.cos(angle)).toFixed(2)+' '+(32+25*Math.sin(angle)).toFixed(2);
  };
  return '<svg class="season-symbol season-galette" aria-hidden="true" viewBox="0 0 64 64">'+
    Array.from({length:7},(_,i)=>used.has(i)?'':
      '<path d="M32 32L'+edge(i)+'A25 25 0 0 1 '+edge(i+1)+'Z"/>').join('')+'</svg>';
}

function seasonIllustration(event) {
  if(event.id==='newyear') return '<svg class="season-symbol" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#d5bde8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-13 23 37)"><rect x="12" y="21" width="26" height="34" rx="3" opacity=".55"/></g><rect x="25" y="22" width="26" height="35" rx="3"/><path d="M30 28H46M30 50H46" opacity=".45"/><text x="38" y="44" text-anchor="middle" stroke="none" fill="#d5bde8" font-family="monospace" font-size="14">33</text><path d="M17 5V11M7 10L11 14M3 20H9M27 9L23 13M44 5L43 11M56 12L51 16M60 25H55" stroke="#69dce0"/></svg>';
  return '<svg class="season-symbol" aria-hidden="true" viewBox="0 0 64 64"><path d="'+
    (seasonIllustrations[event.id]||'M32 7a25 25 0 1 1-1 0Zm0 25L50 14m-18 18v24m0-24L9 24')+
    '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function seasonDialog(title, contents, className='') {
  if(document.querySelector('dialog[open]')) return null;
  const dialog=document.createElement('dialog');
  dialog.className='rpg-modal season-dialog system-transmission '+className;
  dialog.innerHTML=systemTransmissionLabel('Protocole saisonnier')+'<header><h2>'+esc(title)+'</h2><form method="dialog"><button aria-label="Fermer">×</button></form></header>'+contents;
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

function seasonSimulation(event) {
  const dialog=seasonDialog(event.intro,'<p role="status">Synchronisation des visuels…</p>','season-theater');
  if(!dialog) return;
  const frame=dialog.querySelector('[role=status]');
  frame.textContent=event.id==='halloween'?'Présence détectée derrière le sceau.':'Inventaire des objets soumis à la gravité…';
  const timer=setTimeout(()=>{
    frame.textContent=event.id==='halloween'?'Le Système a refermé le passage.':'Dérogation accordée aux cartes. Fin du rapport.';
  },1700);
  dialog.addEventListener('close',()=>clearTimeout(timer),{once:true});
}

function openSeason(event, archived=false) {
  if(event.key==='advent-2026') return openAdventCalendar();
  const today=artifactDay(), record=seasonRecord(event);
  const unlocked=Math.min(event.length,1+(Date.parse(today)-Date.parse(event.from))/seasonDayMs);
  const pending=Array.from({length:unlocked},(_,index)=>index+1).filter(step=>!record.opened[step]);
  const step=pending[0], late=archived||pending.length>1;
  const used=new Set(Object.values(record.opened).map(entry=>entry.choice));
  const choices=event.id==='epiphany'?
    '<div class="season-pie">'+Array.from({length:7},(_,i)=>
      '<button class="artifact-button" data-season-choice="'+i+'" '+(used.has(i)?'disabled':'')+' aria-label="Part '+(i+1)+'">'+(used.has(i)?'·':i+1)+'</button>').join('')+'</div>':
    '<button class="artifact-button" data-season-choice="0">'+esc(event.action)+'</button>'+
    (['music','freedom','easter'].includes(event.id)?'<button class="artifact-button" data-season-choice="1">Choisir une autre voie</button>':'');
  const awakening=event.id==='origins'&&today===seasonAdd(event.from,6)&&artifactClockFormat.format(new Date())>='17:45'
    ?'<p class="season-awakening">17h45 · Le sceau de l’Éveil s’illumine.</p>':'';
  const memories=Object.values(record.opened).map(entry=>'<p>'+esc(entry.text)+(entry.xp?' · +'+entry.xp+' XP':'')+'</p>').join('');
  const dialog=seasonDialog(event.title+' '+event.year,
    (event.id==='epiphany'?seasonGalette(used):seasonIllustration(event))+
    (step?(late?'<p>Reconstituer la trace '+step+' sur '+event.length+'.</p><label>Quel nombre porte le Binder ? <input type="number" inputmode="numeric" data-season-recall></label>':'')+choices:'')+
    (record.annual?'<button type="button" class="artifact-button" data-annual-replay>Revoir la rétrospective</button>':'')+
    awakening+'<div class="season-memories">'+memories+'</div>'+systemFooter(event.key.replaceAll('-','_').toUpperCase()));
  if(!dialog) return;
  dialog.style.setProperty('--season-color',event.color);
  const replay=dialog.querySelector('[data-annual-replay]');
  if(replay) replay.onclick=()=>{
    dialog.close();
    openAnnual(record.annual);
  };
  dialog.querySelectorAll('[data-season-choice]').forEach(button=>button.onclick=()=>{
    if(late&&dialog.querySelector('[data-season-recall]').valueAsNumber!==33) {
      dialog.querySelector('[data-season-recall]').focus();
      return;
    }
    const firstAnnual=event.id==='newyear'&&!record.annual;
    if(!seasonCommit(event,step,Number(button.dataset.seasonChoice))) {
      if(event.id==='newyear'&&!dialog.querySelector('[role=alert]')) {
        const error=document.createElement('p');
        error.setAttribute('role','alert');
        error.textContent='Impossible de conserver cette édition. Réessaie après avoir vérifié la sauvegarde.';
        button.after(error);
      }
      return;
    }
    dialog.close();
    dialog.remove();
    render();
    if(firstAnnual) openAnnual(record.annual);
    else if(!archived&&(event.id==='april'||event.id==='halloween'&&step===7)) {
      seasonSimulation(event);
    } else openSeason(event,archived);
  });
}

function seasonArchive(today) {
  const editions=[];
  for(let year=2026;year<=Number(today.slice(0,4));year++) {
    for(const definition of seasonDefinitions) {
      const event=seasonEdition(definition,year);
      if(!event||event.until>today) continue;
      const unfinished=event.key==='advent-2026'?
        Object.keys(state.rpg.advent?.opened||{}).length<24||Object.keys(adventRiddles).some(id=>!state.rpg.advent?.solved?.[id]):
        Object.keys(state.rpg.seasons?.[event.key]?.opened||{}).length<event.length;
      if(unfinished) editions.push(event);
    }
  }
  return editions.sort((a,b)=>a.from.localeCompare(b.from));
}

function seasonPanel() {
  const today=artifactDay();
  const events=seasonActive(today).filter(event=>event.key!=='advent-2026');
  const archive=seasonArchive(today)[0];
  return events.map(event=>'<section class="rpg-panel season-entry" style="--season-color:'+event.color+'">'+
    seasonIllustration(event)+'<div><h3>'+esc(event.title)+'</h3><button class="artifact-button" data-season-open="'+event.key+'">Participer</button></div>'+systemFooter(event.key.replaceAll('-','_').toUpperCase())+'</section>').join('')+
    (archive?'<section class="rpg-panel season-entry"><button class="artifact-button" data-season-open="'+archive.key+'">Écouter le murmure des archives</button>'+systemFooter('SEASON_ARCHIVE')+'</section>':'');
}

function seasonBind(container) {
  container.querySelectorAll('[data-season-open]').forEach(button=>button.onclick=()=>{
    const event=seasonLookup(button.dataset.seasonOpen), today=artifactDay();
    if(event&&event.from<=today) openSeason(event,event.until<=today);
  });
}

const seasonMemoryLabels = {
  epiphany:['part choisie','parts choisies'],
  chandeleur:['crêpe retournée','crêpes retournées'],
  easter:['trace explorée','traces explorées'],
  birthday:['page tournée','pages tournées'],
  halloween:['souvenir consigné','souvenirs consignés'],
  origins:['trace lue','traces lues'],
  advent:['case ouverte','cases ouvertes']
};

function seasonMemory(event, record, calendar) {
  const within = day=>typeof day==='string'&&event.from<=day&&day<event.until;
  const legacyAtClosure = !record.archived;
  const during = action=>action.day ? within(action.day) : legacyAtClosure;
  const actions = Object.entries(record.opened||{}).filter(([,action])=>during(action));
  const introduced = calendar ? within(record.seenDay) : record.introduced === true;
  const legacyArchive = record.archived && Object.values(record.opened||{}).some(action=>!action.day);
  if (!introduced&&!actions.length&&!legacyArchive) return null;
  const milestones = actions.map(([,action])=>calendar ?
    (action.message||'') : (action.text||''));
  const rewards = [];
  for (const [id,artifact] of Object.entries(state.rpg.artifacts||{})) {
    const at = Date.parse(artifact.obtainedAt);
    if (!Number.isFinite(at)||!within(artifactDay(new Date(at)))) continue;
    if (calendar ? !['calendar','relic'].includes(artifact.source) : id!=='season-'+event.key) continue;
    const name=artifact.history?.name||artifactDefinition(id)?.name;
    if(name) rewards.push(name);
  }
  if (calendar&&actions.some(([step])=>adventDoors[Number(step)-1]?.title)) rewards.push(adventTitle);
  const riddles = calendar ? Object.keys(record.solved||{}).filter(id=>record.solved[id]&&
    (record.solvedHistory?.[id] ? within(record.solvedHistory[id].day) : legacyAtClosure)) : [];
  const labels = seasonMemoryLabels[event.id];
  const activities = [];
  if (actions.length&&labels) activities.push(actions.length+' '+labels[Number(actions.length!==1)]);
  if (riddles.length) activities.push(riddles.length+(riddles.length===1?' énigme résolue':' énigmes résolues'));
  // Old calendar saves did not record the XP awarded for each solved riddle.
  const haveXp = !riddles.some(id=>!Number.isFinite(record.solvedHistory?.[id]?.xp));
  const xp = haveXp ? actions.reduce((sum,[,action])=>sum+(Number(action.xp)||0),0)+
    riddles.reduce((sum,id)=>sum+record.solvedHistory[id].xp,0) : null;
  return {version:1,key:event.key,theme:event.id,name:event.title,year:event.year,
    from:event.from,end:seasonAdd(event.until,-1),closed:event.until,activities,
    xp:xp>0?xp:null,rewards:[...new Set(rewards)],milestones:milestones.filter(Boolean)};
}

function seasonSync(now=new Date()) {
  if(!state.rpg?.awake||checkBinderStorage()) return false;
  const today=artifactDay(now);
  let changed=syncArtifactBreaks(now);
  const memories=state.rpg.seasonMemories??={};
  const pending=[], archived=[];
  function archive(event,record,calendar=false) {
    if (event.until>today) return;
    if (!memories[event.key]) {
      const memory=seasonMemory(event,record,calendar);
      if (memory) {
        memories[event.key]=memory;
        pending.push(event.key);
        changed=true;
      }
    }
    if (record.archived||!Object.keys(record.opened||{}).length) return;
    record.archived=true;
    archived.push(record);
    seasonJournalOnce('season-archive',event.key,{seasonTitle:event.title,seasonYear:event.year,day:event.until});
    changed=true;
  }
  for(const [key,record] of Object.entries(state.rpg.seasons||{})) {
    const event=seasonLookup(key);
    if(!event||event.from>today) continue;
    if(event.id==='newyear'&&record.recap&&!record.annual&&Object.keys(record.opened||{}).length) {
      record.annual=annualLegacyEdition(event.year,record.recap,record.opened);
      changed=true;
    }
    archive(event,record);
  }
  const calendar=state.rpg.advent;
  if (calendar) archive(seasonLookup('advent-'+artifactCalendarStart.slice(0,4)),calendar,true);
  if(changed) {
    try { save(); }
    catch(error) {
      for(const key of pending) delete memories[key];
      for(const record of archived) delete record.archived;
      throw error;
    }
  }
  return changed;
}

function seasonPresent() {
  if(!state?.rpg?.awake||document.hidden||document.querySelector('dialog[open]')||checkBinderStorage()) return;
  const pending=Object.entries(artifactInventory()).find(([,entry])=>entry.brokenAt&&!entry.fractureShown);
  if(pending) {
    const [id,entry]=pending;
    const dialog=seasonDialog('Un éclat rejoint les archives',brokenArtifactIcon(id), 'season-fracture');
    if(dialog) {
      entry.fractureShown=true;
      save();
    }
    return;
  }
  const today=artifactDay();
  const event=seasonActive(today).find(item=>!state.rpg.seasons?.[item.key]?.introduced);
  if(!event) return;
  const dialog=seasonDialog(event.title,seasonIllustration(event)+'<p>'+esc(event.intro)+'</p>');
  if(!dialog) return;
  dialog.style.setProperty('--season-color',event.color);
  seasonRecord(event).introduced=true;
  save();
}

let seasonObservedDay;
function seasonTick() {
  if(!state?.rpg?.awake||!state.journal||document.hidden) return;
  const day=artifactDay();
  const changed=seasonSync();
  if(!document.querySelector('dialog[open]')&&(changed||seasonObservedDay!==day)) {
    seasonObservedDay=day;
    render();
  }
  seasonPresent();
}

function seasonRestore(current, incoming) {
  const local=current.rpg, imported=incoming.rpg;
  if(!local?.awake||!imported?.awake) return;
  const localSeasons=local.seasons||{}, importedSeasons=imported.seasons||{};
  imported.seasons={...localSeasons,...importedSeasons};
  imported.seasonMemories={...imported.seasonMemories,...local.seasonMemories};
  imported.annualProgress={...local.annualProgress,...imported.annualProgress};
  for(const [year,progress] of Object.entries(local.annualProgress||{})) {
    if(progress.day>=imported.annualProgress[year]?.day) imported.annualProgress[year]=progress;
  }
  incoming.annualQuiz={...current.annualQuiz,...incoming.annualQuiz};
  for(const [year,activity] of Object.entries(current.annualQuiz||{})) {
    const other=incoming.annualQuiz[year];
    if(!other||activity.correct+activity.wrong>=other.correct+other.wrong&&activity.runs>=other.runs)
      incoming.annualQuiz[year]=activity;
  }
  let localMissing=0, importedMissing=0;
  for(const key of Object.keys(imported.seasons)) {
    const previous=localSeasons[key], next=importedSeasons[key];
    const previousSteps=previous?.opened||{}, nextSteps=next?.opened||{};
    for(const [step,record] of Object.entries(previousSteps)) if(!nextSteps[step]) importedMissing+=Number(record.xp)||0;
    for(const [step,record] of Object.entries(nextSteps)) if(!previousSteps[step]) localMissing+=Number(record.xp)||0;
    imported.seasons[key]={
      ...previous,...next,opened:{...previousSteps,...nextSteps},
      introduced:Boolean(previous?.introduced||next?.introduced),
      archived:Boolean(previous?.archived||next?.archived)
    };
    if(previous?.annual) imported.seasons[key].annual=previous.annual;
  }
  if(local.advent||imported.advent) {
    const previous=local.advent||{}, next=imported.advent||{};
    const previousSteps=previous.opened||{}, nextSteps=next.opened||{};
    for(const [step,record] of Object.entries(previousSteps)) if(!nextSteps[step]) importedMissing+=Number(record.xp)||0;
    for(const [step,record] of Object.entries(nextSteps)) if(!previousSteps[step]) localMissing+=Number(record.xp)||0;
    imported.advent={...previous,...next,opened:{...previousSteps,...nextSteps},solved:{...previous.solved,...next.solved},
      seenDay:[previous.seenDay,next.seenDay].filter(Boolean).sort()[0],
      solvedHistory:{...previous.solvedHistory,...next.solvedHistory}};
  }
  imported.bonus=Math.max((Number(local.bonus)||0)+localMissing,(Number(imported.bonus)||0)+importedMissing);
  imported.artifacts??={};
  for(const [id,entry] of Object.entries(local.artifacts||{})) {
    if(!imported.artifacts[id]||entry.brokenAt||entry.definition&&entry.uses>Number(imported.artifacts[id].uses||0)) {
      const replacement={...entry};
      if(imported.artifacts[id]?.fractureShown) replacement.fractureShown=true;
      imported.artifacts[id]=replacement;
    }
  }
  if(imported.artifacts.ornament?.brokenAt) imported.artifactOrnament=false;
  const entries=(current.journal?.entries||[]).filter(entry=>entry.seasonKey);
  if(!entries.length) return;
  incoming.journal??={};
  const journal=incoming.journal;
  journal.entries??=[];
  let nextId=journal.entries.reduce((max,entry)=>Math.max(max,Number(entry.id)||0),0)+1;
  for(const entry of entries) {
    if(journal.entries.some(candidate=>candidate.kind===entry.kind&&candidate.seasonKey===entry.seasonKey)) continue;
    journal.entries.push({...entry,id:nextId++});
  }
  journal.next=Math.max(journal.next||1,nextId);
}

function seasonJournalContent(entry) {
  if(entry.kind==='season-discovery') return [
    esc(entry.artifactName),'<p>Le Système a inscrit cette découverte dans l’inventaire du Joueur.</p>'
  ];
  if(entry.kind==='artifact-fracture') return [
    esc(entry.artifactName),
    '<p>La dernière lueur s’est retirée. Le Système a recueilli les fragments et les a inscrits au patrimoine du Binder.</p>'
  ];
  if(entry.kind==='season-archive') return [
    esc(entry.seasonTitle)+' '+esc(entry.seasonYear),
    '<p>Les pages ont retrouvé leur calme. Le Journal conserve la trace des jours traversés.</p>'
  ];
  return null;
}
