'use strict';
passageDialoguePools.alma={intro:[
'Tu cherches des compagnons ? Commence par les écouter. Je m’occupe de réunir la table, pas de leur donner envie à ta place.',
'Une tournée ouvre les conversations. Pour les bonnes réponses, je te laisse faire : j’ai déjà assez de chopes à compter.',
'Je peux réunir des voyageurs pour ton exploration. Chacun a sa manière de voir les choses. Ici, les promesses tiennent mieux quand on sait à qui on les fait.',
'Installe-toi. Tu trouveras peut-être des compagnons, et certainement des gens qui ont un avis. Essaie de ne pas confondre les deux.',
'Bienvenue à ma table. On peut rater une conversation ; on peut aussi prendre le temps de comprendre pourquoi. Tant que tu ne renverses rien, ça me va.',
'Pour recruter, il ne suffit pas de parler plus fort que la salle. Tu peux toujours essayer, mais je gagne généralement à ce jeu-là.'
]};
const tableGreetingPools={
 "ysee": [
  "Bonjour. Tu regardais cette place ou tu comptais t’y asseoir ?",
  "Salut. Je t’ai vu hésiter devant la table. Maintenant que tu es là, assieds-toi.",
  "Tiens, bonjour. J’écoutais la salle. Tu peux te joindre au bruit.",
  "Bonjour. Oui, la chaise est libre. J’avais simplement posé mon manteau dessus.",
  "Salut. Tu as l’air de chercher quelqu’un. Pour l’instant, tu m’as trouvée.",
  "Ah, bonjour. Je me demandais quand tu allais quitter le pas de la porte."
 ],
 "garin": [
  "Ah ! Bonjour ! Approche donc, on ne va pas se saluer d’un bout à l’autre de la salle.",
  "Salut à toi ! Garin. Tu arrives au bon moment : ma chope est pleine et ma chaise tient encore.",
  "Bonjour ! Assieds-toi. Ce tabouret a supporté plus lourd que nous deux, crois-moi.",
  "Ah, un nouveau visage ! Bienvenue à la table. Il reste de la place à côté de mon immense modestie.",
  "Salut ! Tu viens de dehors ? Ferme bien la porte, mon dos connaît déjà assez de courants d’air.",
  "Bonjour, bonjour ! Pousse cette chope et installe-toi. Elle prenait beaucoup trop ses aises."
 ],
 "mina": [
  "Oh… bonjour. Pardon, je ne t’avais pas vu arriver. Tu peux t’asseoir, si tu veux.",
  "Bonjour… C’est bien à moi que tu disais bonjour ? Oui, bien sûr. Je t’écoute.",
  "Salut. Je m’appelle Mina. Enfin… tu ne me l’avais pas demandé. Assieds-toi.",
  "Oh, salut. Attends, je pousse mes affaires. Je n’avais pas prévu de prendre toute la table.",
  "Bonjour. Je ne connais pas encore grand monde ici… Ça me fait plaisir que tu viennes me voir.",
  "Salut… Non, tu ne me déranges pas. J’étais juste un peu loin dans mes pensées."
 ],
 "oskar": [
  "Salut. Oskar. La chaise est libre.",
  "Bonjour. Assieds-toi, tu me caches la lumière.",
  "Oui ? Ah. Salut. Je t’écoute.",
  "Salut. Pose ton sac avant qu’il accroche une chope.",
  "Bonjour. Pas besoin de rester debout pour me parler.",
  "Te voilà. Salut. Tu veux quelque chose ?"
 ],
 "nael": [
  "Hé, salut ! Viens donc, on peut toujours rapprocher les chaises.",
  "Bonjour ! Naël. Et toi ? Attends, je te fais une place.",
  "Salut ! Je commençais à me demander si cette chaise allait rester seule toute la soirée.",
  "Ah, bonjour ! Installe-toi. On ne s’est pas encore présentés, je crois.",
  "Salut à toi ! Tu connais déjà du monde ici ou on commence ensemble ?",
  "Bienvenue à la table ! Pousse-toi un peu, toi… Je parle à ma chope. Assieds-toi."
 ],
 "soren": [
  "Bonjour. Soren. Un instant, je termine cette ligne… Voilà. Je t’écoute.",
  "Salut. Oui, cette place est libre. Les papiers peuvent attendre.",
  "Bonjour. J’essayais de remettre quelques notes dans l’ordre. Une interruption me fera peut-être du bien.",
  "Ah, bonjour. Pardon, j’étais absorbé. Je range ceci et je suis à toi.",
  "Salut. Tu arrives exactement au moment où je commençais à relire la même phrase.",
  "Bonjour. Attends, je pose mes lunettes… Non, finalement je vais les garder. Assieds-toi."
 ],
 "brune": [
  "Tiens, bonjour. Une personne qui salue avant de réquisitionner la chaise. La soirée progresse.",
  "Salut. Tu peux t’asseoir. Je ne promets pas d’être passionnante avant la fin de cette chope.",
  "Bonjour ! Tu viens pour moi ou pour la place près du feu ? Je peux supporter la vérité.",
  "Ah, salut. J’avais presque réussi à avoir l’air occupée. Assieds-toi quand même.",
  "Bonjour. Attention au tabouret : il grince. C’est sa façon de participer à la conversation.",
  "Salut ! Je cherchais une bonne raison de ne pas me lever. Te voilà."
 ],
 "ivo": [
  "Bonjour ! Installe-toi, je vais pousser cette assiette. Elle n’a pas besoin d’autant de place.",
  "Salut à toi. Tu as trouvé de quoi te réchauffer ? Approche, il reste un peu de chaleur par ici.",
  "Ah, bonjour ! Ivo. Si cette chaise te convient, elle est à toi pour le moment.",
  "Salut ! Attends, je retire mon manteau du dossier. Voilà, c’est mieux pour s’asseoir.",
  "Bonjour. Tu arrives de loin ? Reprends ton souffle, on a le temps de faire connaissance.",
  "Salut ! Tu tombes bien, j’allais chercher un peu de pain. Tu en veux un morceau ?"
 ],
 "leonie": [
  "Bonjour. Léonie. Nous ne nous sommes pas encore présentés, je crois.",
  "Bonsoir. Oui, tu peux t’asseoir. Je t’écoute.",
  "Bonjour. Un instant, je termine ma tasse… Voilà. Tu souhaitais me parler ?",
  "Salut. Je ne m’attendais pas à de la compagnie. Installe-toi tout de même.",
  "Bonjour. Cette place est libre. Évite seulement de poser tes affaires sur mon manteau.",
  "Ah, bonjour. Je t’ai entendu approcher. Prends une chaise."
 ],
 "paco": [
  "Oh, salut ! Une seconde… Si cette dent passe ici… Non. Bon, l’engrenage peut attendre. Enfin, je crois.",
  "Bonjour ! Tu vois cette petite pièce ? Non, pardon, on ne s’est même pas présentés. Paco.",
  "Salut ! Ne pose pas le coude ici, j’ai une vis quelque part… Voilà. Maintenant, tu peux t’installer.",
  "Ah, bonjour ! Je ne t’ignorais pas. J’ignorais le reste de la salle aussi, si ça peut te rassurer.",
  "Salut. Attends, je range ça avant de perdre une autre pièce. La première vit déjà sous le plancher.",
  "Bonjour ! Tu arrives pile quand je commençais à discuter avec cet engrenage. Il est mauvais public."
 ],
 "maelle": [
  "Bonjour. Entre donc, tu es dans le courant d’air. La chaise près de moi est libre.",
  "Salut. Maëlle. Pose ton sac, tu auras bien assez d’occasions de le porter dehors.",
  "Ah, bonjour. Fais attention au pied du tabouret, il dépasse. Voilà, assieds-toi.",
  "Bonjour. Tu as les mains gelées. Approche-les du feu avant qu’on fasse connaissance.",
  "Salut à toi. Tu viens de la route ? Prends un moment pour souffler.",
  "Bonjour. Attends, je dégage cette place. On sera mieux pour s’entendre ici."
 ],
 "tess": [
  "Salut ! Tu viens t’asseoir ? Attends, je pousse mes bottes. Elles commençaient à prendre racine.",
  "Bonjour ! Tess. J’allais sortir prendre l’air, mais je peux bien rester quelques instants.",
  "Ah, salut ! Tu tombes bien. J’avais fini de compter les poutres du plafond.",
  "Salut à toi ! Assieds-toi, la chaise vient de se libérer. Il faut saisir les petites occasions.",
  "Bonjour. Ne fais pas attention à la boue sur mon manteau. Le chemin avait décidé de me retenir.",
  "Salut ! Je te préviens, j’ai du mal à rester immobile. Mais je peux très bien écouter en remuant les pieds."
 ]
};
for(const [id,intro] of Object.entries(tableGreetingPools))passageDialoguePools['traveler-'+id]={intro};
function tablePerson(member){return B33Table.cast.find(p=>p.id===member.id);}
function tableImage(id,alt,cls=''){return `<img class="${cls}" src="mastery-art/${id}.webp" alt="${esc(alt)}" width="384" height="384">`;}
function tablePortrait(npc,m){return `<div class="tb-portrait-frame${m.passed?' is-recruited':m.done?' is-refused':''}">${tableImage('guest-'+npc.id+(!m.passed&&m.done?'-negative':''),npc.name,'tb-portrait')}${m.passed?'<img class="tb-recruit-seal" src="mastery-art/recruited-seal.webp" alt="Recruté" width="128" height="128">':''}</div>`;}
function tableScoreTarget(run){return run.definition.target||5;}
function tableEarnedScore(m){const rows=m.history.filter(h=>h.attempt===m.attempt);return rows.length?rows.reduce((score,h)=>Math.max(0,score+h.points),0):m.score;}
function tableGauges(run,index,current=false,result=null){const m=run.state.members[index],target=tableScoreTarget(run),steps=run.definition.members[index].scenes.length;
 const bar=(n,value,cls,label,active=-1)=>`<div class="tb-gauge ${cls}" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${Math.min(n,Math.max(0,value))}" style="--tb-segments:${n}">${Array.from({length:n},(_,j)=>`<span class="${j<value?'is-filled':''}${j===active?' is-current':''}"></span>`).join('')}</div>`;
 return `<div class="tb-gauges"><span class="tb-gauge-label">Adhésion${result===null?'':` <strong class="tb-result" data-tb-result="${result}">${result>0?'+':''}${result}</strong>`}</span>${bar(target,m.score,'tb-adhesion','Adhésion')}${bar(steps,m.turn,'tb-conversation','Échanges terminés',current&&!m.done?m.turn:-1)}</div>`;
}
function tableRecap(run){const recruited=run.definition.members.map((member,index)=>({npc:tablePerson(member),m:run.state.members[index],index})).filter(x=>x.m.passed);
 return `<div class="tb-recap" aria-label="Compagnons recrutés">${Array.from({length:run.definition.need},(_,j)=>{const entry=recruited[j];if(!entry)return '<div class="tb-recap-slot is-empty" aria-label="Place à pourvoir"><img src="mastery-art/unknown-companion.webp" alt="" width="64" height="64"></div>';const {npc,m,index}=entry,exceeded=tableEarnedScore(m)>tableScoreTarget(run);return `<figure class="tb-recap-member"><button type="button" class="tb-recap-slot${exceeded?' is-exceeded':''}" data-tb-recap="${index}" aria-label="${esc(npc.name)} · Recruté${exceeded?' · Adhésion dépassée':''}">${tableImage('guest-'+npc.id+(exceeded?'-positive':''),npc.name)}${exceeded?'<svg class="tb-recap-circuit" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="98" height="98" pathLength="100"/></svg>':''}</button><figcaption>${esc(npc.name)}</figcaption></figure>`;}).join('')}</div>`;
}
function tableCandidate(run,index){const d=run.definition,s=run.state,m=s.members[index],npc=tablePerson(d.members[index]);return `<article class="tb-slide" data-tb-slide="${index}" ${index===s.focus?'':'inert'}>${tablePortrait(npc,m)}<h2>${esc(npc.name)} · ${esc(npc.title)}</h2><p>${esc(npc.hint)}</p><strong class="tb-status">${m.passed?'✓ Recruté':m.done?'Rencontre à retenter':m.started?'Conversation en cours':'À rencontrer'}</strong>${tableGauges(run,index)}${m.passed?'':`<button data-tb-talk="${index}">${m.done?'Retenter · 1 Écu':m.started?'Reprendre':'Saluer'}</button>`}${tableHistory(m)}</article>`;}
function tableBindCarousel(run){const track=$('[data-tb-track]');if(!track)return;const slides=[...track.children],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let timer,position=run.state.focus;
 function sync(index){if(!track.isConnected||passageRun('charisma')?.seed!==run.seed)return;const current=passageRun('charisma');if(current.state.focus!==index&&!passageApply('charisma',{type:'focus',index},run.seed))return;position=index;slides.forEach((slide,j)=>slide.inert=j!==index);$('[data-tb-position]').textContent='Voyageur '+(index+1)+'/'+slides.length;$('[data-tb-prev]').disabled=index===0;$('[data-tb-next]').disabled=index===slides.length-1;track.style.minHeight=slides[index].scrollHeight+'px';}
 function go(index){if(index<0||index>=slides.length)return;track.scrollTo({left:slides[index].offsetLeft-track.offsetLeft,behavior:reduced?'instant':'smooth'});}
 track.scrollLeft=slides[position].offsetLeft-track.offsetLeft;sync(position);
 track.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!track.isConnected)return;const index=slides.reduce((best,slide,j)=>Math.abs(slide.offsetLeft-track.offsetLeft-track.scrollLeft)<Math.abs(slides[best].offsetLeft-track.offsetLeft-track.scrollLeft)?j:best,0);sync(index);},120);},{passive:true});
 $('[data-tb-prev]').onclick=()=>go(Math.max(0,position-1));$('[data-tb-next]').onclick=()=>go(Math.min(slides.length-1,position+1));
 document.querySelectorAll('[data-tb-recap]').forEach(button=>button.onclick=()=>go(Number(button.dataset.tbRecap)));
 const observer=new ResizeObserver(()=>{if(track.isConnected){track.scrollLeft=slides[position].offsetLeft-track.offsetLeft;track.style.minHeight=slides[position].scrollHeight+'px';}else observer.disconnect();});observer.observe(track);
}
function tableHistory(m){return m.history.length?`<details class="tb-history"><summary>Relire les échanges précédents</summary>${m.history.map(h=>`<div><small>Tentative ${h.attempt+1} · Échange ${h.turn+1} · ${h.points>0?'+':''}${h.points}</small><p>${esc(h.question)}</p><p>Toi : ${esc(h.answer)}</p><blockquote>${esc(h.reaction)}</blockquote></div>`).join('')}</details>`:'';}
function tableSaveAction(action,seed){const ok=passageApply('charisma',action,seed);if(ok)renderTable();return ok;}
function renderTable(){const run=passageRun('charisma');if(!run){passageGo('passage-table-select');return;}const d=run.definition,s=run.state,won=s.solved,total=B33Table.count(run),i=s.focus,m=s.members[i],npc=tablePerson(d.members[i]);
 $('#view').innerHTML=`<div class="ma-page pg-page tb-page"><button class="ma-back" data-tb-back>← Passage des Jeux</button><header class="pg-title"><small>CHARISME · ${B33Passage.levels[run.level]}</small><h1>La Table des compagnons</h1><p>Une tournée. Des rencontres. Une expédition.</p>${won?'':'<button data-tb-level>Nouvelle partie / Difficulté</button>'}</header>${won?`<section class="ma-box pg-victory"><small>EXPÉDITION CONSTITUÉE</small><h2>La table est réunie !</h2><p>${total}/${d.need} compagnons recrutés · Réussite enregistrée</p>${tableRecap(run)}</section><div class="pg-victory-actions"><button data-tb-level>Nouvelle partie</button><button data-tb-back>Retour au Passage</button></div>`:`<section class="ma-box pg-host"><div class="pg-host-image">${passageArt('alma','Alma derrière son bar')}</div><div><h2>Alma · L’Aubergiste</h2><p>« Une bonne tournée ouvre les conversations. »</p><button data-tb-alma>Saluer</button></div></section><section class="ma-box tb-bank"><h2>Tes Écus</h2><div>${Array.from({length:d.initial},(_,j)=>`<span class="${j<s.coins?'':'spent'}">${tableImage('tavern-coin','')}</span>`).join('')}<strong>${s.coins} Écus</strong></div></section><section class="ma-box"><h2>Objectif</h2><p>Recruter <strong>${d.need}</strong> compagnon${d.need>1?'s':''} parmi <strong>${d.members.length}</strong> voyageurs.</p>${tableRecap(run)}</section>${!s.paid?`<section class="ma-box tb-welcome"><h2>Une table à réunir</h2>${tableImage('tavern-table','La table attend ses voyageurs')}<p>Les voyageurs attendent ton invitation.</p><button class="ma-primary" data-tb-round>Payer la tournée · ${d.cost} Écus</button><small>La tournée inclut une première conversation avec chacun.</small></section>`:`<section class="ma-box tb-carousel"><div class="tb-controls"><button data-tb-prev aria-label="Voyageur précédent" ${i===0?'disabled':''}>←</button><strong data-tb-position>Voyageur ${i+1}/${d.members.length}</strong><button data-tb-next aria-label="Voyageur suivant" ${i===d.members.length-1?'disabled':''}>→</button></div><div class="tb-track" data-tb-track aria-label="Candidats">${d.members.map((_,index)=>tableCandidate(run,index)).join('')}</div></section>${!B33Table.possible(run)?'<section class="ma-box"><h2>La table ne sera pas complète</h2><p>Il ne reste plus assez de rencontres possibles pour constituer cette expédition. Tu peux recommencer gratuitement la même partie.</p></section>':''}`}<p class="pg-saved">✓ Progression sauvegardée</p><div class="ma-footer"><button data-tb-back>Quitter et sauvegarder</button><button data-tb-reset>↶ Recommencer</button></div>`}${systemFooter('PASSAGE_TABLE')}</div>`;
 document.querySelectorAll('[data-tb-back]').forEach(b=>b.onclick=()=>passageGo('passage'));document.querySelectorAll('[data-tb-level]').forEach(b=>b.onclick=()=>passageGo('passage-table-select'));
 $('[data-tb-reset]')?.addEventListener('click',()=>passageReset('charisma'));$('[data-tb-alma]')?.addEventListener('click',()=>tableDialogue('alma'));$('[data-tb-round]')?.addEventListener('click',()=>tableDialogue('round'));
 document.querySelectorAll('[data-tb-talk]').forEach(button=>button.onclick=()=>tableDialogue('guest',Number(button.dataset.tbTalk)));tableBindCarousel(run);}
function tableDialogue(mode,index){if(document.querySelector('dialog[open]')||checkBinderStorage())return;const initial=passageRun('charisma');if(!initial||initial.state.solved)return;const isGuest=mode==='guest',npc=isGuest?tablePerson(initial.definition.members[index]):null;let revision=JSON.stringify(initial.state),closing=false;const dialog=document.createElement('dialog');dialog.className='ma-trade-dialog ma-scene-dialog pg-dialog tb-dialog';dialog.setAttribute('aria-labelledby','tb-dialog-title');dialog.innerHTML=`<div class="ma-scene">${isGuest?'<div class="ma-scene-art">'+tableImage('guest-'+npc.id,npc.name)+'</div>':masteryDialogueArt('alma','Alma · L’Aubergiste')}<div class="ma-page ma-dialog-content ma-scene-panel"></div></div>`;
 function expression(score=null){if(!isGuest)return;const image=dialog.querySelector('.ma-scene-art>img'),mood=score===-1?'negative':score===2?'positive':'neutral';image.dataset.expression=mood;image.src='mastery-art/guest-'+npc.id+(mood==='neutral'?'':'-'+mood)+'.webp';image.alt=npc.name+(mood==='negative'?' · Réaction négative':mood==='positive'?' · Rire aux éclats':'');}
 if(isGuest)for(const mood of ['negative','positive']){const image=new Image();image.src='mastery-art/guest-'+npc.id+'-'+mood+'.webp';}
 const valid=()=>passageRun('charisma')?.seed===initial.seed&&JSON.stringify(passageRun('charisma').state)===revision&&!checkBinderStorage();
 const apply=action=>{if(!valid())return false;const ok=passageApply('charisma',action,initial.seed);revision=JSON.stringify(passageRun('charisma').state);return ok;};
 const close=async()=>{if(closing)return;closing=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);await masteryGreetingMotion(dialog,false);dialog.close();};
 function panel(text,buttons=[]){dialog.querySelector('.ma-scene-panel').innerHTML=`<div class="ma-dialog-heading"><h2 id="tb-dialog-title" tabindex="-1" autofocus>${isGuest?esc(npc.name)+' · '+esc(npc.title):'Alma · L’Aubergiste'}</h2></div><div class="ma-dialog-speech">${text}</div><div class="ma-dialog-actions">${buttons.map(([label],j)=>`<button data-tb-choice="${j}">${label}</button>`).join('')}<button data-tb-close>${isGuest?'Quitter et sauvegarder':'Au revoir'}</button></div>`;dialog.querySelector('[data-tb-close]').onclick=close;dialog.querySelectorAll('[data-tb-choice]').forEach(b=>b.onclick=()=>{if(b.isConnected&&!closing&&valid())buttons[Number(b.dataset.tbChoice)][1]();});if(dialog.open)masteryDialogReadStart(dialog);}
 function greet(){expression();panel('<p data-tb-greeting>'+passageLine('traveler-'+npc.id,'intro')+'</p>',[['Faire connaissance',question]]);}
 function question(){expression();const r=passageRun('charisma'),m=r.state.members[index];if(m.done){panel(m.passed?'« Marché conclu. Compte sur moi pour l’exploration ! »':'« On n’a pas trouvé notre terrain d’entente cette fois. Une autre tournée nous donnera peut-être une nouvelle occasion. »');return;}const q=r.definition.members[index].scenes[m.turn],turn=m.turn,attempt=m.attempt;panel(`${tableGauges(r,index,true)}<p>« ${esc(q.question)} »</p>`,q.choices.map((c,choice)=>[esc(c.text),()=>{if(apply({type:'answer',member:index,turn,attempt,choice})){const next=passageRun('charisma'),member=next.state.members[index];expression(c.score);panel(`<p>« ${esc(c.reaction)} »</p>${tableGauges(next,index,false,c.score)}${member.passed?'<p>✓ '+esc(npc.name)+' rejoint l’expédition !</p>':member.done?'<p>La rencontre est terminée sans recrutement.</p>':''}${next.state.solved?'<p>✨ Objectif atteint : l’expédition est constituée.</p>':''}`,[[member.done||next.state.solved?'Retour à la table':'Continuer',member.done||next.state.solved?close:question]]);}}]));}
 if(isGuest){const m=initial.state.members[index];if(m.done&&!m.passed)panel(`Retenter cette conversation coûte <strong>1 Écu</strong>. L’adhésion de ${esc(npc.name)} repart de zéro ; tes autres recrutements sont conservés.`,m&&initial.state.coins>0?[['Retenter · 1 Écu',()=>{if(apply({type:'retry',member:index,attempt:m.attempt}))greet();}]]:[]);else if(!m.started){if(apply({type:'start',member:index}))greet();}else question();}
 else if(mode==='round')panel(`« Une tournée pour ${initial.definition.members.length} voyageurs : <strong>${initial.definition.cost} Écus</strong>. La première conversation avec chacun est comprise. Pour retenter une rencontre ratée, il faudra ensuite un Écu. »`,[['Payer · '+initial.definition.cost+' Écus',()=>{if(apply({type:'round'}))panel('« La table est prête. Tu peux faire connaissance avec les voyageurs. Ici, on écoute avant de promettre. »',[['Rencontrer les voyageurs',close]]);}]]);
 else panel(passageLine('alma','intro'),[['Comment ça marche ?',()=>panel('La tournée paie une première conversation avec chacun. Tu as quatre échanges pour atteindre cinq points d’adhésion. Chaque réponse peut faire perdre un point, ne rien changer, ou en rapporter un ou deux. Une rencontre ratée peut être retentée pour un Écu. Quitter sauvegarde la conversation ; Recommencer restaure toute la partie. Aucun chrono. Dès que l’objectif est atteint, les rencontres s’arrêtent.')]]);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',()=>{dialog.remove();if(page==='passage-table')renderTable();},{once:true});masteryShowDialog(dialog);}
