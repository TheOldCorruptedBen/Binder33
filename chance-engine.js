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
function initial(d){return {current:'start',path:['start'],energy:d.initial,fragments:0,pending:null,history:[],met:false,solved:false,failed:false};}
function create(level,seed){if(!Number.isInteger(level)||level<0||level>3)throw Error('Difficulté inconnue');const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)],rows=[9,12,15,18][level],d={rows,initial:[8,9,10,11][level],cap:[12,13,14,15][level],nodes:[],edges:[]};let previous=[{id:'start',col:1,x:50,row:0}];d.nodes.push(previous[0]);
 for(let row=1;row<=rows;row++){const checkpoint=row%(rows/3)===0,count=checkpoint?1:level===0?2:3,current=[];
 for(let col=0;col<count;col++){const id=row+'-'+col,roll=r(),kind=checkpoint?'fragment':roll<[.14,.24,.34,.44][level]?'bad':roll<[.47,.48,.50,.53][level]?'camp':roll<.75?'choice':'calm',ev=pick(events[kind]);const node={id,row,col:count===1?1:col,x:count===1?50:count===2?28+44*col:18+32*col,kind,title:ev[0],text:ev[1],gain:kind==='camp'?pick([2,3,4]):kind==='bad'?-pick(level<2?[1,1,2]:[1,2,2,3]):0,risk:pick([-2,-1,1,2]),scene:kind==='bad'?'bridge':kind==='fragment'?'shrine':kind==='choice'?'crossroads':'camp',guide:r()<.32};current.push(node);d.nodes.push(node);}
 for(const a of previous)for(const b of current)if(previous.length===1||current.length===1||Math.abs(a.col-b.col)<=1)d.edges.push([a.id,b.id]);previous=current;
 }
 // Make at least one route viable without removing the greater hazards off that route.
 let energy=d.initial,at='start';for(let row=1;row<=rows;row++){const options=d.nodes.filter(n=>n.row===row&&d.edges.some(([a,b])=>a===at&&b===n.id));let n=pick(options);if(energy<=2&&n.kind!=='fragment'){n.kind='camp';n.gain=3;n.title=events.camp[0][0];n.text=events.camp[0][1];n.scene='camp';}energy=Math.max(0,Math.min(d.cap,energy-1+(n.kind==='choice'?0:n.gain)));if(energy===0&&row<rows){n.gain+=2;if(n.kind!=='fragment'){n.kind='camp';n.title=events.camp[1][0];n.text=events.camp[1][1];n.scene='camp';}energy=2;}at=n.id;}
 return {schema:1,kind:'chance',level,seed:String(seed),counted:false,revision:0,definition:d,state:initial(d)};
}
function frontier(p){return p.definition.edges.filter(([a])=>a===p.state.current).map(([,b])=>p.definition.nodes.find(n=>n.id===b));}
function act(run,action){if(!run||!action||run.state.solved||run.state.failed)return null;const p=copy(run),s=p.state,d=p.definition;
 if(action.type==='greet'){if(s.met)return null;s.met=true;}
 else if(action.type==='travel'){if(s.pending||s.energy<1||!frontier(p).some(n=>n.id===action.id))return null;s.energy--;s.current=action.id;s.path.push(action.id);s.pending=action.id;}
 else if(action.type==='resolve'){if(!s.pending)return null;const n=d.nodes.find(n=>n.id===s.pending);if(n.kind==='choice'&&!['safe','risk'].includes(action.choice))return null;const gain=n.kind==='choice'?(action.choice==='risk'?n.risk:0):n.gain,before=s.energy;s.energy=Math.max(0,Math.min(d.cap,s.energy+gain));if(n.kind==='fragment')s.fragments++;s.history.push({id:n.id,title:n.title,delta:s.energy-before,choice:action.choice||null,fragment:n.kind==='fragment'});s.pending=null;s.solved=s.fragments===3;s.failed=!s.solved&&(s.energy===0||!frontier(p).length);}
 else return null;p.revision++;return p;
}
function reset(p){const n=copy(p);n.state=initial(n.definition);n.revision++;return n;}
return {create,act,reset,frontier,events};
});
