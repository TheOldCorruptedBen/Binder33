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
  ]
];
 const phone=matchMedia('(hover: none) and (pointer: coarse)');
 const landscape=matchMedia('(orientation: landscape)');
 const observedScroll=new Map();
 let overlay,shown=false,restoring=false,last=-1,frame=0,visit=0;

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
  const scroller=event.target;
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
   const main=document.querySelector('main');
   if(main&&!observedScroll.has(main))observedScroll.set(main,{top:main.scrollTop,left:main.scrollLeft});
   overlay??=makeOverlay();
   const offset=Math.floor(Math.random()*(messages.length-(last>=0?1:0)));
   last=last>=0&&offset>=last?offset+1:offset;
   const [title,message]=messages[last];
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
