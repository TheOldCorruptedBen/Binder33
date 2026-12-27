(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.B33Mastery=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const kinds=['agility','perception','intelligence','charisma','chance'];
 const clone=v=>JSON.parse(JSON.stringify(v));
 function random(seed){let n=2166136261;for(const c of String(seed))n=(Math.imul(n,16777619)^c.charCodeAt(0))>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
 function shuffled(list,rng){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 const titles={agility:'Les Trois Comptoirs',perception:'Les Archives voilées',intelligence:'Le Dossier fragmenté',charisma:'La Table des compagnons',chance:'Les Sentiers du hasard'};
 const resource={agility:'jetons',perception:'charges de lanterne',intelligence:'sceaux d’accès',charisma:'marques de confiance',chance:'éclats de boussole'};
 const people=[{id:'lys',name:'Lys',role:'Cartographe'},{id:'bram',name:'Bram',role:'Artisan'},{id:'eloi',name:'Éloi',role:'Voyageur'}];
 const motifNames=['Feuille','Vague','Flamme','Montagne','Lune','Spirale'];
 const shapeNames=['Losange','Étoile','Cercle','Croix'];
 const places=[['Camp de départ',50,89],['Clairière des racines',41,62],['Vieux relais',72,66],['Cache moussue',21,36],['Ruines du gué',76,34],['Source tranquille',48,24],['Tertre aux fleurs',8,60],['Pont de pierre',93,54],['Tour oubliée',13,12],['Passage oublié',52,5]];
 const edges=[[0,1],[0,2],[1,3],[1,5],[1,6],[2,4],[2,7],[3,8],[5,9],[4,9]];
 function route(to){const q=[[0]],seen=new Set([0]);while(q.length){const p=q.shift(),last=p.at(-1);if(last===to)return p;for(const [a,b] of edges){const n=a===last?b:b===last?a:null;if(n!==null&&n!==9&&!seen.has(n)){seen.add(n);q.push([...p,n]);}}}return [];}
 function definition(kind,rank,seed,rulesVersion=2){
  if(!kinds.includes(kind)||!Number.isInteger(rank)||rank<1||rank>5)throw Error('Épreuve inconnue.');
  const rng=random(seed),d={kind,rank,title:titles[kind],resource:resource[kind]};
  if(kind==='agility'){
   const offer=(id,person,label,give,take)=>({id,person,label,give,take});
   d.offers=[offer('shard','orin','3 jetons → 1 Éclat',{coin:30},{shard:1}),offer('seal','mira','1 Éclat → 1 Sceau',{shard:1},{seal:1}),offer('charm','orin','1 jeton → 1 Breloque',{coin:10},{charm:1}),offer('refund','mira','1 Éclat → 2 jetons',{shard:1},{coin:20})];
   d.solution=['shard','seal'];let goal={seal:1,coin:20};
   if(rank>=2){d.offers.push(offer('case','mira','2 jetons → 1 Écrin',{coin:20},{case:1}));d.solution.push('case');goal={seal:1,case:1,coin:10};}
   if(rank>=3){d.offers.push(offer('key','orin','1 Écrin + 1 jeton → 1 Clé',{case:1,coin:10},{key:1}));d.solution.push('key');goal={seal:1,key:1,coin:20};}
   if(rank>=4){d.offers.push(offer('ribbon','mira','1 jeton → 1 Ruban',{coin:10},{ribbon:1}),offer('bound','mira','1 Sceau + 1 Ruban → 1 Sceau lié',{seal:1,ribbon:1},{bound:1}));d.solution.push('ribbon','bound');goal={bound:1,key:1,coin:20};}
   if(rank>=5){d.offers.push(offer('ink','orin','2 jetons → 1 Encre',{coin:20},{ink:1}),offer('contract','nox','1 Encre + 1 Sceau lié → 1 Contrat',{ink:1,bound:1},{contract:1}));d.solution.push('ink','contract');goal={contract:1,key:1,coin:20};}
   d.offers.push(offer('goal','nox',rank===1?'1 Sceau + 2 jetons → Carte #33':rank===2?'1 Sceau + 1 Écrin + 1 jeton → Carte #33':rank===3?'1 Sceau + 1 Clé + 2 jetons → Carte #33':rank===4?'1 Sceau lié + 1 Clé + 2 jetons → Carte #33':'1 Contrat + 1 Clé + 2 jetons → Carte #33',goal,{goal:1}));d.solution.push('goal');d.cap=[0,60,70,90,100,120][rank];
   if(rulesVersion>=2){
    if(rank===2){
     d.offers.push(offer('charm-case','mira','1 Breloque + 1 jeton → 1 Écrin',{charm:1,coin:10},{case:1}));
     d.solution=d.solution.flatMap(id=>id==='case'?['charm','charm-case']:[id]);
    }
    if(rank===4){
     const binding=d.offers.find(o=>o.id==='bound');binding.give={seal:1,charm:1};binding.label='1 Sceau + 1 Breloque → 1 Sceau lié';
     d.solution=d.solution.map(id=>id==='ribbon'?'charm':id);
    }
    if(rank===5){
     d.offers.push(offer('charm-ink','orin','1 Breloque + 1 jeton → 1 Encre',{charm:1,coin:10},{ink:1}));
     d.solution=d.solution.flatMap(id=>id==='ink'?['charm','charm-ink']:[id]);
    }
   }
   d.initial={inventory:{coin:0},used:[],log:[]};
  }
  if(kind==='perception'){
   const count=Math.min(6,rank+2),order=shuffled(motifNames,rng);d.required=rank<=2?2:rank<=4?3:4;d.drawers=order.slice(0,count).map((name,i)=>({id:String(i),name}));d.targetDrawer=Math.floor(rng()*count);d.targetIndex=Math.floor(rng()*3);
   d.cards=d.drawers.flatMap((drawer,i)=>Array.from({length:3},(_,j)=>({id:i+'-'+j,drawer:drawer.id,name:'Pièce '+String.fromCharCode(65+i*3+j),features:[(i+j)%4,1+j,(i*2+j)%4,(i+j*2)%4]})));
   d.target=d.cards[d.targetDrawer*3+d.targetIndex];d.cap=[0,70,80,100,110,120][rank];d.initial={opened:[],revealed:{},compare:[],selected:'',failed:false,log:[]};
  }
  if(kind==='intelligence'){
   const count=rank+2,names=shuffled(['La Lanterne','L’Ancre','La Boussole','Le Joyau','Le Livre','Le Voyageur','Le Reflet'],rng).slice(0,count),marks=shuffled(['Feuille','Vague','Flamme','Montagne','Lune','Spirale','Étoile'],rng).slice(0,count),stops=shuffled(['l’Atelier','le Relais','le Belvédère','le Jardin','la Porte','le Moulin','la Tour'],rng).slice(0,count);d.targetIndex=Math.floor(rng()*count);d.names=names;d.stops=stops;d.marks=marks;
   const manifestOmit=rank>=4?2:1,routeOmit=rank>=3?2:1;
   d.documents=[{id:'manifest',title:'Registre du départ',text:names.slice(0,count-manifestOmit).map((n,i)=>'La pièce « '+n+' » voyageait sous le signe '+marks[i]+'.').join('\n')+'\nChaque pièce porte un signe différent. Les pièces embarquées sont : '+names.join(', ')+'. Les signes sont : '+marks.join(', ')+'.'},
    {id:'route',title:'Lettre du comptoir',text:marks.slice(routeOmit).map((m,j)=>'Le colis '+m+' est passé par '+stops[j+routeOmit]+'.').join('\n')+'\nUn seul colis par comptoir. Comptoirs visités : '+stops.join(', ')+'.'},
    {id:'status',title:'Déposition du convoyeur',text:'Les colis arrivés sont : '+marks.filter((_,i)=>i!==d.targetIndex).join(', ')+'.\nUn seul colis n’est jamais arrivé. Son dernier passage est celui noté dans la lettre du comptoir.'}];
   if(rank>=3)d.documents.push({id:'annex',title:'Annexe des passages',text:'Le colis '+marks[0]+' était au dernier contrôle à '+stops[0]+'. Les autres passages suivent les indications de la lettre.'});
   if(rank>=4)d.documents.push({id:'witness',title:'Témoignage de l’emballeur',text:'Je me souviens de « '+names[count-2]+' » : le signe '+marks[count-2]+' figurait sur sa caisse. Je n’ai pas emballé la dernière pièce.'});
   d.required=d.documents.map(x=>x.id);d.documents.push({id:'supply',title:'Note d’intendance',text:'Les caisses étaient en bon état au départ. Le convoi transportait '+count+' pièces différentes. Aucun échange de signe n’a été enregistré.'});d.cap=(d.required.length+1)*10;
   d.initial={opened:[],hypothesis:{card:'',stop:'',proof:''},notes:'',links:[],failed:false,log:[]};
  }
  if(kind==='charisma'){
   d.people=people;d.steps=[{type:'promise',from:'lys',to:'bram',clue:'Lys peut guider Éloi, mais attend d’abord une promesse de protection de la part de Bram.'},
    {type:'introduce',from:'lys',to:'eloi',clue:'Éloi attend de rencontrer Lys pour retrouver son chemin. Il partagera ensuite son tissu.'},
    {type:'introduce',from:'eloi',to:'bram',clue:'Bram peut fabriquer un étui. Il doit rencontrer Éloi pour obtenir le tissu.'}];
   if(rank>=2)d.steps.push({type:'promise',from:'eloi',to:'lys',clue:'Éloi demande maintenant à Lys une promesse : revenir l’aider si le sentier se divise.'});
   if(rank>=3)d.steps.push({type:'service',from:'bram',to:'eloi',clue:'Bram a reçu le tissu. Il demande à Éloi le service de tenir l’étui pendant l’assemblage.'});
   if(rank>=4)d.steps.push({type:'promise',from:'bram',to:'lys',clue:'Bram souhaite que Lys promette de garder les archives à l’abri pendant le transport.'});
   if(rank>=5)d.steps.push({type:'service',from:'eloi',to:'lys',clue:'Éloi doit demander à Lys un dernier service : inscrire le chemin de retour sur la carte commune.'});
   d.steps.push({type:'introduce',from:'bram',to:'lys',clue:'L’étui est prêt. Bram et Lys doivent enfin se rencontrer pour conclure leur entraide.'});d.cap=(d.steps.length+1)*10;d.initial={heard:[],step:0,selected:'lys',from:'lys',to:'bram',log:[]};
  }
  if(kind==='chance'){
   let targets;for(let i=0;i<30;i++){const a=shuffled([3,4,5,6,7,8],rng).slice(0,3);if(new Set(a.flatMap(route)).size-1<=5){targets=a;break;}}
   d.targets=targets||[3,5,6];d.needed=[...new Set(d.targets.flatMap(route))].filter(x=>x!==0).sort((a,b)=>route(a).length-route(b).length);d.inspect=d.targets.slice(0,Math.max(0,rank-2));d.cap=(d.needed.length+d.inspect.length+1)*10;d.places=places.map(([name,x,y],id)=>({id,name,x,y}));d.edges=edges;
   const hints={3:'Un reflet attend entre les racines d’un abri moussu.',4:'Un vieux passage d’eau garde des pierres gravées.',5:'Une eau immobile protège un éclat de lumière.',6:'Des fleurs poussent au-dessus d’une petite butte.',7:'Des arches de pierre franchissent un courant.',8:'Une construction isolée domine les cimes.'};d.hints=d.targets.map(id=>hints[id]);d.initial={opened:[0],current:0,inspected:[],fragments:[],log:[]};
  }
  return d;
 }
 function create(kind,rank,seed){const d=definition(kind,rank,seed);return {schema:1,rulesVersion:2,kind,rank,seed:String(seed),capUnits:d.cap,earnedUnits:0,spentUnits:0,credited:[],attempt:0,revision:0,solved:false,state:clone(d.initial)};}
 function balance(e){return e.kind==='agility'?(e.state.inventory.coin||0):e.earnedUnits-e.spentUnits;}
 function credit(episode,id,units){if(!episode||!Number.isInteger(units)||units<=0||episode.credited.some(x=>x.id===String(id)))return null;const e=clone(episode),accepted=Math.min(units,e.capUnits-e.earnedUnits);if(accepted<=0)return null;e.earnedUnits+=accepted;e.credited.push({id:String(id),units:accepted});if(e.kind==='agility')e.state.inventory.coin=(e.state.inventory.coin||0)+accepted;e.revision++;return e;}
 function merchantKnown(e,person){
  if(e?.kind!=='agility'||!['orin','mira','nox'].includes(person))return false;
  if(e.encounters?.includes(person))return true;
  const d=definition(e.kind,e.rank,e.seed,e.rulesVersion??1);
  return d.offers.some(o=>o.person===person&&e.state.used.includes(o.id));
 }
 function merchantAvailable(e,person){return e?.kind==='agility'&&['orin','mira','nox'].includes(person)&&(person!=='nox'||e.earnedUnits>=30||merchantKnown(e,person));}
 function reset(episode){const e=clone(episode),d=definition(e.kind,e.rank,e.seed,e.rulesVersion??1);if(e.kind==='agility'){const known=['orin','mira','nox'].filter(p=>merchantKnown(e,p));if(known.length)e.encounters=known;}e.state=clone(d.initial);e.spentUnits=0;e.solved=false;e.attempt++;e.revision++;if(e.kind==='agility')e.state.inventory.coin=e.earnedUnits;return e;}
 function afford(e,offer){return !e.state.used.includes(offer.id)&&Object.entries(offer.give).every(([k,n])=>(e.state.inventory[k]||0)>=n);}
 function frontier(e,d){return d.places.filter(p=>p.id!==9&&!e.state.opened.includes(p.id)&&d.edges.some(([a,b])=>a===p.id&&e.state.opened.includes(b)||b===p.id&&e.state.opened.includes(a)));}
 function act(episode,action){
  if(!episode||episode.solved||!action||typeof action.type!=='string')return null;
  const e=clone(episode),d=definition(e.kind,e.rank,e.seed,e.rulesVersion??1),s=e.state;let valid=false;
  const pay=(n=10)=>{if(balance(e)<n)return false;e.spentUnits+=n;return true;};
  const log=text=>{s.log??=[];s.log.push(text);s.log=s.log.slice(-12);};
  if(s.failed)return null;
  if(e.kind==='agility'&&action.type==='greet'&&merchantAvailable(e,action.person)&&!e.encounters?.includes(action.person)){
   e.encounters=[...(e.encounters||[]),action.person];valid=true;
  }
  if(e.kind==='agility'&&action.type==='trade'){
   const o=d.offers.find(x=>x.id===action.id);if(!o||!afford(e,o))return null;
   for(const [k,n] of Object.entries(o.give))s.inventory[k]=(s.inventory[k]||0)-n;
   for(const [k,n] of Object.entries(o.take))s.inventory[k]=(s.inventory[k]||0)+n;
   s.used.push(o.id);log(o.label);e.solved=!!s.inventory.goal;valid=true;
  }
  if(e.kind==='perception'){
   if(action.type==='drawer'&&d.drawers.some(x=>x.id===action.id)&&!s.opened.includes(action.id)&&pay()){s.opened.push(action.id);log('Tiroir '+(Number(action.id)+1)+' exploré.');valid=true;}
   if(action.type==='reveal'){
    const c=d.cards.find(x=>x.id===action.id),count=s.revealed[action.id]||0;
    if(c&&s.opened.includes(c.drawer)&&count<d.required&&pay()){s.revealed[c.id]=count+1;log(c.name+' : un détail révélé.');valid=true;}
   }
   if(action.type==='select'&&d.cards.some(c=>c.id===action.id&&s.opened.includes(c.drawer))){s.selected=action.id;valid=true;}
   if(action.type==='compare'&&d.cards.some(c=>c.id===action.id&&s.opened.includes(c.drawer))){s.compare=s.compare.includes(action.id)?s.compare.filter(id=>id!==action.id):[...s.compare.slice(-1),action.id];valid=true;}
   if(action.type==='finish'&&s.selected&&(s.revealed[s.selected]||0)>=d.required){e.solved=s.selected===d.target.id;s.failed=!e.solved;valid=true;log(e.solved?'La pièce a retrouvé sa place.':'Cette pièce ne correspond pas au fragment. Tu peux recommencer.');}
  }
  if(e.kind==='intelligence'){
   if(action.type==='document'&&d.documents.some(x=>x.id===action.id)&&!s.opened.includes(action.id)&&pay()){s.opened.push(action.id);valid=true;}
   if(action.type==='hypothesis'){
    const choices={card:d.names,stop:d.stops,proof:d.documents.filter(x=>s.opened.includes(x.id)).map(x=>x.id)};
    if(choices[action.field]?.includes(action.value)||choices[action.field]&&action.value===''){s.hypothesis[action.field]=action.value;valid=true;}
   }
   if(action.type==='note'&&typeof action.value==='string'){s.notes=action.value.slice(0,1500);valid=true;}
   if(action.type==='link'&&s.opened.includes(action.from)&&s.opened.includes(action.to)&&action.from!==action.to){const key=[action.from,action.to].sort().join(':');s.links=s.links.includes(key)?s.links.filter(x=>x!==key):[...s.links,key];valid=true;}
   if(action.type==='finish'&&d.required.every(id=>s.opened.includes(id))&&s.hypothesis.card&&s.hypothesis.stop&&s.hypothesis.proof){e.solved=s.hypothesis.card===d.names[d.targetIndex]&&s.hypothesis.stop===d.stops[d.targetIndex]&&s.hypothesis.proof==='status';s.failed=!e.solved;valid=true;log(e.solved?'Les documents racontent enfin la même histoire.':'Cette conclusion ne résout pas toutes les contradictions. Tu peux recommencer.');}
  }
  if(e.kind==='charisma'){
   if(action.type==='listen'&&people.some(p=>p.id===action.id)){if(!s.heard.includes(action.id))s.heard.push(action.id);s.selected=action.id;s.from=action.id;valid=true;}
   if(action.type==='proposal'&&['promise','introduce','service'].includes(action.choice)&&s.heard.includes(action.from)&&s.heard.includes(action.to)&&action.from!==action.to&&s.step<d.steps.length&&pay()){
    const step=d.steps[s.step];if(step.type===action.choice&&step.from===action.from&&step.to===action.to){s.step++;log('Un engagement a rapproché les voyageurs.');}else log('Ils ne comprennent pas encore ce que cette démarche leur apporterait. Écoute leurs attentes.');valid=true;
   }
   if(action.type==='finish'&&s.step===d.steps.length){e.solved=true;valid=true;log('Les trois voyageurs ont trouvé leur accord.');}
  }
  if(e.kind==='chance'){
   if(action.type==='explore'&&frontier(e,d).some(p=>p.id===action.id)&&pay()){
    s.opened.push(action.id);s.current=action.id;log(d.places[action.id].name+' découvert.');
    if(d.targets.includes(action.id)&&!d.inspect.includes(action.id)){s.fragments.push(action.id);log('Un fragment a été retrouvé.');}valid=true;
   }
   if(action.type==='move'&&s.opened.includes(action.id)){s.current=action.id;valid=true;}
   if(action.type==='inspect'&&s.opened.includes(action.id)&&action.id!==0&&!s.inspected.includes(action.id)&&pay()){
    s.inspected.push(action.id);if(d.targets.includes(action.id)&&!s.fragments.includes(action.id)){s.fragments.push(action.id);log('Un fragment caché a été retrouvé.');}else log('Ce lieu ne cache rien de plus.');valid=true;
   }
   if(action.type==='finish'&&s.fragments.length===3){e.solved=true;valid=true;log('Le passage oublié s’ouvre sur la trente-troisième.');}
  }
  if(!valid)return null;e.revision++;return e;
 }
 return {kinds,titles,resource,people,motifNames,shapeNames,definition,create,balance,credit,reset,afford,frontier,merchantKnown,merchantAvailable,act};
});
