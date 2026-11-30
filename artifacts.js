const artifactHalfHour = 30 * 60 * 1000;
const artifactWeek = 7 * 24 * 60 * 60 * 1000;
const artifactCalendarStart = '2026-12-01';
const artifactDateFormat = new Intl.DateTimeFormat('fr-CA', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit'
});
const artifactClockFormat = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

function artifactDay(date = new Date()) {
  const parts = Object.fromEntries(artifactDateFormat.formatToParts(date).map(({type,value})=>[type,value]));
  return parts.year+'-'+parts.month+'-'+parts.day;
}

const artifactDefinitions = {
  pass: {name:'Le Passe-droit', type:'stock', description:'Valide la question en cours du quiz et passe à la suivante.', icon:'M4 6h16v12H4v-3a3 3 0 0 0 0-6V6zm7 6 2 2 4-4'},
  hourglass: {name:'Le Sablier fêlé', type:'stock', description:'Repousse l’échéance de la journalière active de 30 minutes.', icon:'M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4l-3 3m-4 4-3 3v4m2-2 3-3 3 3'},
  compass: {name:'La Boussole voilée', type:'stock', description:'Révèle un indice supplémentaire pour l’énigme active de l’Avent.', icon:'M12 2v3m0 14v3M2 12h3m14 0h3m-6-4-2 6-6 2 2-6z', circle:true},
  seal: {name:'Le Sceau de constance', type:'stock', description:'Les prochaines journalières validées aujourd’hui rapportent 100 % de leur XP.', icon:'M12 2l8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5zm-4 9 3 3 5-5'},
  mirror: {name:'Le Miroir du 33/', type:'date', description:'Duplique l’XP d’une carte ajoutée pendant la Journée du 33/.', icon:'M12 2l7 5v10l-7 5-7-5V7zm-3 9 5-5m-2 10 4-4'},
  token: {name:'Le Jeton du colporteur', type:'month', description:'Accorde 20 XP pour une exploration clôturée ce mois-ci avec une carte ajoutée.', icon:'M8 9h8l2 7H6zm2 0V7a2 2 0 0 1 4 0v2', circle:true},
  dormant: {name:'La Relique scellée', type:'dormant', description:'« Trois mondes m’ont donné un visage. Une seule corne me trahit. »', icon:'M12 2l8 5-2 12-6 3-6-3L4 7zm0 6v8m-3-4h6'},
  ornament: {name:'L’Ornement de l’Avent', type:'ornament', description:'À équiper sur le profil Joueur.', icon:'M12 2l2 7 7 3-7 2-2 8-2-8-7-2 7-3zm6 2v4m-2-2h4'},
  trace: {name:'L’Éclat de la mémoire', type:'recharge', recharge:artifactWeek, description:'Accorde 25 XP lorsque l’éclat est rechargé.', icon:'M4 5h16v15H4zM8 5V2m8 3V2M4 9h16m-8 2 1 2 2 1-2 1-1 2-1-2-2-1 2-1'},
  knot: {name:'Le Nœud des routes', type:'stock', description:'Accorde immédiatement 40 XP.', icon:'M8 7l4-4 4 4-8 10-4-4 8-10m4 14-4 4-4-4 8-10 4 4-8 10'},
  archive: {name:'La Clef des archives', type:'recharge', recharge:artifactWeek*2, description:'Accorde 35 XP lorsque les archives ont rechargé la clef.', icon:'M14 4a5 5 0 1 1-4 8l-6 6v3h3v-3h3v-2l3-3'}
};

const artifactQuotes = {
  pass:'Les archives se souviennent d’une réponse que personne n’a prononcée.',
  hourglass:'Quelques grains refusaient encore de tomber.',
  compass:'L’aiguille tremble quand la bonne piste semble s’éloigner.',
  seal:'En ce jour, le Système ne comptera pas vos pas.',
  mirror:'Le reflet gardait la carte alors que la main était déjà vide.',
  token:'Le dernier marchand l’a laissé sur le comptoir avant l’aube.',
  ornament:'La lumière a traversé le sceau sans le briser.',
  trace:'Certaines pages se souviennent encore des mains qui les ont tournées.',
  knot:'On l’a noué à un carrefour dont les chemins ont depuis disparu.',
  archive:'La serrure se souvient du jour où elle s’est fermée.'
};
const artifactObtainedFormat = new Intl.DateTimeFormat('fr-FR', {
  timeZone:'Europe/Paris', year:'numeric', month:'long', day:'numeric'
});

const adventTitle = 'Veilleur de l’Avent';
const adventOrder = [17,3,14,22,6,1,11,19,8,24,4,16,21,10,2,13,7,23,12,5,20,15,9,18];
const adventDoors = [
  {item:'dormant'},
  {xp:25},
  {message:()=> 'Le Système compte '+state.cards.filter(c=>c.origin==='bulk').length+' cartes de fouille. Il a cessé de compter les fois où vous avez dit « juste un coup d’œil ». '},
  {item:'pass'},
  {riddle:'shadow'},
  {xp:35},
  {item:'hourglass'},
  {hint:'« Trois mondes » désigne trois jeux de cartes différents. Le même nom figure dans chacun.'},
  {message:()=> 'Agilité '+rpgMetrics().stats[4]+'. Le Système soupçonne les échoppes de vous saluer par votre prénom.'},
  {item:'compass'},
  {xp:40},
  {message:()=> 'Trêve du Système. Chaque quête journalière validée le 12 décembre rapporte l’intégralité de son XP de base.'},
  {riddle:'shield'},
  {item:'seal'},
  {hint:'La corne appartient à une créature violette. L’évolution qu’elle précède se sert aussi de sa corne.'},
  {xp:45},
  {item:'token'},
  {message:()=> 'Votre record au quiz est de '+(Number(state.binderQuizRecord)||0)+' bonnes réponses. Le Système se réserve le droit de poser une question sur les illustrateurs.'},
  {item:'pass'},
  {title:true},
  {item:'mirror'},
  {xp:55},
  {item:'hourglass'},
  {hint:'La créature cherchée est de type Poison, et sa première forme s’appelle Nidoran♂.', xp:65}
];

const adventRiddles = {
  relic:{text:artifactDefinitions.dormant.description, answer:'nidorino', extra:'Ses longues oreilles sont bien visibles, même quand sa tête est baissée.'},
  shadow:{text:'On me trouve endormi en travers du chemin. Il faut jouer d’un instrument pour me faire bouger.', answer:'ronflex', extra:'J’ai l’habitude d’avaler des quantités démesurées de nourriture avant de me rendormir.', alternate:'snorlax'},
  shield:{text:'On me choisit au début du combat. Je porte le nom de celui dont la lame et l’anneau sont aussi célèbres que moi.', answer:'bouclier de doran', extra:'Je protège celui qui me porte à son bras.', alternate:"doran's shield"}
};

function artifactInventory() {
  const rpg=state.rpg;
  rpg.artifacts??={};
  return rpg.artifacts;
}

function adventProgress() {
  state.rpg.advent??={opened:{},solved:{}};
  return state.rpg.advent;
}

const artifactHints = {
  pass:'Les archives pourraient se souvenir d’une réponse donnée dans le silence.',
  hourglass:'Il reste peut-être quelques grains de plus que prévu.',
  compass:'L’aiguille s’agite près des énigmes laissées sans réponse.',
  seal:'Les récompenses du jour semblent toutes peser le même poids.',
  mirror:'Certains jours, le reflet d’une carte a le même poids que l’original.',
  token:'Il tinte quand une route se termine et que le registre se ferme.',
  ornament:'Le sceau a laissé de quoi faire briller un nom.',
  trace:'Un peu de l’élan des anciennes pages est resté prisonnier dans l’éclat.',
  knot:'Les routes nouées ensemble gardent assez de force pour un dernier pas.',
  archive:'Une réserve d’élan attend derrière la serrure, si la clef est prête.'
};
const artifactConditions = {
  trace:'Avoir réuni au moins 4 Vestiges du Passé.',
  archive:'Avoir répondu correctement à au moins 8 questions dans chacune de 5 catégories du quiz.',
  knot:'Avoir visité au moins 6 échoppes distinctes lors d’explorations clôturées.'
};

function artifactEffect(id) {
  const definition=artifactDefinitions[id], entry=state.rpg?.artifacts?.[id];
  if(id==='dormant') return 'Porte une inscription à déchiffrer.';
  return entry?.uses||entry?.usedAt||entry?.lastUsed||id==='ornament'&&state.rpg.artifactOrnament
    ?definition.description:artifactHints[id];
}

const artifactOrigins = {
  calendar:'Trouvé dans le Calendrier de l’Avent 33/.',
  relic:'Obtenu en résolvant l’énigme de la Relique de l’Avent.'
};
const artifactDiscoveryStories = {
  trace:'En feuilletant les pages consacrées aux Vestiges, le Joueur aperçut une lueur prise dans la pliure. Les plus anciennes cartes du Binder avaient laissé un éclat derrière elles.',
  archive:'Après le dernier quiz, le bruit des réponses s’éteignit dans la Salle 33/. Une clef attendait sur le pupitre. Les archives avaient gardé la trace du chemin parcouru de question en question.',
  knot:'De retour des échoppes, le Joueur vida ses poches. Parmi les souvenirs du trajet, un nœud gardait la forme des routes qu’il avait empruntées.',
  ornament:'Quand le Joueur désigna la bonne carte, l’inscription s’effaça. L’ornement resta tiède un instant, comme si la relique venait de le lâcher.',
  dormant:'Derrière la porte, une inscription brillait sur une relique scellée. Le Joueur la prit pour pouvoir la relire à loisir.'
};

function awardArtifact(id, source) {
  const inventory=artifactInventory();
  const entry=inventory[id]??={quantity:0,obtainedAt:new Date().toISOString(),source};
  journalArtifactDiscovery(id,entry);
  if(artifactDefinitions[id].type==='stock') entry.quantity++;
}

function syncArtifacts() {
  if(!state.rpg?.awake) return;
  const inventory=artifactInventory();
  const discoveries=[
    ['trace',()=>state.cards.filter(card=>card.vestige===true).length>=4],
    ['knot',()=>new Set((state.explorations||[]).filter(e=>e.end).flatMap(e=>(e.shops||[]).map(norm))).size>=6],
    ['archive',()=>Object.values(state.binderQuizKnowledge||{}).filter(category=>category.correct>=8).length>=5]
  ];
  for(const [id,eligible] of discoveries) {
    if(inventory[id]||!eligible()) continue;
    awardArtifact(id);
    rpgNotice('Artefact découvert',artifactDefinitions[id].name);
  }
}

// Each engraving has a setting, a cut-out silhouette, and incised details in a 64-unit square.
const artifactEngravings = {
  "trace": [
    "M2 57h22m-19 3h29m10-13 6-4 9-2 4 1v13l-8-1-8 3-7-4-7-1 6-11 5 1 4 2m-5 0-5 7m10-5 7-2m-9 5 8-2m-10 5 8-2",
    "M5 57 13 34 22 17 45 8 50 7 48 14 55 18 53 24 59 27 38 39 35 44 17 51Z M9 53 24 24 46 16 53 21 49 24 54 27 34 37 31 42Z",
    "M11 49 18 32 25 21 44 13m-20 8 21-10m-25 16 3-2m-5 6 3-2m2 6 4-2 1 1 6-3m-14 9 5-2 2 0 7-4m-18 12 6-3 2 0 5-3"
  ],
  "archive": [
    "M2 10h59v2H2zm1 6h28v18H3zm3 2h22m-18 4h12v5H10zm4 8h5M4 38h56v18H4zm31 4h15v6H35zm5 9h6M2 59h60",
    "M5 51 35 22 35 15 39 9 46 5 55 6 60 11 61 18 58 24 52 28 44 28 40 26 16 49 21 54 17 58 13 54 10 57 6 54Z M39 17 41 12 47 9 53 9 57 13 57 18 54 23 48 25 43 23Z M40 14h16v7H40Z",
    "M43 15h3v2h-2 2v2h-3m5-4h3v2h-2 2v2h-3m7-5-3 6M9 49l23-23m-1-3 7 6"
  ],
  "pass": [
    "M2 47h22m-18 5h16M42 8h17v18H46m2-13h8m-8 4h6",
    "M5 31 45 12 48 18 53 19 57 27 55 32 58 37 17 55 14 49 9 47 6 40 8 36Z M11 32l32-15 2 3-32 15Z",
    "M19 38l4 4 10-13m6-6 2 3m0 1 2 3m0 1 2 3m-28 9 13-6"
  ],
  "hourglass": [
    "M3 53h58m-55 3h44M5 18v19m3-15v10m41-24h10v13",
    "M17 7h30v5H17zm3 7h24l-3 10-7 8v3l8 9 2 8H20l2-8 8-9v-3l-8-9Z M24 16l2 7 6 7 6-7 2-7Z M25 46l7-9 7 9Z M16 54h32v4H16Z",
    "M26 21h12m-5 10-2 3m0 6 2 1m-6 7 5-3 7 5"
  ],
  "compass": [
    "M2 47l10-6 8 3 9-3m12-28 8 2 13-5m-8 38 7-4M7 18l7 3 5-4",
    "M28 10V6l4-3 5 3v5l9 4 8 11 1 13-7 11-13 7-13-2-11-9-3-13 4-13 9-7Z M32 15l-11 4-7 10v10l6 9 11 4 11-4 7-9V28l-7-9Z M42 22l-6 15-15 8 7-16Z",
    "M32 17v4m15 12h-4m-11 16v-4m-15-12h5m8-1 3 3"
  ],
  "seal": [
    "M3 17h17m-14 4h9m28 30 18-3m-16 7 14-2",
    "M26 5h12l4 5-1 9-5 6v11l10 4 3 7-3 5-13 4-17-3-3-6 4-7 10-4V25l-6-7v-8Z M28 10h9v3h-9Z",
    "M20 43l12-3 12 4m-25 4 11 3 15-4"
  ],
  "mirror": [
    "M3 52l9-4m-7 9 18-7m22-41 13 3m-10 1 9 2",
    "M25 47l-9 11-5-4 10-12-5-7 1-13 8-12 11-6 11 1 7 8 1 11-7 15-11 7Z M23 36l-2-6 3-11 10-10 10-2 6 6 1 8-6 12-10 8-8 1Z",
    "M25 30l15-16m-11 20 9-10m-16 19 4 3"
  ],
  "token": [
    "M3 54h58m-56 4h24m14-47 15 2 2 20m-11-17 6 1",
    "M7 30l7-13 14-7 14 1 11 9 4 11-1 10-10 11-14 5-15-4-9-11Z M12 30l7-11 11-5 12 1 9 8 3 9-3 9-9 8-12 3-11-4-7-9Z M21 30h23l-2 14H23Z",
    "M26 29v-4l5-4h4l5 4v4m-15 9h13m10 7-4 3"
  ],
  "dormant": [
    "M2 50h14m-12 4h19m23-42h14m-9 4h10",
    "M12 20l20-12 20 12-3 25-17 12-17-12Z M17 22l15-9 15 9-3 20-12 9-12-9Z",
    "M17 22l15 9 15-9m-15 9v20m-5-22 5-3 6 3v8l-6 4-5-4Z"
  ],
  "ornament": [
    "M3 44l10 4m-9 0 11 4m33-34 11-4m-9 8 10-4",
    "M31 5l6 17 17-6-9 15 14 7-18 2-1 16-10-12-12 12 1-16-16-5 16-8-6-13 15 8Z M31 20l-7 12 7 10 8-10Z",
    "M31 25l4 7-4 5-4-5Z"
  ],
  "knot": [
    "M2 51l14 1 6 5m23-48 5 6 11-3m-7 40 6 1",
    "M5 43l12-12-3-9 4-10 10-3 11 7 8-5 11 3 1 8-12 11 4 9-4 10-9 3-12-6-13 7-7-5 18-11 9 5 6 1 3-5-3-6-12 6-8-4-10 11Z M21 22l2 5 10-7-6-4-5 1Z M30 31l6 2 16-13-5-2Z",
    "M10 44l9-9m6 11 11 5m0-31 6 4"
  ]
};

function artifactSvg(id, illustrated=false) {
  const [setting,silhouette,detail]=artifactEngravings[id];
  const scene=illustrated ? '<rect width="64" height="64" rx="3" fill="#092427"/><path fill="#425d59" d="M3 5h1v1H3zm3 1h1v1H6zm-2 2h1v1H4zm5-1h1v1H9zm-6 4h1v1H3zm56 46h1v1h-1zm-3 2h1v1h-1zm5 1h1v1h-1z"/><path d="'+setting+'" stroke="#54706b" stroke-width=".7" fill="none"/>' : '';
  return `<svg class="artifact-icon${illustrated?' artifact-engraving':''}" viewBox="0 0 64 64" aria-hidden="true" shape-rendering="crispEdges">
    ${scene}<path d="${silhouette}" fill="currentColor" fill-rule="evenodd"/>
    <path d="${detail}" stroke="${id==='trace'?'currentColor':'#51706c'}" stroke-width="1" fill="none"/>
  </svg>`;
}

function artifactAvailable(id, date=new Date()) {
  const entry=state.rpg?.artifacts?.[id];
  if(!entry) return false;
  const definition=artifactDefinitions[id], day=artifactDay(date);
  switch(definition.type) {
    case 'stock': return entry.quantity>0;
    case 'date': return Number(day.slice(-2))+Number(day.slice(5,7))===33 && entry.lastUsed!==day;
    case 'month': return entry.lastUsed!==day.slice(0,7);
    case 'recharge': return +date >= (entry.usedAt||0)+definition.recharge;
    default: return false;
  }
}

function spendArtifact(id, date=new Date()) {
  if(checkBinderStorage()||!artifactAvailable(id,date)) return false;
  const entry=artifactInventory()[id], type=artifactDefinitions[id].type;
  entry.uses=(Number(entry.uses)||0)+1;
  if(type==='stock') entry.quantity--;
  if(type==='date') entry.lastUsed=artifactDay(date);
  if(type==='month') entry.lastUsed=artifactDay(date).slice(0,7);
  if(type==='recharge') entry.usedAt=+date;
  return true;
}

function dailyArtifactTruce(date=new Date()) {
  const day=artifactDay(date);
  return day==='2026-12-12'||state.rpg?.artifactTruce===day;
}

function extendedDailyPeriod(date, period) {
  const extension=state.rpg?.dailyExtension;
  if(!extension||extension.period===period||+date<extension.until-artifactHalfHour||+date>=extension.until) return period;
  const quest=state.rpg.quests?.daily;
  return quest?.period===extension.period&&!quest.done&&!quest.failed?extension.period:period;
}

function extendDailyQuest(button) {
  const quest=state.rpg.quests?.daily, now=new Date();
  if(!canExtendDaily(quest)||!spendArtifact('hourglass',now)) return;
  const reset=new Date(quest.period+'T09:00:00');
  reset.setDate(reset.getDate()+1);
  state.rpg.dailyExtension={period:quest.period,until:+reset+artifactHalfHour};
  save();
  animateArtifactUse('hourglass',button,render);
}

function canExtendDaily(quest) {
  return quest?.cadence==='daily'&&quest.period===rpgPeriod('daily')&&!quest.done&&!quest.failed
    &&state.rpg.dailyExtension?.period!==quest.period&&artifactAvailable('hourglass');
}

function artifactButton(id,label=artifactDefinitions[id].name) {
  return `<button type="button" class="artifact-button" data-artifact-use="${id}">${artifactSvg(id)}${esc(label)}</button>`;
}

function artifactMirrorCard() {
  const today=artifactDay();
  const ids=new Set(state.journal.entries.filter(entry=>entry.kind==='acquisitions').flatMap(entry=>
    (entry.cards||[]).filter(card=>{
      const timestamp=Date.parse(card.at||entry.at);
      return Number.isFinite(timestamp)&&artifactDay(new Date(timestamp))===today;
    }).map(card=>card.id)));
  return state.cards.find(card=>card.binder33Xp===true&&ids.has(card.id));
}

function artifactExploration() {
  const month=artifactDay().slice(0,7);
  return (state.explorations||[]).some(e=>e.end&&artifactDay(new Date(e.end)).startsWith(month)&&exCards(e).length);
}

function animateArtifactUse(id,button,done=()=>{}) {
  const icon=button?.closest('.artifact-card')?.querySelector('.artifact-card-icon')||button?.querySelector('.artifact-icon');
  if(!icon||matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  const kind=artifactDefinitions[id].type==='stock'?'break':'glitch';
  if(button) button.disabled=true;
  icon.classList.add('artifact-'+kind);
  if(kind==='break') {
    const svg=icon.matches('svg')?icon:icon.querySelector('svg');
    if(svg&&svg!==icon) {
      for(const side of ['left','right']) {
        const part=svg.cloneNode(true);
        part.classList.add('artifact-fragment','artifact-fragment-'+side);
        icon.append(part);
      }
    }
  }
  setTimeout(done,380);
}

function artifactUse(id,button) {
  if(id==='hourglass') return extendDailyQuest(button);
  const now=new Date();
  let xp=0;
  if(id==='ornament') {
    if(checkBinderStorage()||!artifactInventory().ornament) return;
    state.rpg.artifactOrnament=!state.rpg.artifactOrnament;
    artifactInventory().ornament.uses=1;
  } else {
    const card=id==='mirror'?artifactMirrorCard():null;
    if(id==='mirror'&&!card||id==='token'&&!artifactExploration()||id==='seal'&&dailyArtifactTruce(now)) return;
    if(!spendArtifact(id,now)) return;
    if(id==='seal') state.rpg.artifactTruce=artifactDay(now);
    xp={
      mirror:()=>Math.round(10*rpgWeight(card)*(rpgLanguageFactors(state.cards).get(card.id)??1))*2,
      token:()=>binder33Xp(20,now), trace:()=>binder33Xp(25,now),
      knot:()=>binder33Xp(40,now), archive:()=>binder33Xp(35,now)
    }[id]?.()||0;
    state.rpg.bonus=(state.rpg.bonus||0)+xp;
  }
  save();
  const finished=()=>{
    if(xp) rpgNotice(artifactDefinitions[id].name,'+'+xp+' XP');
    render();
  };
  if(id==='ornament'&&!state.rpg.artifactOrnament) finished();
  else animateArtifactUse(id,button,finished);
}

function artifactPanel() {
  const now=new Date(), inventory=artifactInventory();
  const discovered=Object.keys(artifactDefinitions).filter(id=>inventory[id]);
  const visible=discovered.filter(id=>id!=='dormant'||!inventory.ornament);
  const available=visible.filter(id=>artifactAvailable(id,now)&&(
    (id!=='seal'||!dailyArtifactTruce(now))&&
    (id!=='mirror'||artifactMirrorCard())&&
    (id!=='token'||artifactExploration())
  ));
  const count=available.length;
  const label=(n,word)=>`${n} artefact${n>1?'s':''} ${word}${n>1?'s':''}`;
  const summary=label(count,'disponible')+' • '+label(discovered.length,'découvert');
  const cards=visible.map(id=>{
      const definition=artifactDefinitions[id], entry=inventory[id];
      const ready=available.includes(id), recharging=definition.type==='recharge';
      const progress=!entry.usedAt?1:Math.min(1,Math.max(0,(+now-entry.usedAt)/definition.recharge));
      const canUse=ready&&['trace','knot','archive','seal','mirror','token'].includes(id);
      const status=definition.type==='stock'?'× '+entry.quantity:
        definition.type==='date'?(artifactAvailable(id,now)?'Journée du 33/':'Prochaine Journée du 33/') :
        definition.type==='month'&&!artifactAvailable(id,now)?'Disponible le mois prochain':'';
      const condition=artifactConditions[id]||artifactOrigin(id,entry.source);
      const muted=!ready&&!['ornament','dormant'].includes(id);
      return `<div class="artifact-card${muted?' artifact-unavailable':''}">
        <div class="artifact-card-layout">
          <div class="artifact-card-icon">${artifactSvg(id,true)}</div>
          <div class="artifact-card-info">
            <div class="artifact-card-heading"><strong>${definition.name}</strong>${status?`<small>${status}</small>`:''}</div>
            <p>${esc(artifactEffect(id))}</p>
        <small class="artifact-obtained">${Number.isFinite(Date.parse(entry.obtainedAt))
          ?'Obtenu le '+artifactObtainedFormat.format(new Date(entry.obtainedAt)):'Date d’obtention inconnue'}</small>
          </div>
        </div>
        ${id==='ornament'?artifactButton(id,state.rpg.artifactOrnament?'Retirer':'Équiper'):canUse?artifactButton(id,'Utiliser l’artefact'):''}
        ${recharging?`<small>${ready?'Prêt':'En recharge'}</small><progress class="artifact-recharge" value="${progress}" max="1" data-used-at="${entry.usedAt||0}" data-duration="${definition.recharge}" aria-label="Recharge de ${definition.name}"></progress>`:''}
        <hr class="artifact-divider">
        ${condition?`<small class="artifact-source">${esc(condition)}</small>`:''}
        <p class="artifact-quote">« ${esc(artifactQuotes[id]||definition.description.replace(/^« | »$/g,''))} »</p>
      </div>`;
  }).join('');
  const body=cards?'<div class="artifact-grid">'+cards+'</div>':'<p class="muted">Aucun artefact découvert.</p>';
  return statFold('artifacts','Artefacts',summary,body);
}

function adventDoorAvailable(day, today=artifactDay()) {
  return Number.isInteger(day)&&day>=1&&day<=24&&today>='2026-12-'+String(day).padStart(2,'0');
}

function adventPanel() {
  const today=artifactDay();
  if(today<artifactCalendarStart) return '';
  const count=Object.keys(state.rpg.advent?.opened||{}).length;
  return `<section class="rpg-panel advent-entry">
    <h3>Calendrier de l’Avent 33/</h3>
    <button class="artifact-button" type="button" id="advent-open">Ouvrir le calendrier · ${count}/24</button>
    ${today==='2026-12-12'?'<p>Trêve active aujourd’hui · Journalières à 100 % d’XP</p>':''}
  </section>`;
}

function claimAdventDoor(day) {
  const progress=adventProgress();
  if(!adventDoorAvailable(day)||checkBinderStorage()||progress.opened[day]) return false;
  const door=adventDoors[day-1];
  const entry={};
  if(door.item) awardArtifact(door.item,'calendar');
  if(door.xp) {
    entry.xp=binder33Xp(door.xp);
    state.rpg.bonus=(state.rpg.bonus||0)+entry.xp;
  }
  if(door.message) entry.message=door.message();
  progress.opened[day]=entry;
  save();
  return true;
}

function adventRiddleContent(id) {
  const riddle=adventRiddles[id], progress=adventProgress();
  if(progress.solved[id]) return '<p role="status">Énigme résolue.</p>';
  const hints=id==='relic'?adventDoors.filter((door,i)=>door.hint&&progress.opened[i+1]).map(door=>door.hint):[];
  if(progress.extra?.[id]) hints.push(riddle.extra);
  return `<p>${esc(riddle.text)}</p>${hints.map(hint=>'<p class="advent-hint">'+esc(hint)+'</p>').join('')}
    ${!progress.extra?.[id]&&artifactAvailable('compass')?artifactButton('compass','Utiliser la Boussole voilée'):''}
    <form class="advent-answer">
      <label for="advent-card-search">Chercher dans la collection</label>
      <input id="advent-card-search" autocomplete="off" type="search">
      <label for="advent-card-choice">Carte proposée</label>
      <select id="advent-card-choice" required></select>
      <button class="artifact-button" type="submit">Désigner cette carte</button>
      <p role="status"></p>
    </form>`;
}

function bindAdventRiddle(dialog,id,draw) {
  const form=dialog.querySelector('.advent-answer');
  if(!form) return;
  const search=form.querySelector('input'), select=form.querySelector('select');
  const filter=()=>{
    const cards=state.cards.filter(c=>norm(c.name+' '+c.ref+' '+c.tcg).includes(norm(search.value)));
    select.innerHTML='<option value="">Choisir une carte</option>'+cards.map(c=>
      `<option value="${esc(c.id)}">${esc([c.name,c.ref,c.tcg,c.lang].filter(Boolean).join(' · '))}</option>`).join('');
  };
  search.oninput=filter;
  filter();
  const compass=dialog.querySelector('[data-artifact-use="compass"]');
  if(compass) compass.onclick=()=>{
    const progress=adventProgress();
    if(progress.extra?.[id]||!spendArtifact('compass')) return;
    progress.extra??={};
    progress.extra[id]=true;
    save();
    animateArtifactUse('compass',compass,()=>{if(dialog.open) draw()});
  };
  form.onsubmit=event=>{
    event.preventDefault();
    if(checkBinderStorage()) return;
    const progress=adventProgress(), riddle=adventRiddles[id];
    if(progress.solved[id]) return;
    const card=state.cards.find(c=>String(c.id)===select.value);
    const name=norm(card?.name).replace(/’/g,"'");
    if(!name||![riddle.answer,riddle.alternate].includes(name)) {
      form.querySelector('[role="status"]').textContent='Le Système reste silencieux. Vous pouvez réessayer.';
      return;
    }
    progress.solved[id]=true;
    if(id==='relic') awardArtifact('ornament','relic');
    else state.rpg.bonus=(state.rpg.bonus||0)+binder33Xp(30);
    save();
    draw();
  };
}

function openAdventCalendar() {
  if(document.querySelector('dialog[open]')) return;
  const dialog=document.createElement('dialog');
  dialog.className='rpg-modal advent-dialog';
  dialog.setAttribute('aria-labelledby','advent-heading');
  let selected=0;
  let renderedDay;
  function draw() {
    renderedDay=artifactDay();
    const progress=adventProgress(), record=progress.opened[selected], door=adventDoors[selected-1];
    const riddle=record&&(door.item==='dormant'?'relic':door.riddle);
    const detail=record?`<section class="advent-content" aria-live="polite">
      <h3>Case ${selected}</h3>
      ${door.item?`<div class="artifact-card-heading">${artifactSvg(door.item,true)}<strong>${artifactDefinitions[door.item].name}</strong></div>`:''}
      ${record.xp?'<p>+'+record.xp+' XP</p>':''}
      ${record.message?'<p>'+esc(record.message)+'</p>':''}
      ${door.hint?'<p>'+esc(door.hint)+'</p>':''}
      ${door.title?'<p>Titre débloqué · '+adventTitle+'</p><button class="artifact-button" type="button" data-advent-title>'+(state.rpg.adventTitleEquipped?'Retirer le titre':'Équiper le titre')+'</button>':''}
      ${riddle?adventRiddleContent(riddle):door.item?'<p>'+esc(artifactEffect(door.item))+'</p>':''}
    </section>`:'';
    dialog.innerHTML=`<div class="advent-header"><h2 id="advent-heading">Calendrier de l’Avent 33/</h2>
      <button type="button" data-advent-close aria-label="Fermer le calendrier">×</button></div>
      <div class="advent-grid">${adventOrder.map(day=>{
        const opened=!!progress.opened[day], available=adventDoorAvailable(day,renderedDay);
        return `<button type="button" data-advent-day="${day}" ${available?'':'disabled'}
          aria-pressed="${selected===day}" aria-label="Case ${day}${opened?', ouverte':available?'':', verrouillée'}"
          class="${opened?'advent-opened':''}">${day}</button>`;
      }).join('')}</div>${detail}`;
    dialog.querySelector('[data-advent-close]').onclick=()=>dialog.close();
    dialog.querySelectorAll('[data-advent-day]').forEach(button=>button.onclick=()=>{
      const day=Number(button.dataset.adventDay);
      if(!progress.opened[day]&&!claimAdventDoor(day)) return;
      selected=day;
      draw();
      dialog.querySelector('[data-advent-day="'+day+'"]').focus({preventScroll:true});
    });
    if(riddle) bindAdventRiddle(dialog,riddle,draw);
    const title=dialog.querySelector('[data-advent-title]');
    if(title) title.onclick=()=>{
      if(checkBinderStorage()) return;
      state.rpg.adventTitleEquipped=!state.rpg.adventTitleEquipped;
      save();
      draw();
      dialog.querySelector('[data-advent-title]').focus();
    };
  }
  draw();
  document.body.append(dialog);
  dialog.showModal();
  const timer=setInterval(()=>{if(renderedDay!==artifactDay()) draw()},1000);
  dialog.addEventListener('close',()=>{clearInterval(timer);dialog.remove();render()},{once:true});
}

function artifactRefreshPlayer() {
  if(page!=='player'||document.hidden||document.querySelector('dialog[open]')) return;
  if($('[data-stat-fold=artifacts]')&&(artifactPlayerDay!==artifactDay()||
    [...document.querySelectorAll('.artifact-recharge')].some(bar=>{
      const progress=Math.min(1,Math.max(0,(Date.now()-Number(bar.dataset.usedAt))/Number(bar.dataset.duration)));
      if(bar.value<1&&progress===1) return true;
      bar.value=progress;
      return false;
    }))) render();
}

let artifactPlayerDay;

function artifactOrigin(id,source) {
  if(artifactOrigins[source]) return artifactOrigins[source];
  if(id==='ornament') return artifactOrigins.relic;
  if(adventDoors.some(door=>door.item===id)) return artifactOrigins.calendar;
  return '';
}

function journalArtifactDiscovery(id,entry) {
  if(!entry.obtainedAt||!artifactDefinitions[id]||state.journal.entries.some(e=>e.kind==='artifact-discovery'&&e.artifactId===id)) return;
  journalAdd('artifact-discovery',{artifactId:id,at:entry.obtainedAt,day:artifactDay(new Date(entry.obtainedAt))});
}

function adventReleaseJournal() {
  if(!state.journal.entries.some(entry=>entry.kind==='advent-release')) journalAdd('advent-release',{day:'2026-11-30'});
  for(const [id,entry] of Object.entries(state.rpg?.artifacts||{})) {
    if((id==='trace'||id==='archive')&&!entry.obtainedAt) entry.obtainedAt='2026-11-30';
    journalArtifactDiscovery(id,entry);
  }
}

function artifactJournalStory(id) {
  return artifactDiscoveryStories[id]||'En ouvrant une porte du calendrier, le Joueur découvrit un objet posé au fond de la case. Quand il le souleva, le Système en inscrivit le nom dans son inventaire.';
}

function registerArtifactAchievements(definitions, checks) {
  const count=()=>Object.keys(state.rpg?.artifacts||{}).length;
  const uses=()=>Object.values(state.rpg?.artifacts||{}).filter(entry=>entry.uses>0).length;
  const entries=[
    [{id:'artifact-first',name:'Premier contact',t:0,goal:1,secret:false,desc:'Découvrir un artefact.'},count],
    [{id:'artifact-use',name:'De la théorie à la pratique',t:1,goal:1,secret:false,desc:'Utiliser un artefact.'},uses],
    [{id:'artifact-variety',name:'Arsenal du Système',t:2,goal:3,secret:false,desc:'Utiliser trois artefacts différents.'},uses],
    [{id:'artifact-echo',name:'L’Écho du sceau',t:3,goal:1,secret:true,flavor:'Un visage derrière le sceau.',desc:'Éveiller la Relique de l’Avent.'},()=>Number(!!state.rpg?.advent?.solved?.relic)],
    [{id:'artifact-return',name:'La Seconde Étincelle',t:4,goal:2,secret:true,flavor:'Une lueur finit par revenir.',desc:'Utiliser deux fois le même artefact rechargeable.'},()=>Math.max(0,...Object.entries(state.rpg?.artifacts||{}).filter(([id])=>artifactDefinitions[id]?.type==='recharge').map(([,entry])=>entry.uses||0))]
  ];
  for(const [definition,check] of entries) {
    definitions.push(definition);
    checks.push(check);
  }
}
