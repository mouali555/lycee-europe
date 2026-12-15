// LE ROYAL GOLD — Économie Authentique de Vrai Casino, VIP Exigeant (heures de jeu requises), Salons Privés, Luxe & Négoce, Boutique Diamant & Provably Fair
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
  { id: 'emeraude', name: 'Salon Classique',       sub: 'Mises de 1 à 2 500 jetons · Accès libre',        minVip: 1,  minBet: 1,   maxBet: 2500 },
  { id: 'ornoir',   name: 'Salon Royal Or',        sub: 'Mises jusqu’à 50 000 jetons · Requis : VIP 8',   minVip: 8,  minBet: 25,  maxBet: 50000 },
  { id: 'imperial', name: 'Cercle Privé Impérial', sub: 'Mises jusqu’à 2 500 000 jetons · Requis : VIP 20',minVip: 20, minBet: 500, maxBet: 2500000 }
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

export const RELICS = [
  { id: 'tribute',   curr: 'stars', max: 5, baseCost: 3, name: 'Rente du Cercle',        desc: '+8 jetons/min générés passivement par rang pendant que tu joues.' },
  { id: 'vaultRate', curr: 'stars', max: 5, baseCost: 4, name: 'Sceau Bancaire',         desc: '+0,15 % d’intérêts bonus sur le Coffre-Fort Royal Gold par rang.' },
  { id: 'dailyWheel',curr: 'stars', max: 5, baseCost: 4, name: 'Roue Privilège',         desc: '+15 % sur la Roue Bonus et le secours de relance par rang.' },
  { id: 'xpBoost',   curr: 'stars', max: 5, baseCost: 5, name: 'Blason d’Influence',     desc: '+15 % d’XP VIP gagnée sur chaque mise du casino par rang.' },
  { id: 'jackpot',   curr: 'stars', max: 5, baseCost: 6, name: 'Étoile de Fortune',      desc: 'Fait monter les 3 Jackpots Progressifs +20 % plus vite.' },
  { id: 'lightning', curr: 'stars', max: 5, baseCost: 6, name: 'Paratonnerre d’Or',      desc: 'Ajoute jusqu’à +2 numéros foudroyés en Roulette Lightning.' },
  { id: 'heroHp',    curr: 'stars', max: 5, baseCost: 3, name: 'Armure Runique',         desc: '+25 PV max et +3 Armure initiale en combat d’Aventure.' },
  { id: 'heroReroll',curr: 'stars', max: 3, baseCost: 5, name: 'Dés Tactiques',          desc: '+1 relance de Runes par tour contre les Boss.' },
  { id: 'lootMult',  curr: 'stars', max: 5, baseCost: 6, name: 'Bourse Scellée',         desc: '+10 % de jetons sur les premières victoires de Boss et Contrats.' },
  { id: 'cashback',  curr: 'embers', max: 5, baseCost: 4, name: 'Assurance des Cendres', desc: 'Récupère 1,5 % par rang (max 7,5 %) de tes pertes nettes au casino.' },
  { id: 'slotSpins', curr: 'embers', max: 3, baseCost: 5, name: 'Souffle Solaire',       desc: '+1 Free Spin offert lors d’un bonus sur Royal Phoenix par rang.' },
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
  { name: 'Viktor K.',            wealth: 14000,      title: 'Cercle d’Or' },
  { name: 'Comtesse Éléonore',    wealth: 45000,      title: 'Joueur Confirmé' },
  { name: 'Sébastien St-Clair',   wealth: 150000,     title: 'Baron de Minuit' },
  { name: 'Lady Lyra',            wealth: 480000,     title: 'Membre Impérial' },
  { name: 'Duc Obsidian',         wealth: 1400000,    title: 'Prince du Tapis' },
  { name: 'Reine Séraphine',      wealth: 4500000,    title: 'Magnat Royal' },
  { name: 'Grand Croupier Vane',  wealth: 12000000,   title: 'Grand Maître' },
  { name: 'Lord Solarius',        wealth: 35000000,   title: 'Légende Royal Gold' }
];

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
  { id: 'slot_fs',      name: 'Tours Gratuits',       desc: 'Déclencher les Free Spins sur Royal Phoenix.', reward: 300 },
  { id: 'slot_wild',    name: 'Colonne Ardente',      desc: 'Obtenir un Phénix Wild Expansif gagnant.', reward: 200 },
  { id: 'slot_jackpot', name: 'Jackpot Royal',        desc: 'Décrocher un des 3 Jackpots Progressifs.', reward: 1500 },
  { id: 'crash_2x',     name: 'Sortie Précise',       desc: 'Encaisser à ×2,00 ou plus sur Crash.', reward: 100 },
  { id: 'crash_10x',    name: 'Nerfs d’Acier',        desc: 'Encaisser à ×10,00 ou plus sur Crash.', reward: 600 },
  { id: 'crash_50x',    name: 'Stratosphère',         desc: 'Encaisser à ×50,00 ou plus sur Crash.', reward: 2500 },
  { id: 'plinko_10',    name: 'Belle Chute',          desc: 'Atteindre un panier ×10 ou plus au Plinko.', reward: 250 },
  { id: 'plinko_100',   name: 'Extrémité Pure',       desc: 'Toucher un panier ×100 ou ×1000 au Plinko.', reward: 2500 },
  { id: 'bank_2k',      name: 'Capital Doublé',       desc: 'Atteindre 2 000 jetons de patrimoine total.', reward: 100 },
  { id: 'bank_10k',     name: 'Cinq Chiffres',        desc: 'Atteindre 10 000 jetons de patrimoine total.', reward: 400 },
  { id: 'bank_50k',     name: 'Cercle d’Or',          desc: 'Atteindre 50 000 jetons de patrimoine total.', reward: 1200 },
  { id: 'bank_250k',    name: 'Quart de Million',     desc: 'Atteindre 250 000 jetons.', reward: 3000 },
  { id: 'bank_1m',      name: 'Millionnaire Royal',   desc: 'Franchir le cap mythique de 1 000 000 de jetons.', reward: 10000 },
  { id: 'vault_save',   name: 'Gestionnaire',         desc: 'Mettre des gains à l’abri dans le Coffre-Fort.', reward: 75 },
  { id: 'shop_first',   name: 'Style Personnel',      desc: 'Acheter un premier thème dans la Boutique Diamant.', reward: 150 },
  { id: 'market_buy',   name: 'Premier Investissement',desc: 'Acquérir un bien de luxe dans Patrimoine & Négoce.', reward: 200 },
  { id: 'market_neg',   name: 'Négociateur Né',       desc: 'Conclure un achat ou une vente négociée avec succès.', reward: 350 },
  { id: 'streak_3',     name: 'Bonne Série',          desc: 'Enchaîner 3 manches gagnantes d’affilée.', reward: 120 },
  { id: 'streak_6',     name: 'Main Brûlante',        desc: 'Enchaîner 6 manches gagnantes d’affilée.', reward: 600 },
  { id: 'vip_8',        name: 'Membre Royal Or',      desc: 'Atteindre le Niveau VIP 8 (Salon Royal Or).', reward: 800 },
  { id: 'vip_20',       name: 'Cercle Privé Impérial',desc: 'Atteindre le Niveau VIP 20.', reward: 3500 },
  { id: 'boss_1',       name: 'Premier Duel',         desc: 'Vaincre le Gardien du Niveau 1.', reward: 80 },
  { id: 'boss_5',       name: 'Mi-Parcours',          desc: 'Vaincre le Boss du Niveau 5.', reward: 300 },
  { id: 'boss_10',      name: 'Éveil de Kaël',        desc: 'Triompher du Niveau 10 au Chapitre I.', reward: 1000 },
  { id: 'boss_15',      name: 'Cœur du Volcan',       desc: 'Vaincre le Boss du Niveau 15 avec Kaël.', reward: 2000 },
  { id: 'boss_20',      name: 'Maître des Chroniques',desc: 'Vaincre l’Empereur final au Niveau 20.', reward: 5000 },
  { id: 'relic_1',      name: 'Première Relique',     desc: 'Forger une Relique au Sanctuaire.', reward: 100 },
  { id: 'relic_5',      name: 'Sanctuaire Actif',     desc: 'Cumuler 5 rangs de Reliques.', reward: 500 },
  { id: 'rpg_crit',     name: 'Impact Parfait',       desc: 'Réussir un Critique Overdrive en duel.', reward: 80 },
  { id: 'rpg_double',   name: 'Audace Payante',       desc: 'Gagner un Quitte ou Double de fin de Boss.', reward: 250 },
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
    version: 4,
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
    radio: {
      mode: 'radio', // 'radio' | 'spotify'
      station: 'metal',
      volume: 45,
      spotifyUri: 'artist/6ZLTlhejhndI4Rh53vYhrY', // Ozzy Osbourne par défaut !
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

  const data = structuredClone(defaults);
  if (saved) {
    Object.assign(data, saved);
    data.balance = Math.max(0, Math.round(data.balance || 0));
    data.vault = Math.max(0, Math.round(data.vault || 0));
    data.jackpots = Object.assign({ mini: 500, major: 2500, grand: 25000 }, saved.jackpots);
    data.cosmetics = Object.assign(defaults.cosmetics, saved.cosmetics);
    data.radio = Object.assign(defaults.radio, saved.radio);
    if (!Array.isArray(data.assets)) data.assets = [];
    if (!data.marketLockouts) data.marketLockouts = {};
    data.fair = Object.assign(defaults.fair, saved.fair);
    if (!Array.isArray(data.fair.roulStats) || data.fair.roulStats.length !== 37) {
      data.fair.roulStats = Array(37).fill(0);
    }
    data.hero = Object.assign(defaults.hero, saved.hero);
    data.phoenix = Object.assign(defaults.phoenix, saved.phoenix);
    data.mix = Object.assign(defaults.mix, saved.mix);
  }

  // Vérifie que le salon actif est bien autorisé avec la courbe VIP durcie
  const activeSalon = SALONS.find(s => s.id === data.salon);
  if (!activeSalon || data.vip < activeSalon.minVip) {
    data.salon = 'emeraude';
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
    const seed = assetId.split('').reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7);
    const wave = Math.sin(slot * 0.7 + seed) * 0.14 + Math.cos(slot * 0.27 + seed * 1.9) * 0.08;
    return Math.max(Math.round(def.basePrice * 0.72), Math.round(def.basePrice * (1 + wave)));
  }

  function assetTrendPct(assetId) {
    const def = LUXURY_ASSETS.find(a => a.id === assetId);
    if (!def) return 0;
    return ((assetMarketPrice(assetId) - def.basePrice) / def.basePrice) * 100;
  }

  function assetsNetValue() {
    return data.assets.reduce((s, item) => s + Math.max(0, assetMarketPrice(item.id) - (item.pawnDebt || 0)), 0);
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
      { type: 'bj',     target: 3,           title: 'Gagner 3 mains de Blackjack 3D',reward: 100 + 40 * scale },
      { type: 'slots',  target: 8,           title: 'Jouer 8 tours de Slots 5×3',     reward: 75 + 25 * scale },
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
    if (data.vip >= 8) unlockAchievement('vip_8');
    if (data.vip >= 20) unlockAchievement('vip_20');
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
        data.tributePool = Math.round(data.tributePool + elapsedMin * (tribRank * 8 + assetYield));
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
    if (data.chipRack === 'classic') return [1, 5, 10, 25, 100, 500];
    if (data.chipRack === 'vip') return [25, 100, 500, 1000, 5000, 25000];
    if (data.chipRack === 'imperial') return [500, 1000, 5000, 25000, 100000, 500000];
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
