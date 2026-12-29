'use strict';
const masteryTraitKinds={'Agilité':'agility','Perception':'perception','Intelligence':'intelligence','Charisme':'charisma','Chance':'chance'};
const masteryHosts={agility:['Les Trois Comptoirs','Trois comptoirs. Une seule pièce recherchée.','orin'],perception:['Silas · L’Archiviste','Un détail suffit. À toi de l’éclairer.','silas'],intelligence:['Véra · L’Enquêtrice','Trois récits. Une seule histoire.','vera'],charisma:['Alma · L’Aubergiste','Écoute-les. Le chemin commence ici.','alma'],chance:['Norozora Rono · L’Éclaireur égaré','Je connais le chemin. Suis-moi.','norozora']};
function masteryKinds(q){return classCharacteristics(q.target).map(x=>masteryTraitKinds[x.name]).filter(Boolean);}
function masteryRate(kind,card,q,previous){
 if(kind==='agility')return card.origin==='purchase'?20:10;
 if(kind==='perception')return card.origin==='bulk'?10:rpgExplorationPurchase(card)?7:5;
 if(kind==='intelligence'){const key=trioKey(card);return String(card.ref||'').trim()&&!(q.references||[]).includes(key)&&!previous.some(c=>c.reference===key)?10:5;}
 if(kind==='charisma')return card.origin==='gift'||isTrade(card)?10:5;
 return card.origin==='booster'?10:5;
}
function masteryEnsure(q){
 if(!q||q.completedAt)return false;
 let changed=false;
 if(!q.openedAt){q.openedAt=new Date().toISOString();changed=true;}
 if(!Array.isArray(q.cards)){
  const baseline=new Set((q.ids||[]).map(String));
  q.cards=state.cards.filter(c=>!baseline.has(String(c.id))).map(c=>({id:String(c.id),reference:trioKey(c)}));changed=true;
 }
 if(!Array.isArray(q.references)){const baseline=new Set((q.ids||[]).map(String));q.references=state.cards.filter(c=>baseline.has(String(c.id))).map(trioKey);changed=true;}
 if(q.firstId==null){q.firstId=q.cards.length?Math.min(...q.cards.map(c=>Number(c.id))):state.nextId;changed=true;}
 const kinds=masteryKinds(q);if(!kinds.length)return changed;
 if(!q.adventure){q.adventure={schema:1,activeKind:kinds[0],episodes:Object.fromEntries(kinds.map(kind=>[kind,B33Mastery.create(kind,q.rank,q.target+'|'+q.rank+'|'+q.openedAt+'|'+q.firstId+'|'+kind)]))};changed=true;}
 const cards=new Map(state.cards.map(c=>[String(c.id),c]));
 for(let i=0;i<q.cards.length;i++){
  const record=q.cards[i],card=cards.get(String(record.id));if(!card)continue;
  if(!record.units){record.units=Object.fromEntries(kinds.map(kind=>[kind,kind==='agility'?(card.origin==='purchase'?10:5):masteryRate(kind,card,q,q.cards.slice(0,i))]));changed=true;}
  for(const kind of kinds){const ep=q.adventure.episodes[kind];if(!ep)continue;const credited=B33Mastery.credit(ep,record.id,record.units[kind]);if(credited){q.adventure.episodes[kind]=credited;changed=true;}}
 }
 return changed;
}
function masteryRecordCard(q,card){
 if(!q||!card||(q.ids||[]).map(String).includes(String(card.id))||Number(card.id)<q.firstId||q.cards.some(c=>String(c.id)===String(card.id)))return;
 masteryEnsure(q);
 const kinds=masteryKinds(q),units=Object.fromEntries(kinds.map(kind=>[kind,masteryRate(kind,card,q,q.cards)]));
 q.cards.push({id:String(card.id),reference:trioKey(card),units});
 for(const kind of kinds){const next=B33Mastery.credit(q.adventure.episodes[kind],card.id,units[kind]);if(next)q.adventure.episodes[kind]=next;}
}
// A personal quiz run is linked to the active agility episode at its start.
// Closing or replaying starts a new streak; stored credits share the card cap.
function masteryQuizBegin(){
 if(checkBinderStorage())return null;
 const q=classActiveMastery(),e=q?.adventure?.episodes?.agility;
 if(!e||e.solved)return null;
 const progression=state.rpg.classProgression;
 progression.quizSequence=(Number(progression.quizSequence)||0)+1;
 savePlayerBookkeeping();
 return {id:progression.quizSequence,quest:masteryId(q),nextIndex:0,streak:0};
}
function masteryQuizAnswer(session,index,correct,assisted=false){
 if(!session||index!==session.nextIndex||checkBinderStorage())return 0;
 session.nextIndex++;
 if(!correct||assisted){session.streak=0;return 0;}
 session.streak++;
 if(session.streak%10!==0)return 0;
 const q=classActiveMastery(),e=q?.adventure?.episodes?.agility;
 if(!e||e.solved||masteryId(q)!==session.quest)return 0;
 const next=B33Mastery.credit(e,'quiz:'+session.id+':'+index,5);
 if(!next)return 0;
 q.adventure.episodes.agility=next;
 savePlayerBookkeeping();
 return next.earnedUnits-e.earnedUnits;
}
function masteryAllSolved(q){return !!q?.adventure&&masteryKinds(q).every(kind=>q.adventure.episodes[kind]?.solved);}
function masteryAmount(n){return (n/10).toLocaleString('fr-FR',{maximumFractionDigits:1});}
function masteryId(q){return [q.target,q.rank,q.openedAt,q.firstId].join('|');}
// Acquisition progress is distinct from the spendable inventory. No episode is mutated here.
function masteryTokens(e){
 const need=e.capUnits,count=Math.ceil(need/10),earned=Math.min(need,e.earnedUnits),icon={agility:'coin',perception:'lamp',intelligence:'seal',charisma:'link',chance:'compass'}[e.kind];
 return `<div class="ma-token-row" role="img" aria-label="${esc(masteryAmount(earned)+' sur '+masteryAmount(need)+' '+B33Mastery.resource[e.kind]+' gagnés')}">${Array.from({length:count},(_,i)=>{const n=Math.max(0,Math.min(10,earned-i*10));return `<span class="ma-token ${n===10?'is-full':n>0?'is-half':'is-empty'}" aria-hidden="true">${masteryIcon(icon)}<span class="ma-token-fill">${masteryIcon(icon)}</span></span>`;}).join('')}</div>`;
}
const masteryResourceRules={agility:'1 carte achetée = 2 jetons · Autre carte = 1 jeton · Quiz : 10 bonnes réponses consécutives sans Passe-droit = ½ jeton',perception:'Bulk = 1 charge · Achat en exploration = 0,7 charge · Autre carte = ½ charge',intelligence:'Référence inédite = 1 sceau · Autre carte = ½ sceau',charisma:'Don ou trade = 1 marque · Autre carte = ½ marque',chance:'Carte de booster = 1 éclat · Autre carte = ½ éclat'};
function masterySummary(q){
 const kinds=masteryKinds(q),done=kinds.filter(k=>q.adventure?.episodes[k]?.solved).length;
 return `<section class="rpg-panel system-class class-mastery"><small>ÉPREUVE DE MAÎTRISE</small><h3>${esc(q.target)} · Strate ${classStratumLabel(q.rank)}</h3>${kinds.map(kind=>{const e=q.adventure?.episodes[kind];return `<div class="mastery-chapter"><h4>${esc(B33Mastery.titles[kind])}</h4>${e?masteryTokens(e):'<p>Préparation de l’épreuve</p>'}<p class="ma-acquisition-rule">${esc(masteryResourceRules[kind])}</p>${e?.solved?'<p class="ma-done">✓ Épreuve accomplie</p>':''}<button type="button" data-mastery-enter="${kind}">${e?.solved?'Revoir l’épreuve':e?.revision?'Reprendre l’épreuve':'Entrer dans l’épreuve'}</button></div>`;}).join('')}${kinds.length>1?`<p>${done} / ${kinds.length} épreuves accomplies</p>`:''}${masteryAllSolved(q)?'<button id="rpg-mastery">Valider la maîtrise</button>':''}${systemFooter('MOD_MASTERY')}</section>`;
}
function masteryEnter(kind){const q=classActiveMastery();if(!q||checkBinderStorage()||!masteryKinds(q).includes(kind))return;masteryEnsure(q);q.adventure.activeKind=kind;savePlayerBookkeeping();page='mastery-adventure';render();binderDocumentScroller().scrollTop=0;}
function masteryLeave(){if(checkBinderStorage())return;savePlayerBookkeeping();page='player';render();binderDocumentScroller().scrollTop=0;}
function masteryAction(kind,action,revision,expected){
 if(checkBinderStorage())return;const q=classActiveMastery();if(!q||masteryId(q)!==expected)return;
 const ep=q.adventure?.episodes[kind];if(!ep||ep.revision!==revision){renderMasteryAdventure();return;}
 const next=B33Mastery.act(ep,action);if(!next)return;
 q.adventure.episodes[kind]=next;savePlayerBookkeeping();const top=binderDocumentScroller().scrollTop;renderMasteryAdventure();binderDocumentScroller().scrollTop=top;
}
function masteryReset(kind,revision,expected){
 const q=classActiveMastery();if(!q||checkBinderStorage()||masteryId(q)!==expected||q.adventure?.episodes[kind]?.revision!==revision)return;
 if(!confirm('Recommencer cette énigme ? Le parcours restera identique. Les ressources gagnées grâce à tes ajouts seront restituées ; les objets échangés seront remis à zéro. Le plafond ne sera pas renouvelé. Tes cartes, ta classe et tes strates acquises restent intactes.'))return;
 if(checkBinderStorage()||classActiveMastery()!==q||q.adventure.episodes[kind].revision!==revision)return;
 q.adventure.episodes[kind]=B33Mastery.reset(q.adventure.episodes[kind]);savePlayerBookkeeping();renderMasteryAdventure();
}
const masteryArt=(name,alt)=>['orin','mira','nox'].includes(name)?`<picture class="ma-portrait"><source media="(prefers-reduced-motion: reduce)" srcset="mastery-art/${name}.webp"><img src="mastery-art/${name}-idle.webp" alt="${esc(alt)}" width="384" height="384"></picture>`:`<img class="ma-portrait" src="mastery-art/${name}.webp" alt="${esc(alt)}" width="384" height="384">`;
const masteryDialogueArt=(person,alt)=>`<div class="ma-scene-art"><img src="mastery-art/${person}-dialogue.webp" alt="${esc(alt)}" width="768" height="768"></div>`;
function masteryIcon(type){
 const edge='#a4f7e8',light='#63e5cf',shade='#238f8d',dark='#123c47';
 const shapes={
 coin:`<path d="M4 13 10 9h12l6 4v9l-6 4H10l-6-4Z" fill="${shade}"/><path d="M4 13 10 9h12l6 4-6 5H10Z" fill="${light}"/><path d="M4 18 10 22h12l6-4M10 18v8m12-8v8" stroke="${edge}"/><path d="M12 12h8v3h-8Z" fill="${dark}"/>`,
 shard:`<path d="m10 5 15-3-3 19-16 9 2-17Z" fill="${shade}"/><path d="m10 5 7 6-9 13M17 11l8-9-3 19-5-10-11 19" fill="${light}"/><path d="m10 5 15-3-3 19-16 9 2-17Z" fill="none" stroke="${edge}"/>`,
 seal:`<path d="m10 3 12 0 8 8v10l-8 8H10l-8-8V11Z" fill="${shade}" stroke="${edge}"/><path d="m12 8 8 0 5 5v6l-5 5h-8l-5-5v-6Z" fill="${light}"/><path d="M12 10h8l3 4v4l-3 4h-8l-3-4v-4Z" fill="${dark}"/>`,
 card:`<path d="M7 2h18v28H7Z" fill="${dark}" stroke="${edge}"/><path d="M9 8V4h4m10 20v4h-4" stroke="${light}"/><text x="16" y="21" text-anchor="middle" fill="${light}" font-family="monospace" font-size="13" font-weight="bold">33</text>`,
 lamp:`<path d="M10 9h12v18H10ZM8 28h16M8 9h16M12 8V5h8v3" fill="${dark}" stroke="${edge}"/><path d="m16 13 4 6-4 5-4-5Z" fill="${light}"/>`,
 link:`<path d="m12 8 7-5 10 10-8 8-5-5M20 24l-7 5L3 19l8-8 5 5" fill="${shade}" stroke="${edge}"/><path d="m12 15 8 4" stroke="${light}"/>`,
 file:`<path d="M8 2h12l5 6v22H8Z" fill="#b9bc9d" stroke="#e1e2c7"/><path d="M20 2v7h5M12 15h9M12 20h9M12 25h5" fill="none" stroke="#35595c"/>`,
 contract:`<path d="M8 3h12l6 6v17H6V5Z" fill="${shade}" stroke="${edge}"/><path d="M20 3v7h6" fill="${light}" stroke="${edge}"/><path d="M10 10h6M10 14h10M10 18h6" stroke="${light}"/><path d="m18 25-1 5 4-2 4 2-1-5" fill="${shade}" stroke="${edge}"/><path d="m18 20 5 0 3 3-3 4h-5l-3-4Z" fill="${light}" stroke="${edge}"/><path d="m20 21 3 2-3 2-2-2Z" fill="${dark}"/>`,
 compass:`<path d="m11 3 10 0 8 8v10l-8 8H11l-8-8V11Z" fill="${dark}" stroke="${edge}"/><path d="m21 8-3 11-9 5 4-11Z" fill="${light}"/><path d="m13 13 5 6" stroke="${shade}"/>`,
 case:`<path d="M3 10h26v17H3ZM7 5h18v5H7Z" fill="${shade}" stroke="${edge}"/><path d="M3 15h26M13 13h6v7h-6Z" fill="${light}" stroke="${dark}"/>`,
 key:`<path d="M13 3h10v10H13ZM13 13 4 24v5h5v-4h5v-5l4-7" fill="${shade}" stroke="${edge}"/><path d="M16 6h4v4h-4Z" fill="${dark}"/>`,
 ribbon:`<path d="M11 3h10v16l5 10-10-5-10 5 5-10Z" fill="${shade}" stroke="${edge}"/><path d="M14 4h4v18h-4Z" fill="${light}"/>`,
 ink:`<path d="M12 3h8v5l5 5v15H7V13l5-5Z" fill="${shade}" stroke="${edge}"/><path d="M9 17h14v8H9Z" fill="${dark}"/><path d="M12 3h8v4h-8" fill="${light}"/>`,
 charm:`<path d="M12 3h8v6h-8ZM16 9v5m-8 5 8-6 8 6-8 10Z" fill="${shade}" stroke="${edge}"/><path d="m12 19 4-3 4 3-4 5Z" fill="${light}"/>`
 };
 return `<svg class="ma-icon ma-icon-${type}" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke-width="1.5" shape-rendering="crispEdges">${shapes[type]||shapes[type==='bound'?'seal':'shard']}</svg>`;
}
function masteryButton(label,action,disabled=false,extra=''){return `<button type="button" data-ma-action="${esc(JSON.stringify(action))}" ${disabled?'disabled':''} ${extra}>${label}</button>`;}
function masteryCostButton(label,action,e,cost=10,disabled=false){return masteryButton(label,action,disabled||B33Mastery.balance(e)<cost||e.solved||e.state.failed);}
function masteryItemName(k){return {coin:'Jeton',shard:'Éclat',seal:'Sceau',charm:'Breloque',case:'Écrin',key:'Clé',ribbon:'Ruban',bound:'Sceau lié',ink:'Encre',contract:'Contrat',goal:'Carte #33'}[k]||k;}
function masteryItem(k,n){return `<span class="ma-item">${masteryIcon(k==='goal'?'card':k)}<span>${k==='coin'?masteryAmount(n):n} ${esc(masteryItemName(k))}${(k==='coin'?n>10:n>1)&&k!=='goal'?'s':''}</span></span>`;}
function masteryShortage(e,offer){
 const missing=Object.entries(offer.give).filter(([k,n])=>(e.state.inventory[k]||0)<n).map(([k,n])=>masteryItem(k,n-(e.state.inventory[k]||0)));
 return missing.length?`<small class="ma-shortage">Il te manque ${missing.join('<span> + </span>')}</small>`:'';
}
function masteryInventory(e,d){
 const items=[...new Set(['coin',...d.offers.flatMap(o=>[...Object.keys(o.give),...Object.keys(o.take)])])].filter(k=>k!=='goal');
 return `<div class="ma-inventory" role="list" aria-label="Inventaire de la besace">${items.map(k=>{const n=e.state.inventory[k]||0;return `<div class="ma-slot ${n===0?'is-empty':''}" role="listitem" data-ma-item="${k}"><small>${esc(k==='coin'?'Jeton':masteryItemName(k))}</small><div>${masteryIcon(k)}<span class="ma-quantity">×${k==='coin'?masteryAmount(n):n}</span></div></div>`;}).join('')}</div>`;
}
const masteryMerchants={orin:{name:'Orin · Le Changeur',line:'Chaque pièce a son prix. Parlons affaires.'},mira:{name:'Mira · La Colporteuse',line:'Ce sceau ouvre bien des portes.'},nox:{name:'Nox · Le Gardien',line:'La trente-troisième attend son échange.'}};
function masteryJoinWords(items){return items.length>1?items.slice(0,-1).join(', ')+' et '+items.at(-1):(items[0]||'');}
function masteryTradeWords(items){return masteryJoinWords(Object.entries(items).map(([k,n])=>(k==='coin'?masteryAmount(n):n)+' '+masteryItemName(k)+((k==='coin'?n>10:n>1)&&k!=='goal'?'s':'')));}
function masterySpokenWords(items){
 const counts=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize'];
 const nouns={coin:['Jeton','Jetons'],shard:['Éclat','Éclats'],seal:['Sceau','Sceaux'],charm:['Breloque','Breloques'],case:['Écrin','Écrins'],key:['Clé','Clés'],ribbon:['Ruban','Rubans'],bound:['Sceau lié','Sceaux liés'],ink:['dose d’Encre','doses d’Encre'],contract:['Contrat','Contrats'],goal:['Carte #33','Cartes #33']};
 return masteryJoinWords(Object.entries(items).map(([k,n])=>{const amount=k==='coin'?n/10:n,quantity=amount===1&&['charm','key','ink','goal'].includes(k)?'une':counts[amount]??String(amount).replace('.',',');return quantity+' '+(nouns[k]?.[amount===1?0:1]||masteryItemName(k));}));
}
function masteryTradeSpeech(offer,used=false,missing=false){
 if(used)return {orin:'Marché conclu. Cette offre a déjà changé de mains.',mira:'Tu as déjà emporté ceci. J’espère que tu en feras bon usage.',nox:'Cet échange est scellé.'}[offer.person];
 const goods=masterySpokenWords(offer.take),price=masterySpokenWords(offer.give);
 const line={orin:`Pour ${goods}, il me faut ${price}. Un échange net, et chacun repart avec son dû.`,mira:`Tu t’intéresses à ${goods} ? Apporte-moi ${price}, et nous ferons affaire.`,nox:`${price.charAt(0).toUpperCase()+price.slice(1)}. Voilà ce que demande le passage. En retour, tu recevras ${goods}.`}[offer.person];
 return line+(missing?' '+{orin:'Il manque encore quelque chose sur le comptoir.',mira:'Ta besace n’est pas encore prête. Repasse me voir.',nox:'Les conditions ne sont pas réunies.'}[offer.person]:'');
}
function masteryEmptyCounter(){return '<img class="ma-empty-counter" src="mastery-art/nox-counter.webp" width="768" height="768" alt="Un comptoir vide, dans la pénombre">';}
function masteryOfferKey(offer){return JSON.stringify(Object.entries(offer.take).sort(([a],[b])=>a.localeCompare(b)));}
function masteryOfferGroups(d,person){const groups=new Map();for(const offer of d.offers.filter(o=>o.person===person)){const key=masteryOfferKey(offer);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(offer);}return [...groups.values()];}
function masteryTradeView(e,d){return `<section class="ma-box ma-bag"><h2>Ta besace</h2>${masteryInventory(e,d)}</section>${Object.entries(masteryMerchants).map(([id,{name,line}])=>{const known=B33Mastery.merchantKnown(e,id),available=B33Mastery.merchantAvailable(e,id),unknown=id==='nox'&&!known;return `<section class="ma-box ma-merchant" data-ma-merchant="${id}"><div class="ma-merchant-head">${available?masteryArt(id,unknown?'Une silhouette dans la pénombre':name):masteryEmptyCounter()}<div class="ma-counter"><h2>${unknown?'Comptoir du fond':esc(name)}</h2><p class="ma-quote">${unknown?(available?'Une silhouette se tient dans la pénombre…':'Personne derrière le comptoir.'):`« ${esc(line)} »`}</p><button type="button" class="ma-greet" data-ma-greet="${id}" aria-haspopup="dialog">${known?'Parler':'Saluer'}</button></div></div>${known?`<div class="ma-stall" aria-label="Étal de ${esc(name)}">${masteryOfferGroups(d,id).map(offers=>{const o=offers[0];return `<button type="button" class="ma-stock-item" data-ma-offer="${o.id}" aria-haspopup="dialog" aria-label="Parler à ${esc(name)} : ${esc(masteryTradeWords(o.take))}">${Object.entries(o.take).map(([k,n])=>masteryItem(k,n)).join('<span class="ma-plus">+</span>')}${offers.every(x=>e.state.used.includes(x.id))?'<small>✓ Échangé</small>':''}</button>`;}).join('')}</div>`:''}</section>`;}).join('')}`;}

async function masteryGreetingMotion(dialog,opening){
 dialog._maMotion?.cancel();
 if(typeof dialog.animate!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const panel=dialog.querySelector('.ma-scene-panel'),art=dialog.querySelector('.ma-scene-art');
 const frames=[{transform:'scale(0, .004)'},{transform:'scale(1, .004)',offset:.4},{transform:'scale(1, 1)'}];
 const options={duration:opening?420:300,easing:'ease-in-out',direction:opening?'normal':'reverse'};
 const animations=[panel.animate(frames,options),art.animate([{opacity:0},{opacity:1}],options)];
 const motion={cancel:()=>animations.forEach(a=>a.cancel())};dialog._maMotion=motion;
 try{await Promise.all(animations.map(a=>a.finished));}catch{}finally{if(dialog._maMotion===motion)dialog._maMotion=null;}
}
function masteryDialogReadStart(dialog){
 const heading=dialog.querySelector('.ma-dialog-heading h2'),panel=dialog.querySelector('.ma-scene-panel');
 heading?.focus({preventScroll:true});if(panel)panel.scrollTop=0;dialog.scrollTop=0;
}
function masteryShowDialog(dialog){
 document.body.append(dialog);dialog.showModal();masteryDialogReadStart(dialog);
 requestAnimationFrame(()=>{if(dialog.open&&dialog.contains(document.activeElement)&&document.activeElement===dialog.querySelector('.ma-dialog-heading h2'))masteryDialogReadStart(dialog);});
 masteryGreetingMotion(dialog,true);
}
function masteryGreetingIntro(e,d,person){
 const names={coin:'des <strong>Jetons</strong>',shard:'des <strong>Éclats</strong>',seal:'des <strong>Sceaux</strong>',charm:'des <strong>Breloques</strong>',case:'des <strong>Écrins</strong>',key:'des <strong>Clés</strong>',ribbon:'des <strong>Rubans</strong>',bound:'des <strong>Sceaux liés</strong>',ink:'de l’<strong>Encre</strong>',contract:'des <strong>Contrats</strong>',goal:'la <strong>Carte #33</strong>'};
 const items=[...new Set(d.offers.filter(o=>o.person===person).flatMap(o=>Object.keys(o.take)))].map(k=>names[k]||esc(masteryItemName(k)));
 const goods=masteryJoinWords(items);
 return {orin:`Salut, p’tit gars ! Moi, c’est Orin. Sur mon comptoir, tu trouveras ${goods}. Regarde ce qui t’intéresse, on parlera affaires ensuite.`,mira:`Bienvenue, voyageur. Je suis Mira. Parmi mes trouvailles, je peux te proposer ${goods}. Peut-être y trouveras-tu ton bonheur…`,nox:`Je suis Nox. Je veille sur ${goods}. Prends le temps de choisir ce que tu viens chercher.`}[person];
}
function masteryGreetingDialog(person,expected,opener){
 if(checkBinderStorage()||document.querySelector('dialog[open]'))return;
 const q=classActiveMastery(),e=q?.adventure?.episodes?.agility;
 if(!e||masteryId(q)!==expected||!masteryMerchants[person]||e.solved)return;
 const available=B33Mastery.merchantAvailable(e,person),d=B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1),merchant=masteryMerchants[person];
 const dialog=document.createElement('dialog');dialog.className='ma-trade-dialog ma-encounter-dialog ma-scene-dialog';dialog.setAttribute('aria-labelledby','ma-greeting-name');
 dialog.innerHTML=`<div class="ma-scene">${available?masteryDialogueArt(person,merchant.name):`<div class="ma-scene-art">${masteryEmptyCounter()}</div>`}<div class="ma-page ma-dialog-content ma-scene-panel"><div class="ma-dialog-heading"><div><small>${available?'RENCONTRE':'SILENCE DU SYSTÈME'}</small><h2 id="ma-greeting-name" tabindex="-1" autofocus>${available?esc(merchant.name):'Comptoir du fond'}</h2></div></div><div class="ma-dialog-speech" id="ma-greeting-speech" aria-live="polite">${available?`« ${masteryGreetingIntro(e,d,person)} »`:'Bah… y’a personne ici ? Le Système a peut-être oublié de réveiller Nox. Reviens un peu plus tard…'}</div><div class="ma-dialog-actions">${available?'<button type="button" id="ma-greeting-ask">Vous avez pas une #33 ?</button>':''}<button type="button" id="ma-greeting-bye">${available?'Au revoir':'Revenir plus tard'}</button></div></div></div>`;
 let closing=false;
 const close=async()=>{
  if(closing)return;closing=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
  if(available&&!checkBinderStorage()&&page==='mastery-adventure'&&classActiveMastery()===q&&masteryId(q)===expected){
   const current=q.adventure.episodes.agility,next=B33Mastery.act(current,{type:'greet',person});
   if(next){q.adventure.episodes.agility=next;savePlayerBookkeeping();}
  }
  await masteryGreetingMotion(dialog,false);if(dialog.open)dialog.close();
 };
 dialog.querySelector('#ma-greeting-bye').onclick=close;
 const ask=dialog.querySelector('#ma-greeting-ask');if(ask)ask.onclick=()=>{
  dialog.querySelector('#ma-greeting-speech').innerHTML={orin:'« Une <strong>Carte #33</strong> ? Pas chez moi, p’tit gars. Demande à <strong>Mira</strong>, elle entend tout ce qui circule. À bientôt, p’tite tête ! »',mira:'« La <strong>Carte #33</strong> ? On raconte que <strong>Nox</strong>, au comptoir du fond, en garde une. S’il est là, pose-lui donc la question… »',nox:'« La <strong>Carte #33</strong> est bien ici. Mon étal te montrera ce que je peux te proposer. »'}[person];ask.hidden=true;masteryDialogReadStart(dialog);
 };
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('close',()=>{dialog._maMotion?.cancel();dialog.remove();if(page==='mastery-adventure'&&classActiveMastery()===q){const top=binderDocumentScroller().scrollTop;renderMasteryAdventure();binderDocumentScroller().scrollTop=top;document.querySelector(`[data-ma-greet="${person}"]`)?.focus({preventScroll:true});}else if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
 masteryShowDialog(dialog);
}
function masteryTradeDialog(id,revision,expected,opener){
 if(checkBinderStorage()||document.querySelector('dialog[open]'))return;
 const q=classActiveMastery(),e=q?.adventure?.episodes?.agility;
 if(!e||masteryId(q)!==expected||e.revision!==revision||e.solved)return;
 const d=B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1),initial=d.offers.find(o=>o.id===id);
 if(!initial||!B33Mastery.merchantKnown(e,initial.person))return;
 const offers=d.offers.filter(o=>o.person===initial.person&&masteryOfferKey(o)===masteryOfferKey(initial)),multiple=offers.length>1,merchant=masteryMerchants[initial.person];
 let offer=multiple?null:initial,submitted=false,closing=false;
 const dialog=document.createElement('dialog');dialog.className='ma-trade-dialog ma-scene-dialog';dialog.setAttribute('aria-labelledby','ma-dialog-name');dialog.setAttribute('aria-describedby','ma-dialog-speech');
 dialog.innerHTML=`<div class="ma-scene">${masteryDialogueArt(initial.person,merchant.name)}<div class="ma-page ma-dialog-content ma-scene-panel"><div class="ma-dialog-heading"><div><h2 id="ma-dialog-name" tabindex="-1" autofocus>${esc(merchant.name)}</h2></div></div><p id="ma-dialog-speech" class="ma-dialog-speech" aria-live="polite"></p>${multiple?`<div class="ma-payment-options" role="group" aria-label="Choisir comment payer">${offers.map(o=>`<button type="button" data-ma-payment="${o.id}" aria-pressed="false" ${e.state.used.includes(o.id)?'disabled':''}><span>Donner</span>${Object.entries(o.give).map(([k,n])=>masteryItem(k,n)).join('<span> et </span>')}${e.state.used.includes(o.id)?'<small>✓ Échangé</small>':''}</button>`).join('')}</div>`:''}<div id="ma-dialog-details"></div><p id="ma-dialog-status" role="status" hidden></p><div class="ma-dialog-actions"><button type="button" id="ma-trade-accept" class="ma-primary" disabled>Accepter l’échange</button><button type="button" id="ma-trade-cancel">Pas maintenant</button></div></div></div>`;
 const update=()=>{
  const used=offer&&e.state.used.includes(offer.id),afford=offer&&B33Mastery.afford(e,offer);
  dialog.querySelector('#ma-dialog-speech').textContent=offer?`« ${masteryTradeSpeech(offer,used,!afford&&!used)} »`:`« ${initial.person==='mira'?`Pour ${masterySpokenWords(initial.take)}, je peux te proposer plusieurs échanges. Choisis ce que tu préfères me donner.`:'Plusieurs échanges sont possibles pour cet objet. Lequel t’intéresse ?'} »`;
  dialog.querySelector('#ma-dialog-details').innerHTML=offer&&!multiple?`<div class="ma-dialog-terms"><small>Tu donnes</small><div>${Object.entries(offer.give).map(([k,n])=>masteryItem(k,n)).join('<span class="ma-plus">+</span>')}</div><small>Tu reçois</small><div>${Object.entries(offer.take).map(([k,n])=>masteryItem(k,n)).join('<span class="ma-plus">+</span>')}</div></div>${used?'<p class="ma-done">✓ Échange déjà réalisé</p>':masteryShortage(e,offer)}`:(offer?masteryShortage(e,offer):'');
  dialog.querySelector('#ma-trade-accept').disabled=!offer||used||!afford;
  dialog.querySelectorAll('[data-ma-payment]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.maPayment===offer?.id)));
 };
 dialog.querySelectorAll('[data-ma-payment]').forEach(button=>button.onclick=()=>{if(closing||submitted)return;offer=offers.find(o=>o.id===button.dataset.maPayment);update();});update();
 const close=async()=>{if(closing||submitted)return;closing=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);await masteryGreetingMotion(dialog,false);if(dialog.open)dialog.close();};
 dialog.querySelector('#ma-trade-cancel').onclick=close;
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.querySelector('#ma-trade-accept').onclick=()=>{
  if(submitted||closing||!offer||!dialog.open||checkBinderStorage())return;
  const current=classActiveMastery(),episode=current?.adventure?.episodes?.agility;
  if(page!=='mastery-adventure'||current!==q||masteryId(current)!==expected||episode?.revision!==revision){
   const message=dialog.querySelector('#ma-dialog-status');message.hidden=false;message.textContent='La situation a changé. Ferme ce dialogue puis consulte à nouveau l’offre.';dialog.querySelector('#ma-trade-accept').disabled=true;return;
  }
  if(episode.solved||!B33Mastery.afford(episode,offer))return;
  submitted=true;dialog.querySelector('#ma-trade-accept').disabled=true;dialog.close();
  masteryAction('agility',{type:'trade',id:offer.id},revision,expected);
 };
 dialog.addEventListener('close',()=>{dialog._maMotion?.cancel();dialog.remove();if(!submitted&&opener?.isConnected)opener.focus({preventScroll:true});else document.querySelector(`[data-ma-offer="${initial.id}"]`)?.focus({preventScroll:true});},{once:true});
 masteryShowDialog(dialog);
}
function masteryObjective(e){
 const objectives={agility:'Obtenir la carte #33',perception:'Retrouver la pièce des archives',intelligence:'Résoudre le convoi interrompu',charisma:'Réunir les trois voyageurs',chance:'Ouvrir le passage vers la #33'};
 return `<section class="ma-box ma-objective ${e.solved?'is-complete':''}"><span class="ma-objective-card">${masteryIcon('card')}</span><div><h2>${e.solved?'Objectif accompli':'Objectif'}</h2><strong>${esc(objectives[e.kind])}</strong></div>${e.solved?'<span class="ma-objective-check" aria-label="Accompli">✓</span>':''}</section>`;
}
function masteryCardSvg(features,revealed=4,label=''){const [shape,marks,band,seal]=features,center=['<path d="m40 35 15 18-15 18-15-18Z"/>','<path d="m40 32 6 14 15 1-12 9 4 15-13-8-13 8 4-15-12-9 15-1Z"/>','<circle cx="40" cy="53" r="16"/>','<path d="M34 34h12v13h13v12H46v13H34V59H21V47h13Z"/>'][shape];return `<svg class="ma-piece" viewBox="0 0 80 110" role="img" aria-label="${esc(label||'Fragment de référence')}"><rect x="2" y="2" width="76" height="106" rx="3" fill="#142f38" stroke="#b6c4ac" stroke-width="2"/>${revealed>=1?`<g fill="none" stroke="#63e1d3" stroke-width="3">${center}</g>`:'<path d="M10 10h60v90H10z" fill="#0c202a"/>'}${revealed>=2?Array.from({length:marks},(_,i)=>`<rect x="${12+i*9}" y="13" width="5" height="5" fill="#decfa6"/>`).join(''):''}${revealed>=3?`<g class="ma-piece-bands" stroke="#68b8b8" stroke-width="4">${[[26],[55],[84],[26,84]][band].map(y=>`<path d="M12 ${y}h56"/>`).join('')}</g>`:''}${revealed>=4?`<rect x="${11+seal*14}" y="94" width="7" height="7" fill="#cfc3a0"/>`:''}</svg>`;}
function masteryPerceptionView(e,d){const s=e.state;return `<section class="ma-box"><h2>La pièce recherchée</h2><div class="ma-fragment">${masteryCardSvg(d.target.features,d.required)}<p>Le lot porte la marque « ${esc(d.drawers[d.targetDrawer].name)} ». Retrouve la pièce dont tous les détails correspondent au fragment.</p></div></section><section class="ma-box"><h2>Les tiroirs</h2><div class="ma-drawers">${d.drawers.map((x,i)=>`<div class="ma-drawer"><strong>▣ ${String(i+1).padStart(2,'0')} · ${esc(x.name)}</strong>${s.opened.includes(x.id)?'<span class="ma-done">Exploré</span>':masteryCostButton('Fouiller · 1 charge',{type:'drawer',id:x.id},e)}</div>`).join('')}</div></section><section class="ma-box"><h2>Les pièces découvertes</h2><div class="ma-pieces">${d.cards.filter(c=>s.opened.includes(c.drawer)).map(c=>`<article class="${s.selected===c.id?'is-selected':''}"><h3>${esc(c.name)}</h3>${masteryCardSvg(c.features,s.revealed[c.id]||0,c.name)}<small>${s.revealed[c.id]||0} / ${d.required} détails</small>${(s.revealed[c.id]||0)<d.required?masteryCostButton('Éclairer · 1',{type:'reveal',id:c.id},e):'<span class="ma-done">Détails révélés</span>'}${masteryButton(s.compare.includes(c.id)?'Retirer':'Comparer',{type:'compare',id:c.id})}${masteryButton(s.selected===c.id?'Sélectionnée':'Choisir',{type:'select',id:c.id},!!s.failed)}</article>`).join('')||'<p>Fouille un tiroir pour découvrir ses pièces.</p>'}</div>${s.compare.length?`<h3>Comparaison gratuite</h3><div class="ma-compare">${s.compare.map(id=>{const c=d.cards.find(x=>x.id===id);return `<div>${masteryCardSvg(c.features,s.revealed[id]||0,c.name)}<small>${esc(c.name)}</small></div>`;}).join('')}</div>`:''}<p class="ma-hint">Compare et relis gratuitement. Les charges servent uniquement à fouiller et à éclairer.</p>${masteryButton('Désigner la pièce',{type:'finish'},!s.selected||(s.revealed[s.selected]||0)<d.required||s.failed||e.solved)}</section>`;}
function masteryIntelligenceView(e,d){const s=e.state,options=(list,value)=>'<option value="">Choisir…</option>'+list.map(x=>typeof x==='string'?`<option value="${esc(x)}" ${value===x?'selected':''}>${esc(x)}</option>`:`<option value="${x.id}" ${value===x.id?'selected':''}>${esc(x.title)}</option>`).join('');return `<section class="ma-box"><h2>Affaire 033 · Le convoi interrompu</h2><p>Identifie la carte disparue du convoi et le lieu de son dernier passage. Chaque signe désigne une seule pièce et un seul comptoir.</p></section><section class="ma-box"><h2>Les pièces du dossier</h2>${d.documents.map(doc=>`<details class="ma-document" ${s.opened.includes(doc.id)?'':'data-locked="true"'}><summary>${masteryIcon('file')}<strong>${esc(doc.title)}</strong><span>${s.opened.includes(doc.id)?'✓ Ouvert':'Scellé'}</span></summary>${s.opened.includes(doc.id)?`<p class="ma-document-text">${esc(doc.text)}</p>`:masteryCostButton('Ouvrir · 1 sceau',{type:'document',id:doc.id},e)}</details>`).join('')}<p class="ma-hint">Les documents ouverts restent consultables gratuitement.</p></section><section class="ma-box"><h2>Ton tableau de déduction</h2><div class="ma-evidence">${d.documents.filter(doc=>s.opened.includes(doc.id)).map(doc=>`<span>${masteryIcon('file')}${esc(doc.title)}</span>`).join('')||'<p>Les documents que tu ouvriras rejoindront ce tableau.</p>'}</div>${s.opened.length>1?`<div class="ma-link-controls"><label>Relier deux indices<select id="ma-link-from">${options(d.documents.filter(x=>s.opened.includes(x.id)))}</select></label><label>Avec<select id="ma-link-to">${options(d.documents.filter(x=>s.opened.includes(x.id)))}</select></label><button id="ma-link">Relier · Gratuit</button></div>`:''}${s.links.map(pair=>`<p class="ma-link">${pair.split(':').map(id=>esc(d.documents.find(x=>x.id===id).title)).join(' ↔ ')}</p>`).join('')}<label>Ton carnet<textarea id="ma-notes" maxlength="1500" placeholder="Note tes hypothèses…">${esc(s.notes)}</textarea></label><p class="ma-hint">Écrire, relire et relier les documents ne coûte aucun sceau.</p></section><section class="ma-box"><h2>Ta conclusion</h2><label>Carte manquante<select data-ma-hypothesis="card">${options(d.names,s.hypothesis.card)}</select></label><label>Dernier comptoir<select data-ma-hypothesis="stop">${options(d.stops,s.hypothesis.stop)}</select></label><label>Preuve décisive<select data-ma-hypothesis="proof">${options(d.documents.filter(x=>s.opened.includes(x.id)),s.hypothesis.proof)}</select></label>${masteryButton('Présenter ma déduction',{type:'finish'},!d.required.every(id=>s.opened.includes(id))||!Object.values(s.hypothesis).every(Boolean)||s.failed||e.solved)}</section>`;}
function masteryCharismaView(e,d){const s=e.state,ready=s.step===d.steps.length?3:s.step>=3?2:s.step>=2?1:0;const clue=d.steps[s.step]?.clue||'Les voyageurs sont prêts à conclure leur accord.';return `<section class="ma-box"><h2>Une expédition à réunir</h2><img class="ma-table-scene" src="mastery-art/table.webp" alt="Trois voyageurs réunis autour de la table d’Alma" width="450" height="232"><p>Réunis les trois voyageurs autour d’un accord.</p><strong>${ready} voyageurs prêts sur 3</strong></section><section class="ma-box"><h2>Les voyageurs</h2>${d.people.map(p=>`<div class="ma-person"><img class="ma-person-icon" src="mastery-art/${p.id}.webp" alt="" width="128" height="86"><div><h3>${esc(p.name)} · ${esc(p.role)}</h3><small>${s.heard.includes(p.id)?'Attentes connues':'Un besoin à découvrir'}</small></div>${masteryButton(s.heard.includes(p.id)?'Relire':'Écouter',{type:'listen',id:p.id},e.solved)}</div>`).join('')}<p class="ma-hint">Écouter et relire ne coûte aucune marque.</p></section><section class="ma-box"><h2>Les attentes du groupe</h2><blockquote>${esc(s.heard.length===3?clue:'Écoute d’abord les trois voyageurs : leurs attentes se complètent.')}</blockquote><div class="ma-proposal"><label>Qui prend la parole ?<select id="ma-social-from">${d.people.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><label>À qui ?<select id="ma-social-to">${d.people.map(p=>`<option value="${p.id}" ${p.id==='bram'?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>${[['promise','Demander un engagement'],['introduce','Faire les présentations'],['service','Demander un service']].map(([id,label])=>`<button data-ma-proposal="${id}" ${B33Mastery.balance(e)<10||s.step===d.steps.length||s.heard.length<3?'disabled':''}>${label} · 1 marque</button>`).join('')}</div></section><section class="ma-box"><h2>L’accord</h2><p>${s.step===d.steps.length?'Les trois voyageurs sont prêts.':'Il reste des engagements à construire.'}</p>${masteryButton('Sceller l’accord',{type:'finish'},s.step!==d.steps.length||e.solved)}</section>`;}
function masteryChanceView(e,d){const s=e.state,discovered=id=>s.opened.includes(id),visible=id=>discovered(id)||id===9||B33Mastery.frontier(e,d).some(p=>p.id===id);return `<section class="ma-box"><h2>Le passage oublié</h2><p>Réunis trois fragments pour ouvrir le passage vers la #33.</p><div class="ma-fragments">${[0,1,2].map(i=>`<span class="${s.fragments.length>i?'found':''}">◇</span>`).join('')}<strong>${s.fragments.length} / 3 fragments</strong></div></section><section class="ma-box"><h2>Ta carte des sentiers</h2><div class="ma-map"><svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({length:45},(_,i)=>`<path d="m${(i*23+5)%98} ${(i*17+2)%96} -2 5h4Z" fill="#245858" opacity=".55"/>`).join('')}${d.edges.filter(([a,b])=>visible(a)&&visible(b)).map(([a,b])=>`<path d="M${d.places[a].x} ${d.places[a].y}L${d.places[b].x} ${d.places[b].y}" fill="none" stroke="${discovered(a)&&discovered(b)?'#baa982':'#456d6b'}" stroke-width="1.3" stroke-dasharray="2 2"/>`).join('')}</svg>${d.places.filter(p=>visible(p.id)).map(p=>`<button style="left:${p.x}%;top:${p.y}%" title="${esc(discovered(p.id)?p.name:'Lieu inconnu')}" aria-label="${esc(discovered(p.id)?p.name:'Lieu inconnu')}" ${discovered(p.id)&&!e.solved?`data-ma-action="${esc(JSON.stringify({type:'move',id:p.id}))}"`:''} class="${s.current===p.id?'is-current':''}">${p.id===9?'33':p.id===0?'⌂':discovered(p.id)?s.fragments.includes(p.id)?'◆':'◇':'?'}</button>`).join('')}</div><p class="ma-hint">Revenir sur un lieu découvert est gratuit.</p></section><section class="ma-box"><h2>Les indices de la boussole</h2>${d.hints.map(h=>`<p>◇ ${esc(h)}</p>`).join('')}</section><section class="ma-box"><h2>Où chercher ?</h2>${B33Mastery.frontier(e,d).map(p=>`<div class="ma-destination"><strong>${esc(p.name)}</strong>${masteryCostButton('Explorer · 1 éclat',{type:'explore',id:p.id},e)}</div>`).join('')||'<p>Aucun sentier inconnu accessible depuis les lieux découverts.</p>'}<h3>${esc(d.places[s.current].name)}</h3>${s.current!==0&&!s.inspected.includes(s.current)?masteryCostButton('Examiner ce lieu · 1 éclat',{type:'inspect',id:s.current},e):'<p>Ce lieu est désormais connu.</p>'}</section><section class="ma-box"><h2>Tes découvertes</h2>${s.opened.map(id=>`<p>✓ ${esc(d.places[id].name)}${s.fragments.includes(id)?' · Fragment retrouvé':''}</p>`).join('')}${masteryButton('Ouvrir le passage',{type:'finish'},s.fragments.length!==3||e.solved)}</section>`;}
function renderMasteryAdventure(){
 const q=classActiveMastery();document.body.classList.add('mastery-adventure-page');
 if(!q){document.querySelector('#view').innerHTML='<section class="rpg-panel"><h2>Aucune Maîtrise en cours</h2><p>Les épreuves s’ouvrent lorsque ta classe atteint un nouveau seuil.</p><button id="ma-back">Retour au Joueur</button></section>';document.querySelector('#ma-back').onclick=masteryLeave;return;}
 const kind=q.adventure?.activeKind||masteryKinds(q)[0],e=q.adventure?.episodes[kind];if(!e){document.querySelector('#view').innerHTML='<section class="rpg-panel"><p>Cette épreuve ne peut pas être ouverte.</p><button id="ma-back">Retour au Joueur</button></section>';document.querySelector('#ma-back').onclick=masteryLeave;return;}
 const d=B33Mastery.definition(kind,e.rank,e.seed,e.rulesVersion??1),[host,line,art]=masteryHosts[kind],expected=masteryId(q);let revision=e.revision;
 const icon={agility:'coin',perception:'lamp',intelligence:'seal',charisma:'link',chance:'compass'}[kind],labels={agility:'Agilité',perception:'Perception',intelligence:'Intelligence',charisma:'Charisme',chance:'Chance'};

 let body=e.solved?'<section class="ma-box ma-victory"><h2>Épreuve accomplie</h2><p>Tu as fait reconnaître ta maîtrise par le Système.</p></section>':({agility:masteryTradeView,perception:masteryPerceptionView,intelligence:masteryIntelligenceView,charisma:masteryCharismaView,chance:masteryChanceView}[kind])(e,d);
 document.querySelector('#view').innerHTML=`<div class="ma-page ma-page-${kind}"><button id="ma-back" class="ma-back">← Joueur</button><small class="ma-eyebrow">MAÎTRISE DES STRATES</small><h1 tabindex="-1">${esc(d.title)}</h1><p>${esc(q.target)} · Strate ${classStratumLabel(q.rank)}</p>${masteryKinds(q).length>1?`<div class="ma-chapters">${masteryKinds(q).map(k=>`<button data-ma-chapter="${k}" ${k===kind?'aria-current="page"':''}>${esc(labels[k])}${q.adventure.episodes[k].solved?' ✓':''}</button>`).join('')}</div>`:''}${masteryObjective(e)}${kind!=='agility'?`<section class="ma-box ma-host">${masteryArt(art,host)}<div><h2>${esc(host)}</h2><p>« ${esc(line)} »</p></div></section>`:''}${kind==='agility'?'':`<section class="ma-box ma-resources">${masteryIcon(icon)}<div><strong>${masteryAmount(B33Mastery.balance(e))} ${esc(d.resource)} disponibles</strong></div></section>`}${e.state.failed?'<section class="ma-box ma-failed"><h2>Cette piste ne mène pas à la solution</h2><p>Tu peux recommencer sans perdre les ressources issues de tes ajouts.</p></section>':''}${body}${e.state.log?.length?`<section class="ma-box"><h2>Derniers échanges</h2>${e.state.log.slice(-3).map(t=>`<p>${esc(t)}</p>`).join('')}</section>`:''}${masteryAllSolved(q)?'<button id="ma-claim" class="ma-primary">Valider la maîtrise</button>':''}<p class="ma-save" role="status">✓ Progression sauvegardée</p><div class="ma-footer"><button id="ma-quit">Quitter et sauvegarder</button><button id="ma-reset"><svg class="ma-reset-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.5 8M4 4v6h6"/></svg><span>Recommencer l’épreuve</span></button></div><small class="ma-system">SYS://MASTERY_${kind.toUpperCase()}</small></div>`;
 const view=document.querySelector('#view');view.querySelector('#ma-back').onclick=masteryLeave;view.querySelector('#ma-quit').onclick=masteryLeave;
 view.querySelector('#ma-reset').onclick=()=>masteryReset(kind,revision,expected);
 view.querySelectorAll('[data-ma-greet]').forEach(button=>button.onclick=()=>{if(button.isConnected)masteryGreetingDialog(button.dataset.maGreet,expected,button);});
 view.querySelectorAll('[data-ma-offer]').forEach(button=>button.onclick=()=>{if(button.isConnected)masteryTradeDialog(button.dataset.maOffer,revision,expected,button);});
 view.querySelectorAll('[data-ma-action]').forEach(button=>button.onclick=()=>{if(!button.isConnected||button.disabled)return;const action=JSON.parse(button.dataset.maAction);if(action.type==='finish'&&!confirm('Confirmer ta conclusion ? Une erreur demandera de recommencer l’épreuve, sans sanction.'))return;masteryAction(kind,action,revision,expected);});
 view.querySelectorAll('[data-ma-chapter]').forEach(b=>b.onclick=()=>masteryEnter(b.dataset.maChapter));
 view.querySelectorAll('[data-ma-hypothesis]').forEach(el=>el.onchange=()=>masteryAction(kind,{type:'hypothesis',field:el.dataset.maHypothesis,value:el.value},revision,expected));
 const notes=view.querySelector('#ma-notes');if(notes)notes.oninput=()=>{if(checkBinderStorage()||classActiveMastery()!==q)return;const current=q.adventure.episodes[kind];if(current.revision!==revision)return;const next=B33Mastery.act(current,{type:'note',value:notes.value});if(next){q.adventure.episodes[kind]=next;savePlayerBookkeeping();revision=next.revision;}};
 const link=view.querySelector('#ma-link');if(link)link.onclick=()=>masteryAction(kind,{type:'link',from:view.querySelector('#ma-link-from').value,to:view.querySelector('#ma-link-to').value},revision,expected);
 view.querySelectorAll('[data-ma-proposal]').forEach(b=>b.onclick=()=>masteryAction(kind,{type:'proposal',choice:b.dataset.maProposal,from:view.querySelector('#ma-social-from').value,to:view.querySelector('#ma-social-to').value},revision,expected));
 const claim=view.querySelector('#ma-claim');if(claim)claim.onclick=()=>{if(claim.isConnected)classMasteryComplete(q)};
}
