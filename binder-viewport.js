(() => {
 const root=document.documentElement;
 const nav=document.querySelector('body > nav');
 const header=document.getElementById('stats-period-header');
 const viewport=window.visualViewport;
 const virtualKeyboard=navigator.virtualKeyboard;
 const touch=matchMedia('(pointer: coarse)');
 const values=new Map();
 let frame=0,measureFocus=false,restingHeight=0,previousWidth=0,previousHeight=0,keyboard=false;

 function setPixels(name,value){
  const pixels=Math.round(Math.max(0,value));
  if(values.get(name)===pixels)return;
  values.set(name,pixels);
  root.style.setProperty(name,pixels+'px');
 }

 function activeInput(){
  const target=document.activeElement;
  return target?.matches('textarea:not([readonly]), input:not([readonly]):is(:not([type]),[type=text],[type=search],[type=email],[type=url],[type=tel],[type=password],[type=number]), [contenteditable]:not([contenteditable=false])')&&
   target.getAttribute('inputmode')!=='none'?target:null;
 }

 function revealInput(target,top,height){
  // Native selection and keyboard scrolling own the expanding notebook.
  if(target.hasAttribute('data-binder-native-scroll'))return;
  // Let the browser scroll normally. Correct only a field still clipped after
  // a focus or height change, and scroll its dialog without moving the page.
  const dialog=target.closest('dialog[open]');
  const field=target.getBoundingClientRect();
  const box=dialog?.getBoundingClientRect();
  const sticky=dialog?.querySelector(':scope > .row:first-child:has(> #close)');
  const upper=Math.max(top,box?.top??top,sticky?.getBoundingClientRect().bottom??top)+12;
  const lower=Math.min(top+height,box?.bottom??top+height)-12;
  if(lower<=upper)return;
  const delta=field.top<upper?field.top-upper:
   field.bottom>lower?Math.min(field.bottom-lower,field.top-upper):0;
  if(delta)(dialog||document.scrollingElement||root).scrollTop+=delta;
 }

 function measure(){
  frame=0;
  const focusChanged=measureFocus;
  measureFocus=false;
  const layoutHeight=root.clientHeight;
  const width=root.clientWidth;
  const unzoomed=!viewport||Math.abs(viewport.scale-1)<.025;
  const top=unzoomed?viewport?.offsetTop||0:0;
  const height=unzoomed?viewport?.height||innerHeight:layoutHeight;
  const bottom=Math.max(0,layoutHeight-height-top);
  const input=activeInput();
  if(Math.abs(width-previousWidth)>8)restingHeight=0;
  previousWidth=width;

  const threshold=Math.min(145,Math.max(72,layoutHeight*.22));
  const occluded=Math.max(layoutHeight,restingHeight)-height;
  const nativeKeyboard=virtualKeyboard?.boundingRect?.height>0;
  const wasKeyboard=keyboard;
  keyboard=unzoomed&&(nativeKeyboard||
   (touch.matches||navigator.maxTouchPoints>0)&&Boolean(input||keyboard)&&occluded>=threshold);
  if(!keyboard&&unzoomed)restingHeight=input?Math.max(restingHeight,height):height;

  root.toggleAttribute('data-binder-keyboard',keyboard);
  setPixels('--binder-viewport-top',top);
  setPixels('--binder-viewport-height',height);
  setPixels('--binder-viewport-bottom',bottom);
  if(!keyboard)setPixels('--binder-navigation-bottom',bottom);
  setPixels('--binder-keyboard-scroll-room',keyboard?Math.max(0,layoutHeight-height):0);

  const changed=Math.abs(height-previousHeight)>3;
  previousHeight=height;
  if(keyboard&&input&&(changed||!wasKeyboard||focusChanged))revealInput(input,top,height);
 }

 function schedule(){
  if(!frame)frame=requestAnimationFrame(measure);
 }

 function measureChrome(){
  setPixels('--binder-top-inset',header.offsetHeight);
  setPixels('--binder-bottom-inset',nav.offsetHeight);
  schedule();
 }
 if(typeof ResizeObserver==='function'){
  const chrome=new ResizeObserver(measureChrome);
  chrome.observe(header,{box:'border-box'});
  chrome.observe(nav,{box:'border-box'});
 }
 measureChrome();
 for(const event of ['resize','scroll'])viewport?.addEventListener(event,schedule,{passive:true});
 virtualKeyboard?.addEventListener('geometrychange',schedule);
 window.addEventListener('resize',measureChrome,{passive:true});
 window.addEventListener('pageshow',measureChrome);
 for(const event of ['focusin','focusout'])document.addEventListener(event,()=>{
  measureFocus=true;
  schedule();
 });
})();
