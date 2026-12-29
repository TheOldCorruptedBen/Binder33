(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./table-cast.js'):root.B33TableCast);if(typeof module==='object'&&module.exports)module.exports=api;else root.B33Table=api;})(globalThis,function(cast){
'use strict';const cp=x=>JSON.parse(JSON.stringify(x));
function random(seed){let n=0;for(const c of String(seed))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function mix(xs,r){return xs.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);}
function pickLeast(xs,seen,r,n){return mix(xs,r).sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0)).slice(0,n);}
function create(level,seed,seen={}){if(!Number.isInteger(level)||level<0||level>3)throw Error('Difficulté invalide');const r=random(seed),selected=pickLeast(cast,seen,r,[3,5,7,8][level]);const p={schema:1,kind:'charisma',level,seed:String(seed),counted:false,definition:{initial:[6,7,8,8][level],cost:[2,4,6,6][level],need:[1,3,5,8][level],members:selected.map(n=>({id:n.id,scenes:pickLeast(n.scenes,seen,r,4).map(q=>({...cp(q),choices:mix(q.choices,r)}))}))}};p.state=initial(p);if(!verify(p))throw Error('Table non certifiée');return p;}
function initial(p){return {coins:p.definition.initial,paid:false,focus:0,solved:false,members:p.definition.members.map(()=>({started:false,turn:0,score:0,attempt:0,done:false,passed:false,history:[]}))};}
function count(p){return p.state.members.filter(m=>m.passed).length;}
function possible(p){const s=p.state;return count(p)+s.members.filter(m=>!m.passed&&(!m.done||s.coins>0)).length>=p.definition.need;}
function act(p,a){if(!p||p.state.solved)return null;const n=cp(p),s=n.state,d=n.definition;
 if(a.type==='round'){if(s.paid||s.coins<d.cost)return null;s.coins-=d.cost;s.paid=true;return n;}
 if(a.type==='focus'){if(!Number.isInteger(a.index)||a.index<0||a.index>=s.members.length)return null;s.focus=a.index;return n;}
 if(!s.paid||!Number.isInteger(a.member)||a.member<0||a.member>=s.members.length)return null;const m=s.members[a.member];
 if(a.type==='start'){if(m.started||m.done)return null;m.started=true;}
 else if(a.type==='retry'){if(!m.done||m.passed||s.coins<1||a.attempt!==m.attempt)return null;s.coins--;m.attempt++;m.started=true;m.turn=0;m.score=0;m.done=false;}
 else if(a.type==='answer'){if(!m.started||m.done||a.turn!==m.turn||a.attempt!==m.attempt||!Number.isInteger(a.choice)||a.choice<0||a.choice>3)return null;const q=d.members[a.member].scenes[m.turn],c=q.choices[a.choice];m.score=Math.max(0,Math.min(5,m.score+c.score));m.history.push({attempt:m.attempt,turn:m.turn,question:q.question,answer:c.text,reaction:c.reaction,points:c.score});m.turn++;if(m.score>=5){m.passed=true;m.done=true;}else if(m.turn>=4)m.done=true;if(count(n)>=d.need)s.solved=true;}
 else return null;return n;}
function reset(p){const n=cp(p);n.state=initial(n);return n;}
function verify(p){return p.definition.members.every(m=>m.scenes.length===4&&m.scenes.every(q=>{const positives=q.choices.filter(c=>c.score>0);return q.choices.length===4&&positives.length>=1&&positives.length<=2&&Math.max(...q.choices.map(c=>c.score))===2&&q.choices.every(c=>[-1,0,1,2].includes(c.score));}));}
return {create,act,reset,count,possible,verify,cast};});
