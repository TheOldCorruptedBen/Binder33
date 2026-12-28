// Accept only simple note formatting; saved or pasted markup never supplies attributes.
function passageNotesSafeHtml(value){
 const template=document.createElement('template');template.innerHTML=String(value);
 const clean=node=>{if(node.nodeType===Node.TEXT_NODE)return esc(node.data);if(node.nodeType!==Node.ELEMENT_NODE)return '';if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName))return '';const tags={B:'b',STRONG:'b',S:'s',STRIKE:'s',DEL:'s',BR:'br',DIV:'div',P:'div'};const tag=tags[node.tagName],inside=Array.from(node.childNodes,clean).join('');return !tag?inside:tag==='br'?'<br>':'<'+tag+'>'+inside+'</'+tag+'>';};
 return Array.from(template.content.childNodes,clean).join('');
}
'use strict';
function passageDossierArt(){return '<img class="pg-dossier-art" src="mastery-art/dossier-sealed.webp" alt="" width="256" height="256">';}
function passageSealArt(){return '<img class="pg-seal-art" src="mastery-art/dossier-seal.webp" alt="" width="96" height="96">';}
const passageDossierFields={who:'Porteur',object:'Objet',where:'Destination'};
function passageDossierRow(d,row){
 const left=esc(d.names[row.a][row.left]),right=row.allowed.map(i=>esc(d.names[row.b][i]));
 const subject=row.a==='who'?`Si le porteur est <strong>${left}</strong>`:`Si l’objet est <strong>${left}</strong>`;
 return subject+', '+(row.b==='object'?'le contenu possible est': 'la destination possible est')+' : '+(right.length?right.join(' ou '):'<strong>aucune entrée compatible avec cette affaire</strong>')+'.';
}
function passageDossierPage(run){const d=run.definition,s=run.state;
 const options=k=>'<option value="">Choisir…</option>'+d.names[k].map((x,i)=>`<option value="${i}" ${s.hypothesis[k]===i?'selected':''}>${esc(x)}</option>`).join('');
 return `<section class="pg-host ma-box"><div class="pg-host-image">${passageArt('vera-desk','Véra à son bureau d’enquête')}</div><div><h2>Véra · L’Enquêtrice</h2><p>« Une théorie ? Commençons par les faits. »</p><button data-pg-vera>${s.met?'Parler':'Saluer'}</button></div></section>
 <section class="ma-box pg-seals" aria-label="${s.seals} Sceaux disponibles"><h2>Tes Sceaux</h2><div class="pg-seal-icons" aria-hidden="true">${Array.from({length:d.initial},(_,i)=>`<span class="${i<s.seals?'':'is-empty'}">${passageSealArt()}</span>`).join('')}</div><strong>${s.seals} Sceau${s.seals>1?'x':''}</strong></section>
 <section class="ma-box pg-case"><h2>Affaire 033</h2><h3>${esc(d.title)}</h3><p>${esc(d.summary)}</p>${s.opened?`<p class="ma-hint">Ces relevés concernent tous le même colis. Il doit respecter chaque entrée applicable. Les possibilités citées sont des alternatives ; aucune entrée ne désigne à elle seule une preuve.</p><div class="pg-case-documents">${d.documents.map(doc=>`<details class="ma-document"><summary>${passageDossierArt()}<strong>${esc(doc.title)}</strong></summary><ul>${doc.rows.map(row=>`<li>${passageDossierRow(d,row)}</li>`).join('')}</ul></details>`).join('')}</div><p class="ma-hint">Relire les documents et compléter ton tableau est gratuit.</p>`:`<div class="pg-sealed-files" aria-label="${d.documents.length} documents scellés">${d.documents.map(()=>passageDossierArt()).join('')}</div><button class="ma-primary pg-dossier-open" data-pg-open-dossier>Ouvrir le dossier · ${d.openCost} Sceaux</button><p class="ma-hint">Tous les documents seront ensuite consultables librement.</p>`}</section>
 ${s.opened?`<section class="ma-box pg-deduction"><h2>Tes déductions</h2><div data-pg-board></div>${s.notes||s.notesHtml?`<details class="pg-legacy-notes"><summary>Consulter mes anciennes notes</summary><div>${typeof s.notesHtml==='string'?passageNotesSafeHtml(s.notesHtml):esc(s.notes)}</div></details>`:''}</section>`:''}
 <section class="ma-box pg-theory"><h2>Ta théorie</h2>${Object.entries(passageDossierFields).map(([k,label])=>`<label>${label}<select data-pg-theory="${k}" ${s.opened?'':'disabled'}>${options(k)}</select></label>`).join('')}<button class="ma-primary pg-theory-submit" data-pg-theory-submit ${!s.opened||s.seals<1||!Object.values(s.hypothesis).every(Number.isInteger)?'disabled':''}>Proposer · 1 Sceau</button>${s.opened&&s.seals===0?'<p role="status">Tu peux continuer à étudier les documents, ou recommencer pour retrouver tes Sceaux.</p>':''}</section>`;
}
function passageBindDossier(root,run){
 root.querySelector('[data-pg-vera]').onclick=()=>passageVeraDialogue('intro');
 root.querySelector('[data-pg-open-dossier]')?.addEventListener('click',()=>passageVeraDialogue('open'));
 root.querySelector('[data-pg-theory-submit]').onclick=()=>passageVeraDialogue('theory');
 root.querySelectorAll('[data-pg-theory]').forEach(input=>input.onchange=()=>{if(input.value!=='')passageApply('intelligence',{type:'hypothesis',field:input.dataset.pgTheory,value:Number(input.value)},run.seed);else{const next=structuredClone(passageRun('intelligence'));next.state.hypothesis[input.dataset.pgTheory]='';passageSaveRun('intelligence',next);}root.querySelector('[data-pg-theory-submit]').disabled=passageRun('intelligence').state.seals<1||!Object.values(passageRun('intelligence').state.hypothesis).every(Number.isInteger);});
 passageBindBoard(root,run);

}
function renderPassageDossierVictory(run){
 const d=run.definition;
 $('#view').innerHTML=`<div class="ma-page pg-page pg-intelligence pg-victory-page"><button class="ma-back" data-pg-back>← Passage des Jeux</button><header class="pg-title"><small>INTELLIGENCE · ${B33Passage.levels[run.level]}</small><h1>Le Dossier fragmenté</h1></header><section class="ma-box pg-victory"><small class="pg-victory-label">AFFAIRE RÉSOLUE</small><div class="pg-trophy">${passageDossierArt()}</div><h2>${esc(d.title)}</h2><dl class="pg-case-solution">${Object.entries(passageDossierFields).map(([k,label])=>`<div><dt>${label}</dt><dd>${esc(d.names[k][d.answer[k]])}</dd></div>`).join('')}</dl><p>✓ Ta réussite est enregistrée.</p></section><div class="pg-victory-actions"><button class="ma-primary" data-pg-next>Nouvelle affaire</button><button data-pg-vera>Parler à Véra</button><button data-pg-back>Retour au Passage</button></div>${systemFooter('PASSAGE_DOSSIER')}</div>`;
 document.querySelectorAll('[data-pg-back]').forEach(b=>b.onclick=()=>passageGo('passage'));$('[data-pg-next]').onclick=()=>passageGo(passageGames.intelligence.select);$('[data-pg-vera]').onclick=()=>passageVeraDialogue('success');
}
function passageVeraDialogue(stage){
 if(document.querySelector('dialog[open]')||checkBinderStorage())return;
 const kind='intelligence',original=passageRun(kind);if(!original)return;
 if(!original.state.met){const next=structuredClone(original);next.state.met=true;if(!passageSaveRun(kind,next))return;}
 let revision=JSON.stringify(passageRun(kind).state),closing=false;
 const dialog=document.createElement('dialog');dialog.className='ma-trade-dialog ma-scene-dialog pg-dialog';dialog.setAttribute('aria-labelledby','pg-vera-name');dialog.innerHTML=`<div class="ma-scene">${masteryDialogueArt('vera','Véra · L’Enquêtrice')}<div class="ma-page ma-dialog-content ma-scene-panel"></div></div>`;
 const valid=()=>passageRun(kind)?.seed===original.seed&&JSON.stringify(passageRun(kind).state)===revision&&!checkBinderStorage();
 const apply=a=>{if(!valid())return false;const ok=passageApply(kind,a,original.seed);revision=JSON.stringify(passageRun(kind).state);return ok;};
 const close=async()=>{if(closing)return;closing=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);await masteryGreetingMotion(dialog,false);dialog.close();};
 function panel(speech,buttons=[],extra=''){dialog.querySelector('.ma-scene-panel').innerHTML=`<div class="ma-dialog-heading"><h2 id="pg-vera-name" tabindex="-1" autofocus>Véra · L’Enquêtrice</h2></div><div class="ma-dialog-speech">${speech}</div>${extra}<div class="ma-dialog-actions">${buttons.map(([label],i)=>`<button data-pg-vera-response="${i}">${label}</button>`).join('')}<button data-pg-vera-bye>Au revoir</button></div>`;dialog.querySelector('[data-pg-vera-bye]').onclick=close;dialog.querySelectorAll('[data-pg-vera-response]').forEach(b=>b.onclick=()=>{if(b.isConnected&&!closing&&valid())buttons[Number(b.dataset.pgVeraResponse)][1]();});if(dialog.open)masteryDialogReadStart(dialog);}
 function show(mode){const current=passageRun(kind),d=current.definition,s=current.state;
 if(mode==='intro')panel(passageLine('vera','intro'),[['Comment fonctionne le dossier ?',()=>show('help')],...(s.solved?[['Nous avons trouvé.',()=>show('success')]]:!s.opened?[['Je veux ouvrir le dossier.',()=>show('open')]]:s.seals?[['J’ai une théorie.',()=>show('theory')]]:[['Je n’ai plus de Sceaux.',()=>show('empty')]])]);
 else if(mode==='help')panel(`« Ouvrir ce dossier coûte <strong>${d.openCost} Sceaux</strong> et donne accès à tous ses documents. Ensuite, lire et compléter ton tableau est gratuit. Tes marques sont personnelles : elles ne remplissent pas ta théorie à ta place. Chaque théorie complète coûte <strong>1 Sceau</strong>, seulement après ta confirmation. Une réponse incorrecte ne révèle rien sur tes choix. Aucun chrono. Recommencer restaure tes ${d.initial} Sceaux sur la même affaire. »`);
 else if(mode==='open'){if(s.opened){show('intro');return;}panel(`« ${passageLine('vera','open',false)} Ouvrir ce dossier te coûtera <strong>${d.openCost} Sceaux</strong>. »`,[['Ouvrir · '+d.openCost+' Sceaux',()=>{if(apply({type:'open'}))panel(passageLine('vera','opened'),[['Examiner les documents',close]]);}]]);}
 else if(mode==='theory'){if(!s.opened){show('open');return;}if(s.seals<1){show('empty');return;}if(!Object.values(s.hypothesis).every(Number.isInteger)){panel('« Choisis d’abord un porteur, un objet et une destination dans ton tableau. Une théorie complète sera plus utile qu’un début de phrase. »');return;}panel(passageLine('vera','theory')+'<p>Confirmer cette théorie coûtera <strong>1 Sceau</strong>.</p>',[['Confirmer · 1 Sceau',()=>{if(apply({type:'finish'}))show(passageRun(kind).state.solved?'success':'wrong');}]],`<dl class="pg-case-solution">${Object.entries(passageDossierFields).map(([k,label])=>`<div><dt>${label}</dt><dd>${esc(d.names[k][s.hypothesis[k]])}</dd></div>`).join('')}</dl>`);}
 else if(mode==='wrong')panel(passageLine('vera','wrong'),[['Revoir les documents',close],...(s.seals?[]:[['Je n’ai plus de Sceaux.',()=>show('empty')]])]);
 else if(mode==='empty')panel(passageLine('vera','empty')+'<p>Les documents restent accessibles. Tu peux recommencer la même affaire pour retrouver tes Sceaux.</p>',[['Reprendre la lecture',close]]);
 else if(mode==='success')panel(passageLine('vera','success'),[['Une théorie de plus confirmée.',close],['Ravi d’avoir pu vous aider.',close]]);
 }
 show(stage);dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',()=>{dialog.remove();if(page===passageGames[kind].page){const top=passageRun(kind).state.solved?0:binderDocumentScroller().scrollTop;renderPassageGame(kind);binderDocumentScroller().scrollTop=top;}},{once:true});masteryShowDialog(dialog);
}

function passageBindBoard(root,run){
 const host=root.querySelector('[data-pg-board]');if(!host)return;
 const modes=[['who','Par personnage'],['object','Objets → destinations']],marks=['·','✕','✓'],labels=['Inconnu','Éliminé','Retenu'];
 function draw(){
  const current=passageRun('intelligence');if(!host.isConnected||current?.seed!==run.seed)return;
  const d=current.definition,s=current.state,view=s.boardView||{mode:'who',who:0,object:0},mode=view.mode==='object'?'object':'who',subject=Number.isInteger(view[mode])?view[mode]:0;
  host.innerHTML=`<div class="pg-board-modes" role="group" aria-label="Vue des déductions">${modes.map(([key,label])=>`<button type="button" data-pg-board-mode="${key}" aria-pressed="${mode===key}">${label}</button>`).join('')}</div><div class="pg-board-subjects" role="group" aria-label="Choisir une fiche">${d.names[mode].map((name,index)=>`<button type="button" data-pg-board-subject="${index}" aria-pressed="${subject===index}">${esc(name)}</button>`).join('')}</div><div class="pg-board-lists">${(mode==='who'?['object','where']:['where']).map(field=>`<h3>${field==='object'?'Objets possibles':'Destinations possibles'}</h3>${d.names[field].map((name,index)=>{const key=[mode,subject,field,index].join(':'),value=s.deductions?.[key]||0;return `<button type="button" class="pg-board-row" data-pg-board-field="${field}" data-pg-board-index="${index}" data-state="${value}" aria-label="${esc(name+' : '+labels[value]+'. Changer l’état.')} "><span class="pg-board-name">${esc(name)}</span><span class="pg-board-mark" aria-hidden="true">${marks[value]}</span></button>`;}).join('')}`).join('')}</div><div class="pg-board-legend"><span>· Inconnu</span><span>✕ Éliminé</span><span>✓ Retenu</span></div><p class="pg-board-status" role="status" aria-live="polite">Appuie sur une ligne pour changer son état.</p>`;
  host.querySelectorAll('[data-pg-board-mode]').forEach(button=>button.onclick=()=>{if(passageApply('intelligence',{type:'boardView',mode:button.dataset.pgBoardMode},run.seed))draw();});
  host.querySelectorAll('[data-pg-board-subject]').forEach(button=>button.onclick=()=>{if(passageApply('intelligence',{type:'boardView',mode,subject:Number(button.dataset.pgBoardSubject)},run.seed))draw();});
  host.querySelectorAll('[data-pg-board-field]').forEach(button=>button.onclick=()=>{const field=button.dataset.pgBoardField,index=Number(button.dataset.pgBoardIndex),value=(Number(button.dataset.state)+1)%3;if(!button.isConnected||!passageApply('intelligence',{type:'deduction',from:mode,subject,to:field,index,value},run.seed))return;button.dataset.state=value;button.setAttribute('aria-label',d.names[field][index]+' : '+labels[value]+'. Changer l’état.');button.querySelector('.pg-board-mark').textContent=marks[value];host.querySelector('.pg-board-status').textContent=d.names[field][index]+' : '+labels[value].toLowerCase()+'.';});
 }
 draw();
}
