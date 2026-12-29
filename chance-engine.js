(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.B33Chance=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
const events={
 camp:[['Le feu sous les branches','Un bivouac abandonné garde encore quelques braises. Le repos te rend des forces.'],['La source claire','Tu remplis ta gourde et reprends tes repères près d’une eau tranquille.'],['La cache du voyageur','Un petit nécessaire de voyage attend sous une pierre plate.']],
 bad:[['Le pont interrompu','Le pont a cédé. Il faut descendre jusqu’au gué pour poursuivre.'],['Les indications du passant','Le voyageur semblait certain de lui. Son raccourci te ramène devant tes propres traces.'],['Les ronces du vallon','Le passage se resserre. Dégager ton équipement te coûte de précieuses forces.']],
 calm:[['Le sentier des fougères','Les branches s’écartent et la marche reprend paisiblement.'],['Le vieux jalon','Une borne penchée confirme que des voyageurs sont déjà passés ici.'],['La clairière silencieuse','Tu traverses un cercle de lumière entre les arbres.']],
 choice:[['Le passage incertain','Un détour paraît stable. Une traverse plus courte s’enfonce dans la brume.'],['Le marchand des croisées','Un marchand propose de porter ton sac pendant que tu franchis un passage glissant.'],['La vieille passerelle','La passerelle tient peut-être encore. Le chemin des berges semble plus sûr.']],
 fragment:[['Les vestiges oubliés','Une lueur traverse la mousse. Tu retrouves un fragment de la trente-troisième.']]
};
function sceneVariant(run,node){
 const group={camp:[0,4,5],calm:[4,6],bad:[1,7],choice:[3,7],fragment:[2,6]}[node.kind]||[0];
 const preferred={'Le feu sous les branches':0,'La source claire':4,'La cache du voyageur':5,'Le pont interrompu':1,'Les indications du passant':7,'Les ronces du vallon':6,'Le sentier des fougères':6,'Le vieux jalon':7,'La clairière silencieuse':4,'Le passage incertain':7,'Le marchand des croisées':3,'La vieille passerelle':1,'Les vestiges oubliés':2};
 const r=rng(run.seed+'|scene|'+node.id),fallback=group[Math.floor(r()*group.length)],index=preferred[node.title]??fallback,night=r()<.5,mirror=r()<.5;
 return {index,night,mirror,path:'mastery-art/sentier-'+index+'-'+(night?'night':'day')+(mirror?'-mirror':'')+'.webp'};
}
function journalEntry(run,h,index){
 if(h.journal)return copy(h.journal);
 const node=run.definition.nodes.find(n=>n.id===h.id),r=rng(run.seed+'|journal|'+h.id),pick=a=>a[Math.floor(r()*a.length)],energy=h.energy??(run.definition.initial+run.state.history.slice(0,index+1).reduce((n,x)=>n+x.delta-(x.cost??1),0)),fragments=run.state.history.slice(0,index+1).filter(x=>x.fragment).length;
 const scene=node?sceneVariant(run,node):{night:false};
 let text=scene.night?pick(['Nous avons poursuivi sous une lune pâle.','La nuit a gagné les sentiers ; nos lanternes dessinaient la suite du chemin.']):pick(['Nous avons repris la marche sous les branches.','Le jour filtrait entre les arbres quand nous avons atteint cette étape.']);
 text+=' '+(h.revisit?'Nous avons retrouvé un lieu déjà connu. Les rencontres précédentes restent derrière nous.':node?.text||'Cette étape a laissé sa trace dans notre voyage.');
 if(h.choice==='risk')text+=' Nous avons tenté la traverse incertaine.';else if(h.choice==='safe')text+=' Nous avons choisi le passage sûr.';
 if(h.fragment)text+=' '+(fragments===(run.definition.required||3)?'Le dernier fragment complète enfin notre carte.':fragments===1?'Nous tenons notre premier fragment.':fragments+' fragments sont maintenant à l’abri dans la besace.');
 text+=' '+(fragments===(run.definition.required||3)?'Nous avons atteint notre but ; les provisions restantes n’ont plus à décider de la suite.':energy===0?'La réserve est vide ; il faudra reprendre ce voyage autrement.':energy<=2?'Nos dernières forces rendent chaque prochain choix précieux.':h.delta>0?'Cette halte nous laisse de quoi poursuivre avec plus de confiance.':h.delta<0?'Le contretemps a entamé nos forces, mais le carnet garde désormais la trace du détour.':'Nous avons conservé nos forces après cette rencontre.');
 if(node?.guide)text+=' '+pick(['Rono considère cette étape comme une confirmation éclatante de ses indications.','Notre guide a replié sa carte avec une assurance que le paysage peine encore à justifier.']);
 return {date:'Jour '+String(index+1).padStart(2,'0')+' · Saison des Brumes, an 33',title:h.title,text,cost:-(h.cost??1),event:h.delta,net:h.delta-(h.cost??1),energy};
}
function initial(d){return {current:'start',path:['start'],visited:['start'],collected:[],energy:d.initial,fragments:0,pending:null,history:[],met:false,solved:false,failed:false,returnTo:null};}
function neighbours(d,id){return d.edges.flatMap(([a,b])=>a===id?[b]:b===id?[a]:[]);}
function route(d){
 const targets=d.nodes.filter(n=>Number.isInteger(n.fragmentIndex)),bits=new Map(targets.map(n=>[n.id,1<<n.fragmentIndex])),goal=(1<<d.required)-1,q=[{id:'start',mask:0,path:[]}],seen=new Set(['start|0']);
 for(let at=0;at<q.length;at++){const item=q[at];if(item.mask===goal)return item.path;for(const id of neighbours(d,item.id)){const mask=item.mask|(bits.get(id)||0),key=id+'|'+mask;if(!seen.has(key)){seen.add(key);q.push({id,mask,path:[...item.path,id]});}}}return null;
}
function create(level,seed){
 if(!Number.isInteger(level)||level<0||level>3)throw Error('Difficulté inconnue');const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)],required=3+level,stages=required+2,d={required,rows:stages*2+2,nodes:[],edges:[],shortcuts:[],initial:0,cap:0};
 const add=(id,x,row,kind=null)=>{const roll=r();kind=kind||(roll<[.12,.22,.33,.43][level]?'bad':roll<[.43,.44,.47,.51][level]?'camp':roll<.72?'choice':'calm');const ev=pick(events[kind]);const n={id,x,row,kind,title:ev[0],text:ev[1],gain:kind==='camp'?pick(level===0?[2,3,4]:[1,2,3]):kind==='bad'?-pick(level<2?[1,2]:[1,2,3]):0,risk:pick([-2,-1,1,2]),guide:r()<.32};d.nodes.push(n);return n;};
 const edge=(a,b,shortcut=false)=>{if(!d.edges.some(([x,y])=>x===a&&y===b||x===b&&y===a)){d.edges.push([a,b]);if(shortcut)d.shortcuts.push([a,b]);}};
 add('start',50,0,'calm');
 for(let i=1;i<=stages;i++){add('j'+i,48+Math.round(r()*8),i*2,'calm');const side=r()<.5?17:83;add('p'+i,side,i*2-1);edge(i===1?'start':'j'+(i-1),'p'+i);edge('p'+i,'j'+i);}
 for(let i=0;i<required;i++){const j=i+1,side=d.nodes.find(n=>n.id==='p'+j).x<50?84:16;const n=add('f'+i,side,j*2+.35,'fragment');n.fragmentIndex=i;edge('j'+j,n.id);if(i%2===1)edge(n.id,'j'+(j+1),true);}
 for(let i=1;i<=stages;i++){if(i%2===0||level>0){const side=d.nodes.find(n=>n.id==='p'+i).x<50?84:16;const n=add('dead'+i,side,i*2-.25,'calm');n.deadEnd=true;n.title='Le passage fermé';n.text='Les traces s’arrêtent contre la roche. Cette piste est une impasse ; le retour au dernier embranchement est gratuit.';n.gain=0;edge('j'+i,n.id);}}
 for(let i=1;i<stages;i+=2)edge('j'+i,'j'+(i+1),true);
 // The tail is a loop back into the explored network, never a compulsory finish.
 edge('j'+stages,'j'+Math.max(1,stages-2),true);
 d.observations={};for(const n of d.nodes)for(const to of neighbours(d,n.id)){const shortcut=d.shortcuts.some(([a,b])=>a===n.id&&b===to||b===n.id&&a===to);const target=d.nodes.find(x=>x.id===to);d.observations[n.id+'|'+to]=shortcut?'Une ancienne liaison rejoint un autre versant.':target.deadEnd?'Le sentier se resserre contre un relief rocheux.':target.kind==='bad'?'Le terrain semble instable et encombré.':target.kind==='fragment'?'Des pierres taillées affleurent sous la mousse.':target.kind==='camp'?'Un endroit abrité se dessine entre les arbres.':target.kind==='choice'?'Des traces de passage se croisent plus loin.':pick(['Des pierres taillées affleurent sous la mousse.','Un endroit abrité se dessine entre les arbres.','Des traces de passage se croisent plus loin.','Une ouverture se dessine sous les branches.']);}
 const walk=route(d);if(!walk)throw Error('Réseau sans solution');
 const simulate=budget=>{let energy=budget,at='start';const visited=new Set(['start']);for(const id of walk){const from=d.nodes.find(n=>n.id===at),n=d.nodes.find(n=>n.id===id);const cost=at!=='start'&&neighbours(d,at).length===1?0:1;if(energy<cost)return false;energy-=cost;if(!visited.has(id)){energy=Math.min(budget+4,Math.max(0,energy+(n.kind==='choice'?0:n.gain)));visited.add(id);}if(energy===0&&id!==walk.at(-1))return false;at=id;}return true;};
 let budget=[7,8,9,10][level];while(!simulate(budget))budget++;d.initial=budget+[5,3,1,0][level];d.cap=d.initial+4;
 return {schema:2,kind:'chance',level,seed:String(seed),counted:false,revision:0,definition:d,state:initial(d)};
}
function frontier(p){return neighbours(p.definition,p.state.current).map(id=>p.definition.nodes.find(n=>n.id===id));}
function cost(p,id){return p.state.returnTo===id?0:1;}
function available(p){return !p.state.pending&&frontier(p).some(n=>cost(p,n.id)<=p.state.energy);}
function logMove(p,n,cost,delta,revisit,choice){const s=p.state;const h={id:n.id,title:revisit?'Retour · '+n.title:n.title,delta,cost,energy:s.energy,choice:choice||null,fragment:!revisit&&n.kind==='fragment',revisit};s.history.push(h);h.journal=journalEntry(p,h,s.history.length-1);}
function act(run,action){
 if(!run||!action||run.state.solved||run.state.failed)return null;const p=copy(run),s=p.state,d=p.definition;
 if(action.type==='greet'){if(s.met)return null;s.met=true;}
 else if(action.type==='travel'){
  const n=frontier(p).find(n=>n.id===action.id),price=cost(p,action.id);if(s.pending||!n||s.energy<price)return null;
  const from=s.current;s.energy-=price;s.current=n.id;s.path.push(n.id);s.returnTo=neighbours(d,n.id).length===1?from:null;
  if(s.visited.includes(n.id)){logMove(p,n,price,0,true);s.failed=!available(p);}else{s.pending=n.id;s.pendingCost=price;if(neighbours(d,n.id).length===1)s.returnTo=from;}
 }else if(action.type==='resolve'){
  if(!s.pending)return null;const n=d.nodes.find(n=>n.id===s.pending);if(n.kind==='choice'&&!['safe','risk'].includes(action.choice))return null;
  const gain=n.kind==='choice'?(action.choice==='risk'?n.risk:0):n.gain,before=s.energy;s.energy=Math.max(0,Math.min(d.cap,s.energy+gain));s.visited.push(n.id);
  if(n.kind==='fragment'&&!s.collected.includes(n.fragmentIndex)){s.collected.push(n.fragmentIndex);s.fragments=s.collected.length;}
  logMove(p,n,s.pendingCost,s.energy-before,false,action.choice);s.pending=null;delete s.pendingCost;s.solved=s.fragments===d.required;s.failed=!s.solved&&!available(p);
 }else return null;p.revision++;return p;
}
function reset(p){const n=copy(p);n.state=initial(n.definition);n.revision++;return n;}
function migrateStore(store){if(store.sentiersRevision===2)return false;store.games??={};store.games.chance={wins:[0,0,0,0],best:0,current:null};store.sentiersRevision=2;return true;}
return {create,act,reset,frontier,events,sceneVariant,journalEntry,route,cost,neighbours,migrateStore};
});
