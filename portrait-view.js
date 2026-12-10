(() => {
 const messages=[
  [
    "Incident de gravité",
    "La gravité a déposé une réclamation. Elle estime que vos cartes lui reviennent désormais de plein droit."
  ],
  [
    "Inspection des pochettes",
    "Les pochettes ont passé tous les contrôles, sauf celui où vous les tenez au-dessus du vide."
  ],
  [
    "Taux de glissade inquiétant",
    "Vos cartes viennent de découvrir une statistique dont elles auraient préféré ignorer l’existence."
  ],
  [
    "Le plancher prend des notes",
    "Il a repéré quelques pièces qui lui plaisent. Vous pouvez encore mettre un terme à ses ambitions."
  ],
  [
    "Une expédition non autorisée",
    "Trois cartes se dirigent vers le bord. Aucune n’a pensé à demander un ordre de mission."
  ],
  [
    "Archives en pente",
    "Les archivistes ont rangé les cartes par ordre alphabétique. Vous venez de proposer un classement par vitesse."
  ],
  [
    "Le Prestige prend l’air",
    "La trajectoire est élégante. L’atterrissage suscite davantage de réserves."
  ],
  [
    "Formation en cascade",
    "Vos cartes ont répété cette manœuvre une seule fois. La répétition s’est terminée sous un meuble."
  ],
  [
    "Le bord du monde",
    "La cartographie s’arrête ici. Vous êtes prié de ne pas vérifier ce qu’il y a après."
  ],
  [
    "Un classeur sans permis",
    "Le Binder s’est engagé dans un virage serré. Il n’a ni freins ni assurance."
  ],
  [
    "Inventaire en chute libre",
    "Vous pourrez bientôt classer vos cartes par distance au point d’impact."
  ],
  [
    "Projet de migration",
    "Les cartes envisagent un déménagement collectif. Le dessous du canapé est en tête des propositions."
  ],
  [
    "Désaccord avec la verticale",
    "Votre Binder et la verticale traversent une période difficile. Vous êtes la seule personne à pouvoir les réconcilier."
  ],
  [
    "Quelques témoins se sont dispersés",
    "Les cartes les plus proches du bord prétendent toutes qu’elles étaient ailleurs."
  ],
  [
    "Le 33ᵉ degré d’inclinaison",
    "Le comité refuse de communiquer sur les degrés suivants. Vous en avez déjà assez vu."
  ],
  [
    "Une envolée des valeurs",
    "Le Prestige conserve toute sa valeur. Ce sont les cartes elles-mêmes qui commencent à prendre de la hauteur."
  ],
  [
    "Un pli dans l’Expédition",
    "Le cartographe a plié sa carte dans le mauvais sens. Vous venez de lui faire croire qu’il avait raison."
  ],
  [
    "Tribunal des classeurs",
    "La cour vous demande de remettre la pièce à conviction dans le bon sens avant la reprise de l’audience."
  ],
  [
    "Cours de maintien",
    "On vous avait demandé de tenir le Binder avec dignité. Il est actuellement en train de faire une révérence."
  ],
  [
    "Le comité des angles",
    "Après trois heures de réunion, le comité a voté à l’unanimité en faveur du haut en haut."
  ],
  [
    "Un courrier d’en bas",
    "Le sol vous remercie de votre intérêt et vous confirme qu’il accepte les dons sans rendez-vous."
  ],
  [
    "Recensement des fugitives",
    "Si vous apercevez une carte courir dans le couloir, prière de relever sa référence avant de lui barrer la route."
  ],
  [
    "Réclamation du dos",
    "Le dos du Binder vous rappelle qu’il relie les pages. Il refuse désormais de servir de quille."
  ],
  [
    "Inventaire sur le trottoir",
    "Vous êtes sur le point d’ouvrir une bourse aux cartes. Les organisateurs n’ont prévu aucune table."
  ],
  [
    "Au suivant, mais doucement",
    "La file d’attente des cartes avance plus vite que prévu. Le premier guichet donne directement sur le vide."
  ],
  [
    "Un contrat très souple",
    "Votre contrat de conservation ne couvre que les cartes sages. Les autres viennent d’engager un avocat."
  ],
  [
    "L’appel de la trappe",
    "Les cartes affirment avoir trouvé un raccourci vers la dernière page. Elles confondent manifestement la marge et une sortie."
  ],
  [
    "Inauguration de la rampe",
    "Le Binder attend que vous coupiez le ruban. Il est très fier de ce qui était encore une étagère il y a un instant."
  ],
  [
    "Frais de port imprévus",
    "Votre Binder propose désormais une livraison express sous le meuble. Le suivi s’arrête au premier rebond."
  ],
  [
    "Le service des objets trouvés",
    "Si vous comptez jusqu’à trente-trois et qu’il en manque une, merci de commencer vos recherches en bas."
  ],
  [
    "Un nouveau format de tournoi",
    "Vous êtes inscrit à une épreuve de descente. Les cartes ont refusé de porter un casque."
  ],
  [
    "Reclassement sans préavis",
    "Votre Binder remet en cause l’ordre des pages. La commission recommande de lui rappeler où se trouve le plafond."
  ],
  [
    "Une clause en petits caractères",
    "Le règlement vous autorise à incliner un sourcil. Votre Binder tient à préciser que la tolérance s’arrête là."
  ],
  [
    "Consultation des archives maritimes",
    "Vos cartes signalent une gîte inhabituelle. Le capitaine a promis de quitter le navire en avant-dernier."
  ],
  [
    "Le comptoir des reprises",
    "Le sol propose de reprendre votre collection. Son offre est très ferme, et le sol aussi."
  ],
  [
    "Une tournée des grands ducs",
    "Vous venez d’offrir une sortie nocturne à vos cartes. Le dernier arrêt est annoncé entre le mur et la plinthe."
  ],
  [
    "Commission du sens de lecture",
    "Le texte sur les cartes vous prie de l’excuser. Il est en train d’apprendre à lire sur le côté."
  ],
  [
    "Dossier à plat",
    "Le greffe vous a demandé de mettre le dossier à plat. La collection réclame une interprétation moins littérale."
  ],
  [
    "Une équation de trop",
    "Le professeur vous demande de calculer la vitesse d’une carte rare. Le Binder préférerait que vous rendiez copie blanche."
  ],
  [
    "Le facteur chance",
    "Vous pouvez toujours compter sur la chance. Elle s’est toutefois retirée du dossier au premier bruit de glissade."
  ],
  [
    "Inspection du plafond",
    "Le Binder vous signale que le plafond se trouve à votre gauche. Le bâtiment maintient une version différente."
  ],
  [
    "L’expérience du siècle",
    "Votre Binder vous remercie de votre contribution à la science et réclame que l’expérience se termine avant la publication."
  ],
  [
    "Une couverture médiatique",
    "La couverture du Binder vous annonce qu’elle a tout vu. Elle refuse de témoigner sans se remettre debout."
  ],
  [
    "Signature au bas de la page",
    "Vous pouvez signer ici. La page menace cependant de rejoindre le bas de la pièce avec le document."
  ],
  [
    "Le retour du pingouin",
    "Le Binder a pris une allure de pingouin sur la banquise. Vous n’êtes pas tenu de lui fournir la banquise."
  ],
  [
    "Service interrompu sur cette voie",
    "Vous venez d’orienter l’Expédition vers une voie de garage. Le chef de gare vous conseille de redresser le convoi."
  ],
  [
    "La minute du conservateur",
    "Le musée vous remercie de ne pas faire sortir les œuvres de leur cadre, surtout par le côté."
  ],
  [
    "Une faille administrative",
    "Le service des archives vous informe qu’une carte tombée sous le canapé change de juridiction."
  ],
  [
    "Quarantaine de la diagonale",
    "Tout objet surpris à cheval entre le haut et le bas sera prié de choisir un camp. Votre Binder est attendu au guichet."
  ],
  [
    "Les cartes ont pris un ticket",
    "La file pour la sortie déborde. Vous pouvez encore fermer ce guichet avant que le numéro suivant soit appelé."
  ],
  [
    "Concours de lancer annulé",
    "Vous aviez été inscrit sans le savoir. Le jury vous autorise exceptionnellement à déclarer forfait avant le départ."
  ],
  [
    "Demande de permis de séjour",
    "Les cartes du bord souhaitent s’installer sur le parquet. Vous pouvez contester leur dossier tant qu’elles sont encore dans le Binder."
  ],
  [
    "Cartographie du dessous",
    "Le relevé sous le bureau peut attendre. Vous disposez déjà d’une carte fiable de la partie utile de l’univers."
  ],
  [
    "Petit problème de protocole",
    "Le Binder comptait vous saluer, mais la révérence est partie trop loin. Merci de l’aider à se relever avant les applaudissements."
  ],
  [
    "La théorie du premier tiroir",
    "Une carte sur le côté pourrait rejoindre un tiroir ouvert à trois mètres. Vous n’avez aucune obligation de vérifier cette théorie."
  ],
  [
    "Le conseil de la reliure",
    "Vos pages souhaitent rester solidaires. Pour la suite du débat, elles vous demandent de les remettre toutes dans le même sens."
  ],
  [
    "Une pièce manque au puzzle",
    "Elle n’est pas encore tombée, mais votre Binder s’entraîne déjà à prendre un air innocent."
  ],
  [
    "Intermède acrobatique",
    "Le Binder annonce un numéro de cirque sans filet. Vous êtes en mesure de le remplacer par un numéro assis."
  ],
  [
    "Commande à emporter",
    "On vous apporte le plateau des cartes. Merci de demander au serveur pourquoi le plateau se penche tout seul."
  ],
  [
    "Cours particulier de géométrie",
    "Vous maîtrisez très bien l’angle droit. Le Binder suggère de l’appliquer dans l’autre sens avant de passer à l’exercice suivant."
  ],
  [
    "Relevé de sinistre",
    "Vous pouvez encore remplir la case « aucune carte au sol ». Le formulaire ferme au premier contact avec le carrelage."
  ],
  [
    "Avis du service bagages",
    "Votre collection a été placée sur le tapis de livraison. Vous feriez bien de récupérer le Binder avant le prochain tour."
  ]
];
 // The pool is append-only so stored indices keep identifying the same messages.
 const messageIndices=messages.map((_,index)=>index);
 const messageHistoryKey='binder33-portrait-cycle-v1';
 let messageHistory={seen:[],last:null};

 function drawMessage() {
  let previous=messageHistory;
  try {
   const saved=JSON.parse(localStorage.getItem(messageHistoryKey));
   if(Array.isArray(saved?.seen))previous=saved;
  }catch{}
  const seen=new Set(previous.seen.filter(index=>Number.isInteger(index)&&index>=0&&index<messages.length));
  let available=messageIndices.filter(index=>!seen.has(index));
  if(!available.length){
   seen.clear();
   available=messageIndices.filter(index=>index!==previous.last);
  }
  const picked=available[Math.floor(Math.random()*available.length)];
  seen.add(picked);
  messageHistory={seen:[...seen],last:picked};
  try {localStorage.setItem(messageHistoryKey,JSON.stringify(messageHistory));}catch{}
  return messages[picked];
 }

 const phone=matchMedia('(hover: none) and (pointer: coarse)');
 const landscape=matchMedia('(orientation: landscape)');
 const observedScroll=new Map();
 let overlay,shown=false,restoring=false,frame=0,visit=0;

 function phoneLandscape() {
  if(!phone.matches||Math.min(screen.width,screen.height)>600)return false;
  if(typeof window.orientation==='number')return Math.abs(window.orientation)%180===90;
  const type=screen.orientation?.type;
  if(type)return type.startsWith('landscape');
  if(screen.width!==screen.height)return screen.width>screen.height;
  if(document.activeElement?.matches('input,textarea,[contenteditable="true"]'))return shown;
  return landscape.matches;
 }

 function rememberScroll(event) {
  const scroller=event.target===document?binderDocumentScroller():event.target;
  if(shown||restoring||phoneLandscape()||!(scroller instanceof HTMLElement)||overlay?.contains(scroller))return;
  for(const node of observedScroll.keys())if(!node.isConnected)observedScroll.delete(node);
  observedScroll.set(scroller,{top:scroller.scrollTop,left:scroller.scrollLeft});
 }

 function makeOverlay() {
  const node=document.createElement('section');
  node.className='b33-portrait-cover';
  node.setAttribute('popover','manual');
  node.setAttribute('aria-labelledby','b33-portrait-title');
  node.setAttribute('aria-live','polite');
  node.hidden=true;
  node.innerHTML=`
   <div class="b33-portrait-content">
    <strong class="b33-portrait-brand">BINDER<em>33/</em></strong>
    <svg class="b33-portrait-illustration" viewBox="0 0 220 160" aria-hidden="true">
     <ellipse cx="104" cy="142" rx="74" ry="9" fill="#060405" opacity=".8"/>
     <g class="b33-portrait-binder" transform="rotate(-22 91 91)">
      <path d="M56 35h102v96H56z" fill="#261719" stroke="#fd6976" stroke-width="2"/>
      <path d="M66 41h93v83H66z" fill="#ead1d3" stroke="#4b3034" stroke-width="2"/>
      <path d="M50 30h99a5 5 0 0 1 5 5v87a5 5 0 0 1-5 5H50q-10 0-10-10V41q0-11 10-11z" fill="#9d2938" stroke="#ff727d" stroke-width="2"/>
      <path d="M54 31v94m79-84v75" fill="none" stroke="#fa7781" opacity=".55"/>
      <rect x="67" y="52" width="57" height="48" rx="5" fill="#791d2c"/>
      <text x="96" y="83" fill="#ffdedf" text-anchor="middle" font-size="24" font-weight="800">33/</text>
     </g>
     <g class="b33-portrait-cards" fill="#28161d" stroke="#f8939c" stroke-width="2">
      <g transform="translate(158 35) rotate(23)"><rect width="29" height="42" rx="4"/><path d="m8 21 7-8 7 8-7 8z" fill="#d95266"/></g>
      <g transform="translate(179 81) rotate(39)"><rect width="25" height="36" rx="4"/><path d="m7 18 5-6 6 6-6 6z" fill="#d95266"/></g>
      <g transform="translate(176 9) rotate(48)" opacity=".72"><rect width="19" height="27" rx="3"/></g>
     </g>
     <path d="M192 55h15m-8-7v14M156 11h11m-5-5v10" stroke="#d75263" stroke-linecap="round"/>
    </svg>
    <div class="b33-portrait-copy">
     <h2 id="b33-portrait-title"></h2>
     <p class="b33-portrait-message"></p>
     <p class="b33-portrait-instruction">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="4" width="8" height="16" rx="2"/><path d="M3 11a9 9 0 0 1 4-7m-4 2v5h5m13 2a9 9 0 0 1-4 7m4-2v-5h-5"/></svg>
      Revenez en mode portrait pour reprendre votre Expédition.
     </p>
    </div>
   </div>`;
  document.body.append(node);
  return node;
 }

 function bringToFront() {
  if(typeof overlay.showPopover!=='function')return;
  if(overlay.matches(':popover-open'))overlay.hidePopover();
  overlay.showPopover();
 }

 function sync() {
  frame=0;
  if(phoneLandscape()===shown)return;
  const token=++visit;
  shown=!shown;
  if(shown){
   restoring=false;
   const scroller=binderDocumentScroller();
   if(!observedScroll.has(scroller))observedScroll.set(scroller,{top:scroller.scrollTop,left:scroller.scrollLeft});
   overlay??=makeOverlay();
   const [title,message]=drawMessage();
   overlay.querySelector('h2').textContent=title;
   overlay.querySelector('.b33-portrait-message').textContent=message;
   overlay.hidden=false;
   bringToFront();
   document.dispatchEvent(new Event('binder-landscape-open'));
   return;
  }
  if(typeof overlay.hidePopover==='function')overlay.hidePopover();
  overlay.hidden=true;
  restoring=true;
  const restore=()=>{
   for(const [node,{top,left}] of observedScroll){
    if(!node.isConnected){observedScroll.delete(node);continue}
    node.scrollTop=top;
    node.scrollLeft=left;
   }
  };
  restore();
  requestAnimationFrame(()=>{
   if(token!==visit||shown)return;
   restore();
   restoring=false;
  });
 }

 function schedule() {
  if(!frame)frame=requestAnimationFrame(sync);
 }
 for(const type of ['orientationchange','resize'])window.addEventListener(type,schedule);
 screen.orientation?.addEventListener?.('change',schedule);
 landscape.addEventListener('change',schedule);
 window.addEventListener('scroll',rememberScroll,{capture:true,passive:true});
 for(const type of ['pointerdown','pointerup','click','touchmove','wheel','keydown','beforeinput','cancel']){
  window.addEventListener(type,event=>{
   if(!shown)return;
   event.preventDefault();
   event.stopImmediatePropagation();
  },{capture:true,passive:false});
 }
 // A System dialog may enter the top layer while the portrait screen is visible.
 // Keep the overlay in front without changing the app's dialog or its timers.
 const observer=new MutationObserver(records=>{
  if(shown&&records.some(record=>record.target instanceof HTMLDialogElement&&record.target.open))bringToFront();
 });
 observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 sync();
})();
