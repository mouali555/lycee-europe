// LE ROYAL GOLD — Économie Réaliste & Exigeante, Provably Fair SHA-256, VIP 1-100, Coffre-Fort, Reliques, Cosmétiques 3D, Contrats & 40 Trophées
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

export const SALONS = [
  { id: 'emeraude', name: 'Salon Classique', sub: 'Mises dès 1 jeton · Accès ouvert', minVip: 1, minBet: 1, maxBet: 10000 },
  { id: 'ornoir',   name: 'Salon Royal Or',  sub: 'Habitués & Flambeurs · Dès VIP 4', minVip: 4, minBet: 25, maxBet: 250000 },
  { id: 'imperial', name: 'Cercle Privé Impérial', sub: 'Haute Société · Dès VIP 10', minVip: 10, minBet: 500, maxBet: 10000000 }
];

export const VIP_TITLES = [
  [1, 'Visiteur'], [3, 'Habitué'], [6, 'Joueur Confirmé'], [10, 'Membre d’Or'],
  [15, 'Baron de Minuit'], [22, 'Haut Flambeur'], [30, 'Prince du Tapis'],
  [42, 'Magnat Royal'], [60, 'Grand Maître'], [80, 'Légende Royal Gold']
];

export const COSMETICS = {
  chipSkins: [
    { id: 'montecarlo', name: 'Céramique Royal Gold',  cost: 0, desc: 'Tranche bicolore authentique et médaillon laiton.' },
    { id: 'gold24',     name: 'Lingot Or 24 Carats',   cost: 5000, desc: 'Finition or brossé spéculaire et gravure royale.' },
    { id: 'astral',     name: 'Saphir Astral',         cost: 18000, unlockHero: 5, desc: 'Cœur saphir taillé dans la Tour de l’Éclipse.' },
    { id: 'obsidian',   name: 'Obsidienne de Kaël',    cost: 45000, unlockPhoenix: 2, desc: 'Roche volcanique noire striée de braises.' },
    { id: 'imperial',   name: 'Platine Impérial',      cost: 150000, unlockPhoenix: 8, desc: 'Platine massif réservé à l’élite absolue.' }
  ],
  tableSkins: [
    { id: 'obsidian', name: 'Noir Royal & Or',         cost: 0, bg: '#101014', accent: '#edcc89' },
    { id: 'emerald',  name: 'Drrap Vert Monte-Carlo',  cost: 2500, bg: '#0b221a', accent: '#6fe8b8' },
    { id: 'nebula',   name: 'Velours Bleu Nuit',       cost: 12000, unlockHero: 6, bg: '#0c1628', accent: '#8ad8ff' },
    { id: 'volcano',  name: 'Acajou & Braise',         cost: 35000, unlockPhoenix: 4, bg: '#1e0e0a', accent: '#ff9d52' }
  ],
  ballSkins: [
    { id: 'ivory',  name: 'Ivoire Tradition', cost: 0, color: 0xffffff, emissive: 0x000000 },
    { id: 'gold',   name: 'Bille d’Or Massif',cost: 3500, color: 0xffd778, emissive: 0x332000 },
    { id: 'comet',  name: 'Perle Saphir',     cost: 15000, unlockHero: 5, color: 0x99eeff, emissive: 0x1a6b99 },
    { id: 'ember',  name: ' Perle Rubis',     cost: 40000, unlockPhoenix: 3, color: 0xff8833, emissive: 0x8a2500 }
  ],
  cardBacks: [
    { id: 'noir',    name: 'Royal Gold Noir',   cost: 0 },
    { id: 'celeste', name: 'Bleu Monte-Carlo',  cost: 4000 },
    { id: 'phoenix', name: 'Pourpre Impérial',  cost: 22000, unlockPhoenix: 2 }
  ]
};

export const RELICS = [
  // Chapitre I — Cristaux Astraux (Bonus réalistes et équilibrés !)
  { id: 'tribute',   curr: 'stars', max: 5, baseCost: 3, name: 'Rente du Cercle',        desc: '+8 jetons/min générés passivement par rang pendant que tu joues.' },
  { id: 'vaultRate', curr: 'stars', max: 5, baseCost: 4, name: 'Sceau Bancaire',         desc: '+0,15 % d’intérêts bonus sur le Coffre-Fort Royal Gold par rang.' },
  { id: 'dailyWheel',curr: 'stars', max: 5, baseCost: 4, name: 'Roue Privilège',         desc: '+15 % sur la Roue Bonus et le secours de relance par rang.' },
  { id: 'xpBoost',   curr: 'stars', max: 5, baseCost: 5, name: 'Blason d’Influence',     desc: '+15 % d’XP VIP gagnée sur chaque mise du casino par rang.' },
  { id: 'jackpot',   curr: 'stars', max: 5, baseCost: 6, name: 'Étoile de Fortune',      desc: 'Fait monter les 3 Jackpots Progressifs +20 % plus vite.' },
  { id: 'lightning', curr: 'stars', max: 5, baseCost: 6, name: 'Paratonnerre d’Or',      desc: 'Ajoute jusqu’à +2 numéros foudroyés en Roulette Lightning.' },
  { id: 'heroHp',    curr: 'stars', max: 5, baseCost: 3, name: 'Armure Runique',         desc: '+25 PV max et +3 Armure initiale en combat d’Aventure.' },
  { id: 'heroReroll',curr: 'stars', max: 3, baseCost: 5, name: 'Dés Tactiques',          desc: '+1 relance de Runes par tour contre les Boss.' },
  { id: 'lootMult',  curr: 'stars', max: 5, baseCost: 6, name: 'Bourse Scellée',         desc: '+10 % de jetons sur les premières victoires de Boss et Contrats.' },
  // Chapitre II — Braises du Phénix (Kaël)
  { id: 'cashback',  curr: 'embers', max: 5, baseCost: 4, name: 'Assurance des Cendres', desc: 'Récupère 1,5 % par rang (max 7,5 %) de tes pertes nettes au casino.' },
  { id: 'slotSpins', curr: 'embers', max: 3, baseCost: 5, name: 'Souffle Solaire',       desc: '+1 Free Spin offert lors d’un bonus sur Celestial Phoenix par rang.' },
  { id: 'bjEdge',    curr: 'embers', max: 3, baseCost: 6, name: 'Regard du Maître',      desc: '+5 % de bonus sur les gains de Side Bets au Blackjack 3D par rang.' },
  { id: 'crashShield',curr:'embers', max: 4, baseCost: 6, name: 'Aile Royale',           desc: '+10 % sur les primes de Trophées par rang.' },
  { id: 'fireDmg',   curr: 'embers', max: 5, baseCost: 4, name: 'Lame Ardente',          desc: '+14 % de puissance d’attaque et de brûlure contre les Boss.' },
  { id: 'rebirth',   curr: 'embers', max: 3, baseCost: 8, name: 'Plume de Vie',          desc: 'Survie unique à un coup fatal en combat avec 25 % PV par rang.' },
  { id: 'overdrive', curr: 'embers', max: 4, baseCost: 5, name: 'Précision Solaire',     desc: 'Élargit légèrement la zone Critique Overdrive en duel.' },
  { id: 'vipBailout',curr: 'embers', max: 4, baseCost: 5, name: 'Crédit de Maison',      desc: '+50 jetons ajoutés au secours en cas de faillite totale par rang.' },
  { id: 'avatarAura',curr: 'embers', max: 1, baseCost: 15,name: 'Couronne Royal Gold',   desc: 'Relique Ultime : Titre Souverain & +10 % sur tous les Contrats.' }
];

export const RIVALS = [
  { name: 'Lucas M.',             wealth: 850,        title: 'Visiteur' },
  { name: 'Claire D.',            wealth: 2200,       title: 'Habituée' },
  { name: 'Antoine V.',           wealth: 5400,       title: 'Habitué' },
  { name: 'Viktor K.',            wealth: 12500,      title: 'Joueur Confirmé' },
  { name: 'Comtesse Éléonore',    wealth: 28000,      title: 'Membre d’Or' },
  { name: 'Sébastien St-Clair',   wealth: 65000,      title: 'Baron' },
  { name: 'Lady Lyra',            wealth: 140000,     title: 'Haut Flambeur' },
  { name: 'Duc Obsidian',         wealth: 320000,     title: 'Prince du Tapis' },
  { name: 'Reine Séraphine',      wealth: 750000,     title: 'Magnat Royal' },
  { name: 'Grand Croupier Vane',  wealth: 1800000,    title: 'Grand Maître' },
  { name: 'Lord Solarius',        wealth: 5000000,    title: 'Légende Royal Gold' }
];

// Récompenses de Trophées réalistes (entre 50 et 5 000 jetons, mérités à la sueur du front !)
export const ACHIEVEMENTS = [
  { id: 'first_win',    name: 'Première Main',        desc: 'Remporter une première manche au Royal Gold.', reward: 50 },
  { id: 'roul_straight',name: 'Plein Exact',          desc: 'Gagner sur un numéro Plein à la Roulette.', reward: 200 },
  { id: 'roul_zero',    name: 'Le Zéro Vert',         desc: 'Gagner un pari quand le 0 vert sort.', reward: 250 },
  { id: 'roul_light',   name: 'Coup de Foudre',       desc: 'Gagner un Plein foudroyé en Roulette Lightning.', reward: 600 },
  { id: 'roul_500x',    name: 'Foudre Royale ×500',   desc: 'Toucher un multiplicateur ×200 ou ×500 en Lightning.', reward: 2500 },
  { id: 'bj_nat',       name: 'Blackjack Naturel',    desc: 'Obtenir 21 dès les 2 premières cartes.', reward: 150 },
  { id: 'bj_side',      name: 'Bonus de Table',       desc: 'Remporter un Side Bet Paire ou 21+3 au Blackjack 3D.', reward: 350 },
  { id: 'bj_split_win', name: 'Double Jeu',           desc: 'Gagner une main après avoir séparé une paire.', reward: 250 },
  { id: 'bj_streak3',   name: 'Sang-Froid',           desc: 'Gagner 3 mains de suite au Blackjack 3D.', reward: 300 },
  { id: 'slot_fs',      name: 'Tours Gratuits',       desc: 'Déclencher les Free Spins sur Celestial Phoenix.', reward: 300 },
  { id: 'slot_wild',    name: 'Colonne Ardente',      desc: 'Obtenir un Phénix Wild Expansif gagnant.', reward: 200 },
  { id: 'slot_jackpot', name: 'Jackpot Royal',        desc: 'Décrocher un des 3 Jackpots Progressifs.', reward: 1500 },
  { id: 'crash_2x',     name: 'Sortie Précise',       desc: 'Encaisser à ×2,00 ou plus sur Crash.', reward: 100 },
  { id: 'crash_10x',    name: 'Nerfs d’Acier',        desc: 'Encaisser à ×10,00 ou plus sur Crash.', reward: 600 },
  { id: 'crash_50x',    name: 'Stratosphère',         desc: 'Encaisser à ×50,00 ou plus sur Crash.', reward: 2500 },
  { id: 'plinko_10',    name: 'Belle Chute',          desc: 'Atteindre un panier ×10 ou plus au Plinko.', reward: 250 },
  { id: 'plinko_100',   name: 'Extrémité Pure',       desc: 'Toucher un panier ×100 ou ×1000 au Plinko.', reward: 2500 },
  { id: 'bank_2k',      name: 'Capital Doublé',       desc: 'Atteindre 2 000 jetons de fortune.', reward: 100 },
  { id: 'bank_10k',     name: 'Cinq Chiffres',        desc: 'Atteindre 10 000 jetons à la force du jeu.', reward: 400 },
  { id: 'bank_50k',     name: 'Cercle d’Or',          desc: 'Atteindre 50 000 jetons (Solde + Coffre).', reward: 1200 },
  { id: 'bank_250k',    name: 'Quart de Million',     desc: 'Atteindre 250 000 jetons.', reward: 3000 },
  { id: 'bank_1m',      name: 'Millionnaire Royal',   desc: 'Franchir le cap mythique de 1 000 000 de jetons.', reward: 10000 },
  { id: 'vault_save',   name: 'Gestionnaire',         desc: 'Mettre des gains à l’abri dans le Coffre-Fort.', reward: 75 },
  { id: 'shop_first',   name: 'Style Personnel',      desc: 'Acheter un premier cosmétique dans la Boutique.', reward: 150 },
  { id: 'streak_3',     name: 'Bonne Série',          desc: 'Enchaîner 3 manches gagnantes d’affilée.', reward: 120 },
  { id: 'streak_6',     name: 'Main Brûlante',        desc: 'Enchaîner 6 manches gagnantes d’affilée.', reward: 600 },
  { id: 'vip_5',        name: 'Carte Privilège',      desc: 'Atteindre le Niveau VIP 5.', reward: 250 },
  { id: 'vip_15',       name: 'Baron du Salon',       desc: 'Atteindre le Niveau VIP 15.', reward: 1000 },
  { id: 'vip_30',       name: 'Prince Royal Gold',    desc: 'Atteindre le Niveau VIP 30.', reward: 3500 },
  { id: 'boss_1',       name: 'Premier Duel',         desc: 'Vaincre le Gardien du Niveau 1.', reward: 80 },
  { id: 'boss_5',       name: 'Mi-Parcours',          desc: 'Vaincre le Boss du Niveau 5.', reward: 300 },
  { id: 'boss_10',      name: 'Éveil de Kaël',        desc: 'Triompher du Niveau 10 au Chapitre I.', reward: 1000 },
  { id: 'boss_15',      name: 'Cœur du Volcan',       desc: 'Vaincre le Boss du Niveau 15 avec Kaël.', reward: 2000 },
  { id: 'boss_20',      name: 'Maître des Chroniques',desc: 'Vaincre l’Empereur final au Niveau 20.', reward: 5000 },
  { id: 'relic_1',      name: 'Première Relique',     desc: 'Forger une Relique au Sanctuaire.', reward: 100 },
  { id: 'relic_5',      name: 'Sanctuaire Actif',     desc: 'Cumuler 5 rangs de Reliques.', reward: 500 },
  { id: 'rpg_crit',     name: 'Impact Parfait',       desc: 'Réussir un Critique Overdrive en duel.', reward: 80 },
  { id: 'rpg_double',   name: 'Audace Payante',       desc: 'Gagner un Quitte ou Double de fin de Boss.', reward: 250 },
  { id: 'quest_3',      name: 'Habitué Fidèle',       desc: 'Compléter 3 Contrats.', reward: 300 },
  { id: 'big_bet',      name: 'Grosse Mise',          desc: 'Engager au moins 5 000 jetons sur une manche.', reward: 400 }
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
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('royalgold-v1')); } catch {}

  const defaults = {
    version: 3,
    balance: 500, // Vrai capital de départ réaliste : chaque jeton compte !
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
    lastBailout: 0,
    lastTick: Date.now(),
    salon: 'emeraude',
    chipRack: 'auto',
    lightning: false,
    bjHelper: false,
    favBets: [null, null, null],
    jackpots: { mini: 500, major: 2500, grand: 25000 },
    cosmetics: {
      chipSkin: 'montecarlo',
      tableSkin: 'obsidian',
      ballSkin: 'ivory',
      cardBack: 'noir',
      owned: ['chip:montecarlo', 'table:obsidian', 'ball:ivory', 'card:noir']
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
    mix: { music: 24, fx: 70, track: 'auto' },
    log: []
  };

  const data = structuredClone(defaults);
  if (saved) {
    Object.assign(data, saved);
    data.balance = Math.max(0, Math.round(data.balance || 0));
    data.vault = Math.max(0, Math.round(data.vault || 0));
    data.jackpots = Object.assign({ mini: 500, major: 2500, grand: 25000 }, saved.jackpots);
    data.cosmetics = Object.assign(defaults.cosmetics, saved.cosmetics);
    data.fair = Object.assign(defaults.fair, saved.fair);
    if (!Array.isArray(data.fair.roulStats) || data.fair.roulStats.length !== 37) {
      data.fair.roulStats = Array(37).fill(0);
    }
    data.hero = Object.assign(defaults.hero, saved.hero);
    data.phoenix = Object.assign(defaults.phoenix, saved.phoenix);
    data.mix = Object.assign(defaults.mix, saved.mix);
  }

  const save = () => {
    try { localStorage.setItem('royalgold-v1', JSON.stringify(data)); } catch {}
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

  function vipNeeded(lvl) {
    return Math.round(350 * Math.pow(lvl, 1.6));
  }

  function vipTitle(lvl = data.vip) {
    let t = VIP_TITLES[0][1];
    for (const [min, name] of VIP_TITLES) if (lvl >= min) t = name;
    if (relicRank('avatarAura') > 0 && lvl >= 20) return 'Souverain Royal Gold';
    return t;
  }

  function totalWealth() {
    return Math.round(data.balance + data.vault);
  }

  function ensureQuests() {
    const scale = Math.max(1, Math.min(25, data.vip));
    const templates = [
      { type: 'wager',  target: 200 * scale, title: 'Miser au total sur les tables', reward: 80 + 35 * scale },
      { type: 'wins',   target: 4,           title: 'Remporter 4 manches gagnantes', reward: 90 + 40 * scale },
      { type: 'roul',   target: 4,           title: 'Jouer 4 tours de Roulette 3D',  reward: 75 + 30 * scale },
      { type: 'bj',     target: 3,           title: 'Gagner 3 mains de Blackjack 3D',reward: 110 + 45 * scale },
      { type: 'slots',  target: 6,           title: 'Jouer 6 tours de Machines à sous', reward: 80 + 30 * scale },
      { type: 'modern', target: 4,           title: 'Jouer 4 manches sur Crash ou Plinko', reward: 85 + 35 * scale },
      { type: 'boss',   target: 1,           title: 'Vaincre un Gardien en Aventure', reward: 140 + 50 * scale }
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

  function unlockAchievement(id) {
    if (data.achievements.includes(id)) return false;
    const def = ACHIEVEMENTS.find(a => a.id === id);
    if (!def) return false;
    data.achievements.push(id);
    const mult = 1 + 0.1 * relicRank('crashShield');
    const prize = Math.round(def.reward * mult);
    data.balance += prize;
    save();
    emit('achievement', { ...def, prize });
    return true;
  }

  function checkWealthAchievements() {
    const w = totalWealth();
    if (w >= 2000) unlockAchievement('bank_2k');
    if (w >= 10000) unlockAchievement('bank_10k');
    if (w >= 50000) unlockAchievement('bank_50k');
    if (w >= 250000) unlockAchievement('bank_250k');
    if (w >= 1000000) unlockAchievement('bank_1m');
    if (data.vip >= 5) unlockAchievement('vip_5');
    if (data.vip >= 15) unlockAchievement('vip_15');
    if (data.vip >= 30) unlockAchievement('vip_30');
  }

  function addXp(rawXp) {
    const boost = 1 + 0.15 * relicRank('xpBoost');
    data.xp += Math.max(1, Math.round(rawXp * boost));
    let leveled = false;
    while (data.vip < 100 && data.xp >= vipNeeded(data.vip)) {
      data.xp -= vipNeeded(data.vip);
      data.vip++;
      const bonus = Math.round(75 * data.vip); // Prime VIP réaliste (ex. VIP 2 = +150, VIP 10 = +750)
      data.balance += bonus;
      leveled = { vip: data.vip, title: vipTitle(data.vip), bonus };
    }
    if (leveled) emit('levelup', leveled);
    checkWealthAchievements();
  }

  function recordRound({ game, bet, win, result, meta = {} }) {
    const b = Math.round(bet || 0);
    const w = Math.ceil(win || 0);
    data.balance = Math.max(0, Math.round(data.balance + w));
    data.totalWagered += b;
    data.totalWon += w;
    if (w > data.bestWin) data.bestWin = w;

    const jpBoost = 1 + 0.2 * relicRank('jackpot');
    data.jackpots.mini  = Math.round(data.jackpots.mini  + Math.max(1, b * 0.01 * jpBoost));
    data.jackpots.major = Math.round(data.jackpots.major + Math.max(1, b * 0.006 * jpBoost));
    data.jackpots.grand = Math.round(data.jackpots.grand + Math.max(2, b * 0.004 * jpBoost));

    if (w < b && relicRank('cashback') > 0) {
      const rate = 0.015 * relicRank('cashback');
      data.cashbackPool = Math.round(data.cashbackPool + (b - w) * rate);
    }

    if (w > b) {
      data.streak++;
      unlockAchievement('first_win');
      if (data.streak >= 3) unlockAchievement('streak_3');
      if (data.streak >= 6) unlockAchievement('streak_6');
      progressQuest('wins', 1);
      if (game === 'blackjack') {
        data.bjStreak = (data.bjStreak || 0) + 1;
        if (data.bjStreak >= 3) unlockAchievement('bj_streak3');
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

    if (b >= 5000) unlockAchievement('big_bet');

    addXp(Math.max(3, Math.sqrt(Math.max(1, b)) * 1.8 + (w > b ? 8 : 2)));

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
      data.lastTick = now;
      const tribRank = relicRank('tribute');
      if (tribRank > 0) {
        data.tributePool = Math.round(data.tributePool + elapsedMin * 8 * tribRank);
      }
      if (data.vault >= 200) {
        // Intérêt réaliste : 0.05 % à 0.125 % par minute active (plafonné pour ne jamais casser le jeu)
        const ratePerMin = 0.0004 + 0.00025 * relicRank('vaultRate');
        const interest = Math.min(2500, Math.max(1, Math.round(data.vault * ratePerMin * Math.min(10, elapsedMin))));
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
    if (data.chipRack === 'classic') return [1, 5, 10, 25, 100, 500];
    if (data.chipRack === 'vip') return [25, 100, 500, 1000, 5000, 25000];
    if (data.chipRack === 'imperial') return [500, 1000, 5000, 25000, 100000, 500000];
    // Auto-adaptatif réaliste selon ton solde réel :
    const b = Math.max(25, data.balance);
    if (b < 1500) return [1, 5, 10, 25, 100, 500];
    if (b < 12000) return [5, 10, 25, 100, 500, 1000];
    if (b < 80000) return [25, 100, 500, 1000, 5000, 25000];
    return [100, 500, 1000, 5000, 25000, 100000, 500000];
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
