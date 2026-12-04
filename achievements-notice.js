const achievementNoticeDurations = [3600, 4200, 4800, 5500, 6800, 8800];

function achievementNoticeBlocked() {
  return document.hidden || archivePending ||
    document.querySelector('.daily-echo,.archive-animation,dialog[open]:not(.b33-achievement-ceremony)') ||
    (['pending', 'quiz', 'passed', 'failed'].includes(state.rpg?.urgent?.status) && !state.rpg.urgent.resultShown);
}

function showAchievementToast() {
  if (!achievementQueue.length || document.querySelector('.achievement-toast') || achievementNoticeBlocked()) return;
  const a = achievementQueue.shift();
  const ceremony = a.t === 5;
  const el = document.createElement(ceremony ? 'dialog' : 'aside');
  el.className = 'achievement-toast b33-achievement-notice tier-' + a.t +
    (ceremony ? ' b33-achievement-ceremony' : '') +
    (a.secret ? ' is-secret-reveal' : '') +
    (achievementSystemIds.has(a.id) ? ' is-system-reveal' : '');
  el.style.setProperty('--tier', achievementColors[a.t]);
  el.style.setProperty('--duration', achievementNoticeDurations[a.t] + 'ms');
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
    <span class="b33-notice-timer" aria-hidden="true"></span>`;
  const button = el.querySelector('button');
  if (!ceremony) button.setAttribute('aria-label', 'Fermer la notification d’exploit');
  const timer = el.lastElementChild;
  function finish() {
    if (!el.isConnected) return;
    if (ceremony && el.open) el.close();
    el.remove();
    rpgNoticeDrain();
    prestigePresentation();
    showAchievementToast();
  }
  button.addEventListener('click', finish);
  if (ceremony) {
    el.addEventListener('cancel', event => { event.preventDefault(); finish(); });
    el.addEventListener('close', finish);
  }
  timer.addEventListener('animationend', finish);
  document.body.append(el);
  if (ceremony) el.showModal();
  achievementNoticeVisibility();
}

function achievementNoticeVisibility() {
  const toast = document.querySelector('.b33-achievement-notice');
  if (toast) {
    toast.classList.toggle('is-paused', Boolean(achievementNoticeBlocked()));
    toast.classList.toggle('is-covered', Boolean(document.querySelector('dialog[open]:not(.b33-achievement-ceremony),.daily-echo,.archive-animation')));
  } else if (state) showAchievementToast();
}

function observeAchievementNotices() {
  const watched = 'dialog,.daily-echo,.archive-animation,.achievement-toast';
  const observer = new MutationObserver(records => {
    if (records.some(record => record.type === 'attributes' && record.target.matches('dialog') ||
      [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1 && node.matches(watched))
    )) achievementNoticeVisibility();
  });
  observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', achievementNoticeVisibility);
}
