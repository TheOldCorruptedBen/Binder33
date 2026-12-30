(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.B33Chance=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
const phobias=[{"id": "fear0", "name": "Araignées", "hints": ["Des toiles tendues barrent le passage.", "Des fils de soie relient les branches.", "Une petite silhouette à huit pattes disparaît sous les feuilles."]}, {"id": "fear1", "name": "Canards", "hints": ["Des canards occupent la berge.", "Des coins-coins montent derrière les roseaux.", "Des empreintes palmées et des plumes bordent la mare ; un cancanement répond au loin."]}, {"id": "fear2", "name": "Serpents", "hints": ["Un serpent se chauffe au milieu du sentier.", "Une mue serpentine pend à une branche.", "Une trace sinueuse rejoint une peau écailleuse abandonnée."]}, {"id": "fear3", "name": "Hauteurs", "hints": ["Le chemin longe un précipice sans rambarde.", "Une passerelle domine une gorge profonde.", "Sous l'étroite corniche, les cimes des arbres paraissent minuscules."]}, {"id": "fear4", "name": "Espaces étroits", "hints": ["Il faut ramper dans un tunnel très étroit.", "Les parois se resserrent au point de passer de profil.", "Le boyau oblige à retirer son sac pour se faufiler."]}, {"id": "fear5", "name": "Obscurité", "hints": ["Une galerie entièrement noire s'ouvre devant toi.", "Au-delà de l'entrée, aucune lumière ne pénètre.", "Quelques pas suffisent pour que même le contour du sol disparaisse dans le noir."]}, {"id": "fear6", "name": "Abeilles", "hints": ["Un essaim d'abeilles tourne autour du passage.", "Une ruche bourdonne dans un tronc creux.", "Des insectes rayés rentrent par dizaines dans des alvéoles de cire."]}, {"id": "fear7", "name": "Grenouilles", "hints": ["Des grenouilles couvrent les pierres humides.", "Des coassements accompagnent des bonds dans les joncs.", "Au bord de l'eau, de petites silhouettes aux longues pattes sautent en coassant."]}, {"id": "fear8", "name": "Épouvantails", "hints": ["Un épouvantail garde l'entrée du champ.", "Une silhouette de paille porte un vieux chapeau.", "Au milieu des cultures, une veste remplie de paille écarte les bras sur une croix de bois."]}, {"id": "fear9", "name": "Pantins", "hints": ["Des marionnettes pendent à l'entrée d'un ancien théâtre.", "Des poupées de bois articulées se balancent à leurs fils.", "Des visages peints surmontent des membres de bois suspendus à des ficelles."]}];
const events={
 camp:[['Le feu sous les branches','Un bivouac abandonné garde encore quelques braises. Cette halte aide Rono à se détendre.'],['La source claire','Tu remplis ta gourde. Le murmure de la source apaise Rono.'],['La cache du voyageur','Un petit nécessaire de voyage attend sous une pierre plate.']],
 bad:[['Le pont interrompu','Le pont a cédé. Il faut descendre jusqu’au gué pour poursuivre.'],['Les indications du passant','Le voyageur semblait certain de lui. Son raccourci te ramène devant tes propres traces.'],['Les ronces du vallon','Les ronces accrochent le sac de Rono. Le contretemps met ses nerfs à l’épreuve.']],
 calm:[['Le sentier des fougères','Les branches s’écartent et la marche reprend paisiblement.'],['Le vieux jalon','Une borne penchée confirme que des voyageurs sont déjà passés ici.'],['La clairière silencieuse','Tu traverses un cercle de lumière entre les arbres.']],
 choice:[['Le passage incertain','Rono hésite devant des traces qui se croisent. Vous prenez le temps de retrouver vos repères.'],['Le marchand des croisées','Un marchand de passage échange quelques mots avec Rono avant de reprendre sa route.'],['La vieille passerelle','Vous retrouvez une vieille passerelle au bord du sentier. Rono vérifie sa carte avec application.']],
 fragment:[['Les vestiges oubliés','Une lueur traverse la mousse. Tu retrouves un fragment de la trente-troisième.']]
};
function sceneVariant(run,node){
 const group={camp:[0,4,5],calm:[4,6],bad:[1,7],choice:[3,7],fragment:[2,6]}[node.kind]||[0];
 const preferred={'Le feu sous les branches':0,'La source claire':4,'La cache du voyageur':5,'Le pont interrompu':1,'Les indications du passant':7,'Les ronces du vallon':6,'Le sentier des fougères':6,'Le vieux jalon':7,'La clairière silencieuse':4,'Le passage incertain':7,'Le marchand des croisées':3,'La vieille passerelle':1,'Les vestiges oubliés':2};
 const r=rng(run.seed+'|scene|'+node.id),fallback=group[Math.floor(r()*group.length)],index=preferred[node.title]??fallback,night=r()<.5,mirror=r()<.5;
 return {index,night,mirror,path:'mastery-art/sentier-'+index+'-'+(night?'night':'day')+(mirror?'-mirror':'')+'.webp'};
}
function journalEntry(run,h,index){
 if(h.journal)return copy(h.journal);const n=run.definition.nodes.find(n=>n.id===h.id),panic=h.choice==='panic',fragments=run.state.history.slice(0,index+1).filter(x=>x.fragment).length;
 let text=panic?'Rono a reconnu ce qu’il redoutait dans ce passage. Son assurance a vacillé ; nous avons regagné le dernier embranchement. Cette piste est désormais marquée comme refusée.':h.revisit?'Nous avons retrouvé un lieu connu et poursuivi librement notre exploration.':n?.text||'Nous avons poursuivi notre exploration.';
 if(h.fragment)text+=' '+(fragments===run.definition.required?'Le dernier fragment complète enfin notre carte.':'Un fragment supplémentaire rejoint la besace.');
 text+=' '+(h.energy===0?'Rono refuse de poursuivre. Notre expédition s’arrête ici.':h.delta>0?'Cette halte a aidé Rono à retrouver son calme.':h.delta<0?'Son sang-froid a été éprouvé.':'Rono conserve son sang-froid.');
 return {date:'Jour '+String(index+1).padStart(2,'0')+' · Saison des Brumes, an 33',title:h.title,text,cost:0,event:h.delta,net:h.delta,energy:h.energy};
}
function initial(d){return {current:'start',path:['start'],visited:['start'],collected:[],energy:d.initial,fragments:0,pending:null,history:[],met:false,solved:false,failed:false,returnTo:null,refused:[],blocked:[],bonus:[]};}
function neighbours(d,id){return d.edges.flatMap(([a,b])=>a===id?[b]:b===id?[a]:[]);}
function route(d){
 const targets=d.nodes.filter(n=>Number.isInteger(n.fragmentIndex)),bits=new Map(targets.map(n=>[n.id,1<<n.fragmentIndex])),goal=(1<<d.required)-1,q=[{id:'start',mask:0,path:[]}],seen=new Set(['start|0']);
 for(let at=0;at<q.length;at++){const item=q[at];if(item.mask===goal)return item.path;for(const id of neighbours(d,item.id).filter(id=>!d.nodes.find(n=>n.id===id).fear)){const mask=item.mask|(bits.get(id)||0),key=id+'|'+mask;if(!seen.has(key)){seen.add(key);q.push({id,mask,path:[...item.path,id]});}}}return null;
}
function create(level,seed){
 if(!Number.isInteger(level)||level<0||level>3)throw Error('Difficulté inconnue');const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)],required=3+level,stages=required+2,d={required,rows:stages*2+2,nodes:[],edges:[],shortcuts:[],initial:0,cap:0};
 const add=(id,x,row,kind=null)=>{const roll=r();kind=kind||(roll<[.12,.22,.33,.43][level]?'bad':roll<[.43,.44,.47,.51][level]?'camp':roll<.72?'choice':'calm');const ev=pick(events[kind]);const n={id,x,row,kind,title:ev[0],text:ev[1],gain:kind==='camp'?pick(level===0?[2,3,4]:[1,2,3]):kind==='bad'?-pick(level<2?[1,2]:[1,2,3]):0,risk:pick([-2,-1,1,2]),guide:r()<.32};d.nodes.push(n);return n;};
 const edge=(a,b,shortcut=false)=>{if(!d.edges.some(([x,y])=>x===a&&y===b||x===b&&y===a)){d.edges.push([a,b]);if(shortcut)d.shortcuts.push([a,b]);}};
 add('start',50,0,'calm');
 for(let i=1;i<=stages;i++){add('j'+i,48+Math.round(r()*8),i*2,'calm');const side=r()<.5?17:83;add('p'+i,side,i*2-1);edge(i===1?'start':'j'+(i-1),'p'+i);edge('p'+i,'j'+i);}
 for(let i=0;i<required;i++){const j=i+1,side=d.nodes.find(n=>n.id==='p'+j).x<50?84:16;const n=add('f'+i,side,j*2+.35,'fragment');n.fragmentIndex=i;edge('j'+j,n.id);if(i%2===1)edge(n.id,'j'+(j+1),true);}
 for(let i=1;i<=stages;i++){if(i%2===0||level>0){const side=d.nodes.find(n=>n.id==='p'+i).x<50?84:16;const n=add('dead'+i,side,i*2-.25,'calm');n.deadEnd=true;n.title='Le passage fermé';n.text='Les traces s’arrêtent contre la roche. Cette piste est une impasse ; tu peux revenir librement au dernier embranchement.';n.gain=0;edge('j'+i,n.id);}}
 for(let i=1;i<stages;i+=2)edge('j'+i,'j'+(i+1),true);
 // The tail is a loop back into the explored network, never a compulsory finish.
 edge('j'+stages,'j'+Math.max(1,stages-2),true);
 d.observations={};for(const n of d.nodes)for(const to of neighbours(d,n.id)){const shortcut=d.shortcuts.some(([a,b])=>a===n.id&&b===to||b===n.id&&a===to);const target=d.nodes.find(x=>x.id===to);d.observations[n.id+'|'+to]=shortcut?'Une ancienne liaison rejoint un autre versant.':target.deadEnd?'Le sentier se resserre contre un relief rocheux.':target.kind==='bad'?'Le terrain semble instable et encombré.':target.kind==='fragment'?'Des pierres taillées affleurent sous la mousse.':target.kind==='camp'?'Un endroit abrité se dessine entre les arbres.':target.kind==='choice'?'Des traces de passage se croisent plus loin.':pick(['Des pierres taillées affleurent sous la mousse.','Un endroit abrité se dessine entre les arbres.','Des traces de passage se croisent plus loin.','Une ouverture se dessine sous les branches.']);}
 // The original interwoven network remains safe. Optional fear branches never gate a fragment.
 d.phobias=[...phobias];for(let i=d.phobias.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[d.phobias[i],d.phobias[j]]=[d.phobias[j],d.phobias[i]];}d.phobias=d.phobias.slice(0,level+1);
 for(let i=0;i<stages;i++){
  const active=i%3!==2,theme=active?pick(d.phobias):pick(phobias.filter(x=>!d.phobias.some(y=>y.id===x.id)));
  const n=add('fear'+i,i%2?26:74,i*2+1.55,'calm');n.theme=theme.id;n.fear=active?theme.id:null;n.title=active?'Le passage refusé':'Le détour tranquille';n.text=active?'Rono se fige devant le passage. Il exige un repli vers le dernier embranchement.':'La piste rejoint une petite clairière. Rono observe les lieux, puis reprend sa marche avec assurance.';n.gain=0;
  edge('j'+(i+1),n.id);const hint=theme.hints[Math.min(level,2)];d.observations['j'+(i+1)+'|'+n.id]=hint;d.observations[n.id+'|j'+(i+1)]='Le chemin rejoint notre dernier embranchement.';
 }
 d.initial=4-level;d.cap=d.initial;
 for(const n of d.nodes){n.gain=n.kind==='camp'?1:n.kind==='bad'?-1:n.kind==='choice'?pick([-1,0,1]):0;}
 if(!route(d))throw Error('Réseau sans itinéraire sûr');
 return {schema:3,kind:'chance',level,seed:String(seed),counted:false,revision:0,definition:d,state:initial(d)};
}
function frontier(p){return neighbours(p.definition,p.state.current).map(id=>p.definition.nodes.find(n=>n.id===id));}
function cost(){return 0;}
function available(p){return !p.state.pending&&!p.state.failed;}
function edgeKey(a,b){return [a,b].sort().join('|');}
function isBlocked(p,id){return (p.state.blocked||[]).includes(edgeKey(p.state.current,id));}
function settle(p,n,revisit=false){
 const s=p.state,d=p.definition,before=s.energy,old=[...s.bonus],gain=revisit?0:n.fear?-1:n.gain;
 if(gain<0){const loss=n.fear?Math.min(-gain,s.energy):Math.min(-gain,Math.max(0,s.energy-1));for(let i=0;i<loss;i++){if(s.bonus.length)s.bonus.shift();s.energy--;}}
 else if(gain>0){for(let i=0;i<gain;i++){s.energy++;if(s.energy>d.cap)s.bonus.push({left:[4,3,2,2][p.level]});}}
 const event=s.energy-before;let expired=0;
 s.bonus=s.bonus.filter(point=>{if(old.includes(point))point.left--;if(point.left<=0){expired++;return false;}return true;});s.energy-=expired;
 s.lastResult={event,expired,energy:s.energy};
 s.history.push({id:n.id,title:revisit?'Retour · '+n.title:n.title,delta:event,cost:0,energy:s.energy,expired,choice:n.fear?'panic':null,fragment:!revisit&&n.kind==='fragment',revisit});
}
function act(run,action){
 if(!run||!action||run.state.solved||run.state.failed)return null;const p=copy(run),s=p.state,d=p.definition;s.bonus??=[];s.blocked??=[];
 if(action.type==='greet'){if(s.met)return null;s.met=true;}
 else if(action.type==='toggleBlock'){if(s.pending||!frontier(p).some(n=>n.id===action.id)||s.refused.includes(action.id))return null;const key=edgeKey(s.current,action.id);s.blocked=s.blocked.includes(key)?s.blocked.filter(k=>k!==key):[...s.blocked,key];}
 else if(action.type==='travel'){
  const n=frontier(p).find(n=>n.id===action.id),price=cost(p,action.id);if(s.pending||!s.met||!n||isBlocked(p,n.id)||s.refused.includes(n.id))return null;
  const from=s.current;s.pendingFrom=from;s.energy-=price;s.current=n.id;s.path.push(n.id);s.returnTo=neighbours(d,n.id).length===1?from:null;
  if(s.visited.includes(n.id)){settle(p,n,true);s.failed=!available(p);}else{s.pending=n.id;s.pendingCost=price;if(neighbours(d,n.id).length===1)s.returnTo=from;}
 }else if(action.type==='resolve'){
  if(!s.pending)return null;const n=d.nodes.find(n=>n.id===s.pending);
  settle(p,n);
  if(n.fear){s.refused.push(n.id);s.current=s.pendingFrom;s.path.push(s.current);}
  else {s.visited.push(n.id);if(n.kind==='fragment'&&!s.collected.includes(n.fragmentIndex)){s.collected.push(n.fragmentIndex);s.fragments=s.collected.length;}}
  s.pending=null;delete s.pendingCost;delete s.pendingFrom;s.solved=s.fragments===d.required;s.failed=!s.solved&&s.energy===0;

 }else return null;p.revision++;return p;
}
function reset(p){const n=copy(p);n.state=initial(n.definition);n.revision++;return n;}
function migrateStore(store){if(store.sentiersRevision===3)return false;store.games??={};store.games.chance={wins:[0,0,0,0],best:0,current:null};store.sentiersRevision=3;return true;}
return {edgeKey,isBlocked,phobias,create,act,reset,frontier,events,sceneVariant,journalEntry,route,cost,neighbours,migrateStore};
});
