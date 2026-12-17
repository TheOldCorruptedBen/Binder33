const achievementNoticeStorage = 'binder33-pending-achievement-notices';

function pendingAchievementIds() {
  try {
    const ids=JSON.parse(localStorage.getItem(achievementNoticeStorage));
    return new Set(Array.isArray(ids)?ids:[]);
  } catch {
    return new Set();
  }
}

function storeAchievementIds(ids) {
  try { localStorage.setItem(achievementNoticeStorage,JSON.stringify([...ids])); } catch {}
}

function queueAchievementNotices(notices) {
  achievementQueue.push(...notices);
  const pending=pendingAchievementIds();
  for(const notice of notices) pending.add(notice.id);
  storeAchievementIds(pending);
}

function restoreAchievementNotices() {
  const pending=pendingAchievementIds();
  for(const id of pending) if(!state.achievements.includes(id)) pending.delete(id);
  const queued=new Set(achievementQueue.map(notice=>notice.id));
  const visible=document.querySelector('.achievement-toast')?.dataset.achievementId;
  for(const id of pending){
    const notice=achievements.find(achievement=>achievement.id===id);
    if(notice&&id!==visible&&!queued.has(id))achievementQueue.push(notice);
  }
  storeAchievementIds(pending);
}

function achievementNoticeBlocked() {
  return document.hidden || archivePending ||
    document.querySelector('.daily-echo,.archive-animation,dialog[open]:not(.b33-achievement-ceremony)') ||
    (['pending', 'quiz', 'passed', 'failed'].includes(state.rpg?.urgent?.status) && !state.rpg.urgent.resultShown);
}

function showAchievementToast() {
  if (!achievementQueue.length || document.querySelector('.achievement-toast') || achievementNoticeBlocked()) return;
  while(achievementQueue.length&&!achievementQueue[0].progression&&!state.achievements.includes(achievementQueue[0].id))achievementQueue.shift();
  if(!achievementQueue.length)return;
  const a = achievementQueue.shift();
  const ceremony = a.t === 5;
  const el = document.createElement(ceremony ? 'dialog' : 'aside');
  el.className = 'achievement-toast b33-achievement-notice';
  if(a.progression)progressionNoticeContent(el,a);
  else{
    el.className += ' tier-' + a.t +
      (ceremony ? ' b33-achievement-ceremony' : '') +
      (a.secret ? ' is-secret-reveal' : '') +
      (achievementSystemIds.has(a.id) ? ' is-system-reveal' : '');
    el.style.setProperty('--tier', achievementColors[a.t]);
    if (ceremony) el.setAttribute('aria-labelledby', 'b33-achievement-reveal-title');
    const sparks = a.t >= 3 ? `<svg class="b33-notice-rays" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 2v14m0 88v14M2 60h14m88 0h14M19 19l10 10m62 62 10 10m0-82-10 10M29 91l-10 10"/>
      <path class="b33-notice-particles" d="M43 8h0m35 0h0m31 29h0m3 43h0m-34 31h0m-35 0h0M9 78h0m2-41h0"/>
      ${a.t >= 4 ? '<circle cx="60" cy="60" r="52" pathLength="100"/>' : ''}
    </svg>` : '';
    el.innerHTML = `<div class="b33-notice-stage">${sparks}
      ${a.secret ? `<span class="b33-notice-veil">${achievementMedal(a, { locked: true, masked: true })}</span>` : ''}
      <span class="b33-notice-medal">${achievementMedal(a)}</span>
      ${achievementSystemIds.has(a.id) ? '<svg class="b33-notice-fragments" viewBox="0 0 72 72" aria-hidden="true"><path d="M2 24h16m13-5h16m13 7h8M3 43h16m30-5h21M21 54h10m11-7h14m6 11h7"/></svg>' : ''}</div>
      <div class="b33-notice-copy" role="status"><small>${a.secret ? 'Exploit secret débloqué' : 'Exploit débloqué'}</small>
        <strong id="b33-achievement-reveal-title">${esc(a.name)}</strong>
        <span>${esc(achievementHallTiers[a.t])}</span>
        ${collectorTitles[a.id] ? `<span class="b33-notice-reward">✦ Titre obtenu · ${esc(collectorTitles[a.id])}</span>` : ''}
      </div><button type="button" class="b33-notice-dismiss">${ceremony ? 'Poursuivre' : '<span aria-hidden="true">×</span>'}</button>
      `;
  }
  const button = el.querySelector('button');
  if (!ceremony&&!a.progression) button.setAttribute('aria-label', 'Fermer la notification d’exploit');
  function finish() {
    if (!el.isConnected) return;
    if (ceremony && el.open) el.close();
    el.remove();
    if(!a.progression){
      const pending=pendingAchievementIds();
      pending.delete(a.id);
      storeAchievementIds(pending);
    }
    dailyEcho();
    rpgNoticeDrain();
    showAchievementToast();
  }
  button.addEventListener('click', finish);
  if (ceremony) {
    el.addEventListener('cancel', event => { event.preventDefault(); finish(); });
    el.addEventListener('close', finish);
  }
  el.dataset.achievementId=a.id;
  document.body.append(el);
  if(a.progression)savePendingProgression(pendingProgression().filter(event=>event.id!==a.id));
  if (ceremony) el.showModal();
  achievementNoticeVisibility();
}

function achievementNoticeVisibility() {
  const toast = document.querySelector('.b33-achievement-notice');
  if (toast) {
    toast.classList.toggle('is-paused', Boolean(achievementNoticeBlocked()));
    toast.classList.toggle('is-covered', Boolean(document.querySelector('dialog[open]:not(.b33-achievement-ceremony),.daily-echo,.archive-animation')));
  } else if (state) {
    constellationDrain();
    if(constellationCeremonyRunning)return;
    prestigeHonorPresentation();
    showAchievementToast();
  }
}

function observeAchievementNotices() {
  const watched = 'dialog,.daily-echo,.archive-animation,.achievement-toast';
  const observer = new MutationObserver(records => {
    if (records.some(record => record.type === 'attributes' && record.target.matches('dialog') ||
      [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1 && node.matches(watched))
    )) {
      dailyEcho();
      achievementNoticeVisibility();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', achievementNoticeVisibility);
}
