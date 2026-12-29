(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.B33Passage=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x)),levels=['Facile','Moyen','Dur','Extrême'],thresholds=[0,3,5,7],people=['orin','mira','nox'];
function rng(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function shuffle(a,r){return [...a].map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);}
function available(wins,level){return Number.isInteger(level)&&level>=0&&level<4&&(level===0||wins[level-1]>=thresholds[level]);}
function create(kind,level,seed){if(!['agility','perception','intelligence'].includes(kind)||!Number.isInteger(level)||level<0||level>3)throw Error('Jeu inconnu');const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)],p={schema:1,kind,level,seed:String(seed),counted:false};
if(kind==='agility'){
 const n=[3,5,7,9][level],items=shuffle(['shard','seal','charm','case','key','ribbon','bound','ink','contract'],r).slice(0,n-1),offers=[],stock={},rules={};let budget=0;
 const family=level?Math.floor(r()*3):0,saving=family===1?Math.floor(r()*(n-2)):level>=2&&family===0?1:-1;
 for(let i=0;i<n;i++){const out=i===n-1?'goal':items[i],person=i===0?'orin':i===1&&level===3?'mira':i===1&&level===2?pick(['orin','mira']):pick(people),give={coin:1+Math.floor(r()*3)},take={[out]:i===saving||family===2&&i===0?2:1};if(i)give[items[i-1]]=1;if(family===2&&i===2){delete give[items[1]];give[items[0]]=1;}if(family===2&&i===3)give[items[1]]=1;if(i===n-1&&saving>=0)give[items[saving]]=1;budget+=give.coin;offers.push({id:'step-'+i,person,give,take,stock:out});stock[out]=take[out];}
 if(level>=1)rules.nox=level===1?{item:items[0]}:{trades:2};if(level===3)rules.mira={item:items[0]};
 const alternate=offers[Math.min(2,n-2)];offers.push({...copy(alternate),id:'alternative',give:{curio:1,coin:alternate.give.coin}});
 offers.push({id:'curiosity',person:'orin',give:{coin:2},take:{curio:1},stock:'curio'});stock.curio=1;
 p.definition={offers,stock,rules,family,initial:budget+[3,2,1,0][level],solution:Array.from({length:n},(_,i)=>'step-'+i),owner:offers[n-1].person};
}else if(kind==='intelligence'){
 p.definition=dossier(level,r);
}else{
 const required=[2,3,4,4][level],count=[3,4,5,6][level],per=[2,3,3,4][level],labels=shuffle(['Symboles','Sceaux','Figures','Fragments','Vestiges','Empreintes','Échos','Reflets'],r).slice(0,count),target=Array.from({length:4},()=>Math.floor(r()*4)),drawer=Math.floor(r()*count),at=Math.floor(r()*per),cards=[];
 for(let d=0;d<count;d++)for(let j=0;j<per;j++){let f=Array.from({length:4},()=>Math.floor(r()*4));if(d===drawer&&j===at)f=[...target];else if(f.slice(0,required).every((x,i)=>x===target[i]))f[required-1]=(f[required-1]+1)%4;cards.push({id:d+'-'+j,drawer:d,features:f,name:'Pièce '+String.fromCharCode(65+cards.length)});}
 p.definition={required,labels,cards,target:drawer+'-'+at,features:target,drawer,initial:count+required+[3,2,1,0][level],family:Math.floor(r()*3)};
}p.state=initial(p);if(!verify(p))throw Error('Énigme non certifiée');return p;}
function initial(p){return p.kind==='agility'?{inventory:{coin:p.definition.initial},stock:copy(p.definition.stock),arrived:people.filter(x=>!p.definition.rules[x]),known:[],asked:[],trades:0,log:[],solved:false}:p.kind==='intelligence'?{seals:p.definition.initial,opened:false,met:false,hypothesis:{who:'',object:'',where:''},notes:'',links:[],log:[],solved:false}:{charges:p.definition.initial,opened:[],revealed:{},compare:[],selected:'',proof:[],log:[],solved:false};}
// Every document is available after one opening payment. The three relation
// registers describe the same parcel, not independent parcels to be matched.
function dossier(level,r){
 const n=[3,4,5,6][level],count=[3,4+Math.floor(r()*2),5+Math.floor(r()*2),6+Math.floor(r()*2)][level];
 const names={who:shuffle(['Alix','Basile','Céleste','Dorian','Éloi','Faustine','Gaël','Héloïse'],r).slice(0,n),object:shuffle(['Coffret de cuivre','Atlas relié','Boîte de cartes','Étui de velours','Lanterne de poche','Médaillon gravé','Carnet scellé','Boussole ancienne'],r).slice(0,n),where:shuffle(['Galerie des Brumes','Cour des Lanternes','Passage du Saule','Halle des Échos','Quai des Veilleurs','Maison du Cadran','Porte de Verre','Allée des Scribes'],r).slice(0,n)};
 const answer={who:Math.floor(r()*n),object:Math.floor(r()*n),where:Math.floor(r()*n)},relations=[];
 for(const [a,b] of [['who','object'],['object','where'],['who','where']])for(let left=0;left<n;left++){
  const allowed=shuffle(Array.from({length:n},(_,i)=>i),r).slice(0,level>1?3:2);
  if(left===answer[a]&&!allowed.includes(answer[b]))allowed[0]=answer[b];
  relations.push({a,b,left,allowed});
 }
 const d={names,answer,relations,initial:[6,7,8,8][level],openCost:[2,4,6,6][level],family:Math.floor(r()*3)};
 // Remove only edges incompatible with the intended answer until the visible
 // records admit exactly one tuple. Certification uses the same public rules.
 let candidates=dossierCandidates(d);
 while(candidates.length>1){
  const wrong=candidates.find(x=>Object.keys(answer).some(k=>x[k]!==answer[k]));
  const edges=relations.filter(row=>row.allowed.includes(wrong[row.b])&&row.left===wrong[row.a]&&!(row.left===answer[row.a]&&wrong[row.b]===answer[row.b]));
  const row=edges[Math.floor(r()*edges.length)];row.allowed=row.allowed.filter(v=>v!==wrong[row.b]);candidates=dossierCandidates(d);
 }
 const titles=['Le colis sans destinataire','La livraison intervertie','La pièce disparue du convoi'];
 d.title=titles[d.family];d.summary=['Un colis a quitté le dépôt sans son étiquette. Retrouve la personne qui le transportait, son contenu et sa destination.','Une livraison a perdu sa fiche de suivi. Retrouve son porteur, son contenu et le lieu prévu.','Un colis manque au convoi. Retrouve son dernier porteur, son contenu et sa destination.'][d.family];
 const headings=['Relevé des porteurs','Registre du dépôt','Témoignages recoupés','Note du guichet','Copie du manifeste','Rapport de tournée','Dernier feuillet'];
 d.documents=Array.from({length:count},(_,i)=>({id:'doc-'+i,title:headings[i],rows:[]}));
 shuffle(relations,r).forEach((row,i)=>d.documents[i%count].rows.push(copy(row)));
 return d;
}
function dossierCandidates(d){const out=[];for(let who=0;who<d.names.who.length;who++)for(let object=0;object<d.names.object.length;object++)for(let where=0;where<d.names.where.length;where++){const x={who,object,where};if(d.relations.every(row=>x[row.a]!==row.left||row.allowed.includes(x[row.b])))out.push(x);}return out;}
function latch(p,s){for(const person of people){const rule=p.definition.rules[person];if(!s.arrived.includes(person)&&(!rule||(rule.item?(s.inventory[rule.item]||0)>0:s.trades>=rule.trades)))s.arrived.push(person);}}
function afford(p,o){return !p.state.solved&&p.state.arrived.includes(o.person)&&(p.state.stock[o.stock]||0)>=Object.values(o.take)[0]&&Object.entries(o.give).every(([k,n])=>(p.state.inventory[k]||0)>=n);}
function act(p,a){if(!p||p.state.solved)return null;const next=copy(p),s=next.state,d=next.definition;
 if(p.kind==='agility'){
 if(a.type==='greet'&&s.arrived.includes(a.person)&&!s.known.includes(a.person))s.known.push(a.person);
 else if(a.type==='ask'&&s.known.includes(a.person)&&!s.asked.includes(a.person))s.asked.push(a.person);
 else if(a.type==='trade'){const o=d.offers.find(x=>x.id===a.id);if(!o||!s.known.includes(o.person)||o.take.goal&&!s.asked.includes(o.person)||!afford(next,o))return null;for(const [k,n] of Object.entries(o.give))s.inventory[k]-=n;for(const [k,n] of Object.entries(o.take))s.inventory[k]=(s.inventory[k]||0)+n;s.stock[o.stock]-=Object.values(o.take)[0];s.trades++;s.log.push(o.id);latch(next,s);if(o.take.goal)s.solved=true;}
 else return null;
 }else if(p.kind==='intelligence'){
 if(a.type==='open'){if(s.opened||s.seals<d.openCost)return null;s.seals-=d.openCost;s.opened=true;}
 else if(a.type==='hypothesis'){if(!s.opened||!Object.hasOwn(s.hypothesis,a.field)||!Number.isInteger(a.value)||a.value<0||a.value>=d.names[a.field].length)return null;s.hypothesis[a.field]=a.value;}
 else if(a.type==='deduction'){
  if(!s.opened||!['who','object'].includes(a.from)||!(a.from==='who'?['object','where']:['where']).includes(a.to)||!Number.isInteger(a.subject)||a.subject<0||a.subject>=d.names[a.from].length||!Number.isInteger(a.index)||a.index<0||a.index>=d.names[a.to].length||!Number.isInteger(a.value)||a.value<0||a.value>2)return null;
  const key=[a.from,a.subject,a.to,a.index].join(':');s.deductions??={};if(a.value)s.deductions[key]=a.value;else delete s.deductions[key];
 }
 else if(a.type==='dismiss'){
  if(!s.opened||!['who','object','where'].includes(a.field)||!Number.isInteger(a.index)||a.index<0||a.index>=d.names[a.field].length||typeof a.value!=='boolean')return null;
  const key=a.field+':'+a.index;s.dismissed??={};if(a.value)s.dismissed[key]=true;else delete s.dismissed[key];
 }
 else if(a.type==='boardView'){
  if(!s.opened||!['who','object'].includes(a.mode)||a.subject!==undefined&&(!Number.isInteger(a.subject)||a.subject<0||a.subject>=d.names[a.mode].length))return null;
  s.boardView??={mode:'who',who:0,object:0};s.boardView.mode=a.mode;if(a.subject!==undefined)s.boardView[a.mode]=a.subject;
 }
 else if(a.type==='notes'){if(!s.opened||typeof a.value!=='string')return null;s.notes=a.value.slice(0,1500);if(typeof a.html==='string'&&a.html.length<=30000)s.notesHtml=a.html;else delete s.notesHtml;}
 else if(a.type==='finish'){if(!s.opened||s.seals<1||!Object.keys(d.answer).every(k=>Number.isInteger(s.hypothesis[k])&&s.hypothesis[k]>=0&&s.hypothesis[k]<d.names[k].length))return null;s.seals--;s.log.push(copy(s.hypothesis));s.solved=Object.keys(d.answer).every(k=>s.hypothesis[k]===d.answer[k]);}
 else return null;
 }else{
 if(a.type==='drawer'){if(!Number.isInteger(a.id)||a.id<0||a.id>=d.labels.length||s.opened.includes(a.id))return null;s.opened.push(a.id);}
 else if(a.type==='reveal'){const c=d.cards.find(x=>x.id===a.id);if(!c||!s.opened.includes(c.drawer)||(s.revealed[a.id]||0)>=d.required||s.charges<1)return null;s.revealed[a.id]=(s.revealed[a.id]||0)+1;s.charges--;}
 else if(a.type==='select'||a.type==='compare'){const c=d.cards.find(x=>x.id===a.id);if(!c||!s.opened.includes(c.drawer))return null;if(a.type==='select'){s.selected=a.id;s.proof=[];}else s.compare=s.compare.includes(a.id)?s.compare.filter(x=>x!==a.id):[...s.compare.slice(-1),a.id];}
 else if(a.type==='proof'){if(!Number.isInteger(a.index)||a.index<0||a.index>=d.required||!Number.isInteger(a.value)||a.value<0||a.value>3)return null;s.proof[a.index]=a.value;}
 else if(a.type==='finish'){if(!s.selected)return null;const ok=s.selected===d.target&&(s.revealed[s.selected]||0)>=d.required&&Array.from({length:d.required},(_,i)=>s.proof[i]===d.features[i]).every(Boolean);if(ok)s.solved=true;else s.log.push('Cette démonstration ne suffit pas.');}
 else return null;
 }return next;}
function reset(p){const n=copy(p);n.state=initial(n);return n;}
function verify(p){if(p.kind==='intelligence'){const d=p.definition,c=dossierCandidates(d),rows=d.documents.flatMap(doc=>doc.rows);return d.initial>d.openCost&&JSON.stringify(rows.map(x=>JSON.stringify(x)).sort())===JSON.stringify(d.relations.map(x=>JSON.stringify(x)).sort())&&c.length===1&&Object.keys(d.answer).every(k=>c[0][k]===d.answer[k]);}if(p.kind==='agility'){let n=copy(p);for(const id of p.definition.solution){const o=p.definition.offers.find(x=>x.id===id);if(!o||!n.state.arrived.includes(o.person))return false;n=act(n,{type:'greet',person:o.person})||n;n=act(n,{type:'ask',person:o.person})||n;n=act(n,{type:'trade',id});if(!n)return false;}return n.state.solved&&Object.values(n.state.inventory).every(x=>x>=0);}const d=p.definition;return d.initial>=d.labels.length+d.required&&d.cards.filter(c=>c.features.slice(0,d.required).every((x,i)=>x===d.features[i])).length===1;}
return {levels,thresholds,available,create,act,reset,verify,afford};});
