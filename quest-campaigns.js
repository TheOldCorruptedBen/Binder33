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
  const ranks=new Map(cards.map(card=>[card,questSeed(quest.period+card.label)]));
  return cards.sort((a,b)=>ranks.get(a)-ranks.get(b));
}
function masteryTask(section,gate,title,brief,target,final=false) {
  return {kind:'mastery',section,gate,title,brief,target,final,progress:0,done:false};
}
function masteryCreate(quest, now=new Date()) {
  const {cadence,period}=quest;
  quest.mastery=true;
  quest.difficulty=masteryDifficulty(now);
  if(cadence==='weekly') return weeklyReviewCreate(quest);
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
  const inWorld=[], otherWorlds=[];
  for(const card of deck){
    (tcgCanonical(card.tcg)===quest.world?inWorld:otherWorlds).push(card);
  }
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
    const candidates=[nearby,[...nearby,...turn(otherWorlds)]];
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
  if(quest.cadence==='weekly') return weeklyReviewOpen(token,quest,task);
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

const weeklyReviewModels = {
  journal:{family:'chronology',title:'Chronologie des entrées',source:'journal',category:'ordering'},
  releases:{family:'chronology',title:'Chronologie des éditions',source:'collection',category:'ordering'},
  identity:{family:'comparison',title:'Identification croisée',source:'collection',category:'identification'},
  sets:{family:'comparison',title:'Recoupement des éditions',source:'stats',category:'set'},
  census:{family:'analysis',title:'Échantillon des archives',source:'stats',category:'count'},
  synthesis:{family:'deduction',title:'Confrontation des preuves',source:'collection',category:'relationships'},
  exploits:{family:'research',title:'Enquête au Panthéon',source:'achievements',category:'binder'},
  mechanics:{family:'mastery',title:'Maîtrise du Binder',category:'binder'}
};

const weeklyReviewRules = [
  ['mechanics','stats','Pour comparer les acquisitions des deux premières semaines de deux mois, quelle vue faut-il privilégier ?',
    ['Le prisme Mensuel et les comparaisons à avancement équivalent','Le total Global de la collection','Le classement Global du prestige']],
  ['mechanics','journal','Pour retrouver le bilan d’une sortie et les cartes qu’elle a rapportées, où chercher en premier ?',
    ['Dans les Carnets de voyage','Dans le Panthéon des Exploits','Dans les Archives du Savoir']],
  ['mechanics','knowledge','Pour savoir quel domaine de quiz travailler après plusieurs parties, quelle information faut-il comparer ?',
    ['Les résultats par domaine dans les Archives du Savoir','Le nombre de cartes par univers','Le prestige total des cartes rencontrées']],
  ['mechanics','journal','Pour retrouver un bilan de novembre tel qu’il a été scellé, quelle démarche convient ?',
    ['Consulter le reliquaire de novembre dans les Empreintes du temps','Relire les statistiques Globales actuelles','Trier les cartes par année de sortie']],
  ['mechanics','collection','Une carte ancienne a rejoint le Binder hier. Quel repère indique sa place dans l’ordre des entrées ?',
    ['Son numéro d’ordre dans la collection','L’année de sortie de son édition','Sa position dans un tri par prestige']],
  ['mechanics','stats','Deux jeux différents utilisent le même nom de set. Quel indice permet de séparer leurs éditions dans un inventaire ?',
    ['Le jeu associé au nom du set','La seule orthographe du nom du set','La langue de la première carte du lot']],
  ['synthesis','journal','Une carte des Archives perdues porte le n° 12 et une entrée documentée porte le n° 39. Quel énoncé peut être vérifié ?',
    ['La carte n° 12 est entrée en premier et son jour exact reste inconnu','La carte n° 39 est entrée en premier car sa date est connue','Les deux cartes sont entrées le même jour']],
  ['synthesis','stats','Un univers compte deux cartes et deux langues. Il gagne une carte dans l’une de ces langues et dans un set inédit. Quels compteurs augmentent ?',
    ['Le nombre de cartes et de sets','Le nombre de cartes et de langues','Le nombre de langues et de sets']],
  ['synthesis','stats','Trois exemplaires viennent du même jeu et de deux sets. Une quatrième carte vient d’un nouveau jeu avec un set homonyme. Que gagne la collection ?',
    ['Un jeu et une édition distincte','Un jeu seulement','Une langue et une édition distincte']],
  ['synthesis','journal','Une carte est ajoutée pendant une exploration, puis la sortie est clôturée. Pour vérifier son rattachement à cette sortie, quel indice retenir ?',
    ['Sa présence dans le bilan individuel de l’exploration','Son type de finition dans la Collection','Son année de sortie dans les Échos du Temps']]
];

function weeklyReviewDeck(period) {
  const identities=new Map();
  for(const [index,card] of state.cards.entries()) {
    if(!norm(card.name)||!norm(card.ref)) continue;
    const label=quizCardIdentifier(card);
    const key=norm(label);
    identities.set(key,identities.has(key)?null:{
      card,label,rank:questSeed(period+label),location:binderSlot(index+1),releaseYear:echoRelease(card)?.year??null,
      display:{...quizCardIdentity(card),ref:card.ref}
    });
  }
  return [...identities.values()].filter(Boolean)
    .sort((a,b)=>a.rank-b.rank);
}

function weeklyReviewOrder(section,options) {
  const historical=section==='journal';
  const date=row=>row.releaseYear;
  const eligible=historical?options:options.filter(row=>date(row)!==null);
  const candidates=historical?eligible:[...new Map(eligible.map(row=>[date(row),row])).values()];
  if(candidates.length<3) return null;
  const compare=historical?(a,b)=>binderCompareLocations(a.location,b.location):(a,b)=>date(a)-date(b);
  const answer=[...candidates].sort(compare).map(row=>row.label);
  const text=historical?
    'Classez ces cartes de la première à la dernière entrée dans le Binder. Le numéro d’ordre fait foi, y compris pour les Archives perdues.':
    'Classez ces cartes de l’année de sortie la plus ancienne à la plus récente.';
  return {text,mode:'order',answer,options:questShuffle(candidates.map(row=>row.label)),
    presentation:{cardsByOption:Object.fromEntries(candidates.map(row=>[row.label,row.display]))}};
}

function weeklyReviewValue(row,field) {
  const raw=row.card[field];
  if(!norm(raw) || (field==='set'&&!norm(row.card.tcg))) return '';
  if(field==='tcg') return tcgCanonical(raw);
  if(field==='set') return setEditionKey(row.card.tcg,resolveSetName(row.card.tcg,raw));
  return norm(raw);
}

function weeklyReviewCriteria(section,cards,value) {
  const fields=masterySections[section].fields;
  const criteria=[];
  for(const first of fields){
    for(const second of section==='synthesis'?fields.filter(field=>field!==first):[null]){
      const groups=new Map();
      let total=0;
      for(const row of cards){
        const primary=value(row,first), secondary=second&&value(row,second);
        if(!primary||(second&&!secondary)) continue;
        if(!groups.has(primary)) groups.set(primary,{count:0,secondary:new Map()});
        const group=groups.get(primary);
        group.count++;
        if(second) group.secondary.set(secondary,(group.secondary.get(secondary)||0)+1);
        total++;
      }
      criteria.push({first,second,groups,total});
    }
  }
  return criteria;
}

function weeklyReviewCompare(section,cards,offset,level,criteria,value) {
  const anchor=cards[offset];
  for(const {first,second,groups,total} of criteria){
    const firstValue=value(anchor,first), secondValue=second&&value(anchor,second);
    if(!firstValue||(second&&!secondValue)) continue;
    const group=groups.get(firstValue);
    const matching=second?group.count-group.secondary.get(secondValue):group.count-1;
    const different=total-1-matching;
    if(matching<1||different<2) continue;
    const accepted=[],rejected=[];
    const goodLimit=section==='identity'?1:2, wrongLimit=level===2?3:2;
    for(let i=1;i<cards.length;i++){
      const row=cards[(offset+i)%cards.length];
      const primary=value(row,first), secondary=second&&value(row,second);
      if(!primary||(second&&!secondary)) continue;
      if(primary===firstValue&&(!second||secondary!==secondValue)){
        if(accepted.length<goodLimit) accepted.push(row);
      }else if(rejected.length<wrongLimit) rejected.push(row);
      if(accepted.length===Math.min(matching,goodLimit)&&rejected.length===Math.min(different,wrongLimit)) break;
    }
    const options=questShuffle([...accepted,...rejected]);
    const text='Par rapport à la carte repère, '+(accepted.length===1?'quelle carte présente':'quelles cartes présentent')+
      ' la même valeur pour « '+masteryFields[first]+' »'+(second?' et une valeur différente pour « '+masteryFields[second]+' »':'')+' ?'+
      (first==='set'?' Une édition est définie par son jeu et son set.':'');
    return {text,mode:accepted.length===1?'single':'selection',answer:accepted.map(row=>row.label),
      options:options.map(row=>row.label),anchor:anchor.display,
      presentation:{cardsByOption:Object.fromEntries(options.map(row=>[row.label,row.display]))}};
  }
  return null;
}

function weeklyReviewCensus(sample) {
  for(const field of masterySections.census.fields) {
    const values=sample.map(row=>weeklyReviewValue(row,field));
    if(values.some(value=>!value)||new Set(values).size<2) continue;
    const total=values.filter(value=>value===values[0]).length;
    const text='Dans cet échantillon, combien de cartes, en comptant la première, partagent sa valeur pour « '+masteryFields[field]+' » ?';
    const options=[total,total-1,total+1].map(String);
    return {text,mode:'single',answer:[String(total)],options:questShuffle(options),
      presentation:{subjectCards:sample.map(row=>row.display)}};
  }
  return null;
}

function weeklyReviewExploits(period) {
  const groups=[['TCG différents',['a8','a9','a10']],['sets différents',['a11','a12','a13']],
    ['langues différentes',['a14','a15','a16']],['raretés différentes',['a17','a18','a19']],['types différents',['a20','a21']]];
  const byId=new Map(achievements.filter(item=>!item.secret).map(item=>[item.id,item]));
  return groups.flatMap(([label,ids])=>{
    const candidates=ids.map(id=>byId.get(id)).filter(Boolean);
    return candidates.flatMap(a=>candidates.filter(b=>a.goal<b.goal).map(b=>{
      const variant=questSeed(period+a.id+b.id)%3;
      const count=[a.goal-1,Math.floor((a.goal+b.goal)/2),b.goal][variant];
      const options=[a.name,b.name,'Les deux seuils','Aucun des deux seuils'];
      return {
        text:'Un inventaire contient '+count+' '+label+
          '. Parmi « '+a.name+' » et « '+b.name+' », quel seuil cet inventaire atteint-il ?',
        mode:'single',answer:[options[[3,0,2][variant]]],options:questShuffle(options)
      };
    }));
  }).sort((a,b)=>questSeed(period+a.text)-questSeed(period+b.text)).slice(0,6);
}

function weeklyReviewKey(question) {
  const {cardsByOption,subjectCards}=question.presentation||{};
  return JSON.stringify([question.text,question.anchor?.name,question.anchor?.ref,
    subjectCards?.map(card=>[card.name,card.ref]),Object.keys(cardsByOption||{}).sort(),[...question.options].sort()]);
}

function weeklyReviewReleaseGroups(deck) {
  const groups=new Map();
  for(const [index,row] of deck.entries()){
    if(row.releaseYear===null) continue;
    if(!groups.has(row.releaseYear)) groups.set(row.releaseYear,{positions:[],cursor:0});
    groups.get(row.releaseYear).positions.push(index);
  }
  return groups;
}

function weeklyReviewReleaseSample(deck,groups,offset,size) {
  // A rotated deck retains the order of the first year occurrences, with
  // the last card of each year as its representative.
  const sample=[...groups.values()].map(({positions,cursor})=>({
    first:positions[cursor]??positions[0]+deck.length,
    last:positions[cursor-1]??positions.at(-1)
  })).sort((a,b)=>a.first-b.first).slice(0,size);
  const year=deck[offset].releaseYear;
  if(year!==null) groups.get(year).cursor++;
  return sample.map(({last})=>deck[last]);
}

function weeklyReviewPool(quest,section,deck) {
  const model=weeklyReviewModels[section];
  const size=quest.difficulty===2?4:3;
  const cases=weeklyReviewRules.filter(([kind])=>section===kind).map(([,source,text,options])=>({
    source,text,mode:'single',answer:[options[0]],options:questShuffle(options)
  }));
  if(section==='exploits') cases.push(...weeklyReviewExploits(quest.period));
  const seen=new Set(cases.map(weeklyReviewKey));
  const compare=['identity','sets','synthesis'].includes(section);
  const supportsCards=compare||['journal','releases','census'].includes(section);
  const values=new Map();
  const value=(row,field)=>{
    if(!values.has(row)) values.set(row,new Map());
    const rowValues=values.get(row);
    if(!rowValues.has(field)) rowValues.set(field,weeklyReviewValue(row,field));
    return rowValues.get(field);
  };
  const playable=compare?deck.filter(row=>!row.card.vestige):deck;
  const releases=section==='releases'?weeklyReviewReleaseGroups(deck):null;
  const enough=releases?releases.size>=3:playable.length>=(section==='census'?4:3);
  const source=supportsCards&&enough?playable:[];
  const criteria=compare?weeklyReviewCriteria(section,source,value):[];
  for(let offset=0;offset<source.length&&cases.length<10;offset++){
    let question;
    if(compare){
      question=weeklyReviewCompare(section,source,offset,quest.difficulty,criteria,value);
    }else if(releases){
      question=weeklyReviewOrder(section,weeklyReviewReleaseSample(source,releases,offset,size));
    }else{
      // The census and journal cases only use a small rotating window.
      const limit=section==='census'?(quest.difficulty===2?6:4):size;
      const cards=Array.from({length:Math.min(limit,source.length)},(_,index)=>source[(offset+index)%source.length]);
      question=section==='census'?weeklyReviewCensus(cards):weeklyReviewOrder(section,cards);
    }
    if(!question) continue;
    const key=weeklyReviewKey(question);
    if(seen.has(key)) continue;
    seen.add(key);
    cases.unshift(question);
  }
  return cases.map(question=>({section,category:model.category,source:model.source,...question}));
}

function weeklyReviewCreate(quest) {
  const deck=weeklyReviewDeck(quest.period);
  const pools=Object.entries(weeklyReviewModels).map(([section,model])=>({
    section,model,cases:weeklyReviewPool(quest,section,deck)
  })).sort((a,b)=>questSeed(quest.period+a.section)-questSeed(quest.period+b.section));
  const take=(pool,target,final)=>{
    const gate=final?systemCallShift(quest.period,4):quest.period;
    const task=masteryTask(pool.section,gate,pool.model.title,'',target,final);
    task.cases=pool.cases.splice(0,target);
    return task;
  };
  const families=new Map();
  const picks=[];
  // Reserve a complete Friday objective before selecting the four visible objectives.
  const final=pools.find(pool=>pool.cases.length>=3);
  families.set(final.model.family,1);
  while(picks.length<4) {
    const frequency=pool=>families.get(pool.model.family)||0;
    const eligible=pools.filter(pool=>pool.cases.length>=(pool===final?5:2));
    const selected=eligible.sort((a,b)=>frequency(a)-frequency(b))[0];
    families.set(selected.model.family,frequency(selected)+1);
    picks.push(take(selected,2,false));
  }
  quest.title='Revue des archives';
  quest.tasks=[...picks,take(final,3,true)];
  return quest;
}

function weeklyReviewCursor(task) {
  return task.reviewCursor??task.progress;
}

function weeklyReviewFailed(task) {
  return task.kind==='mastery'&&weeklyReviewCursor(task)>=task.target&&task.progress<task.target;
}

function weeklyReviewLegacyCase(question) {
  if(!question.evidence) return question;
  const {evidence,...review}=question;
  if(question.source==='journal'&&question.mode==='order') {
    const locations=new Map(state.cards.map((card,index)=>[questCardLabel(card),binderSlot(index+1)]));
    if(!question.options.every(label=>locations.has(label))) return {...review,unavailable:true};
    review.text='Classez ces cartes de la première à la dernière entrée dans le Binder. Le numéro d’ordre fait foi, y compris pour les Archives perdues.';
    review.answer=[...question.options].sort((a,b)=>binderCompareLocations(locations.get(a),locations.get(b)));
    return review;
  }
  // Old census cases carried the list of cards only in the answer sheet.
  if(question.mode==='single'&&question.options.every(option=>/^\d+$/.test(option))) {
    const cardsByLabel=new Map(state.cards.map(card=>[questCardLabel(card),card]));
    review.presentation={subjectCards:evidence.map(({label})=>{
      const card=cardsByLabel.get(label);
      return card?{...quizCardIdentity(card),ref:card.ref}:{name:label};
    })};
    return review;
  }
  const clues=new Set(evidence.flatMap(row=>row.values.map(value=>value.split(' · ')[0])));
  const cardsByLabel=new Map(state.cards.map(card=>[questCardLabel(card),card]));
  const presentation=review.presentation?.cardsByOption;
  if(presentation) {
    review.presentation={cardsByOption:Object.fromEntries(Object.entries(presentation).map(([label,display])=>{
      const card=cardsByLabel.get(label);
      const ref=card?[card.ref,clues.has('Set')?'':card.set].filter(Boolean).join(' · '):display.ref?.split(' · ')[0];
      const context=card?['TCG','Langue','Type'].map((field,index)=>clues.has(field)?'':card[['tcg','lang','type'][index]])
        .filter(Boolean).join(' · '):'';
      return [label,{...display,ref,context}];
    }))};
    const identities=Object.values(review.presentation.cardsByOption).map(quizCardMarkup);
    if(new Set(identities).size!==identities.length) review.unavailable=true;
  }
  return review;
}

function weeklyReviewPrepare(quest,task) {
  if(task.cases?.slice(weeklyReviewCursor(task)).some(question=>question.evidence)) {
    task.cases=task.cases.map((question,index)=>index<weeklyReviewCursor(task)?question:weeklyReviewLegacyCase(question));
  }
  if(!task.cases) {
    const deck=weeklyReviewDeck(quest.period+task.title);
    const preferred=weeklyReviewPool(quest,task.section,deck);
    const fallback=weeklyReviewPool(quest,task.section==='mechanics'?'synthesis':'mechanics',[]);
    task.cases=[...preferred,...fallback].slice(0,task.target);
  }
  task.openedAt??=Date.now();
  save();
}

function weeklyReviewValidate(token,task,question,selected) {
  const index=weeklyReviewCursor(task);
  if(task.cases[index]!==question||questAction(token)?.task!==task||checkBinderStorage()) return null;
  if(!question.unavailable && (!selected.length||new Set(selected).size!==selected.length||
    selected.some(option=>!Number.isInteger(option)||option<0||option>=question.options.length)||
    (question.mode==='single'&&selected.length!==1)||(question.mode==='order'&&selected.length!==question.options.length))) return null;
  const chosen=selected.map(option=>question.options[option]);
  const correct=chosen.length===question.answer.length&&question.answer.every((answer,rank)=>
    question.mode==='order'?answer===chosen[rank]:chosen.includes(answer));
  const outcome=question.unavailable?'unavailable':correct?'correct':'wrong';
  const previous={...task};
  const knowledge=structuredClone(state.binderKnowledgeHistory);
  if(!question.unavailable) {
    // Older cases used one ordinal per attempt. Keep the existing knowledge history append-only.
    knowledgeTaskAnswer(task,question,index,correct,{retry:task.retried===true,finished:index+1===task.target});
  } else if(index+1===task.target) {
    knowledgeFinish(task.knowledgeSession);
  }
  task.reviewResults={...task.reviewResults,[index]:{selected,outcome,at:new Date().toISOString()}};
  task.reviewCursor=index+1;
  if(correct&&!question.unavailable) task.progress++;
  delete task.reviewSelection;
  try {
    save();
  } catch(error) {
    for(const key of Object.keys(task)) if(!Object.hasOwn(previous,key)) delete task[key];
    Object.assign(task,previous);
    if(knowledge===undefined) delete state.binderKnowledgeHistory;
    else state.binderKnowledgeHistory=knowledge;
    throw error;
  }
  return outcome;
}

const weeklyReviewSources={...masterySources,achievements:'Exploits',knowledge:'Connaissances'};

function weeklyReviewOpen(token,quest,task) {
  weeklyReviewPrepare(quest,task);
  const dialog=document.createElement('dialog');
  dialog.className='rpg-modal binder-quiz-dialog weekly-review';
  dialog.setAttribute('aria-labelledby','weekly-review-title');
  dialog.innerHTML='<div class="weekly-review-head"><div><small data-review-count></small>'+
    '<h2 id="weekly-review-title">'+esc(task.title)+'</h2></div>'+
    '<button type="button" aria-label="Fermer" data-review-close autofocus>×</button></div>'+
    '<div class="weekly-review-body"></div><div class="weekly-review-footer">'+
    '<p role="status" data-review-feedback></p><button type="button" class="primary" data-review-validate>Valider</button></div>';
  const content=dialog.querySelector('.weekly-review-body');
  const feedback=dialog.querySelector('[data-review-feedback]');
  const validate=dialog.querySelector('[data-review-validate]');
  dialog.querySelector('[data-review-close]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{dialog.remove();render();rpgResume()});

  function showCase() {
    const cursor=weeklyReviewCursor(task);
    const question=task.cases[cursor];
    const {mode,source,unavailable}=question;
    const hint=mode==='order'?'Sélectionnez les cartes dans l’ordre souhaité. Touchez une carte sélectionnée pour la retirer de l’ordre.':
      mode==='selection'?'Sélectionnez toutes les cartes qui correspondent.':'Sélectionnez une réponse.';
    dialog.querySelector('[data-review-count]').textContent='Cas '+(cursor+1)+' / '+task.target;
    content.innerHTML='<p class="weekly-review-prompt">'+esc(question.text)+'</p>'+
      (question.anchor?'<p class="binder-quiz-subject">'+quizCardMarkup(question.anchor)+'</p>':'')+quizSubject(question)+
      (source?'<button type="button" data-review-source>Ouvrir '+esc(weeklyReviewSources[source])+'</button>':'')+
      (unavailable?'<p>Ce cas ne peut plus être vérifié à partir de la collection.</p>':
        '<p class="weekly-review-hint">'+hint+'</p>'+quizAnswerButtons(question,'data-review-option'));
    content.scrollTop=0;
    feedback.textContent='';
    if(source) content.querySelector('[data-review-source]').onclick=()=>{
      if(source==='stats'||source==='knowledge') statsSection=source==='knowledge'?'knowledge':'';
      page=source==='knowledge'?'stats':source;
      dialog.close();
    };
    const buttons=[...content.querySelectorAll('[data-review-option]')];
    let selected=task.reviewSelection?.index===cursor?task.reviewSelection.options:[];
    const sync=()=>{
      buttons.forEach((button,index)=>{
        const rank=selected.indexOf(index);
        button.setAttribute('aria-pressed',String(rank>=0));
        const badge=button.querySelector('[data-review-rank]');
        if(badge) badge.textContent=rank<0?'':String(rank+1);
      });
      validate.disabled=!unavailable&&(mode==='order'?selected.length!==buttons.length:!selected.length);
    };
    for(const [index,button] of buttons.entries()) {
      if(mode==='order') button.insertAdjacentHTML('beforeend','<b data-review-rank></b>');
      button.onclick=()=>{
        if(questAction(token)?.task!==task||checkBinderStorage()) return dialog.close();
        const previous=task.reviewSelection;
        const options=selected.includes(index)?selected.filter(item=>item!==index):mode==='single'?[index]:[...selected,index];
        task.reviewSelection={index:cursor,options};
        try {
          save();
          selected=options;
          feedback.textContent='';
          sync();
        } catch {
          if(previous) task.reviewSelection=previous;
          else delete task.reviewSelection;
          feedback.textContent='La sélection n’a pas pu être enregistrée.';
        }
      };
    }
    validate.textContent=unavailable?'Continuer':'Valider définitivement';
    validate.onclick=()=>{
      if(!dialog.open||validate.disabled) return;
      let outcome;
      try {
        outcome=weeklyReviewValidate(token,task,question,selected);
      } catch {
        feedback.textContent='La validation n’a pas pu être enregistrée.';
        return;
      }
      if(!outcome) return dialog.close();
      for(const button of buttons) button.disabled=true;
      const more=weeklyReviewCursor(task)<task.target;
      feedback.textContent={correct:'Réponse correcte.',wrong:'Réponse incorrecte. Ce cas est terminé.',unavailable:'Cas devenu invérifiable.'}[outcome];
      validate.textContent=more?'Cas suivant':'Terminer';
      validate.onclick=()=>{
        if(!more) return dialog.close();
        if(questAction(token)?.task!==task) return dialog.close();
        showCase();
        dialog.querySelector('[data-review-close]').focus();
      };
      if(outcome!=='unavailable') questPlayerFeedback(outcome==='correct');
    };
    sync();
  }
  showCase();
  document.body.append(dialog);
  dialog.showModal();
}
