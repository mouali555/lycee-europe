// Le Royal Gold — sauvegarde locale, progression et jetons virtuels
export const WHEEL_SEQ = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
export const CHIP_VALUES = [1, 5, 10, 25, 100, 500, 1000, 5000, 25000, 100000, 500000];

export const CHIP_META = {
  1:      { label: '1',    base: '#eae7df', accent: '#232834', rim: '#b8aa8e', metal: '#d9d2c5' },
  5:      { label: '5',    base: '#cf243c', accent: '#fff7eb', rim: '#ff98a7', metal: '#f0c987' },
  10:     { label: '10',   base: '#1f5fb8', accent: '#f0f7ff', rim: '#8bc1ff', metal: '#e2cba0' },
  25:     { label: '25',   base: '#118f64', accent: '#ebfff6', rim: '#6cebb9', metal: '#e5ca87' },
  100:    { label: '100',  base: '#191a20', accent: '#f4cf80', rim: '#d9b15f', metal: '#f5d487' },
  500:    { label: '500',  base: '#6428ba', accent: '#f8ebff', rim: '#cca3ff', metal: '#f0cf8e' },
  1000:   { label: '1K',   base: '#cf9217', accent: '#1c1102', rim: '#fff0ad', metal: '#ffe494' },
  5000:   { label: '5K',   base: '#961230', accent: '#ffe7ad', rim: '#ffd37a', metal: '#fff1c1' },
  25000:  { label: '25K',  base: '#0f233b', accent: '#82dfff', rim: '#eab965', metal: '#9be7ff' },
  100000: { label: '100K', base: '#121116', accent: '#ffba52', rim: '#ffdf8e', metal: '#ffcc66' },
  500000: { label: '500K', base: '#3d150b', accent: '#ffe4a8', rim: '#ffae34', metal: '#fff2c2' }
};

// Salons VIP exigeants : il faut de vraies heures de jeu & de volume pour débloquer les cercles privés !
export const SALONS = [
  { id: 'emeraude', name: 'Salon Classique',       sub: 'Mises de 1 à 10 000 jetons · Accès libre',        minVip: 1,  minBet: 1,   maxBet: 10000 },
  { id: 'ornoir',   name: 'Salon Royal Or',        sub: 'Mises jusqu’à 150 000 jetons · Requis : VIP 8',  minVip: 8,  minBet: 25,  maxBet: 150000 },
  { id: 'imperial', name: 'Cercle Privé Impérial', sub: 'Mises jusqu’à 5 000 000 jetons · Requis : VIP 20',minVip: 20, minBet: 500, maxBet: 5000000 }
];

export const VIP_TITLES = [
  [1, 'Visiteur'], [4, 'Habitué'], [8, 'Cercle d’Or'], [12, 'Joueur Confirmé'],
  [16, 'Baron de Minuit'], [20, 'Membre Impérial'], [28, 'Prince du Tapis'],
  [40, 'Magnat Royal'], [60, 'Grand Maître'], [85, 'Légende Royal Gold']
];

// Boutique Haute Joaillerie : Thèmes chers & prestigieux avec vrais aperçus visuels détaillés
export const COSMETICS = {
  chipSkins: [
    { id: 'montecarlo',  name: 'Céramique Royal Gold',   cost: 0,       desc: 'Tranche bicolore classique et médaillon laiton.' },
    { id: 'gold24',      name: 'Lingot Or 24 Carats',    cost: 12000,   desc: 'Finition or brossé massif et reflets spéculaires.' },
    { id: 'astral',      name: 'Saphir de Minuit',       cost: 45000,   desc: 'Cœur saphir profond cerclé d’acier poli.' },
    { id: 'emerald_vip', name: 'Émeraude Royale',        cost: 120000,  desc: 'Émeraude taillée et couronne dorée Monte-Carlo.' },
    { id: 'obsidian',    name: 'Obsidienne de Kaël',     cost: 280000,  unlockPhoenix: 2, desc: 'Roche volcanique noire striée de braises ardentes.' },
    { id: 'imperial',    name: 'Diamant Noir & Platine', cost: 1200000, unlockPhoenix: 8, desc: 'Pièce ultime en platine massif réservée aux milliardaires.' }
  ],
  tableSkins: [
    { id: 'obsidian',       name: 'Noir Royal & Or',          cost: 0,      c1: '#16161d', c2: '#09090d', accent: '#ebc472', desc: 'Drap noir mat signature du Royal Gold.' },
    { id: 'emerald',        name: 'Velours Émeraude Monte-Carlo', cost: 15000, c1: '#0f3b2a', c2: '#071b13', accent: '#ebd082', desc: 'Le grand tapis vert historique des tables européennes.' },
    { id: 'nebula',         name: 'Velours Bleu Saphir',      cost: 55000,  c1: '#102442', c2: '#071120', accent: '#8ad8ff', desc: 'Drap bleu nuit profond avec filet argenté.' },
    { id: 'volcano',        name: 'Acajou & Braise',          cost: 140000, unlockPhoenix: 3, c1: '#2d120b', c2: '#130704', accent: '#ff9d52', desc: 'Bois acajou sombre et tapis rouge braise.' },
    { id: 'imperial_purple',name: 'Pourpre Impérial',         cost: 350000, c1: '#2a1236', c2: '#120718', accent: '#f3d085', desc: 'Velours pourpre royal brodé de fil d’or.' },
    { id: 'marble',         name: 'Marbre Anthracite & Or 24K', cost: 850000, c1: '#242329', c2: '#101014', accent: '#fff0ad', desc: 'Plateau prestige taillé pour les salons privés.' }
  ],
  ballSkins: [
    { id: 'ivory',    name: 'Ivoire Tradition',    cost: 0,      grad: ['#ffffff','#e6dfd1','#9c9280'], desc: 'Bille en ivoire poli de casino traditionnel.' },
    { id: 'gold',     name: 'Perle d’Or Pur',      cost: 18000,  grad: ['#fff6c4','#ffca47','#94620a'], desc: 'Sphère en or 24 carats aux reflets solaires.' },
    { id: 'chrome',   name: 'Acier Chromé Miroir', cost: 42000,  grad: ['#ffffff','#cdd8e6','#5d6b7d'], desc: 'Acier chirurgical ultra-brillant à haute inertie.' },
    { id: 'sapphire', name: 'Saphir Taillé',       cost: 95000,  grad: ['#b8eeff','#2b8eff','#0b2f75'], desc: 'Cristal bleu saphir translucide.' },
    { id: 'ruby',     name: 'Rubis Sang Royal',    cost: 220000, grad: ['#ffb8c4','#e81e42','#610615'], desc: 'Gemme rouge carmin taillée à la main.' },
    { id: 'emerald',  name: 'Émeraude Pure',       cost: 420000, grad: ['#b5ffe2','#14c980','#064d2f'], desc: 'Pierre verte précieuse à éclat profond.' },
    { id: 'diamond',  name: 'Diamant Pur 18 Ct',   cost: 950000, grad: ['#ffffff','#d8f6ff','#7cb8d4'], desc: 'Taille brillant aux mille éclats cristallins.' }
  ],
  cardBacks: [
    { id: 'noir',     name: 'Monogramme Royal Gold', cost: 0,      c1: '#1c1913', c2: '#0b0a08', border: '#ebc472' },
    { id: 'celeste',  name: 'Bleu Monte-Carlo',      cost: 15000,  c1: '#102747', c2: '#071224', border: '#84e3ff' },
    { id: 'emeraude', name: 'Émeraude de Venise',    cost: 65000,  c1: '#0d3625', c2: '#061a11', border: '#6ef0b8' },
    { id: 'phoenix',  name: 'Pourpre Impérial',      cost: 180000, unlockPhoenix: 2, c1: '#42120b', c2: '#1f0704', border: '#ffb25c' },
    { id: 'imperial', name: 'Platine & Or Massif',   cost: 500000, c1: '#26242c', c2: '#100f14', border: '#fff2b2' }
  ]
};

// Biens de Luxe & Patrimoine à acheter, négocier, revendre ou mettre en gage !
export const LUXURY_ASSETS = [
  { id: 'watch_chrono',  cat: 'Horlogerie',  icon: '⌚', name: 'Chronographe Acier Royal',     basePrice: 3500,     yieldPerMin: 2,    desc: 'Première pièce de collection digne d’un habitué du cercle.' },
  { id: 'gold_bar',      cat: 'Métaux',      icon: '🥇', name: 'Lingot d’Or Certifié 1 kg',   basePrice: 12000,    yieldPerMin: 6,    desc: 'Réserve de valeur refuge idéale pour négocier ou mettre en gage.' },
  { id: 'tourbillon',    cat: 'Horlogerie',  icon: '🕰️', name: 'Montre Tourbillon Squelette',  basePrice: 38000,    yieldPerMin: 20,   desc: 'Haute horlogerie suisse en or rose et saphir.' },
  { id: 'gt_car',        cat: 'Automobile',  icon: '🏎️', name: 'Coupé GT V12 Carbone',         basePrice: 95000,    yieldPerMin: 48,   desc: 'Série limitée garée devant le perron du Royal Gold.' },
  { id: 'masterpiece',   cat: 'Art',         icon: '🖼️', name: 'Toile de Maître Classique',    basePrice: 240000,   yieldPerMin: 120,  desc: 'Œuvre muséale très prisée aux enchères privées.' },
  { id: 'diamond_raw',   cat: 'Joaillerie',  icon: '💎', name: 'Diamant Royal 24 Carats',      basePrice: 600000,   yieldPerMin: 310,  desc: 'Pierre d’exception à la cote hautement volatile.' },
  { id: 'penthouse',     cat: 'Immobilier',  icon: '🏙️', name: 'Penthouse Vue Port Hercule',   basePrice: 1500000,  yieldPerMin: 780,  desc: 'Terrasse panoramique et table privée intégrée.' },
  { id: 'superyacht',    cat: 'Nautisme',    icon: '🛥️', name: 'Super-Yacht 55m Royal Gold',   basePrice: 4200000,  yieldPerMin: 2100, desc: 'Pavillon privé mouillant au large de Monte-Carlo.' },
  { id: 'private_jet',   cat: 'Aviation',    icon: '✈️', name: 'Jet Privé Transatlantique',    basePrice: 11000000, yieldPerMin: 5600, desc: 'Relie Las Vegas, Macao et Monaco à la demande.' },
  { id: 'private_island',cat: 'Souveraineté',icon: '🏝️', name: 'Île Privée & Palais Royal',    basePrice: 28000000, yieldPerMin: 15000,desc: 'Le sommet absolu de la fortune au Royal Gold.' }
];

// Jeux Vidéo VIP débloqués par la fortune cumulée (jusqu'au Milliard de jetons !)
export const VIP_GAMES = [
  { id: 'gold_breaker',  icon: '🧱', tier: 'Bronze VIP',     price: 25000,      rewardUnit: '50 🪙 / brique',    name: 'Gold Breaker',       desc: 'Casse-briques doré rapide : détruis les lingots et enchaîne les combos.' },
  { id: 'serpent_royal', icon: '🐍', tier: 'Argent VIP',     price: 250000,     rewardUnit: '400 🪙 / gemme',    name: 'Serpent Impérial',   desc: 'Arcade classique haute tension : récolte les diamants sans heurter les murs.' },
  { id: 'space_jackpot', icon: '🚀', tier: 'Or Royal',       price: 5000000,    rewardUnit: '2 500 🪙 / cible',  name: 'Space Jackpot',      desc: 'Tir galactique : pulvérise les escadrons stellaires et esquive les météores.' },
  { id: 'monaco_drift',  icon: '🏎️', tier: 'Diamant Noir',   price: 100000000,  rewardUnit: '15 000 🪙 / sec',   name: 'Monaco Drift',       desc: 'Course nocturne sur le Rocher : slalome entre les bolides et ramasse les pièces.' },
  { id: 'jet_milliard',  icon: '👑', tier: '1 Milliard',     price: 1000000000, rewardUnit: '80 000 🪙 / anneau',name: 'Jet du Milliardaire',desc: 'Le jeu ultime réservé aux milliardaires : vole à travers les anneaux d’or pur.' }
];

export const RELICS = [
  { id: 'tribute',  curr: 'stars',  max: 5, baseCost: 2, name: 'Rente Royale',     desc: '+12 jetons/min générés passivement pour toi.' },
  { id: 'heroHp',   curr: 'stars',  max: 5, baseCost: 2, name: 'Armure du Héros',  desc: '+35 PV et +4 Armure en combat d’Aventure.' },
  { id: 'lootMult', curr: 'stars',  max: 5, baseCost: 3, name: 'Butin Royal',      desc: '+15 % de jetons en plus sur les victoires de Boss.' },
  { id: 'cashback', curr: 'embers', max: 5, baseCost: 3, name: 'Assurance Phénix', desc: 'Récupère 2 % par rang de tes pertes au casino.' },
  { id: 'fireDmg',  curr: 'embers', max: 5, baseCost: 3, name: 'Lame Ardente',     desc: '+18 % d’attaque en duel contre les Boss.' },
  { id: 'rebirth',  curr: 'embers', max: 3, baseCost: 5, name: 'Seconde Vie',      desc: 'Survit à 1 coup fatal en duel avec 30 % PV.' }
];

export const RIVALS = [
  { name: 'Lucas M.',             wealth: 850,        title: 'Visiteur' },
  { name: 'Claire D.',            wealth: 2200,       title: 'Habituée' },
  { name: 'Antoine V.',           wealth: 5400,       title: 'Habitué' },
  { name: 'Viktor K.',            wealth: 14000,      title: 'Cercle d’Or' },
  { name: 'Comtesse Éléonore',    wealth: 45000,      title: 'Joueur Confirmé' },
  { name: 'Sébastien St-Clair',   wealth: 150000,     title: 'Baron de Minuit' },
  { name: 'Lady Lyra',            wealth: 480000,     title: 'Membre Impérial' },
  { name: 'Duc Obsidian',         wealth: 1400000,    title: 'Prince du Tapis' },
  { name: 'Reine Séraphine',      wealth: 4500000,    title: 'Magnat Royal' },
  { name: 'Grand Croupier Vane',  wealth: 12000000,   title: 'Grand Maître' },
  { name: 'Lord Solarius',        wealth: 35000000,   title: 'Légende Royal Gold' }
];

// 12 Trophées simples, clairs et lisibles (style jeu vidéo mobile)
export const ACHIEVEMENTS = [
  { id: 'first_win',    icon: '🎯', name: 'Première Victoire',     desc: 'Gagne ta toute première partie au casino.', reward: 50 },
  { id: 'roul_straight',icon: '🎡', name: 'Roi de la Roulette',    desc: 'Gagne sur un numéro précis (Plein) à la Roulette.', reward: 250 },
  { id: 'bj_nat',       icon: '🃏', name: 'Blackjack Naturel',     desc: 'Fais 21 dès les deux premières cartes.', reward: 200 },
  { id: 'slot_fs',      icon: '🎰', name: 'Slots en Feu',          desc: 'Déclenche les Tours Gratuits ou un Jackpot.', reward: 300 },
  { id: 'crash_10x',    icon: '🚀', name: 'Pilote ×10',            desc: 'Encaisse à ×10 ou plus sur Royal Crash.', reward: 500 },
  { id: 'plinko_100',   icon: '🟡', name: 'Bille d’Or ×100',       desc: 'Touche un panier ×100 ou plus au Plinko.', reward: 1500 },
  { id: 'bank_10k',     icon: '🪙', name: 'Dix Mille Jetons',      desc: 'Atteins 10 000 jetons au total.', reward: 400 },
  { id: 'bank_100k',    icon: '💰', name: 'Cent Mille Jetons',     desc: 'Atteins 100 000 jetons au total.', reward: 1500 },
  { id: 'bank_1m',      icon: '💎', name: 'Millionnaire Royal',    desc: 'Atteins 1 000 000 de jetons.', reward: 10000 },
  { id: 'market_buy',   icon: '🏛️', name: 'Collectionneur',        desc: 'Achète ton premier bien de luxe.', reward: 200 },
  { id: 'vip_8',        icon: '👑', name: 'Membre Royal Or',       desc: 'Atteins le niveau VIP 8.', reward: 800 },
  { id: 'boss_10',      icon: '⚔️', name: 'Héros de l’Éclipse',    desc: 'Bats le Boss Niveau 10 pour éveiller Kaël.', reward: 1000 }
];

export const fmt = n => Math.round(Number(n) || 0).toLocaleString('fr-FR');
export function fmtShort(n) {
  const v = Math.round(Number(n) || 0);
  const abs = Math.abs(v);
  if (abs >= 1e9) return (v / 1e9).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' Md';
  if (abs >= 1e6) return (v / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' M';
  if (abs >= 1e4) return (v / 1e3).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' K';
  return v.toLocaleString('fr-FR');
}
export function chipLabel(v) {
  return CHIP_META[v]?.label || fmtShort(v);
}

function randomHex(bytes = 16) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function createStore() {
  let saved = null, lastSnapshot = null;
  try {
    lastSnapshot = localStorage.getItem('royalgold-v1');
    saved = JSON.parse(lastSnapshot);
  } catch {}

  const defaults = {
    version: 5,
    balance: 500,
    vault: 0,
    cashbackPool: 0,
    tributePool: 0,
    xp: 0,
    vip: 1,
    streak: 0,
    bjStreak: 0,
    bestWin: 0,
    totalWon: 0,
    totalWagered: 0,
    questsDone: 0,
    lastDaily: 0,
    lastTick: Date.now(),
    salon: 'emeraude',
    chipRack: 'auto',
    lightning: false,
    favBets: [null, null, null],
    jackpots: { mini: 500, major: 2500, grand: 25000 },
    cosmetics: {
      chipSkin: 'montecarlo',
      tableSkin: 'obsidian',
      ballSkin: 'ivory',
      cardBack: 'noir',
      owned: ['chip:montecarlo', 'table:obsidian', 'ball:ivory', 'card:noir']
    },
    assets: [], // [{ uid, id, paidPrice, boughtAt, pawnDebt }]
    marketLockouts: {}, // id -> timestamp
    unlockedGames: [], // IDs des jeux vidéo VIP débloqués
    arcadeBest: {}, // gameId -> meilleur score
    radio: {
      mode: 'live',
      paused: true,
      volume: 45,
      spotifyUri: '',
      trackVideoId: '',
      trackUrl: '',
      trackTitle: '',
      trackArtist: '',
      trackDuration: 210,
      trackStartedAt: 0,
      open: false
    },
    relics: {},
    achievements: [],
    quests: [],
    fair: {
      clientSeed: 'rg-' + randomHex(6),
      serverSeed: randomHex(16),
      nonce: 0,
      roulStats: Array(37).fill(0)
    },
    hero: { level: 1, cleared: 0, stars: 0, best: 0 },
    phoenix: { level: 1, cleared: 0, stars: 0, best: 0 },
    mix: { music: 0, fx: 70, track: 'auto' }, // Effets de table actifs, radio live dédiée !
    log: []
  };

  // Conserver les parties des anciennes versions et compléter les champs absents.
  const data = structuredClone(defaults);
  const object = v => v && typeof v === 'object' && !Array.isArray(v);
  const integer = (v, fallback = 0, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(Math.round(Number(v))) ? Math.min(max, Math.max(0, Math.round(Number(v)))) : fallback;
  if (object(saved)) {
    for (const [k,v] of Object.entries(defaults)) {
      if (!Object.hasOwn(saved, k)) continue;
      const val = saved[k];
      if (typeof v === 'number') data[k] = integer(val, v);
      else if (object(v) && object(val)) data[k] = { ...v, ...val };
      else if (Array.isArray(v) && Array.isArray(val)) data[k] = val;
      else if (typeof v === 'string' && typeof val === 'string' || typeof v === 'boolean' && typeof val === 'boolean') data[k] = val;
    }
    for (const k of ['pendingRoulette','pendingBlackjack','slotBonus']) {
      if (object(saved[k])) data[k] = saved[k];
    }
  }
  data.version = defaults.version;
  data.vip = Math.max(1, Math.min(100, data.vip));
  data.lastTick = Math.min(Date.now(), data.lastTick);
  data.lastDaily = Math.min(Date.now(), data.lastDaily);
  data.mix.fx = integer(data.mix.fx, 70, 100);
  data.radio.volume = integer(data.radio.volume, 45, 100);
  data.radio.open = false;
  data.radio.paused = true;
  data.fair.nonce = integer(data.fair.nonce);
  data.fair.roulStats = Array.from({length:37}, (_, i) => integer(data.fair.roulStats?.[i]));
  for (const key of ['hero', 'phoenix']) {
    const h = data[key];
    h.level = Math.max(1, integer(h.level, 1, 10));
    h.cleared = integer(h.cleared, 0, h.level);
    h.stars = integer(h.stars);
    h.best = integer(h.best);
  }
  for (const [k,v] of Object.entries(defaults.jackpots)) data.jackpots[k] = Math.max(v,integer(data.jackpots[k],v));
  data.relics = Object.fromEntries(RELICS.map(r => [r.id,integer(data.relics[r.id],0,r.max)]));
  data.achievements = ACHIEVEMENTS.filter(a => data.achievements.includes(a.id)).map(a => a.id);
  data.unlockedGames = VIP_GAMES.filter(g => data.unlockedGames.includes(g.id)).map(g => g.id);
  data.arcadeBest = Object.fromEntries(VIP_GAMES.map(g => [g.id,integer(data.arcadeBest[g.id])]));
  const known = new Set();
  data.assets = data.assets.filter(a => object(a) && LUXURY_ASSETS.some(def => def.id === a.id)).map(a => {
    let uid = a.uid;
    if (typeof uid !== 'string' || !/^[a-zA-Z0-9_-]{1,90}$/.test(uid) || known.has(uid)) uid = 'as_' + randomHex(10);
    known.add(uid);
    return {uid, id:a.id, boughtAt:integer(a.boughtAt), paidPrice:integer(a.paidPrice), pawnDebt:integer(a.pawnDebt)};
  });
  for (const a of LUXURY_ASSETS) data.marketLockouts[a.id] = integer(data.marketLockouts[a.id]);
  const owned = Array.isArray(data.cosmetics.owned) ? data.cosmetics.owned : [];
  data.cosmetics.owned = [...new Set([...defaults.cosmetics.owned, ...owned.filter(x => typeof x === 'string')])];
  for (const key of ['chipSkin','ballSkin','tableSkin','cardBack']) {
    if (!COSMETICS[key+'s'].some(c => c.id === data.cosmetics[key])) data.cosmetics[key] = defaults.cosmetics[key];
  }
  data.quests = data.quests.filter(q => object(q) && Number.isFinite(q.target) && Number.isFinite(q.progress)).slice(0,3);
  data.log = data.log.filter(o => object(o) && typeof o.g === 'string').slice(0,80).map(o => ({
    ...o, t:integer(o.t,Date.now(),8640000000000000), bet:integer(o.bet), win:integer(o.win), result:String(o.result ?? '')
  }));
  const activeSalon = SALONS.find(s => s.id === data.salon);
  if (!activeSalon || data.vip < activeSalon.minVip) data.salon = 'emeraude';

  let failed = false;
  const save = () => {
    try {
      if (localStorage.getItem('royalgold-v1') !== lastSnapshot) {
        emit('conflict');
        return false;
      }
      const next = JSON.stringify(data);
      localStorage.setItem('royalgold-v1', next);
      lastSnapshot = next;
      return true;
    } catch {
      if (!failed) emit('storageError');
      failed = true;
      return false;
    }
  };

  const relicRank = id => data.relics[id] || 0;

  function rand(n) {
    data.fair.nonce++;
    const v = new Uint32Array(1);
    const lim = 4294967296 - (4294967296 % n);
    do { crypto.getRandomValues(v); } while (v[0] >= lim);
    return v[0] % n;
  }

  function randFloat() {
    data.fair.nonce++;
    const v = new Uint32Array(1);
    crypto.getRandomValues(v);
    return v[0] / 4294967296;
  }

  async function sha256Hex(str) {
    try {
      const buf = new TextEncoder().encode(str);
      const hash = await crypto.subtle.digest('SHA-256', buf);
      return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
    } catch {
      return 'sha256-local-' + str.length;
    }
  }

  function rotateSeeds(newClientSeed) {
    if (newClientSeed) data.fair.clientSeed = String(newClientSeed).slice(0, 32);
    data.fair.serverSeed = randomHex(16);
    data.fair.nonce = 0;
    save();
  }

  // Courbe VIP vraiment exigeante : il faut jouer de vraies heures & gros volumes pour atteindre VIP 8 puis VIP 20 !
  function vipNeeded(lvl) {
    return Math.round(1400 * Math.pow(lvl, 2.05));
  }

  function vipTitle(lvl = data.vip) {
    let t = VIP_TITLES[0][1];
    for (const [min, name] of VIP_TITLES) if (lvl >= min) t = name;
    if (relicRank('avatarAura') > 0 && lvl >= 20) return 'Souverain Royal Gold';
    return t;
  }

  // Cotation dynamique d'un bien de luxe en fonction du temps (cycle de 3 minutes)
  function assetMarketPrice(assetId) {
    const def = LUXURY_ASSETS.find(a => a.id === assetId);
    if (!def) return 0;
    const slot = Math.floor(Date.now() / 180000);
    const seed = assetId.split('').reduce((s, ch) => (Math.imul(s, 31) + ch.charCodeAt(0)) >>> 0, 7);
    const wave = Math.sin(slot * 0.7 + seed) * 0.14 + Math.cos(slot * 0.27 + seed * 1.9) * 0.08;
    return Math.max(Math.round(def.basePrice * 0.72), Math.round(def.basePrice * (1 + wave)));
  }

  function assetTrendPct(assetId) {
    const def = LUXURY_ASSETS.find(a => a.id === assetId);
    if (!def) return 0;
    return ((assetMarketPrice(assetId) - def.basePrice) / def.basePrice) * 100;
  }

  function assetsNetValue() {
    return data.assets.reduce((s, item) => s + Math.max(0, assetMarketPrice(item.id) - Math.round(item.pawnDebt * 1.15)), 0);
  }

  function totalWealth() {
    return Math.round(data.balance + data.vault + assetsNetValue());
  }

  function ensureQuests() {
    const scale = Math.max(1, Math.min(25, data.vip));
    const templates = [
      { type: 'wager',  target: 250 * scale, title: 'Miser au total sur les tables', reward: 70 + 30 * scale },
      { type: 'wins',   target: 4,           title: 'Remporter 4 manches gagnantes', reward: 80 + 35 * scale },
      { type: 'roul',   target: 5,           title: 'Jouer 5 tours de Roulette En Direct', reward: 70 + 25 * scale },
      { type: 'bj',     target: 3,           title: 'Gagner 3 mains de blackjack',reward: 100 + 40 * scale },
      { type: 'slots',  target: 8,           title: 'Jouer 8 tours de machine à sous',     reward: 75 + 25 * scale },
      { type: 'modern', target: 5,           title: 'Jouer 5 manches sur Crash ou Plinko', reward: 80 + 30 * scale },
      { type: 'boss',   target: 1,           title: 'Vaincre un Gardien en Aventure', reward: 120 + 45 * scale }
    ];
    while (data.quests.length < 3) {
      const used = new Set(data.quests.map(q => q.type));
      const pool = templates.filter(t => !used.has(t.type));
      const pick = pool[Math.floor(Math.random() * pool.length)] || templates[0];
      const mult = (1 + 0.1 * relicRank('lootMult')) * (relicRank('avatarAura') ? 1.1 : 1);
      data.quests.push({
        id: randomHex(4),
        type: pick.type,
        title: pick.title,
        progress: 0,
        target: pick.target,
        reward: Math.round(pick.reward * mult)
      });
    }
  }
  ensureQuests();

  function progressQuest(type, amount = 1) {
    for (const q of data.quests) {
      if (q.type === type && q.progress < q.target) {
        q.progress = Math.min(q.target, q.progress + amount);
      }
    }
  }

  const listeners = new Set();
  const onEvent = fn => listeners.add(fn);
  const emit = (type, payload) => listeners.forEach(fn => fn(type, payload));

  // Chaque trophée est accordé uniquement lorsque sa condition est remplie.
  function unlockAchievement(targetId) {
    if (data.achievements.includes(targetId)) return false;
    const def = ACHIEVEMENTS.find(a => a.id === targetId);
    if (!def) return false;
    data.achievements.push(targetId);
    const prize = def.reward;
    data.balance += prize;
    save();
    emit('achievement', { ...def, prize });
    return true;
  }

  function checkWealthAchievements() {
    const w = totalWealth();
    if (w >= 10000) unlockAchievement('bank_10k');
    if (w >= 100000) unlockAchievement('bank_100k');
    if (w >= 1000000) unlockAchievement('bank_1m');
    if (data.vip >= 8) unlockAchievement('vip_8');
  }

  function addXp(rawXp) {
    const boost = 1 + 0.15 * relicRank('xpBoost');
    data.xp += Math.max(1, Math.round(rawXp * boost));
    let leveled = false;
    while (data.vip < 100 && data.xp >= vipNeeded(data.vip)) {
      data.xp -= vipNeeded(data.vip);
      data.vip++;
      const bonus = Math.round(60 * data.vip);
      data.balance += bonus;
      leveled = { vip: data.vip, title: vipTitle(data.vip), bonus };
    }
    if (leveled) emit('levelup', leveled);
    checkWealthAchievements();
  }

  function recordRound({ game, bet, win, result, meta = {} }) {
    const b = Math.round(bet || 0);
    const w = Math.floor(win || 0);
    data.balance = Math.max(0, Math.round(data.balance + w));
    data.totalWagered += b;
    data.totalWon += w;
    if (w > data.bestWin) data.bestWin = w;

    const jpBoost = 1 + 0.2 * relicRank('jackpot');
    data.jackpots.mini  = Math.round(data.jackpots.mini  + Math.max(1, b * 0.008 * jpBoost));
    data.jackpots.major = Math.round(data.jackpots.major + Math.max(1, b * 0.005 * jpBoost));
    data.jackpots.grand = Math.round(data.jackpots.grand + Math.max(1, b * 0.003 * jpBoost));

    if (w < b && relicRank('cashback') > 0) {
      const rate = 0.02 * relicRank('cashback');
      data.cashbackPool = Math.round(data.cashbackPool + (b - w) * rate);
    }

    if (w > b) {
      data.streak++;
      unlockAchievement('first_win');


      progressQuest('wins', 1);
      if (game === 'blackjack') {
        data.bjStreak = (data.bjStreak || 0) + 1;

        progressQuest('bj', 1);
      }
    } else if (w < b) {
      data.streak = 0;
      if (game === 'blackjack') data.bjStreak = 0;
    }

    progressQuest('wager', b);
    if (game === 'roulette') progressQuest('roul', 1);
    if (game === 'slots') progressQuest('slots', 1);
    if (game === 'crash' || game === 'plinko') progressQuest('modern', 1);


    // Progression XP lente & réaliste (heures de jeu requises pour monter VIP 8 / VIP 20)
    addXp(Math.max(1, Math.round(Math.sqrt(Math.max(1, b)) * 0.85 + (w > b ? 4 : 1))));

    const entry = { g: game, t: Date.now(), result, bet: b, win: w, ...meta };
    data.log.unshift(entry);
    data.log = data.log.slice(0, 80);
    checkWealthAchievements();
    save();
    return w;
  }

  function tickPassive() {
    const now = Date.now();
    const elapsedMin = Math.min(60, Math.max(0, (now - (data.lastTick || now)) / 60000));
    if (elapsedMin >= 0.5) {
      if (!data.vault && !data.assets.length && !relicRank('tribute')) { data.lastTick = now; return; }
      data.lastTick = now;
      // Revenus passifs des Reliques + dividendes de vos Biens de Luxe non gagés !
      const tribRank = relicRank('tribute');
      let assetYield = 0;
      for (const item of data.assets) {
        if (!item.pawnDebt) {
          const def = LUXURY_ASSETS.find(a => a.id === item.id);
          if (def) assetYield += def.yieldPerMin;
        }
      }
      if (tribRank > 0 || assetYield > 0) {
        data.tributePool = Math.round(data.tributePool + elapsedMin * (tribRank * 12 + assetYield));
      }
      if (data.vault >= 200) {
        const ratePerMin = 0.0003 + 0.0002 * relicRank('vaultRate');
        const interest = Math.min(1800, Math.max(1, Math.round(data.vault * ratePerMin * Math.min(10, elapsedMin))));
        data.vault += interest;
      }
      save();
    }
  }

  function bailoutAmount() {
    const base = 100 + relicRank('vipBailout') * 50;
    return Math.round(base * (1 + 0.15 * relicRank('dailyWheel')));
  }

  function visibleChips() {
    if (data.chipRack === 'classic' && data.salon === 'emeraude') return [1, 5, 10, 25, 100, 500];
    if (data.salon === 'imperial') return [500, 1000, 5000, 25000, 100000, 500000];
    if (data.salon === 'ornoir') return [25, 100, 500, 1000, 5000, 25000];
    const b = Math.max(25, data.balance);
    if (b < 1500) return [1, 5, 10, 25, 100, 500];
    return [1, 10, 25, 100, 500, 1000];
  }

  return {
    data,
    save,
    rand,
    randFloat,
    sha256Hex,
    rotateSeeds,
    relicRank,
    vipNeeded,
    vipTitle,
    assetMarketPrice,
    assetTrendPct,
    assetsNetValue,
    totalWealth,
    ensureQuests,
    progressQuest,
    unlockAchievement,
    checkWealthAchievements,
    addXp,
    recordRound,
    tickPassive,
    bailoutAmount,
    visibleChips,
    onEvent,
    emit
  };
}

