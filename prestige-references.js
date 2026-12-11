'use strict';

let prestigeReferenceRevision=0;

const prestigeReferenceKinds = ['rarity', 'type'];
const prestigeReferenceTiers = Object.freeze({
 rarity: Object.freeze([
  ['Commune', 1], ['Peu commune', 1.25], ['Rare', 2], ['Très rare', 3],
  ['Exceptionnelle', 5], ['Épique', 8], ['Légendaire', 13], ['Mythique', 21], ['Ultime', 33]
 ].map(([label, value], i) => Object.freeze({tier:i + 1, label, value}))),
 type: Object.freeze([
  ['Standard', 1], ['Brillance', 1.10], ['Distinction', 1.25], ['Raffinement', 1.50],
  ['Singularité', 2], ['Exception', 3], ['Exclusivité', 5], ['Prestige', 10], ['Absolu', 15]
 ].map(([label, value], i) => Object.freeze({tier:i + 1, label, value})))
});

// Each key is the exact native label. Casing variants explicitly confirmed in
// the inventory have independent identities, even when they share a tier.
const prestigeReferenceSeeds = [
 [['One Piece Card Game'], {
  Common:1, Uncommon:2, UnCommon:2, Rare:3, 'Super Rare':4, 'Secret Rare':7, 'Treasure Rare':8, Promo:3
 }, {'Foil':2, 'Jolly Roger Foil':5, 'Pirate Foil':5, Alternative:6, Promo:4, Winner:7, 'BGS 9.5':4, Manga:9}],
 [['Pokémon Trading Card Game'], {
  Common:1, Uncommon:2, UnCommon:2, Rare:4, 'Double Rare':5, 'Rare Holo GX':5, 'Illustration Rare':6,
  Kagayaku:6, 'Rare ★':4, 'Pikachu Rare':5, Promo:3
 }, {Foil:2, Reverse:3, Holographique:2, Radieuse:1, Masterball:7}],
 [['Final Fantasy Trading Card Game'], {Common:1, Rare:2, Hero:4, Légende:5}, {Foil:4}],
 [['Riftbound'], {Common:1, UnCommon:2, Rare:3, Epic:4}, {Foil:3, Promo:4}],
 [['Yu-Gi-Oh! Trading Card Game'], {Common:1, Rare:3, 'Super Rare':4, 'Ultra Rare':5, 'Secret Rare':5}, {Foil:1}],
 [['Union Arena'], {Uncommon:2, UnCommon:2, Rare:4, 'Rare ★':4, 'Super Rare':4}, {Foil:2, Alternative:6}],
 [['Lorcana'], {Common:1, UnCommon:2, Rare:3, Promo:3}],
 [['Magic: The Gathering'], {Common:1, Uncommon:2, Rare:4, 'Mythic Rare':5}],
 [['Naruto Kayou'], {Rare:1}, {Foil:1}],
 [['Naruto Mythos'], {UnCommon:2}],
 [['Dreamland'], {Kibrille:4}],
 [['Dragon Ball Fusion World'], {Common:1}],
 [['Dragon Ball Super Masters'], {Common:1}],
 [['Cyberpunk TCG'], {UnCommon:2}],
 [['Mècheverse'], {Common:1}],
 [['Haikyuu!! Vobaca!! BREAK'], {Normal:1, Super:4}, {Foil:2}],
 [['Universus'], {UnCommon:2}],
 [['World of Warcraft TCG', 'World Of Warcraft Trading Card Game'], {Common:1, Rare:3}, {Foil:4}],
 [['Digimon Card Game'], {Common:1}],
 [['Palworld', 'Palworld Official Card Game'], {Uncommon:2}],
 [['Wakfu TCG'], {Common:1}],
 [['Rise TCG'], {Rare:3}, {Foil:3}],
 [['Force of Will'], {Normal:1, Common:1, Uncommon:2, Rare:3}],
 [['The Three Kingdoms TCG'], {Common:1}, {Foil:3}],
 [['Weiss Schwarz'], {Uncommon:3, 'Climax Rare':4}],
 [['Flesh and Blood', 'Fresh and Blood'], {Rare:3}],
 [['Topps Chrome Black'], {'Gold Refractor':4}, {'Numérotée /50':8, 'Numerotée/50':8}],
 [['Star Wars'], {Base:1}, {Foil:3}],
 [['Formula 1'], {Base:1}, {Foil:3}],
 [['Pokémon Topps'], {Base:1}],
 [['Pokémon Carddass'], {Normal:1}],
 [['Topps Football'], {Base:1}]
];

function prestigeReferenceKey(universeId, nativeId) {
 return JSON.stringify([universeId, nativeId]);
}

function prestigeReferenceNew() {
 return {version:1, ...Object.fromEntries(prestigeReferenceKinds.map(kind => [
  kind, {tiers:prestigeReferenceTiers[kind], nextId:1, natives:[], associations:[]}
 ]))};
}

function prestigeReferenceValidate(binder) {
 const registry = binder.prestigeReferences;
 if (!Object.hasOwn(binder, 'prestigeReferences')) return;
 const universeIds = new Set((binder.lists?.tcg || []).map(label => tcgCanonicalIn(binder, label)));
 for (const card of binder.cards) universeIds.add(tcgCanonicalIn(binder, card.tcg));
 if (registry?.version !== 1) throw new Error('Version des référentiels du Prestige invalide.');
 for (const kind of prestigeReferenceKinds) {
  const section = registry[kind];
  const tiers = prestigeReferenceTiers[kind];
  if (!Array.isArray(section?.tiers) || section.tiers.length !== tiers.length ||
      !tiers.every(({tier, label, value}, i) => {
       const saved = section.tiers[i];
       return saved?.tier === tier && saved.label === label && saved.value === value;
      }) || !Number.isSafeInteger(section.nextId) || section.nextId < 1 ||
      !Array.isArray(section.natives) || !Array.isArray(section.associations)) {
   throw new Error('Structure des référentiels du Prestige invalide.');
  }
  const ids = new Set(), labels = new Set(), keys = new Set();
  for (const entry of section.natives) {
   if (!Number.isSafeInteger(entry?.id) || entry.id < 1 || entry.id >= section.nextId ||
       typeof entry.label !== 'string' || !entry.label.trim() || ids.has(entry.id) || labels.has(entry.label)) {
    throw new Error('Identité native du Prestige invalide ou dupliquée.');
   }
   ids.add(entry.id);
   labels.add(entry.label);
  }
  for (const row of section.associations) {
   if (!row?.universeId || !universeIds.has(row.universeId) || !ids.has(row.nativeId) ||
       (row.tier !== null && !prestigeReferenceTiers[kind].some(tier => tier.tier === row.tier))) {
    throw new Error('Association du Prestige invalide.');
   }
   const key = prestigeReferenceKey(row.universeId, row.nativeId);
   if (keys.has(key)) throw new Error('Association du Prestige dupliquée.');
   keys.add(key);
  }
 }
}

function prestigeReferenceSeedsFor(binder) {
 const seeds = new Map();
 const worldNames = new Set([...(binder.lists?.tcg || []), ...binder.cards.map(card => card.tcg)]);
 for (const [names, rarity, type] of prestigeReferenceSeeds) {
  const world = names.find(name => worldNames.has(name)) ||
   names.find(name => Object.hasOwn(binder.tcgIdentities || {}, norm(name)));
  const universeId = world ? tcgCanonicalIn(binder, world) : '';
  if (!universeId) continue;
  // A legacy universe merge can give two seed universes the same ID.
  // Leave their conflicting defaults uncalibrated.
  if (!seeds.has(universeId)) {
   seeds.set(universeId, {rarity:new Map(), type:new Map()});
  }
  const maps = seeds.get(universeId);
  for (const [kind, entries] of Object.entries({rarity, type})) {
   for (const [label, tier] of Object.entries(entries || {})) {
    const entries = maps[kind];
    entries.set(label, entries.has(label) && entries.get(label) !== tier ? null : tier);
   }
  }
 }
 return seeds;
}

// Apply the initial Phase 1 calibration once. A later discovery always
// enters the existing registry without a tier.
function prestigeReferenceSync(binder) {
 const initialize = !binder.prestigeReferences;
 let changed=initialize;
 const registry = binder.prestigeReferences ??= prestigeReferenceNew();
 const seeds = initialize ? prestigeReferenceSeedsFor(binder) : null;
 for (const kind of prestigeReferenceKinds) {
  const section = registry[kind];
  const nativeLabels = new Set(binder.lists?.[kind] || []);
  const worldIds = new Set((binder.lists?.tcg || []).map(label => tcgCanonicalIn(binder, label)));
  for (const card of binder.cards) {
   nativeLabels.add(card[kind]);
   worldIds.add(tcgCanonicalIn(binder, card.tcg));
  }
  const natives=section.natives.filter(entry=>nativeLabels.has(entry.label));
  if(natives.length!==section.natives.length){section.natives=natives;changed=true;}
  const byLabel = new Map(section.natives.map(entry => [entry.label, entry]));
  const validIds = new Set(section.natives.map(entry => entry.id));
  const associations=section.associations.filter(row=>worldIds.has(row.universeId)&&validIds.has(row.nativeId));
  if(associations.length!==section.associations.length){section.associations=associations;changed=true;}
  const known = new Set(section.associations.map(row => prestigeReferenceKey(row.universeId, row.nativeId)));
  for (const card of binder.cards) {
   const universeId = tcgCanonicalIn(binder, card.tcg), label = card[kind];
   if (!universeId || typeof label !== 'string' || !label.trim()) continue;
   if (!byLabel.has(label)) {
    const entry = {id:section.nextId++, label};
    section.natives.push(entry);
    byLabel.set(label, entry);
   }
   const nativeId = byLabel.get(label).id, key = prestigeReferenceKey(universeId, nativeId);
   if (known.has(key)) continue;
   const tiers = seeds?.get(universeId)?.[kind];
   let tier = initialize && kind === 'type' && label === 'Standard' ? 1 : tiers?.get(label) ?? null;
   // An older backup can already contain an explicit native rename.
   if (tiers && !tiers.has(label) && tier === null) {
    const prior = new Set();
    for (const [seedLabel, seedTier] of tiers) {
     if (!nativeLabels.has(seedLabel) && resolveReferenceIn(binder, kind, seedLabel) === label) prior.add(seedTier);
    }
    if (prior.size === 1) tier = prior.values().next().value;
   }
   section.associations.push({universeId, nativeId, tier});
   changed=true;
   known.add(key);
  }
 }
 if(changed)prestigeReferenceRevision++;
}

function prestigeReferenceRows(binder, kind) {
 const section = binder.prestigeReferences[kind];
 const labels = new Map(section.natives.map(entry => [entry.id, entry.label]));
 return section.associations.map(row => ({...row, label:labels.get(row.nativeId)}));
}

function prestigeReferenceCoalesce(section) {
 const unique = new Map();
 for (const row of section.associations) {
  const key = prestigeReferenceKey(row.universeId, row.nativeId);
  const existing = unique.get(key);
  if (!existing) unique.set(key, row);
  else if (existing.tier !== row.tier) existing.tier = null;
 }
 section.associations = [...unique.values()];
}

function prestigeReferenceRenameNative(binder, kind, from, to) {
 const section = binder.prestigeReferences?.[kind];
 const source = section?.natives.find(entry => entry.label === from);
 if (!source) return;
 prestigeReferenceRevision++;
 const target = section.natives.find(entry => entry.label === to);
 if (!target) {
  source.label = to;
  return;
 }
 for (const row of section.associations) {
  if (row.nativeId === source.id) row.nativeId = target.id;
 }
 section.natives = section.natives.filter(entry => entry !== source);
 prestigeReferenceCoalesce(section);
}

function prestigeReferenceMergeUniverses(binder, from, to) {
 if (from === to || !binder.prestigeReferences) return;
 prestigeReferenceRevision++;
 for (const kind of prestigeReferenceKinds) {
  const section = binder.prestigeReferences[kind];
  for (const row of section.associations) {
   if (row.universeId === from) row.universeId = to;
  }
  prestigeReferenceCoalesce(section);
 }
}
