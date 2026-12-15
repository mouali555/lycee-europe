// NOVA EMPIRE — Économie High-Roller, Provably Fair SHA-256, VIP 1-100, Vault, Reliques, Cosmétiques 3D, Quêtes, 40 Trophées & Leaderboard
export const CHIP_VALUES = [1, 5, 25, 100, 500, 1000, 5000, 25000, 100000, 500000, 1000000, 5000000];

export const CHIP_META = {
  1:       { label: '1',    base: '#e8e6df', accent: '#3d4658', rim: '#c7b897', metal: '#d9d2c5' },
  5:       { label: '5',    base: '#d92943', accent: '#fff4e6', rim: '#ff96a5', metal: '#f0c987' },
  25:      { label: '25',   base: '#139c6e', accent: '#eafff6', rim: '#6ef0c0', metal: '#e5ca87' },
  100:     { label: '100',  base: '#1c1d24', accent: '#f3cf82', rim: '#d9b15f', metal: '#f5d487' },
  500:     { label: '500',  base: '#6d2dc9', accent: '#f8ebff', rim: '#cfa6ff', metal: '#f0cf8e' },
  1000:    { label: '1K',   base: '#d6991c', accent: '#1e1303', rim: '#fff0ad', metal: '#ffe494' },
  5000:    { label: '5K',   base: '#9f1434', accent: '#ffe7ad', rim: '#ffd37a', metal: '#fff1c1' },
  25000:   { label: '25K',  base: '#10243d', accent: '#79dcff', rim: '#eab965', metal: '#9be7ff' },
  100000:  { label: '100K', base: '#111116', accent: '#ffba52', rim: '#ffdf8e', metal: '#ffcc66' },
  500000:  { label: '500K', base: '#57110b', accent: '#ff9e4a', rim: '#ffd27d', metal: '#ff8533' },
  1000000: { label: '1M',   base: '#1a1628', accent: '#9df3ff', rim: '#ffd984', metal: '#d2f8ff' },
  5000000: { label: '5M',   base: '#2b1b06', accent: '#fff4c2', rim: '#ffae34', metal: '#fff6cc' }
};

export const SALONS = [
  { id: 'emeraude', name: 'Salon Émeraude', sub: 'Classique · Mises libres dès 1', minVip: 1, minBet: 1, maxBet: 250000 },
  { id: 'ornoir',   name: 'Salon Or Noir VIP', sub: 'High-Roller · Multiplicateurs & Prestige', minVip: 3, minBet: 100, maxBet: 10000000 },
  { id: 'imperial', name: 'Salon Impérial Phénix', sub: 'Sans limite · Accès Flambeurs & Légendes', minVip: 7, minBet: 1000, maxBet: 500000000 }
];

export const VIP_TITLES = [
  [1, 'Initié'], [3, 'Habitué'], [6, 'Flambeur'], [10, 'Cercle d’Or'],
  [15, 'Baron de Minuit'], [22, 'Magnat Royal'], [30, 'Prince de Monte-Carlo'],
  [42, 'Seigneur Astral'], [60, 'Archonte Solaire'], [80, 'Empereur NOVA']
];

export const COSMETICS = {
  chipSkins: [
    { id: 'montecarlo', name: 'Monte-Carlo Céramique', cost: 0, desc: 'Tranche bicolore authentique et médaillon laiton.' },
    { id: 'gold24',     name: 'Lingot Or 24 Carats',   cost: 15000, desc: 'Finition or brossé spéculaire et gravure impériale.' },
    { id: 'astral',     name: 'Cristal Nébuleuse',     cost: 60000, unlockHero: 4, desc: 'Cœur saphir luminescent forgé dans la Tour Astrale.' },
    { id: 'obsidian',   name: 'Obsidienne de Kaël',    cost: 180000, unlockPhoenix: 1, desc: 'Roche volcanique noire striée de veines de magma.' },
    { id: 'imperial',   name: 'Solaire Légendaire',    cost: 750000, unlockPhoenix: 6, desc: 'Platine blanc et couronne solaire réservés aux maîtres.' }
  ],
  tableSkins: [
    { id: 'obsidian', name: 'Noir Obsidienne & Or', cost: 0, bg: '#101014', accent: '#edcc89' },
    { id: 'emerald',  name: 'Velours Émeraude Monte-Carlo', cost: 8000, bg: '#0b221a', accent: '#6fe8b8' },
    { id: 'nebula',   name: 'Sanctuaire Astral', cost: 45000, unlockHero: 6, bg: '#0c1628', accent: '#8ad8ff' },
    { id: 'volcano',  name: 'Forge Ardente du Phénix', cost: 150000, unlockPhoenix: 3, bg: '#1e0e0a', accent: '#ff9d52' }
  ],
  ballSkins: [
    { id: 'ivory',  name: 'Ivoire Classique', cost: 0, color: 0xffffff, emissive: 0x000000 },
    { id: 'gold',   name: 'Perle d’Or Pur',   cost: 12000, color: 0xffd778, emissive: 0x332000 },
    { id: 'comet',  name: 'Comète Astrale',   cost: 50000, unlockHero: 5, color: 0x99eeff, emissive: 0x1a6b99 },
    { id: 'ember',  name: 'Braise Vivante',   cost: 140000, unlockPhoenix: 2, color: 0xff8833, emissive: 0x8a2500 }
  ],
  cardBacks: [
    { id: 'noir',    name: 'Monogramme Noir & Or', cost: 0 },
    { id: 'celeste', name: 'Astrolabe Céleste',    cost: 20000 },
    { id: 'phoenix', name: 'Plume Écarlate',       cost: 90000, unlockPhoenix: 1 }
  ]
};

export const RELICS = [
  // Chapitre I — Cristaux Astraux
  { id: 'tribute',   curr: 'stars', max: 5, baseCost: 3, name: 'Calice de Tribut',       desc: '+250 jetons/min générés passivement dans le Coffre par rang.' },
  { id: 'vaultRate', curr: 'stars', max: 5, baseCost: 4, name: 'Sceau Bancaire',          desc: '+1,5 % de rendement bonus sur ton Coffre-Fort Nova Vault par rang.' },
  { id: 'dailyWheel',curr: 'stars', max: 5, baseCost: 4, name: 'Roue Céleste',            desc: '+35 % sur toutes les récompenses de la Roue Quotidienne et Secours VIP.' },
  { id: 'xpBoost',   curr: 'stars', max: 5, baseCost: 5, name: 'Couronne d’Influence',    desc: '+20 % d’XP VIP gagnée sur chaque mise du casino par rang.' },
  { id: 'jackpot',   curr: 'stars', max: 5, baseCost: 6, name: 'Aimant des Étoiles',      desc: 'Alimente les 3 Jackpots Progressifs +30 % plus vite et booste tes chances.' },
  { id: 'lightning', curr: 'stars', max: 5, baseCost: 6, name: 'Paratonnerre Astral',     desc: 'Ajoute des numéros foudroyés supplémentaires en Roulette Lightning.' },
  { id: 'heroHp',    curr: 'stars', max: 5, baseCost: 3, name: 'Armure Runique',          desc: '+30 PV max et +4 Bouclier initial dans les combats de Boss.' },
  { id: 'heroReroll',curr: 'stars', max: 3, baseCost: 5, name: 'Dés du Destin',           desc: '+1 relance tactique gratuite de Runes à chaque tour de combat.' },
  { id: 'lootMult',  curr: 'stars', max: 5, baseCost: 6, name: 'Coffre Étoilé',           desc: '+25 % de jetons dans tous les coffres de Boss et de Quêtes par rang.' },
  // Chapitre II — Braises du Phénix (Kaël)
  { id: 'cashback',  curr: 'embers', max: 5, baseCost: 4, name: 'Cendres Éternelles',     desc: 'Récupère automatiquement 2,5 % par rang (jusqu’à 12,5 %) de tes pertes casino !' },
  { id: 'slotSpins', curr: 'embers', max: 4, baseCost: 5, name: 'Souffle Volcanique',     desc: '+1 Free Spin bonus dès le déclenchement du Bonus Celestial Phoenix par rang.' },
  { id: 'bjEdge',    curr: 'embers', max: 3, baseCost: 6, name: 'Œil du Croupier',        desc: 'Débloque le Conseiller Stratégique Pro au Blackjack + +10 % sur les Side Bets.' },
  { id: 'crashShield',curr:'embers', max: 4, baseCost: 6, name: 'Aile Solaire',           desc: '+15 % de bonus sur les gains de Trophées & Contrats High-Roller par rang.' },
  { id: 'fireDmg',   curr: 'embers', max: 5, baseCost: 4, name: 'Lame Ardente de Kaël',   desc: '+18 % de dégâts critiques et de Brûlure infligés aux Boss par rang.' },
  { id: 'rebirth',   curr: 'embers', max: 3, baseCost: 8, name: 'Serment de Résurrection',desc: 'Ressuscite en combat avec 35 % PV par rang + prime de survie en jetons.' },
  { id: 'overdrive', curr: 'embers', max: 4, baseCost: 5, name: 'Cœur en Fusion',         desc: 'Élargit la zone Critique Parfaite Overdrive en duel de Boss.' },
  { id: 'vipBailout',curr: 'embers', max: 5, baseCost: 5, name: 'Trésor Impérial',        desc: 'Multiplie par ×(1 + rang) ton Fonds de Relance Anti-Banqueroute.' },
  { id: 'avatarAura',curr: 'embers', max: 1, baseCost: 15,name: 'Couronne de l’Avatar',   desc: 'Relique Ultime : +15 % tous gains RPG/Quêtes & Titre Suprême Empereur Phénix.' }
];

export const RIVALS = [
  { name: 'Gaspard le Novice',     wealth: 4500,       title: 'Touriste' },
  { name: 'Camille V.',            wealth: 14000,      title: 'Habituée' },
  { name: 'Viktor K.',             wealth: 38000,      title: 'Flambeur' },
  { name: 'Comtesse Éléonore',     wealth: 95000,      title: 'Cercle d’Or' },
  { name: 'Sébastien St-Clair',    wealth: 240000,     title: 'Baron' },
  { name: 'Lady Lyra',             wealth: 620000,     title: 'Baronne Astrale' },
  { name: 'Duc Obsidian',          wealth: 1500000,    title: 'Magnat' },
  { name: 'Seigneur Malakor',      wealth: 3800000,    title: 'Gardien' },
  { name: 'Reine Séraphine',       wealth: 9500000,    title: 'Princesse' },
  { name: 'Grand Croupier Vane',   wealth: 25000000,   title: 'Seigneur' },
  { name: 'Ignis le Forgeron',     wealth: 65000000,   title: 'Archonte' },
  { name: 'L’Oracle d’Éclipse',    wealth: 180000000,  title: 'Archonte' },
  { name: 'Empereur Solarius',     wealth: 500000000,  title: 'Légende' }
];

export const ACHIEVEMENTS = [
  { id: 'first_win',    name: 'Première Étincelle',   desc: 'Remporter une première manche au casino.', reward: 500 },
  { id: 'roul_straight',name: 'Plein dans le Mille',  desc: 'Gagner un numéro Plein à la Roulette.', reward: 2500 },
  { id: 'roul_zero',    name: 'Le Vert Mythique',     desc: 'Gagner un pari quand le 0 vert tombe.', reward: 4000 },
  { id: 'roul_light',   name: 'Foudroyé !',           desc: 'Toucher un numéro foudroyé en Roulette Lightning.', reward: 12000 },
  { id: 'roul_500x',    name: 'Éclair Divin ×500',    desc: 'Décrocher un multiplicateur ×200 ou ×500 en Lightning.', reward: 50000 },
  { id: 'bj_nat',       name: 'Blackjack Royal',      desc: 'Obtenir un Blackjack naturel (21 en 2 cartes).', reward: 2000 },
  { id: 'bj_side',      name: 'Main de Poker',        desc: 'Gagner un Side Bet Perfect Pairs ou 21+3.', reward: 6000 },
  { id: 'bj_split_win', name: 'Double Triomphe',      desc: 'Gagner après avoir séparé une paire au Blackjack.', reward: 4500 },
  { id: 'bj_triple',    name: 'Maître de la Table',   desc: 'Jouer 3 sièges simultanés au Blackjack et finir positif.', reward: 10000 },
  { id: 'slot_fs',      name: 'Portail Solaire',      desc: 'Déclencher les Free Spins sur Celestial Phoenix.', reward: 5000 },
  { id: 'slot_wild',    name: 'Colonne de Feu',       desc: 'Obtenir un Phénix Wild Expansif gagnant.', reward: 3500 },
  { id: 'slot_jackpot', name: 'Coffre des Astres',    desc: 'Remporter un des 3 Jackpots Progressifs.', reward: 35000 },
  { id: 'crash_2x',     name: 'Décollage Propre',     desc: 'Encaisser à ×2.00 ou plus sur Astral Crash.', reward: 1500 },
  { id: 'crash_10x',    name: 'Pilote Stratosphérique',desc: 'Encaisser à ×10.00 ou plus sur Astral Crash.', reward: 15000 },
  { id: 'crash_50x',    name: 'Vitesse Lumière',      desc: 'Encaisser à ×50.00 ou plus sur Astral Crash.', reward: 75000 },
  { id: 'plinko_10',    name: 'Pluie d’Or',           desc: 'Toucher un panier ×10 ou plus au Plinko Impérial.', reward: 5000 },
  { id: 'plinko_100',   name: 'Bord Légendaire',      desc: 'Toucher un panier ×100 ou ×1000 au Plinko Impérial.', reward: 60000 },
  { id: 'bank_10k',     name: 'Dix Mille',            desc: 'Atteindre une fortune totale de 10 000 jetons.', reward: 1500 },
  { id: 'bank_100k',    name: 'Centurion d’Or',       desc: 'Atteindre une fortune totale de 100 000 jetons.', reward: 10000 },
  { id: 'bank_1m',      name: 'Millionnaire NOVA',    desc: 'Atteindre 1 000 000 de jetons (Solde + Coffre).', reward: 75000 },
  { id: 'bank_50m',     name: 'Magnat Impérial',      desc: 'Atteindre 50 000 000 de jetons.', reward: 1000000 },
  { id: 'vault_save',   name: 'Prévoyant',            desc: 'Déposer des jetons dans le Coffre-Fort Nova Vault.', reward: 1500 },
  { id: 'shop_first',   name: 'Haute Couture',        desc: 'Débloquer un premier cosmétique 3D dans la Boutique.', reward: 3000 },
  { id: 'streak_3',     name: 'Main Chaude',          desc: 'Enchaîner 3 victoires consécutives au casino.', reward: 2500 },
  { id: 'streak_6',     name: 'Inarrêtable',          desc: 'Enchaîner 6 victoires consécutives au casino.', reward: 15000 },
  { id: 'vip_5',        name: 'Membre Privilège',     desc: 'Atteindre le Niveau VIP 5.', reward: 4000 },
  { id: 'vip_15',       name: 'Baron de Minuit',      desc: 'Atteindre le Niveau VIP 15.', reward: 25000 },
  { id: 'vip_30',       name: 'Prince du Tapis',      desc: 'Atteindre le Niveau VIP 30.', reward: 120000 },
  { id: 'boss_1',       name: 'Chasseur d’Ombre',     desc: 'Vaincre le 1er Boss des Chroniques de l’Éclipse.', reward: 1500 },
  { id: 'boss_5',       name: 'Briseur de Sceaux',    desc: 'Vaincre le Gardien du Niveau 5.', reward: 10000 },
  { id: 'boss_10',      name: 'Parangon Astral',      desc: 'Triompher du Niveau 10 et éveiller Kaël.', reward: 50000 },
  { id: 'boss_15',      name: 'Seigneur du Magma',    desc: 'Vaincre le Boss du Niveau 15 avec Kaël.', reward: 150000 },
  { id: 'boss_20',      name: 'Avatar du Phénix',     desc: 'Terrasser l’Empereur de l’Éclipse au Niveau 20.', reward: 1000000 },
  { id: 'relic_1',      name: 'Porteur de Relique',   desc: 'Forger ou améliorer une première Relique.', reward: 2500 },
  { id: 'relic_5',      name: 'Collectionneur Arcanique', desc: 'Posséder 5 rangs cumulés de Reliques.', reward: 15000 },
  { id: 'rpg_crit',     name: 'Surcharge Parfaite',   desc: 'Réussir une frappe Overdrive Critique en combat.', reward: 2000 },
  { id: 'rpg_double',   name: 'Quitte ou Double !',   desc: 'Remporter un Pari du Vainqueur après un Boss.', reward: 8000 },
  { id: 'quest_3',      name: 'Mercenaire Assidu',    desc: 'Compléter 3 Contrats de Casino.', reward: 6000 },
  { id: 'big_bet',      name: 'Mise à Cinq Chiffres', desc: 'Jouer au moins 25 000 jetons sur une seule manche.', reward: 8000 },
  { id: 'whale_bet',    name: 'All-In Légendaire',    desc: 'Jouer au moins 1 000 000 de jetons sur une manche.', reward: 150000 }
];

export const fmt = n => Math.round(Number(n) || 0).toLocaleString('fr-FR');
export function fmtShort(n) {
  const v = Math.round(Number(n) || 0);
  const abs = Math.abs(v);
  if (abs >= 1e9) return (v / 1e9).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' Md';
  if (abs >= 1e6) return (v / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' M';
  if (abs >= 1e5) return (v / 1e3).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' K';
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

// Générateur cryptographique uniforme sans modulo bias + compteur Provably Fair
export function createStore() {
  let rawV1 = null, rawV2 = null;
  try { rawV2 = JSON.parse(localStorage.getItem('nova-v2')); } catch {}
  try { rawV1 = JSON.parse(localStorage.getItem('nova-v1')); } catch {}

  const defaults = {
    version: 2,
    balance: 2500,
    vault: 0,
    cashbackPool: 0,
    tributePool: 0,
    xp: 0,
    vip: 1,
    streak: 0,
    bestWin: 0,
    totalWon: 0,
    totalWagered: 0,
    questsDone: 0,
    lastDaily: 0,
    lastTick: Date.now(),
    salon: 'emeraude',
    chipRack: 'auto', // 'auto' | 'classic' | 'vip' | 'imperial'
    lightning: false,
    bjHelper: false,
    bjSeats: 1,
    favBets: [null, null, null],
    jackpots: { mini: 2500, major: 25000, grand: 250000 },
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
      clientSeed: 'nova-' + randomHex(6),
      serverSeed: randomHex(16),
      nonce: 0,
      roulStats: Array(37).fill(0)
    },
    hero: { level: 1, cleared: 0, stars: 2, best: 0 },
    phoenix: { level: 1, cleared: 0, stars: 0, best: 0 },
    mix: { music: 26, fx: 70, track: 'auto' },
    log: []
  };

  const data = structuredClone(defaults);
  if (rawV1 && !rawV2) {
    if (typeof rawV1.balance === 'number') data.balance = Math.max(2500, Math.round(rawV1.balance));
    if (rawV1.hero) Object.assign(data.hero, rawV1.hero);
    if (rawV1.phoenix) Object.assign(data.phoenix, rawV1.phoenix);
    if (rawV1.mix) Object.assign(data.mix, rawV1.mix);
    if (Array.isArray(rawV1.log)) {
      data.log = rawV1.log.filter(o => o && typeof o.win === 'number').slice(0, 60).map(o => ({
        ...o,
        bet: Math.round(o.bet || 0),
        win: Math.round(o.win || 0),
        n: o.g === 'roulette' && Number.isInteger(Number(o.n)) ? Number(o.n) : undefined
      }));
    }
  } else if (rawV2) {
    Object.assign(data, rawV2);
    data.balance = Math.max(0, Math.round(data.balance || 0));
    data.vault = Math.max(0, Math.round(data.vault || 0));
    data.jackpots = Object.assign({ mini: 2500, major: 25000, grand: 250000 }, rawV2.jackpots);
    data.cosmetics = Object.assign(defaults.cosmetics, rawV2.cosmetics);
    data.fair = Object.assign(defaults.fair, rawV2.fair);
    if (!Array.isArray(data.fair.roulStats) || data.fair.roulStats.length !== 37) {
      data.fair.roulStats = Array(37).fill(0);
    }
    data.hero = Object.assign(defaults.hero, rawV2.hero);
    data.phoenix = Object.assign(defaults.phoenix, rawV2.phoenix);
    data.mix = Object.assign(defaults.mix, rawV2.mix);
  }

  const save = () => {
    try { localStorage.setItem('nova-v2', JSON.stringify(data)); } catch {}
  };

  function relicRank(id) {
    return data.relics[id] || 0;
  }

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
    return Math.round(400 * Math.pow(lvl, 1.55));
  }

  function vipTitle(lvl = data.vip) {
    let t = VIP_TITLES[0][1];
    for (const [min, name] of VIP_TITLES) if (lvl >= min) t = name;
    if (relicRank('avatarAura') > 0 && lvl >= 20) return 'Empereur Phénix';
    return t;
  }

  function totalWealth() {
    return Math.round(data.balance + data.vault);
  }

  function ensureQuests() {
    const templates = [
      { type: 'wager',   target: Math.max(500, data.vip * 1200),  title: 'Miser au total sur les tables', reward: Math.max(600, data.vip * 450) },
      { type: 'wins',    target: 4,                                title: 'Remporter 4 manches gagnantes', reward: Math.max(750, data.vip * 500) },
      { type: 'roul',    target: 3,                                title: 'Jouer 3 tours de Roulette 3D',  reward: Math.max(500, data.vip * 380) },
      { type: 'bj',      target: 2,                                title: 'Gagner 2 mains de Blackjack',   reward: Math.max(800, data.vip * 520) },
      { type: 'slots',   target: 5,                                title: 'Lancer 5 tours de Celestial Phoenix', reward: Math.max(650, data.vip * 420) },
      { type: 'modern',  target: 3,                                title: 'Jouer 3 manches sur Crash ou Plinko', reward: Math.max(700, data.vip * 460) },
      { type: 'boss',    target: 1,                                title: 'Remporter un duel dans l’Aventure RPG', reward: Math.max(1200, data.vip * 750) }
    ];
    while (data.quests.length < 3) {
      const used = new Set(data.quests.map(q => q.type));
      const pool = templates.filter(t => !used.has(t.type));
      const pick = pool[Math.floor(Math.random() * pool.length)] || templates[0];
      const mult = 1 + 0.25 * relicRank('lootMult');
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
    const mult = 1 + 0.15 * relicRank('crashShield') + (relicRank('avatarAura') ? 0.15 : 0);
    const prize = Math.round(def.reward * mult);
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
    if (w >= 50000000) unlockAchievement('bank_50m');
    if (data.vip >= 5) unlockAchievement('vip_5');
    if (data.vip >= 15) unlockAchievement('vip_15');
    if (data.vip >= 30) unlockAchievement('vip_30');
  }

  function addXp(rawXp) {
    const boost = 1 + 0.2 * relicRank('xpBoost');
    data.xp += Math.max(1, Math.round(rawXp * boost));
    let leveled = false;
    while (data.vip < 100 && data.xp >= vipNeeded(data.vip)) {
      data.xp -= vipNeeded(data.vip);
      data.vip++;
      const bonus = Math.round(350 * data.vip * (1 + 0.2 * relicRank('lootMult')));
      data.balance += bonus;
      leveled = { vip: data.vip, title: vipTitle(data.vip), bonus };
    }
    if (leveled) emit('levelup', leveled);
    checkWealthAchievements();
  }

  function recordRound({ game, bet, win, result, meta = {} }) {
    const b = Math.round(bet || 0);
    const w = Math.ceil(win || 0); // Zéro demi-jeton : toujours entier en faveur du joueur
    data.balance = Math.max(0, Math.round(data.balance + w));
    data.totalWagered += b;
    data.totalWon += w;
    if (w > data.bestWin) data.bestWin = w;

    // Alimentation des 3 Jackpots Progressifs
    const jpBoost = 1 + 0.3 * relicRank('jackpot');
    data.jackpots.mini  = Math.round(data.jackpots.mini  + Math.max(1, b * 0.012 * jpBoost));
    data.jackpots.major = Math.round(data.jackpots.major + Math.max(2, b * 0.008 * jpBoost));
    data.jackpots.grand = Math.round(data.jackpots.grand + Math.max(5, b * 0.005 * jpBoost));

    // Cashback de Cendres sur perte sèche (Relique de Kaël)
    if (w < b && relicRank('cashback') > 0) {
      const rate = 0.025 * relicRank('cashback');
      data.cashbackPool = Math.round(data.cashbackPool + (b - w) * rate);
    }

    // Streak & Quêtes
    if (w > b) {
      data.streak++;
      unlockAchievement('first_win');
      if (data.streak >= 3) unlockAchievement('streak_3');
      if (data.streak >= 6) unlockAchievement('streak_6');
      progressQuest('wins', 1);
      if (game === 'blackjack') progressQuest('bj', 1);
    } else if (w < b) {
      data.streak = 0;
    }

    progressQuest('wager', b);
    if (game === 'roulette') progressQuest('roul', 1);
    if (game === 'slots') progressQuest('slots', 1);
    if (game === 'crash' || game === 'plinko') progressQuest('modern', 1);

    if (b >= 25000) unlockAchievement('big_bet');
    if (b >= 1000000) unlockAchievement('whale_bet');

    addXp(Math.max(4, Math.sqrt(Math.max(1, b)) * 2.4 + (w > b ? 12 : 3)));

    const entry = { g: game, t: Date.now(), result, bet: b, win: w, ...meta };
    data.log.unshift(entry);
    data.log = data.log.slice(0, 80);
    checkWealthAchievements();
    save();
    return w;
  }

  // Revenus passifs (Vault intérêts + Tribut Astral) toutes les 30s
  function tickPassive() {
    const now = Date.now();
    const elapsedMin = Math.min(120, Math.max(0, (now - (data.lastTick || now)) / 60000));
    if (elapsedMin >= 0.45) {
      data.lastTick = now;
      const tribRank = relicRank('tribute');
      if (tribRank > 0) {
        data.tributePool = Math.round(data.tributePool + elapsedMin * 250 * tribRank);
      }
      if (data.vault >= 100) {
        const ratePerMin = (0.002 + 0.0015 * relicRank('vaultRate'));
        const interest = Math.max(1, Math.round(data.vault * ratePerMin * Math.min(15, elapsedMin)));
        data.vault += interest;
      }
      save();
    }
  }

  function bailoutAmount() {
    const base = 750 + data.vip * 450 + data.hero.cleared * 350 + data.phoenix.cleared * 1200;
    const mult = (1 + 0.35 * relicRank('dailyWheel')) * (1 + relicRank('vipBailout'));
    return Math.round(base * mult);
  }

  function visibleChips() {
    if (data.chipRack === 'classic') return [1, 5, 25, 100, 500, 1000];
    if (data.chipRack === 'vip') return [25, 100, 500, 1000, 5000, 25000, 100000];
    if (data.chipRack === 'imperial') return [1000, 5000, 25000, 100000, 500000, 1000000, 5000000];
    // Auto-adaptatif : affiche 7 coupures idéales centrées sur la fortune actuelle !
    const b = Math.max(100, data.balance);
    if (b < 2000) return [1, 5, 25, 100, 500];
    if (b < 15000) return [5, 25, 100, 500, 1000, 5000];
    if (b < 120000) return [25, 100, 500, 1000, 5000, 25000];
    if (b < 1200000) return [100, 500, 1000, 5000, 25000, 100000, 500000];
    return [1000, 5000, 25000, 100000, 500000, 1000000, 5000000];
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
