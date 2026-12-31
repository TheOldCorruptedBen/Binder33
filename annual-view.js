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
  edition=annualRefreshEdition(edition);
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
    stage.innerHTML='<article class="annual-scene" data-layout="'+layout+'"><div class="annual-figure" aria-hidden="true">'+annualArtSVG(slide,edition.theme)+' </div>'+
      '<div class="annual-copy"><h2 id="annual-title" tabindex="-1">'+esc(slide.title)+'</h2>'+
      '<strong class="annual-value" aria-label="'+esc(format(slide.value))+'">'+esc(format(slide.value))+'</strong>'+
      '<p class="annual-label">'+esc(slide.label)+'</p><p class="annual-reading">'+esc(slide.text)+'</p>'+
      (rows.length?'<ul class="annual-bars">'+rows.map(row=>'<li><span>'+esc(row.label)+'</span><b>'+esc(format(row.count))+
        '</b><i style="--annual-width:'+Math.max(0,100*row.count/max)+'%" aria-hidden="true"></i></li>').join('')+'</ul>':'')+
      (slide.details?'<p class="annual-details">'+esc(slide.details)+'</p>':'')+
      (slide.remark?'<p class="annual-remark"><span>Note du Système</span>'+esc(slide.remark)+'</p>':'')+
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
  if(canvas.annualArt) ctx.drawImage(canvas.annualArt,220,585,640,280);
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
  ctx.font='italic 70px Georgia';
  wrapped(title,94,423,892,78,2);
  const metrics=slide?[{value:slide.value,label:slide.label}]:edition.summary;
  metrics.forEach(({value,label},i)=>{
    const fade=Math.max(0,Math.min(1,(progress-i*.13)*5));
    const y=slide?880:880+i*178;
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
    wrapped(slide.text,98,1180,870,46,4);
    ctx.font='29px system-ui';
    const evidence=[...(slide.rows||[]).map(r=>r.label+' : '+annualNumber.format(r.count)),slide.details].filter(Boolean).join(' · ');
    wrapped(evidence,98,1390,870,35,7);
    ctx.fillStyle=theme.accent;ctx.font='italic 30px Georgia';
    wrapped(slide.remark||'',98,1650,870,39,3);
  }
  ctx.globalAlpha=1;
  ctx.strokeStyle=theme.accent;
  ctx.beginPath();ctx.moveTo(94,1800);ctx.lineTo(986,1800);ctx.stroke();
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
      const artSlide=select.value==='slide'?slide:{id:'intro',layout:'intro',value:edition.year};
      const image=new Image();
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(annualArtSVG(artSlide,edition.theme));
      await image.decode();
      canvas.annualArt=image;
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

// One vector composition for the reader and both export formats. No remote assets.
function annualArtSVG(slide,theme) {
  const xml=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
  const ink=/^#[\da-f]{6}$/i.test(theme.ink)?theme.ink:'#101126';
  const accent=/^#[\da-f]{6}$/i.test(theme.accent)?theme.accent:'#90f8dc';
  const flare=/^#[\da-f]{6}$/i.test(theme.flare)?theme.flare:'#604a9d';
  const tag=(x,y,text,size=13)=>`<text x="${x}" y="${y}" fill="${accent}" stroke="none" font-family="monospace" font-size="${size}" letter-spacing="2">${xml(text)}</text>`;
  const card=(x,y,angle=0,number='33')=>`<g transform="translate(${x} ${y}) rotate(${angle} 37 52)"><rect width="74" height="104" rx="7" fill="${ink}" stroke="${accent}"/><rect x="6" y="6" width="62" height="92" rx="4" opacity=".4"/><path d="M14 28L37 13L60 28V72L37 91L14 72Z" fill="url(#annual-glow)"/>${tag(22,59,number,22)}<path d="M24 67H50M30 74H44"/></g>`;
  let art='';
  if(['cards','archives','intro','end'].includes(slide.id)) {
    art=`<path d="M98 48Q194 21 290 54Q386 21 482 48V258Q386 233 290 268Q194 233 98 258Z" fill="${ink}"/><path d="M290 54V268M108 59Q194 36 280 65M302 65Q386 36 472 59" opacity=".5"/>`;
    for(let i=0;i<6;i++) art+=card(122+(i%3)*115,78+Math.floor(i/3)*40,(i%3-1)*9);
    art+=`<circle cx="290" cy="254" r="24" fill="${ink}"/>${tag(277,260,'33',18)}${tag(100,300,slide.id==='archives'?'ARCHIVES / 2026':'EXPÉDITION / '+(slide.id==='intro'?slide.value:'33'))}`;
  } else if(['cross','companions','credits','worlds','languages','links'].includes(slide.id)||slide.layout==='orbit') {
    art=`<ellipse cx="290" cy="162" rx="192" ry="108" stroke-dasharray="3 9" opacity=".45"/><circle cx="290" cy="162" r="57" fill="url(#annual-glow)"/><circle cx="290" cy="162" r="45"/>${tag(269,171,'33',30)}`;
    const nodes=(slide.rows?.length?slide.rows:[{label:'LIENS'},{label:'MONDES'},{label:'PAGES'}]).slice(0,6);
    nodes.forEach((row,i)=>{const a=(i/nodes.length)*Math.PI*2-Math.PI/2,x=290+Math.cos(a)*194,y=165+Math.sin(a)*110;
      art+=`<path d="M290 162L${x} ${y}" opacity=".35"/><circle cx="${x}" cy="${y}" r="7" fill="${accent}"/><circle cx="${x}" cy="${y}" r="14" opacity=".4"/>`+
        tag(Math.max(8,Math.min(424,x-50)),y+(y<100?-22:33),String(row.label).slice(0,19),11);
    });
  } else if(slide.layout==='atlas') {
    art=`<path d="M72 222L162 120L247 191L357 66L493 126" stroke-width="2"/><path d="M72 222L162 120L247 191L357 66L493 126V273H72Z" fill="url(#annual-glow)" stroke="none"/>`;
    [[72,222],[162,120],[247,191],[357,66],[493,126]].forEach(([x,y],i)=>{art+=`<circle cx="${x}" cy="${y}" r="7" fill="${ink}"/><circle cx="${x}" cy="${y}" r="15" opacity=".3"/>`+tag(x-8,y-24,String(i+1).padStart(2,'0'));});
    art+=tag(75,304,'CARNET DE ROUTE / 33');
  } else if(slide.layout==='spectrum') {
    const rows=slide.rows?.length?slide.rows:[{count:3},{count:5},{count:4},{count:8},{count:6}];
    const max=Math.max(1,...rows.map(r=>r.count));
    rows.slice(0,12).forEach((r,i)=>{const x=85+i*420/Math.min(rows.length,12),h=40+150*r.count/max;
      art+=`<rect x="${x}" y="${263-h}" width="${Math.min(48,300/rows.length)}" height="${h}" rx="4" fill="url(#annual-glow)"/>`+tag(x,282,String(r.count),11);});
  } else {
    art=`<path d="M290 25L434 126L380 266H200L146 126Z" fill="url(#annual-glow)"/><path d="M290 25L200 266L434 126H146L380 266Z" opacity=".65"/><circle cx="290" cy="163" r="119" stroke-dasharray="2 10"/>`+card(253,108);
    art+=tag(150,305,'PIÈCES REMARQUABLES / 33');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 330" fill="none" stroke="${accent}" stroke-width="1.2"><defs><linearGradient id="annual-glow" x2="1" y2="1"><stop stop-color="${accent}" stop-opacity=".32"/><stop offset="1" stop-color="${flare}" stop-opacity=".08"/></linearGradient><pattern id="annual-grid" width="29" height="29" patternUnits="userSpaceOnUse"><path d="M29 0H0V29" opacity=".09"/></pattern></defs><rect width="580" height="330" rx="18" fill="url(#annual-grid)" stroke="none"/><path d="M12 38V12H38M542 12H568V38M12 292V318H38M542 318H568V292" opacity=".5"/><g class="annual-engraving">${art}</g></svg>`;
}
