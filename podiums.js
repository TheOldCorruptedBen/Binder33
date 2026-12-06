function podiumRanks(rows){
 return rows.map((_,index)=>index+1);
}

function podiumMarkup(rows,slide,{legacyId,treasures=false}={}){
 const places=[2,1,3],legacy=legacyId!==undefined;
 const prefix=legacy?'viz':'atlas';
 const animation=legacy?`data-viz-animate="podium-${legacyId}"`:treasures?'data-treasure-animate="podium"':'data-atlas-animate="podium"';
 return `<div class="${prefix}-podium" ${animation}>${places.map(place=>{
  const row=rows[place-1];
  if(!row)return '';
  return `<div class="${prefix}-podium-entry" data-place="${place}">
   ${legacy?'':`<span class="atlas-rank-sr">Rang ${place}</span>`}${place===1?statCrown:''}
   <div class="podium-slide">${slide(row)}</div>
   <span class="${prefix}-podium-step" ${legacy?`aria-label="Rang ${place}"`:'aria-hidden="true"'}>${legacy?place:''}</span>
  </div>`;
 }).join('')}</div>`;
}

function movePodium(carousel,step){
 const slides=[...carousel.querySelectorAll('.podium-slide')], index=Number(carousel.dataset.index);
 const next=(index+step+slides.length)%slides.length;
 for(const [i,node] of slides.entries()){
  node.setAttribute('aria-hidden',String(i!==next));
  node.toggleAttribute('inert',i!==next);
 }
 carousel.dataset.index=String(next);
 carousel.querySelector('.podium-counter').textContent=`${next+1}/${slides.length}`;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  slides[next].animate([{opacity:0,transform:`translateX(${step*10}px)`},{opacity:1,transform:'translateX(0)'}],{duration:170,easing:'ease-out'});
 }
}

document.addEventListener('click',event=>{
 const button=event.target.closest('[data-podium-step]');
 if(button)movePodium(button.closest('[data-podium-carousel]'),Number(button.dataset.podiumStep));
});

let podiumTouch;
const podiumSwipes=new WeakMap();
document.addEventListener('touchstart',event=>{
 podiumTouch=null;
 const carousel=event.target.closest('[data-podium-carousel]');
 if(!carousel)return;
 podiumSwipes.delete(carousel);
 if(!event.target.closest('.podium-viewport')||event.touches.length!==1)return;
 const {identifier,clientX,clientY}=event.touches[0];
 podiumTouch={carousel,identifier,clientX,clientY};
},{passive:true});
document.addEventListener('touchcancel',()=>{podiumTouch=null;},{passive:true});
document.addEventListener('touchend',event=>{
 if(!podiumTouch)return;
 const {carousel,identifier,clientX,clientY}=podiumTouch;
 podiumTouch=null;
 const touch=Array.from(event.changedTouches).find(item=>item.identifier===identifier);
 if(!touch)return;
 const x=touch.clientX-clientX,y=touch.clientY-clientY;
 if(Math.abs(x)<32||Math.abs(x)<Math.abs(y)*1.3)return;
 podiumSwipes.set(carousel,performance.now());
 movePodium(carousel,x<0?1:-1);
},{passive:true});
document.addEventListener('click',event=>{
 const carousel=event.target.closest('.podium-viewport')?.closest('[data-podium-carousel]');
 if(!carousel||event.detail===0||!(performance.now()-podiumSwipes.get(carousel)<500))return;
 podiumSwipes.delete(carousel);
 event.preventDefault();
 event.stopImmediatePropagation();
},true);
