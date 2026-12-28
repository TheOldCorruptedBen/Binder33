// Accept only simple note formatting; saved or pasted markup never supplies attributes.
function passageNotesSafeHtml(value){
 const template=document.createElement('template');template.innerHTML=String(value);
 const clean=node=>{if(node.nodeType===Node.TEXT_NODE)return esc(node.data);if(node.nodeType!==Node.ELEMENT_NODE)return '';if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName))return '';const tags={B:'b',STRONG:'b',S:'s',STRIKE:'s',DEL:'s',BR:'br',DIV:'div',P:'div'};const tag=tags[node.tagName],inside=Array.from(node.childNodes,clean).join('');return !tag?inside:tag==='br'?'<br>':'<'+tag+'>'+inside+'</'+tag+'>';};
 return Array.from(template.content.childNodes,clean).join('');
}
let passageNotesController;
function passageBindNotes(root,run){
 passageNotesController?.abort();const notes=root.querySelector('[data-pg-notes]');if(!notes)return;
 const controller=new AbortController();passageNotesController=controller;const signal=controller.signal;
 let range=null,lastHtml=notes.innerHTML;
 const remember=()=>{if(!notes.isConnected){controller.abort();return;}const selection=getSelection();if(selection?.rangeCount&&notes.contains(selection.anchorNode)&&notes.contains(selection.focusNode)){range=selection.getRangeAt(0).cloneRange();root.querySelectorAll('[data-pg-format]').forEach(button=>button.setAttribute('aria-pressed',String(document.queryCommandState(button.dataset.pgFormat))));}};
 const save=()=>{const text=notes.innerText;if(text.length>1500){notes.innerHTML=lastHtml;range=null;return;}lastHtml=passageNotesSafeHtml(notes.innerHTML);passageApply('intelligence',{type:'notes',value:text,html:lastHtml},run.seed);remember();};
 document.addEventListener('selectionchange',remember,{signal});
 notes.addEventListener('input',save,{signal});
 notes.addEventListener('drop',event=>{event.preventDefault();},{signal});
 notes.addEventListener('paste',event=>{event.preventDefault();const selection=getSelection(),selected=selection&&notes.contains(selection.anchorNode)?selection.toString().length:0;const text=(event.clipboardData?.getData('text/plain')||'').slice(0,Math.max(0,1500-notes.innerText.length+selected));document.execCommand('insertText',false,text);},{signal});
 root.querySelectorAll('[data-pg-format]').forEach(button=>{
  button.addEventListener('pointerdown',event=>{remember();event.preventDefault();},{signal});
  button.addEventListener('click',()=>{if(!range||!notes.contains(range.commonAncestorContainer))return;notes.focus({preventScroll:true});const selection=getSelection();selection.removeAllRanges();selection.addRange(range);document.execCommand('styleWithCSS',false,false);document.execCommand(button.dataset.pgFormat,false);save();},{signal});
 });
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
 <section class="ma-box pg-case"><h2>Affaire 033</h2><h3>${esc(d.title)}</h3><p>${esc(d.summary)}</p>${s.opened?`<p class="ma-hint">Ces relevés concernent tous le même colis. Il doit respecter chaque entrée applicable. Les possibilités citées sont des alternatives ; aucune entrée ne désigne à elle seule une preuve.</p><div class="pg-case-documents">${d.documents.map(doc=>`<details class="ma-document"><summary>${passageDossierArt()}<strong>${esc(doc.title)}</strong></summary><ul>${doc.rows.map(row=>`<li>${passageDossierRow(d,row)}</li>`).join('')}</ul></details>`).join('')}</div><p class="ma-hint">Relire les documents et prendre des notes est gratuit.</p>`:`<div class="pg-sealed-files" aria-label="${d.documents.length} documents scellés">${d.documents.map(()=>passageDossierArt()).join('')}</div><button class="ma-primary pg-dossier-open" data-pg-open-dossier>Ouvrir le dossier · ${d.openCost} Sceaux</button><p class="ma-hint">Tous les documents seront ensuite consultables librement.</p>`}</section>
 ${s.opened?`<section class="ma-box pg-notebook"><h2>Ton carnet de déduction</h2><div class="pg-notes-toolbar" role="group" aria-label="Mise en forme du carnet"><button type="button" data-pg-format="bold" aria-label="Gras" aria-pressed="false"><strong>G</strong></button><button type="button" data-pg-format="strikeThrough" aria-label="Barrer" aria-pressed="false"><s>Barré</s></button></div><div id="pg-notes-label">Tes notes</div><div class="pg-notes-editor" data-pg-notes data-binder-native-scroll contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="pg-notes-label" spellcheck="false">${typeof s.notesHtml==='string'?passageNotesSafeHtml(s.notesHtml):esc(s.notes)}</div></section>`:''}
 <section class="ma-box pg-theory"><h2>Ta théorie</h2>${Object.entries(passageDossierFields).map(([k,label])=>`<label>${label}<select data-pg-theory="${k}" ${s.opened?'':'disabled'}>${options(k)}</select></label>`).join('')}<button class="ma-primary pg-theory-submit" data-pg-theory-submit ${!s.opened||s.seals<1||!Object.values(s.hypothesis).every(Number.isInteger)?'disabled':''}>Proposer · 1 Sceau</button>${s.opened&&s.seals===0?'<p role="status">Tu peux continuer à étudier les documents, ou recommencer pour retrouver tes Sceaux.</p>':''}</section>`;
}
function passageBindDossier(root,run){
 root.querySelector('[data-pg-vera]').onclick=()=>passageVeraDialogue('intro');
 root.querySelector('[data-pg-open-dossier]')?.addEventListener('click',()=>passageVeraDialogue('open'));
 root.querySelector('[data-pg-theory-submit]').onclick=()=>passageVeraDialogue('theory');
 root.querySelectorAll('[data-pg-theory]').forEach(input=>input.onchange=()=>{if(input.value!=='')passageApply('intelligence',{type:'hypothesis',field:input.dataset.pgTheory,value:Number(input.value)},run.seed);else{const next=structuredClone(passageRun('intelligence'));next.state.hypothesis[input.dataset.pgTheory]='';passageSaveRun('intelligence',next);}root.querySelector('[data-pg-theory-submit]').disabled=passageRun('intelligence').state.seals<1||!Object.values(passageRun('intelligence').state.hypothesis).every(Number.isInteger);});
 passageBindNotes(root,run);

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
 else if(mode==='help')panel(`« Ouvrir ce dossier coûte <strong>${d.openCost} Sceaux</strong> et donne accès à tous ses documents. Ensuite, lire et prendre des notes est gratuit. Chaque théorie complète coûte <strong>1 Sceau</strong>, seulement après ta confirmation. Une réponse incorrecte ne révèle rien sur tes choix. Aucun chrono. Recommencer restaure tes ${d.initial} Sceaux sur la même affaire. »`);
 else if(mode==='open'){if(s.opened){show('intro');return;}panel(`« ${passageLine('vera','open',false)} Ouvrir ce dossier te coûtera <strong>${d.openCost} Sceaux</strong>. »`,[['Ouvrir · '+d.openCost+' Sceaux',()=>{if(apply({type:'open'}))panel(passageLine('vera','opened'),[['Examiner les documents',close]]);}]]);}
 else if(mode==='theory'){if(!s.opened){show('open');return;}if(s.seals<1){show('empty');return;}if(!Object.values(s.hypothesis).every(Number.isInteger)){panel('« Choisis d’abord un porteur, un objet et une destination dans ton tableau. Une théorie complète sera plus utile qu’un début de phrase. »');return;}panel(passageLine('vera','theory')+'<p>Confirmer cette théorie coûtera <strong>1 Sceau</strong>.</p>',[['Confirmer · 1 Sceau',()=>{if(apply({type:'finish'}))show(passageRun(kind).state.solved?'success':'wrong');}]],`<dl class="pg-case-solution">${Object.entries(passageDossierFields).map(([k,label])=>`<div><dt>${label}</dt><dd>${esc(d.names[k][s.hypothesis[k]])}</dd></div>`).join('')}</dl>`);}
 else if(mode==='wrong')panel(passageLine('vera','wrong'),[['Revoir les documents',close],...(s.seals?[]:[['Je n’ai plus de Sceaux.',()=>show('empty')]])]);
 else if(mode==='empty')panel(passageLine('vera','empty')+'<p>Les documents restent accessibles. Tu peux recommencer la même affaire pour retrouver tes Sceaux.</p>',[['Reprendre la lecture',close]]);
 else if(mode==='success')panel(passageLine('vera','success'),[['Une théorie de plus confirmée.',close],['Ravi d’avoir pu vous aider.',close]]);
 }
 show(stage);dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',()=>{dialog.remove();if(page===passageGames[kind].page){const top=passageRun(kind).state.solved?0:binderDocumentScroller().scrollTop;renderPassageGame(kind);binderDocumentScroller().scrollTop=top;}},{once:true});masteryShowDialog(dialog);
}
