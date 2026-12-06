const masteryCutovers = {weekly:'2026-12-07', monthly:'2027-01'};
const masteryClock = new Intl.DateTimeFormat('fr-CA', {
  timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', hourCycle:'h23'
});

function masteryDay(now=new Date(), cutoff=9) {
  const parts=Object.fromEntries(masteryClock.formatToParts(now).map(({type,value})=>[type,value]));
  return systemCallShift(parts.year+'-'+parts.month+'-'+parts.day, Number(parts.hour)<cutoff?-1:0);
}
function masteryPeriod(cadence, now=new Date()) {
  const day=masteryDay(now);
  return cadence==='monthly'?day.slice(0,7):systemCallShift(day,-((new Date(day+'T12:00Z').getUTCDay()+6)%7));
}
function questPeriod(cadence, now=new Date()) {
  const legacy=rpgPeriod(cadence,now);
  if(!masteryCutovers[cadence]) return legacy;
  const paris=masteryPeriod(cadence,now);
  return paris>=masteryCutovers[cadence]||legacy>=masteryCutovers[cadence]?paris:legacy;
}

const masterySections = {
  identity:{title:'Identification croisée', source:'collection', fields:['tcg','lang','rarity','type']},
  sets:{title:'Recoupement des éditions', source:'stats', fields:['set','tcg','lang']},
  census:{title:'Échantillon des archives', source:'stats', fields:['tcg','lang','rarity']},
  releases:{title:'Chronologie des éditions', source:'collection', fields:['release']},
  journal:{title:'Chronologie des entrées', source:'journal', fields:['entry']},
  synthesis:{title:'Confrontation des preuves', source:'stats', fields:['set','tcg','lang','rarity','type']}
};
const masteryThemes = [
  {title:'L’Atlas des passages', opening:'Un atlas sans légende a été retrouvé. Reconstituez ses itinéraires à partir des traces conservées dans le Binder.',
    chapters:[
      ['Un point d’ancrage','Identifiez les premières balises du relevé.','identity'],
      ['Les routes jumelles','Rapprochez les balises dont les éditions témoignent du même passage.','sets'],
      ['La carte des détours','Vérifiez la répartition des traces avant de prolonger l’itinéraire.','census'],
      ['Le retour des voyageurs','Remettez les traces dans l’ordre où elles ont rejoint le Binder.','journal'],
      ['Dernier Sceau','Recoupez les sources pour établir la dernière correspondance de l’atlas.','synthesis']
    ]},
  {title:'L’Atelier des contre-épreuves', opening:'Les étiquettes d’une vitrine ont été mélangées. Établissez un inventaire que le Système pourra authentifier.',
    chapters:[
      ['La vitrine ouverte','Identifiez les pièces dont les étiquettes ont été déplacées.','identity'],
      ['Le registre des tirages','Comparez les pièces avant de les rattacher à leurs séries.','sets'],
      ['Les marques d’atelier','Reconstituez la succession des éditions.','releases'],
      ['L’inventaire contradictoire','Vérifiez que les quantités du relevé concordent avec les pièces.','census'],
      ['Dernier Sceau','Croisez les mentions de l’inventaire avant d’apposer le sceau.','synthesis']
    ]},
  {title:'Le Dossier des échos', opening:'Plusieurs signaux se superposent dans les archives. Suivez leur provenance pour isoler les correspondances.',
    chapters:[
      ['Le signal initial','Séparez les signatures des premières pièces.','identity'],
      ['L’intervalle','Remettez les signaux dans l’ordre de leur émission.','releases'],
      ['Les voix parallèles','Repérez les signatures qui partagent une même provenance.','sets'],
      ['Le relevé des réceptions','Confrontez l’ordre des émissions à celui des entrées dans le Binder.','journal'],
      ['Dernier Sceau','Validez les signatures du dossier par plusieurs indices concordants.','synthesis']
    ]},
  {title:'Le Relais des conservateurs', opening:'Un inventaire incomplet a traversé plusieurs mains. Rétablissez sa chaîne de conservation.',
    chapters:[
      ['La première main','Identifiez les pièces de référence de la transmission.','identity'],
      ['Le registre des entrées','Rétablissez l’ordre de réception des pièces.','journal'],
      ['Les lots dispersés','Rapprochez les pièces qui partagent une provenance.','sets'],
      ['La dernière vérification','Vérifiez les totaux de l’échantillon avant son transfert.','census'],
      ['Dernier Sceau','Vérifiez les derniers rapprochements de l’inventaire.','synthesis']
    ]}
];
const masteryGates=[1,7,14,21,24];
const masteryFields={tcg:'TCG',set:'Set',lang:'Langue',rarity:'Rareté',type:'Type',release:'Année de sortie',entry:'Entrée au Journal'};
const masterySources={collection:'Collection',stats:'Stats',journal:'Journal'};

function masteryDifficulty(now) {
  const end=now.getTime(), start=end-28*86400000;
  const rpg=state.rpg;
  const dates=new Set();
  const sustained=[];
  const quests=new Set([...Object.values(rpg.quests||{}),...(rpg.questArchive||[]).map(record=>record.quest)]);
  for(const quest of quests) {
    if(!quest) continue;
    if(quest.rewarded) {
      const completed=Date.parse(quest.completedAt);
      if(completed>=start&&completed<=end) dates.add(masteryDay(new Date(completed)));
    }
    for(const task of quest.mastery?quest.tasks:[]) {
      const completed=Date.parse(task.completedAt);
      if(completed>=start&&completed<=end) {
        dates.add(masteryDay(new Date(completed)));
        sustained.push(masteryDay(new Date(completed))===task.gate && !task.retried ? 1:0);
      } else if(!task.done&&task.openedAt>=start&&task.openedAt<=end-3*86400000) {
        sustained.push(0);
      }
    }
  }
  for(const day of systemCallDays()) {
    const time=Date.parse(day+'T12:00Z');
    if(time>=start&&time<=end) dates.add(day);
  }
  if(sustained.length>=4) {
    const rate=sustained.reduce((sum,value)=>sum+value,0)/sustained.length;
    return rate>=0.65&&dates.size>=5?2:rate<0.25&&dates.size<5?0:1;
  }
  return dates.size>=10?2:1;
}

function masteryDeck(quest) {
  const labels=new Map();
  for(const card of state.cards) {
    if(card.vestige||!card.name) continue;
    const label=questCardLabel(card);
    labels.set(label,labels.has(label)?null:{...card,label});
  }
  const cards=[...labels.values()].filter(Boolean);
  return cards.sort((a,b)=>questSeed(quest.period+a.label)-questSeed(quest.period+b.label));
}
function masteryTask(section,gate,title,brief,target,final=false) {
  return {kind:'mastery',section,gate,title,brief,target,final,progress:0,done:false};
}
function masteryCreate(quest, now=new Date()) {
  const {cadence,period}=quest;
  quest.mastery=true;
  quest.difficulty=masteryDifficulty(now);
  if(cadence==='weekly') {
    const rotation=['identity','sets','census','releases','journal'];
    const offset=questSeed(period)%rotation.length;
    quest.tasks=rotation.map((_,index)=>{
      const section=rotation[(offset+index)%rotation.length];
      if(index===4) return masteryTask(section,systemCallShift(period,4),'Contre-épreuve des archives','Recoupez plusieurs sources pour clore la revue.',3,true);
      return masteryTask(section,period,masterySections[section].title,'',2);
    });
    quest.title='Revue des archives';
    return quest;
  }
  const [year,month]=period.split('-').map(Number);
  const number=year*12+month;
  const theme=masteryThemes[number%masteryThemes.length];
  const anchor=masteryDeck(quest).find(card=>card.tcg);
  quest.title=theme.title;
  quest.brief=theme.opening;
  quest.world=anchor?tcgCanonical(anchor.tcg):'';
  const date=index=>period+'-'+String(masteryGates[index]).padStart(2,'0');
  quest.tasks=theme.chapters.map(([title,brief,section],index)=>
    masteryTask(section,date(index),title,brief,index===4?3:2,index===4));
  const extra=number%3;
  for(let i=0;i<extra;i++){
    const chapter=[0,2][i];
    const section=chapter===0?'sets':'identity';
    const task=masteryTask(section,date(chapter),chapter===0?'Pièce annexe':'Contre-vérification',
      'Vérifiez une pièce complémentaire du même dossier.',2);
    quest.tasks.splice(quest.tasks.findIndex(item=>item.gate===task.gate)+1,0,task);
  }
  return quest;
}

function masteryEntryDates() {
  const entries=new Map();
  for(const entry of state.journal.entries) {
    if(entry.kind!=='acquisitions') continue;
    for(const card of entry.cards||[]) {
      const at=Date.parse(card.at||entry.at);
      const id=String(card.id);
      if(Number.isFinite(at)) entries.set(id,Math.min(at,entries.get(id)??Infinity));
    }
  }
  return entries;
}
function masteryCase(section, cards, level, entries) {
  const fields=masterySections[section].fields;
  const value=(card, field)=>{
    if(field==='entry') {
      const date=entries.get(String(card.id));
      return Number.isFinite(date)?masteryDay(new Date(date),0):'';
    }
    if(field==='release') return validYear(card.year)?String(card.year):'';
    return String(card[field]||'');
  };
  if(section==='releases'||section==='journal') {
    const [field]=fields;
    const byDate=new Map();
    for(const card of cards) {
      const date=value(card,field);
      if(date&&!byDate.has(date)) byDate.set(date,card);
    }
    if(byDate.size<3) return null;
    const options=[...byDate.values()].slice(0,level===2?4:3);
    const answer=[...options].sort((a,b)=>value(a,field).localeCompare(value(b,field))).map(card=>card.label);
    return masteryEvidence(section, options, fields, value, answer, field==='entry'?
      'Replacez ces cartes de la première à la dernière entrée au Journal.' :
      'Replacez ces cartes de l’édition la plus ancienne à la plus récente.', 'order');
  }
  if(section==='census') {
    const options=cards.slice(0,level===2?6:4);
    for(const field of fields) {
      const values=options.map(card=>value(card,field));
      if(values.some(item=>!item)) continue;
      const counted=values.filter(item=>norm(item)===norm(values[0])).length;
      if(counted===options.length) continue;
      const others=values.filter(item=>norm(item)!==norm(values[0]));
      const question=level===2?
        'Combien de cartes relèvent de l’une de ces deux mentions '+masteryFields[field]+' : « '+values[0]+' » ou « '+others[0]+' » ?':
        'Combien de cartes portent la mention '+masteryFields[field]+' « '+values[0]+' » ?';
      const total=level===2?counted+others.filter(item=>norm(item)===norm(others[0])).length:counted;
      const result=masteryEvidence(section,options,[field],value,[String(total)],question,'single');
      const distractors=[total-1,total+1,total-2,total+2].filter(number=>number>=0&&number<=options.length);
      result.options=questShuffle([total,...distractors.slice(0,2)].map(String));
      return result;
    }
    return null;
  }
  const [anchor]=cards;
  if(!anchor) return null;
  const other=cards.slice(1);
  const matched=(candidate,field)=>!!value(candidate,field)&&norm(value(candidate,field))===norm(value(anchor,field));
  for(const first of fields) {
    if(!value(anchor,first)) continue;
    const second=fields.find(field=>field!==first&&value(anchor,field)&&other.some(card=>matched(card,first)&&value(card,field)&&!matched(card,field)));
    const compound=second&&(section==='synthesis'||level===2);
    const criteria=compound?[first,second]:[first];
    const eligible=other.filter(card=>criteria.every(field=>value(card,field)));
    const accepted=eligible.filter(card=>matched(card,first)&&(!compound||!matched(card,second)));
    const rejected=eligible.filter(card=>!accepted.includes(card)).sort((a,b)=>Number(matched(b,first))-Number(matched(a,first)));
    if(!accepted.length||rejected.length<2) continue;
    const picks=accepted.slice(0,section==='identity'?1:2);
    const options=questShuffle([...picks,...rejected.slice(0,level===2?3:2)]);
    const rule='même '+masteryFields[first]+' (« '+value(anchor,first)+' »)'+
      (compound?' et '+masteryFields[second]+' différent (« '+value(anchor,second)+' »)':'');
    const result=masteryEvidence(section,options,criteria,value,picks.map(card=>card.label),
      (picks.length===1?'Quelle carte respecte':'Quelles cartes respectent')+' la règle suivante : '+rule+' ?',picks.length===1?'single':'selection');
    if(section!=='identity') result.anchor=quizCardDetails(anchor);
    return result;
  }
  return null;
}
function masteryEvidence(section,cards,fields,value,answer,text,mode) {
  return {source:masterySections[section].source,text,mode,answer,options:cards.map(card=>card.label),
    presentation:{cardsByOption:quizOptions(cards)},
    evidence:cards.map(card=>({label:card.label,values:fields.map(field=>masteryFields[field]+' · '+value(card,field))}))};
}
function masteryCases(quest,task) {
  const deck=masteryDeck(quest);
  const inWorld=deck.filter(card=>tcgCanonical(card.tcg)===quest.world);
  const entries=masteryEntryDates();
  const closing=quest.cadence==='monthly'?['journal','sets']:['synthesis','census'];
  const sections=[...new Set([task.section,...(task.final?closing:[]),'identity','census','releases','sets'])];
  const cases=[];
  const fallback=questShuffle(rpgKnowledgeQuestions);
  for(let i=0;i<task.target;i++) {
    const turn=cards=>{
      const offset=cards.length?questSeed(quest.period+task.title+i)%cards.length:0;
      return cards.slice(offset).concat(cards.slice(0,offset));
    };
    const nearby=turn(inWorld);
    const candidates=[nearby,[...nearby,...turn(deck.filter(card=>!inWorld.includes(card)))]];
    let scenario;
    for(const section of task.final?sections.slice(i).concat(sections.slice(0,i)):sections) {
      for(const cards of candidates) {
        scenario=masteryCase(section,cards,quest.difficulty,entries);
        if(scenario&&!cases.some(item=>item.text===scenario.text&&
          [...item.options].sort().join('\n')===[...scenario.options].sort().join('\n'))) break;
        scenario=null;
      }
      if(scenario) break;
    }
    const question=fallback[i];
    cases.push(scenario||{...question,mode:'single',answer:[question.answer],options:questShuffle(question.options)});
  }
  return cases;
}

function masteryOpen(token) {
  const action=questAction(token);
  if(!action||action.task.kind!=='mastery'||document.querySelector('dialog[open]')||checkBinderStorage()) return;
  const {quest,task}=action;
  if(!task.cases) {
    task.cases=masteryCases(quest,task);
    task.openedAt=Date.now();
    save();
  }
  const question=task.cases[task.progress];
  if(!question) return render();
  const multiple=question.mode!=='single';
  const dialog=document.createElement('dialog');
  dialog.className='rpg-modal binder-quiz-dialog';
  dialog.setAttribute('aria-label',task.title);
  const source=question.source;
  const evidence=question.evidence?.length?'<details class="settings-accordion"><summary>Consulter le relevé</summary><ul>'+
    question.evidence.map(row=>'<li>'+esc(row.label)+'<br><small>'+esc(row.values.join(' · '))+'</small></li>').join('')+'</ul></details>':'';
  dialog.innerHTML='<div class="row"><h2>'+esc(task.title)+'</h2><button type="button" aria-label="Fermer" data-review-close>×</button></div>'+
    '<small>Cas '+(task.progress+1)+' / '+task.target+'</small><p>'+esc(question.text)+'</p>'+
    (question.anchor?'<p class="binder-quiz-subject">'+quizCardMarkup(question.anchor)+'</p>':'')+evidence+
    (source?'<button type="button" data-review-source>Ouvrir '+esc(masterySources[source])+'</button>':'')+
    (multiple?'<p><small>'+ (question.mode==='order'?'Choisissez les cartes dans l’ordre, puis validez.':'Sélectionnez toutes les cartes correspondantes, puis validez.')+'</small></p>':'')+
    quizAnswerButtons(question,'data-review-option')+
    (multiple?'<button type="button" class="primary" data-review-validate disabled>Valider</button>':'')+
    '<p role="status" data-review-feedback></p>';
  const buttons=[...dialog.querySelectorAll('[data-review-option]')];
  const validate=dialog.querySelector('[data-review-validate]');
  let selected=[];
  const sync=()=>{
    for(const [index,button] of buttons.entries()) {
      const rank=selected.indexOf(index);
      button.setAttribute('aria-pressed',String(rank>=0));
      button.classList.toggle('binder-quiz-correct',rank>=0);
      const badge=button.querySelector('[data-review-rank]');
      if(badge) badge.textContent=rank<0?'':String(rank+1);
    }
    validate.disabled=question.mode==='order'?selected.length!==buttons.length:!selected.length;
  };
  const submit=()=>{
    if(!dialog.open||task.cases[task.progress]!==question)return;
    if(questAction(token)?.task!==task||checkBinderStorage()) return dialog.close();
    const values=selected.map(index=>question.options[index]);
    const correct=values.length===question.answer.length && question.answer.every((answer,index)=>
      question.mode==='order'?answer===values[index]:values.includes(answer));
    knowledgeTaskAnswer(task,question,task.progress,correct,{retry:true,finished:correct&&task.progress+1>=task.target});
    if(correct) {
      task.progress++;
      questUpdate(quest);
      save();
      dialog.close();
    } else {
      task.retried=true;
      save();
      selected=[];
      if(multiple) sync();
      dialog.querySelector('[data-review-feedback]').textContent='Le relevé ne concorde pas. Vous pouvez réessayer.';
    }
    questPlayerFeedback(correct);
  };
  for(const [index,button] of buttons.entries()) {
    if(multiple) {
      button.setAttribute('aria-pressed','false');
      if(question.mode==='order') button.insertAdjacentHTML('beforeend','<b data-review-rank></b>');
    }
    button.onclick=()=>{
      if(!multiple) {
        selected=[index];
        submit();
        return;
      }
      selected=selected.includes(index)?selected.filter(item=>item!==index):[...selected,index];
      sync();
    };
  }
  if(validate) validate.onclick=submit;
  dialog.querySelector('[data-review-close]').onclick=()=>dialog.close();
  if(source) dialog.querySelector('[data-review-source]').onclick=()=>{page=source;dialog.close()};
  dialog.addEventListener('close',()=>{dialog.remove();render();rpgResume()});
  document.body.append(dialog);
  dialog.showModal();
}
