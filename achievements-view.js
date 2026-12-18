const achievementHallTiers = [
  'Exploits initiatiques', 'Exploits confirmés', 'Exploits remarquables',
  'Exploits héroïques', 'Exploits légendaires', 'Exploits mythiques'
];
const achievementFrame = [
  ['M36 8a28 28 0 1 0 0 56 28 28 0 0 0 0-56z', 'M36 14a22 22 0 1 0 0 44 22 22 0 0 0 0-44z'],
  ['M36 5 54 11 67 25v22L53 61l-17 6-17-6L5 47V25l13-14z', 'M36 12 50 17l10 11v16L50 55l-14 5-14-5-10-11V28l10-11z M36 8v3m28 25h-3M36 64v-3M8 36h3'],
  ['M36 3l29 19-4 30-25 16-25-16-4-30z', 'M36 10l22 16-3 22-19 13-19-13-3-22z M36 5v4m-25 15 4 3m42 0 4-3m-46 26 4-3m34 0 4 3M36 62v4'],
  ['M36 6 52 12l8 13 8 6-5 7 3 6-10 5-3 10-17 8-17-8-3-10-10-5 3-6-5-7 8-6 8-13z', 'M36 13 49 18l9 18-9 17-13 7-13-7-9-17 9-18z M7 31l9 3m40 0 9-3M9 43l9-2m36 0 9 2'],
  ['M36 3l7 10 10-6 2 13 11 8-3 15 4 7-12 3-5 9-14 7-14-7-5-9-12-3 4-7-3-15 11-8 2-13 10 6z', 'M36 16 53 24l7 12-10 16-14 9-14-9-10-16 7-12z M36 8l3 5-3 2-3-2z M12 49l6-3m36 0 6 3M23 15l4 4m18 0 4-4M36 62v4'],
  ['M36 1l8 11 12-7 5 15 10 8-7 12 6 10-15 4-4 12-10-3-5 8-5-8-10 3-4-12-15-4 6-10-7-12 10-8 5-15 12 7z', 'M36 12 50 17l9 14-1 13-10 11-12 8-12-8-10-11-1-13 9-14z M36 5v5m-23 4 9 5m28 0 9-5M4 28l9 4m46 0 9-4M6 48l10-5m40 0 10 5M24 61l4-7m16 0 4 7']
];
const achievementSystemIds = new Set([
  'artifact-first', 'artifact-use', 'artifact-variety', 'artifact-echo', 'artifact-return',
  'call-first', 'call-ten', 'call-33', 'call-week', 'call-chain', 'call-100',
  'call-s1', 'call-s2', 'call-s3', 'call-s4', 'call-s5'
]);
const achievementSecretProgress = {
  a65: true, a66: true, a67: false, a68: false, a69: true, a70: true,
  a71: false, a72: true, a73: false, a74: true, a75: true, a76: true,
  time1: true, time2: true, time3: true, time4: true, time5: true, time6: true,
  time7: true, time8: true, time9: true, time10: true, time11: true, time12: true,
  time13: true, time14: true, time15: true, time16: false, time17: false, time18: true,
  trioSecret1: true, trioSecret2: true,
  'illustrator-worlds': true, 'illustrator-era': true, 'illustrator-gifts': true,
  'reflet-multi-first': false, 'reflet-multi-three': true,
  'shop-secret-a': true, 'shop-secret-b': true, 'shop-secret-c': true,
  'artifact-echo': false, 'artifact-return': true,
  'nature-secret-a': false,
  'nature-secret-b': cards => cards.filter(c => c.tcc === true && c.relic).length / 3,
  'time-secret-a': false,
  'call-s1': true, 'call-s2': true, 'call-s3': false,
  'call-s4': () => Math.max(0, ...[...new Set(systemCallDays().map(day => day.slice(0, 7)))].map(month => systemCallProgress('callCards', month))) / 7,
  'call-s5': true,
  'explore-e': false, 'explore-f': false, 'explore-g': false,
  'explore-h': () => Math.max(0, ...exCompleted().map(entry => exCards(entry).length)) / 33,
  'prestige-veiled': false
};
const achievementMystery = 'M6 11V8a6 6 0 0 1 12 0v3 M4 11h16v10H4z M12 14v4';
const achievementNeutralFrame = ['M36 9 60 22v28L36 63 12 50V22z', 'M36 15 54 25v22L36 57 18 47V25z'];
let achievementMedalSequence = 0;

function achievementMedal(a, { locked = false, masked = false, emblem = false } = {}) {
  const shape = masked ? achievementNeutralFrame : achievementFrame[a.t];
  const mark = masked ? achievementMystery : emblem
    ? 'M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z'
    : achievementArt[a.id]?.[0];
  const system = !masked && !emblem && achievementSystemIds.has(a.id);
  const gold = !masked && !emblem && a.secret && !locked;
  const gradient = 'b33-metal-' + ++achievementMedalSequence;
  const tokens = ['b33-medal', masked ? 'is-masked' : 'tier-' + a.t];
  if (locked) tokens.push('is-locked');
  if (system) tokens.push('is-system');
  if (gold) tokens.push('is-secret');
  if (!locked && !masked && !emblem && a.t >= 4) tokens.push('is-radiant');
  return `<span class="${tokens.join(' ')}" style="--metal:${masked ? '#a89d96' : achievementColors[a.t]}" aria-hidden="true">
    <svg viewBox="0 0 72 72" focusable="false">
      <defs><linearGradient id="${gradient}" x2=".8" y2="1">
        <stop stop-color="#fff3cd"/><stop offset=".29" stop-color="var(--metal)"/><stop offset=".56" stop-color="#35201f"/>
        <stop offset=".81" stop-color="var(--metal)"/><stop offset="1" stop-color="#4f3430"/>
      </linearGradient></defs>
      <g class="b33-medal-engraving">
        <path d="${shape[0]}" fill="#201618" stroke="url(#${gradient})" stroke-width="2.6"/>
        <path d="${shape[1]}" fill="none" stroke="url(#${gradient})" stroke-width="1.5"/>
        <path d="${mark || ''}" transform="translate(20 20) scale(1.333)" fill="none" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${gold ? '<circle class="b33-medal-gold" cx="36" cy="36" r="26" fill="none" pathLength="100"/>' : ''}
      ${system ? '<path class="b33-medal-circuit" d="M6 22V10h12m36 0h12v12m0 28v12H54m-36 0H6V50m1-14h7m44 0h7M29 5h14m-9 62h11M21 21h5m-5 5h5m22 22h4" fill="none"/><path class="b33-medal-scan" d="M12 35h13m2 0h19m4 0h9M22 38h9m8 0h13" fill="none"/>' : ''}
    </svg>
  </span>`;
}

function achievementJournalIndex() {
  const ids = new Map(achievements.map(a => [a.id, a]));
  const names = new Map();
  for (const a of achievements) names.set(a.name, names.has(a.name) ? null : a);
  const byEntry = entry => entry.achievementId
    ? ids.get(entry.achievementId)
    : names.get(Object.hasOwn(oldAchievementNames, entry.name) ? oldAchievementNames[entry.name] : entry.name);
  const dates = new Map();
  for (const [index, entry] of (state.journal?.entries || []).entries()) {
    if (entry.kind !== 'achievement') continue;
    const a = byEntry(entry);
    const at = Date.parse(entry.at || '');
    const stamp = Number.isFinite(at) ? at : Date.parse(entry.day || '');
    if (!a || !Number.isFinite(stamp) || (dates.has(a.id) && dates.get(a.id).stamp <= stamp)) continue;
    const day = /^\d{4}-\d{2}-\d{2}$/.test(entry.day || '') && Number.isFinite(Date.parse(entry.day))
      ? new Date(entry.day + 'T12:00:00') : new Date(stamp);
    dates.set(a.id, { stamp, index, label: day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) });
  }
  return dates;
}

function journalAchievementMatch(entry) {
  if(entry.achievementId)return achievements.find(a=>a.id===entry.achievementId);
  const name=Object.hasOwn(oldAchievementNames,entry.name)?oldAchievementNames[entry.name]:entry.name;
  const matches=achievements.filter(a=>a.name===name);
  return matches.length===1?matches[0]:null;
}

function achievementJournalMedal(entry) {
  const match=journalAchievementMatch(entry);
  const available = match && state.achievements.includes(match.id);
  return achievementMedal(available ? match : { t: Number.isInteger(entry.t) && achievementFrame[entry.t] ? entry.t : 0 }, {
    masked: Boolean(entry.secret || match?.secret) && !available,
    emblem: !available
  });
}

function achievementRatio(value) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

function achievementVisualBar(ratio, hidden = false, label = '') {
  return `<span class="b33-hall-bar"${hidden ? ' aria-hidden="true"' : ` role="progressbar" aria-label="${esc(label)}" aria-valuenow="${Math.round(ratio * 100)}"`}><i style="transform:scaleX(${ratio.toFixed(5)})"></i></span>`;
}

const achievementHallFilter = { status: 'all', order: 'catalogue' };
const achievementHallOpen = new Set();
const achievementHallCards = new Set();
let achievementHallObserver;

function releaseAchievementHall() {
  achievementHallObserver?.disconnect();
}

function achievementObserveMedals(root) {
  if (!('IntersectionObserver' in window)) return;
  achievementHallObserver ||= new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('on-screen', entry.isIntersecting);
  });
  root.querySelectorAll('.b33-medal.is-radiant,.b33-medal.is-system,.b33-medal.is-secret').forEach(medal => {
    if (medal.closest('.b33-hall')) achievementHallObserver.observe(medal);
  });
}

function achievementHallCrest(ratio) {
  const branches = 'M53 109C28 103 15 83 16 57 M46 105q-18 1-24-11 13-1 24 11z M34 97q-18-3-19-15 13 2 19 15z M25 85q-15-5-14-18 11 6 14 18z M19 71Q7 60 12 50q8 9 7 21z M19 61q-3-12 5-19 4 10-5 19z';
  return `<div class="b33-hall-crest" role="progressbar" aria-label="Exploits accomplis" aria-valuenow="${Math.round(ratio * 100)}">
    <svg viewBox="0 0 160 148" aria-hidden="true">
      <g class="b33-hall-laurel"><path d="${branches}"/><path d="${branches}" transform="translate(160 0) scale(-1 1)"/></g>
      <circle class="b33-hall-crest-rim" cx="80" cy="70" r="54"/><circle class="b33-hall-crest-ticks" cx="80" cy="70" r="48"/>
      <circle class="b33-hall-crest-track" cx="80" cy="70" r="40"/>
      <circle class="b33-hall-crest-value" cx="80" cy="70" r="40" transform="rotate(-90 80 70)" pathLength="100"
        stroke-dasharray="100" style="--remaining:${100 - ratio * 100}"/>
      <path class="b33-hall-laurel" d="M58 123h13l9-7 9 7h13m-22-3 4 4-4 4-4-4z"/>
    </svg><strong aria-hidden="true">${Math.round(ratio * 100)}<small> %</small></strong>
  </div>`;
}

function achievementHallCard({ a, done, date, progress, hidden, ratio }, index) {
  if (hidden) {
    return `<details class="b33-hall-card is-masked"><summary>
      ${achievementMedal(a, { locked: true, masked: true })}
      <span class="b33-hall-card-copy"><strong>Exploit secret</strong><small>Verrouillé</small>
      ${ratio === null ? '' : achievementVisualBar(ratio, true)}</span>
      <i class="b33-hall-chevron" aria-hidden="true"></i></summary>
      <div class="b33-hall-card-details"><p>Ce secret se dévoilera à son obtention.</p></div></details>`;
  }
  const system = achievementSystemIds.has(a.id);
  const numerical = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  const goal = numerical.format(a.goal);
  const count = numerical.format(progress);
  const quote = a.flavor && !/^Une trace du temps dans votre expédition\.$/.test(a.flavor)
    ? a.flavor : secretFlavors[a.id] || achievementArt[a.id]?.[1];
  return `<details class="b33-hall-card${system ? ' is-system' : ''}${done ? ' is-earned' : ''}" data-card-slot="${index}"${achievementHallCards.has(a.id) ? ' open' : ''}>
    <summary>${achievementMedal(a, { locked: !done })}<span class="b33-hall-card-copy">
      <strong>${esc(a.name)}</strong><small>${esc(achievementHallTiers[a.t])} · ${done ? 'Obtenu' : 'Verrouillé'}${a.secret ? ' · Secret' : ''}</small>
      ${!done && a.goal > 1 ? achievementVisualBar(ratio, false, 'Progression') : ''}</span>
      <i class="b33-hall-chevron" aria-hidden="true"></i></summary>
    <div class="b33-hall-card-details"><p>${esc(a.desc)}</p>
      ${done ? `<small>${esc(date ? 'Obtenu le ' + date.label : 'Les Archives perdues · Date d’obtention inconnue')}</small>`
        : a.goal > 1 ? `<small>${count} / ${goal}</small>` : ''}
      ${done && Object.hasOwn(collectorTitles, a.id) ? `<p class="b33-hall-earned-title">Titre obtenu : <strong>${esc(collectorTitleLabel(a.id))}</strong></p>` : ''}
      ${done && quote ? `<blockquote>${esc(quote)}</blockquote>` : ''}
    </div></details>`;
}

function renderAchievements() {
  releaseAchievementHall();
  const unlocked = new Set(state.achievements);
  const cards = state.cards;
  const dates = achievementJournalIndex();
  const eligible = achievements.map((a, i) => ({ a, i, done: unlocked.has(a.id), date: dates.get(a.id) }))
    .filter(({ a, done }) => done || !a.deckKey || deckCount(cards, a.deckKey) > 0);
  const earned = eligible.filter(item => item.done);
  const latest = earned.filter(item => item.date).sort((a, b) =>
    b.date.stamp - a.date.stamp || b.date.index - a.date.index)[0] || (earned.length === 1 ? earned[0] : null);
  const total = eligible.length;
  const root = $('#view');
  root.innerHTML = `<div class="b33-hall"><h2>Exploits</h2>
    <section class="b33-hall-bilan"><h3>Le bilan des Exploits</h3>${achievementHallCrest(achievementRatio(earned.length / total))}
      <dl class="b33-hall-counts">
        <div><dt>Débloqués</dt><dd>${earned.length}</dd></div><div><dt>Total</dt><dd>${total}</dd></div>
        <div><dt>Secrets débloqués</dt><dd>${earned.filter(({ a }) => a.secret).length}</dd></div>
      </dl></section>
    <section class="b33-hall-latest"><h3>Le dernier exploit accompli</h3>
      ${latest ? `<button type="button" class="b33-hall-jump${achievementSystemIds.has(latest.a.id) ? ' is-system' : ''}" style="--tier:${achievementColors[latest.a.t]}">
        ${achievementMedal(latest.a)}<span><strong>${esc(latest.a.name)}</strong><small>${esc(achievementHallTiers[latest.a.t])}</small>${latest.date ? `<small>${esc(latest.date.label)}</small>` : ''}</span><i class="b33-hall-chevron" aria-hidden="true"></i>
        </button>` : `<p>${earned.length ? 'Les Archives perdues · Ordre d’obtention inconnu' : 'Aucun exploit accompli pour le moment.'}</p>`}
    </section>
    <section class="b33-hall-pantheon"><h3>Le Panthéon des Exploits</h3>
      <div class="b33-hall-controls">
        <div class="b33-hall-filters" role="group" aria-label="Filtrer les exploits">
          <button type="button" data-ach-filter="all">Tous</button>
          <button type="button" data-ach-filter="earned">Obtenus</button>
          <button type="button" data-ach-filter="locked">Verrouillés</button>
        </div>
        <label>Trier <select><option value="catalogue">Ordre du catalogue</option><option value="progress">Progression</option><option value="date">Date d’obtention</option></select></label>
      </div>
      <div class="b33-hall-groups"></div>
    </section></div>`;
  const hall = root.firstElementChild;
  const groups = hall.querySelector('.b33-hall-groups');
  const filters = [...hall.querySelectorAll('[data-ach-filter]')];
  const sortControl = hall.querySelector('select');
  const calculated = new Map();
  function prepare(item) {
    if (!calculated.has(item.i)) {
      const { a, i, done } = item;
      const hidden = a.secret && !done;
      const mode = hidden ? achievementSecretProgress[a.id] : true;
      const progress = done ? a.goal : mode === true ? Math.min(a.goal, achievementChecks[i](cards)) : 0;
      const ratio = mode ? achievementRatio(typeof mode === 'function' ? mode(cards) : progress / a.goal) : null;
      calculated.set(i, { ...item, hidden, progress, ratio });
    }
    return calculated.get(item.i);
  }
  function rank(a, b) {
    if (a.hidden || b.hidden) return Number(a.hidden) - Number(b.hidden) || a.i - b.i;
    if (achievementHallFilter.order === 'date') return (b.date?.stamp ?? -Infinity) - (a.date?.stamp ?? -Infinity) || a.i - b.i;
    if (achievementHallFilter.order === 'progress') return b.ratio - a.ratio || a.i - b.i;
    return Number(a.a.secret) - Number(b.a.secret) || a.i - b.i;
  }
  function updateGroups() {
    releaseAchievementHall();
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.achFilter === achievementHallFilter.status)));
    sortControl.value = achievementHallFilter.order;
    groups.replaceChildren();
    for (const [tier, title] of achievementHallTiers.entries()) {
      const items = eligible.filter(item => item.a.t === tier);
      const valid = items.filter(item => item.done).length;
      const masked = items.filter(item => item.a.secret && !item.done).length;
      const fold = document.createElement('details');
      fold.className = 'b33-hall-group';
      fold.open = achievementHallOpen.has(tier);
      fold.style.setProperty('--tier', achievementColors[tier]);
      fold.innerHTML = `<summary>${achievementMedal({ t: tier }, { emblem: true })}
        <span class="b33-hall-group-copy"><strong>${esc(title)}</strong>
        <small>${valid} / ${items.length} accomplis · ${items.length - valid} verrouillés · ${masked} secrets masqués</small>
        ${achievementVisualBar(achievementRatio(valid / items.length), false, title)}</span>
        <i class="b33-hall-chevron" aria-hidden="true"></i></summary><div class="b33-hall-group-body"></div>`;
      const body = fold.lastElementChild;
      function mountCards() {
        if (body.childElementCount) return;
        const filtered = items.filter(item => achievementHallFilter.status === 'all' || item.done === (achievementHallFilter.status === 'earned'))
          .map(prepare).sort(rank);
        body.innerHTML = filtered.length ? filtered.map(item => achievementHallCard(item, item.i)).join('') : '<p>Aucun exploit pour ce filtre.</p>';
        body.querySelectorAll('[data-card-slot]').forEach(card => {
          card.addEventListener('toggle', () => {
            if (!card.isConnected) return;
            const id = achievements[Number(card.dataset.cardSlot)].id;
            if (card.open) achievementHallCards.add(id);
            else achievementHallCards.delete(id);
          });
        });
        achievementObserveMedals(body);
      }
      fold.addEventListener('toggle', () => {
        if (!fold.isConnected) return;
        if (fold.open) {
          achievementHallOpen.add(tier);
          mountCards();
        } else {
          achievementHallOpen.delete(tier);
        }
      });
      groups.append(fold);
      if (fold.open) mountCards();
    }
    achievementObserveMedals(hall.querySelector('.b33-hall-latest'));
  }
  filters.forEach(button => button.onclick = () => {
    achievementHallFilter.status = button.dataset.achFilter;
    updateGroups();
  });
  sortControl.onchange = () => {
    achievementHallFilter.order = sortControl.value;
    updateGroups();
  };
  if (latest) hall.querySelector('.b33-hall-jump').onclick = () => {
    if (achievementHallFilter.status === 'locked') achievementHallFilter.status = 'earned';
    achievementHallOpen.add(latest.a.t);
    achievementHallCards.add(latest.a.id);
    updateGroups();
    const card = groups.children[latest.a.t].querySelector(`[data-card-slot="${latest.i}"]`);
    card.querySelector('summary').focus({ preventScroll: true });
    card.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  updateGroups();
}
