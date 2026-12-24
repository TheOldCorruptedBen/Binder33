const annualMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const annualMp4Types=['video/mp4;codecs=avc1.420028','video/mp4;codecs=avc1','video/mp4'];

function annualMp4Type() {
  if(!HTMLCanvasElement.prototype.captureStream||!window.MediaRecorder?.isTypeSupported) return '';
  return annualMp4Types.find(type=>MediaRecorder.isTypeSupported(type))||'';
}

function annualEditionIsUsable(edition) {
  return edition?.version===1&&Number.isInteger(edition.year)&&Array.isArray(edition.slides)&&
    edition.slides.length>0&&Array.isArray(edition.summary)&&!!edition.theme;
}

function openAnnual(edition) {
  if(!annualEditionIsUsable(edition)||document.querySelector('dialog[open]')) return;
  const dialog=document.createElement('dialog');
  dialog.className='annual annual-v1';
  dialog.setAttribute('aria-labelledby','annual-title');
  for(const [key,value] of Object.entries(edition.theme)) {
    if(['ink','accent','light','flare'].includes(key)&&/^#[\da-f]{6}$/i.test(value)) dialog.style.setProperty('--annual-'+key,value);
  }
  dialog.innerHTML='<header class="annual-header"><span>BINDER <b>33/</b> <span class="annual-year">'+Number(edition.year)+'</span></span>'+
    '<button type="button" class="annual-close" aria-label="Fermer la rétrospective">×</button></header>'+
    '<div class="annual-progress"><progress aria-label="Progression" max="'+edition.slides.length+'"></progress><span></span></div>'+
    '<div class="annual-stage"></div>'+
    '<footer class="annual-controls"><button type="button" data-annual-prev>‹ Précédent</button>'+
    '<button type="button" data-annual-share>Story</button><button type="button" data-annual-next>Suivant ›</button></footer>'+
    '<section class="annual-export" hidden aria-label="Exporter la story"></section>';
  const before=document.activeElement, stage=dialog.querySelector('.annual-stage');
  const controls=dialog.querySelector('.annual-controls'), exportPanel=dialog.querySelector('.annual-export');
  const prev=controls.querySelector('[data-annual-prev]'), next=controls.querySelector('[data-annual-next]');
  const share=controls.querySelector('[data-annual-share]');
  let index=0, gesture, frame, disposeExport=()=>{};
  function show() {
    cancelAnimationFrame(frame);
    const slide=edition.slides[index], rows=slide.rows||[];
    const max=Math.max(1,...rows.map(row=>Number(row.count)||0));
    const format=value=>typeof value==='number'?(slide.id==='prestige'?prestigeNumber(value):annualNumber.format(value)):value;
    const source=slide.comparison?.source;
    const citation=source?.url==='https://handbook.fide.com/chapter/E012023'?
      ' <a href="'+source.url+'" target="_blank" rel="noopener noreferrer">'+esc(source.title)+'</a>':'';
    const layout=['pulse','orbit','atlas','prism','spectrum','intro','end'].includes(slide.layout)?slide.layout:'pulse';
    stage.innerHTML='<article class="annual-scene" data-layout="'+layout+'"><div class="annual-figure" aria-hidden="true"><i></i><i></i><i></i></div>'+
      '<div class="annual-copy"><h2 id="annual-title" tabindex="-1">'+esc(slide.title)+'</h2>'+
      '<strong class="annual-value" aria-label="'+esc(format(slide.value))+'">'+esc(format(slide.value))+'</strong>'+
      '<p class="annual-label">'+esc(slide.label)+'</p><p class="annual-reading">'+esc(slide.text)+'</p>'+
      (rows.length?'<ul class="annual-bars">'+rows.map(row=>'<li><span>'+esc(row.label)+'</span><b>'+esc(format(row.count))+
        '</b><i style="--annual-width:'+Math.max(0,100*row.count/max)+'%" aria-hidden="true"></i></li>').join('')+'</ul>':'')+
      (slide.comparison?'<aside>'+esc(slide.comparison.text)+citation+'</aside>':'')+'</div></article>';
    stage.scrollTop=0;
    dialog.querySelector('progress').value=index+1;
    dialog.querySelector('.annual-progress span').textContent=(index+1)+' / '+edition.slides.length;
    prev.disabled=index===0;
    next.textContent=index===edition.slides.length-1?'Terminer':'Suivant ›';
    share.disabled=!slide.share&&!edition.summary.length;
    stage.querySelector('h2').focus({preventScroll:true});
    if(typeof slide.value==='number'&&!annualMotion.matches) {
      const value=stage.querySelector('.annual-value'), start=performance.now();
      function tick(time) {
        const part=Math.min(1,(time-start)/560);
        const integer=Number.isInteger(slide.value);
        const current=slide.value*(1-(1-part)**3);
        value.textContent=format(integer?Math.round(current):current);
        if(part<1) frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
  }
  function move(amount) {
    if(!exportPanel.hidden) return;
    if(index+amount<0||index+amount>=edition.slides.length) return;
    index+=amount;
    show();
  }
  dialog.querySelector('.annual-close').onclick=()=>dialog.close();
  prev.onclick=()=>move(-1);
  next.onclick=()=>index===edition.slides.length-1?dialog.close():move(1);
  share.onclick=()=>{
    controls.hidden=true;
    exportPanel.hidden=false;
    disposeExport=annualExportPanel(exportPanel,edition,edition.slides[index],()=>{
      disposeExport();
      exportPanel.hidden=true;
      controls.hidden=false;
      share.focus();
    });
  };
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft') move(-1);
    if(event.key==='ArrowRight') move(1);
  });
  stage.addEventListener('touchstart',event=>{
    const touch=event.changedTouches[0];
    gesture=[touch.clientX,touch.clientY];
  },{passive:true});
  stage.addEventListener('touchend',event=>{
    if(!gesture) return;
    const touch=event.changedTouches[0], dx=touch.clientX-gesture[0],dy=touch.clientY-gesture[1];
    gesture=null;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5) move(dx<0?1:-1);
  },{passive:true});
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(frame);
    disposeExport();
    dialog.remove();
    if(before?.isConnected) before.focus({preventScroll:true});
    // The seasonal hand-off may have created a new Journal entry point.
    if(page==='journal'&&journalSection==='time'&&!checkBinderStorage()&&!document.querySelector('[data-time-annals]')) renderJournal();
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
  show();
}

function annualStoryFrame(canvas, edition, slide, progress) {
  const ctx=canvas.getContext('2d',{alpha:false}), {width,height}=canvas;
  const theme=edition.theme;
  const gradient=ctx.createLinearGradient(0,0,width,height);
  gradient.addColorStop(0,theme.ink);gradient.addColorStop(.58,theme.ink);gradient.addColorStop(1,theme.flare);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
  ctx.strokeStyle=theme.accent;
  ctx.lineWidth=2;
  for(let i=0;i<6;i++) {
    ctx.globalAlpha=.08+i*.025;
    ctx.save();
    ctx.translate(width*.83,710-i*8);
    ctx.rotate(.5+progress*.25);
    if(slide?.layout==='prism'||slide?.layout==='atlas') {
      const size=120+i*45;
      ctx.strokeRect(-size,-size,size*2,size*2);
    } else if(slide?.layout==='spectrum') {
      ctx.beginPath();
      ctx.moveTo(-310,-i*35);
      ctx.lineTo(-110+progress*150,-i*35);
      ctx.lineTo(115,100-i*35);
      ctx.lineTo(390,100-i*35);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0,0,220+i*58,110+i*34,0,0,Math.PI*2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.globalAlpha=1;
  ctx.fillStyle=theme.accent;
  ctx.fillRect(94,294,90,5);
  ctx.font='bold 34px monospace';
  ctx.textBaseline='top';
  ctx.fillText('BINDER 33/   '+edition.year,94,320);
  const title=slide?.title||'Une année dans le Binder';
  function wrapped(text,x,y,maxWidth,step,maxLines) {
    const words=Array.from(String(text||''));
    const lines=[];
    let line='', breakpoint=-1;
    for(const letter of words) {
      if(ctx.measureText(line+letter).width>maxWidth&&line) {
        if(breakpoint>=0) {
          lines.push(line.slice(0,breakpoint));
          line=line.slice(breakpoint+1);
        } else {
          lines.push(line);
          line='';
        }
        breakpoint=line.lastIndexOf(' ');
      }
      if(letter===' ') breakpoint=line.length;
      line+=letter;
    }
    if(line) lines.push(line.trim());
    lines.slice(0,maxLines).forEach((value,i)=>{
      if(i===maxLines-1&&lines.length>maxLines) {
        while(value&&ctx.measureText(value+'…').width>maxWidth) value=value.slice(0,-1);
        value=value.trimEnd()+'…';
      }
      ctx.fillText(value,x,y+i*step,maxWidth);
    });
  }
  ctx.fillStyle=theme.light;
  ctx.font='italic 76px Georgia';
  wrapped(title,94,423,892,84,3);
  const metrics=slide?[{value:slide.value,label:slide.label}]:edition.summary;
  metrics.forEach(({value,label},i)=>{
    const fade=Math.max(0,Math.min(1,(progress-i*.13)*5));
    const y=slide?845:762+i*178;
    ctx.globalAlpha=fade;
    ctx.fillStyle=theme.accent;
    ctx.font=slide?'bold 152px system-ui':'bold 84px system-ui';
    const v=typeof value==='number'?(slide?.id==='prestige'?prestigeNumber(value):annualNumber.format(value)):String(value);
    ctx.fillText(v,94,y+(1-fade)*36,892);
    ctx.fillStyle=theme.light;
    ctx.font='38px system-ui';
    wrapped(label,98,y+(slide?168:94)+(1-fade)*36,870,45,2);
  });
  ctx.globalAlpha=Math.min(1,progress*3);
  if(slide?.text) {
    ctx.fillStyle=theme.light;
    ctx.font='42px Georgia';
    wrapped(slide.text,98,1230,870,55,4);
  }
  ctx.globalAlpha=1;
  ctx.strokeStyle=theme.accent;
  ctx.beginPath();ctx.moveTo(94,1558);ctx.lineTo(986,1558);ctx.stroke();
}

function annualRecordStory(canvas,draw,type,signal) {
  return new Promise((resolve,reject)=>{
    if(signal.aborted||document.hidden) {
      reject(new DOMException('Enregistrement interrompu','AbortError'));
      return;
    }
    let stream, recorder, timer, frame, settled=false;
    const chunks=[];
    function cleanup() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      signal.removeEventListener('abort',cancel);
      document.removeEventListener('visibilitychange',visibility);
      stream?.getTracks().forEach(track=>track.stop());
    }
    function finish(error,blob) {
      if(settled) return;
      settled=true;
      if(recorder&&recorder.state!=='inactive') recorder.stop();
      cleanup();
      if(error) reject(error);
      else resolve(blob);
    }
    function cancel() { finish(new DOMException('Enregistrement interrompu','AbortError')); }
    function visibility() { if(document.hidden) cancel(); }
    try {
      draw(.01);
      stream=canvas.captureStream(24);
      recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5000000});
      recorder.ondataavailable=event=>{if(event.data.size) chunks.push(event.data);};
      recorder.onerror=()=>finish(new Error('Encodage indisponible'));
      recorder.onstop=()=>{
        const blob=new Blob(chunks,{type:'video/mp4'});
        finish(blob.size?null:new Error('Enregistrement vide'),blob);
      };
      signal.addEventListener('abort',cancel,{once:true});
      document.addEventListener('visibilitychange',visibility);
      const start=performance.now();
      let previous=0;
      function animate(time) {
        if(time-start>=6500) {
          if(recorder.state!=='inactive') recorder.stop();
          return;
        }
        if(time-previous>=37) {
          draw(Math.min(1,(time-start)/3100));
          previous=time;
        }
        frame=requestAnimationFrame(animate);
      }
      recorder.start();
      frame=requestAnimationFrame(animate);
      timer=setTimeout(()=>finish(new Error('Encodage trop long')),11000);
    } catch(error) { finish(error); }
  });
}

function annualExportPanel(panel,edition,slide,close) {
  const type=annualMp4Type();
  const controller=new AbortController();
  const urls=new Set();
  panel.innerHTML='<div class="annual-export-head"><strong>Exporter une story</strong><button type="button" data-close>Retour</button></div>'+
    '<label>Contenu <select><option value="summary">Synthèse annuelle</option>'+
    (slide.share?'<option value="slide" selected>Cet écran</option>':'')+'</select></label>'+
    '<div class="annual-export-actions"><button type="button" data-png>Image PNG</button>'+
    '<button type="button" data-mp4 '+(type?'':'disabled')+'>Vidéo MP4</button></div>'+
    '<p role="status">'+(type?'': 'Le navigateur permet l’export en image.')+'</p><div class="annual-file" hidden>'+
    '<a download>Enregistrer le fichier</a><button type="button" data-native hidden>Partager…</button></div>';
  const select=panel.querySelector('select'), png=panel.querySelector('[data-png]'), mp4=panel.querySelector('[data-mp4]');
  const status=panel.querySelector('[role=status]'), filePanel=panel.querySelector('.annual-file');
  const saveLink=filePanel.querySelector('a'), share=filePanel.querySelector('[data-native]');
  let file;
  function reset() {
    file=undefined;
    filePanel.hidden=true;
    for(const url of urls) URL.revokeObjectURL(url);
    urls.clear();
    saveLink.removeAttribute('href');
  }
  function ready(blob,extension) {
    if(!blob) throw new Error('Fichier vide');
    const filename='Binder33-'+edition.year+'-'+select.value+'.'+extension;
    file=new File([blob],filename,{type:blob.type});
    const url=URL.createObjectURL(file);
    urls.add(url);
    saveLink.href=url;
    saveLink.download=filename;
    share.hidden=!navigator.canShare?.({files:[file]});
    filePanel.hidden=false;
    status.textContent='Fichier prêt. Partage-le ou enregistre-le pour le publier depuis Instagram.';
  }
  async function generate(video) {
    reset();
    png.disabled=mp4.disabled=select.disabled=true;
    status.textContent=video?'Encodage local…':'Préparation de l’image…';
    const canvas=document.createElement('canvas');
    canvas.width=1080;canvas.height=1920;
    const draw=progress=>annualStoryFrame(canvas,edition,select.value==='slide'?slide:null,progress);
    try {
      let blob;
      if(video) blob=await annualRecordStory(canvas,draw,type,controller.signal);
      else {
        draw(1);
        blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      }
      if(!controller.signal.aborted) ready(blob,video?'mp4':'png');
    } catch(error) {
      if(!controller.signal.aborted) status.textContent=video?
        'La vidéo n’a pas pu être créée. Réessayez ou exportez l’image PNG.':'L’image n’a pas pu être créée. Réessayez.';
    } finally {
      canvas.width=canvas.height=0;
      png.disabled=select.disabled=false;
      mp4.disabled=!type;
    }
  }
  panel.querySelector('[data-close]').onclick=close;
  select.onchange=()=>{
    reset();
    status.textContent=type?'':'Le navigateur permet l’export en image.';
  };
  png.onclick=()=>generate(false);
  mp4.onclick=()=>generate(true);
  share.onclick=async()=>{
    if(!file) return;
    try { await navigator.share({files:[file]}); }
    catch(error) {
      if(error.name!=='AbortError') status.textContent='Le partage direct a échoué. Le fichier reste disponible à l’enregistrement.';
    }
  };
  panel.querySelector('[data-close]').focus();
  return ()=>{
    controller.abort();
    reset();
  };
}
