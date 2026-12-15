// LE ROYAL GOLD — Campagne RPG Tactique "LES CHRONIQUES & KAËL"
// Économie réaliste et exigeante (fini les millions gratuits !), anti-farm sur les Boss déjà vaincus, vraie difficulté tactique & impacts visuels clairs
import { RELICS, fmt, fmtShort } from './state.js?v=rg3';
import { celebrateWin } from './chips3d.js?v=rg3';

const MILESTONES = [1, 2, 4, 6, 8, 10];

// Récompenses de PREMIÈRE VICTOIRE réalistes et progressives (de 120 jetons au Niv. 1 à 15 000 jetons max au Boss Final Niv. 20 !)
const ASTRAL_STORY = {
  ranks: ['Vagabond Stellaire', 'Éclaireur des Brumes', 'Mercenaire d’Argent', 'Paladin Runique', 'Seigneur Draconique', 'Parangon Astral'],
  bosses: [
    { name: 'Rôdeur de la Clairière',     icon: '🐺', hp: 110,  atk: 17, chest: 120,  quote: '« Tes premiers jetons resteront dans ces bois. »' },
    { name: 'Passeur du Gué Oublié',      icon: '🛶', hp: 155,  atk: 22, chest: 180,  quote: '« Nul ne franchit l’eau noire sans payer le tribut. »' },
    { name: 'Oracle des Deux Lunes',      icon: '🌙', hp: 210,  atk: 27, chest: 260,  quote: '« J’ai déjà lu ta défaite dans les cartes. »' },
    { name: 'Sentinelle du Col de Verre', icon: '🛡️', hp: 275,  atk: 33, chest: 360,  quote: '« Mon armure a brisé cent flambeurs imprudents. »' },
    { name: 'Roi de la Cité Enfouie',     icon: '👑', hp: 350,  atk: 40, chest: 500,  quote: '« Toute fortune finit sous mes dalles ! »' },
    { name: 'Chœur des Pierres',          icon: '🗿', hp: 440,  atk: 47, chest: 680,  quote: '« Seule une garde parfaite survivra à notre écho. »' },
    { name: 'Spectre du Pic des Brumes',  icon: '👻', hp: 545,  atk: 55, chest: 900,  quote: '« Même l’or gèle à cette altitude. »' },
    { name: 'Wyverne au Cœur d’Or',       icon: '🐉', hp: 670,  atk: 64, chest: 1200, quote: '« Approche si tu oses défier mes crocs ! »' },
    { name: 'Gardien de la Porte Solaire',icon: '⚜️', hp: 820,  atk: 74, chest: 1550, quote: '« Seul un vrai stratège franchit ce seuil. »' },
    { name: 'Archonte du Dernier Astre',  icon: '🌟', hp: 1020, atk: 86, chest: 2200, quote: '« Prouve ta valeur ou retourne aux petites tables ! »' }
  ]
};

const PHOENIX_STORY = {
  ranks: ['Porte-Braise', 'Invocateur Ardent', 'Alchimiste du Volcan', 'Mage des Flammes', 'Seigneur des Cendres', 'Avatar du Phénix'],
  bosses: [
    { name: 'Golem de la Première Étincelle', icon: '🪨', hp: 1220, atk: 98,  chest: 2600,  quote: '« La cendre ne brûle plus, jeune héritier… »' },
    { name: 'Marteleur des Forges',           icon: '🔨', hp: 1460, atk: 112, chest: 3200,  quote: '« Je broie les boucliers des présomptueux ! »' },
    { name: 'Hydre de la Rivière de Lave',    icon: '🐍', hp: 1750, atk: 126, chest: 3900,  quote: '« Trois têtes, trois morsures ardentes. »' },
    { name: 'Liche du Grimoire Ardent',       icon: '📖', hp: 2080, atk: 142, chest: 4700,  quote: '« Une seule erreur de timing te coûtera cher. »' },
    { name: 'Bourreau du Cercle de Suie',     icon: '🪓', hp: 2450, atk: 160, chest: 5600,  quote: '« Rien ne va plus dans l’arène de basalte ! »' },
    { name: 'Dame de la Pluie de Braises',    icon: '☄️', hp: 2880, atk: 178, chest: 6800,  quote: '« Danse sous mes météores en fusion. »' },
    { name: 'Titan de la Nuit du Volcan',     icon: '🌋', hp: 3380, atk: 198, chest: 8200,  quote: '« La montagne entière pèse sur ta garde ! »' },
    { name: 'Séraphin à la Plume de Feu',     icon: '🦅', hp: 3950, atk: 220, chest: 10000, quote: '« Es-tu vraiment digne des ailes immortelles ? »' },
    { name: 'Régent du Soleil Écarlate',      icon: '☀️', hp: 4650, atk: 246, chest: 12000, quote: '« Un seul trône survivra à l’embrasement. »' },
    { name: 'Empereur Solarius',              icon: '🔱', hp: 5500, atk: 275, chest: 15000, quote: '« Je suis le Maître Suprême du Royal Gold ! »' }
  ]
};

const RUNES = [
  { id: 'sword',  icon: '⚔️', name: 'Lame',    color: '#ff6b7a', desc: 'Attaque forte' },
  { id: 'shield', icon: '🛡️', name: 'Garde',   color: '#6ec6ff', desc: 'Armure & soin' },
  { id: 'magic',  icon: '🔥', name: 'Arcane',  color: '#ffb347', desc: '+1 Énergie & Brûlure' },
  { id: 'crown',  icon: '👑', name: 'Pillage', color: '#ffe074', desc: 'Attaque + Or bonus' }
];

function phoenixSprite(i, label) {
  return `<span class="emberArt" style="--column:${i % 3};--row:${Math.floor(i / 3)}" role="img" aria-label="${label}"></span>`;
}

export function adventure({ store, root, fire, sfx, notify, onUpdate }) {
  const { data, save, rand } = store;
  const original = data.hero;
  const unlockedPhoenix = original.cleared >= 10;
  const hero = fire ? data.phoenix : original;
  const story = fire ? PHOENIX_STORY : ASTRAL_STORY;

  let tab = (fire && !unlockedPhoenix) ? 'gallery' : 'battle';
  let galleryIdx = Math.max(0, MILESTONES.findLastIndex(n => hero.level >= n));
  let selectedStage = hero.level;

  let battle = null;
  let overdriveAnim = null;

  sfx('mood', 'boss');

  const globalStage = (st = selectedStage) => st + (fire ? 10 : 0);
  const rankIdx = () => Math.max(0, MILESTONES.findLastIndex(n => hero.level >= n));

  // Coût d'évolution exigeant : il faut vraiment mériter chaque palier (150 au niv. 1 -> 9 500 au niv. 19)
  const upgradeCost = () => {
    const gl = hero.level + (fire ? 10 : 0);
    return Math.round(110 * Math.pow(gl, 1.52));
  };

  function heroMaxHp() {
    const gl = hero.level + (fire ? 10 : 0);
    return 100 + gl * 24 + store.relicRank('heroHp') * 25;
  }

  function heroBasePow() {
    const gl = hero.level + (fire ? 10 : 0);
    return Math.round((15 + gl * 6.8) * (1 + 0.14 * store.relicRank('fireDmg')));
  }

  function startBattle(stage = selectedStage) {
    selectedStage = Math.max(1, Math.min(hero.level, stage));
    const bDef = story.bosses[selectedStage - 1];
    const isReplay = selectedStage <= hero.cleared;
    const maxHp = heroMaxHp();
    const initShield = store.relicRank('heroHp') * 3;
    const maxRerolls = 1 + store.relicRank('heroReroll');

    battle = {
      stage: selectedStage,
      isReplay,
      boss: { ...bDef, maxHp: bDef.hp, hp: bDef.hp, shield: 0, dot: 0, enraged: false, intent: nextBossIntent(1, bDef, false) },
      you: { maxHp, hp: maxHp, shield: initShield, energy: 1, revived: false },
      dice: [rand(4), rand(4), rand(4)],
      locked: [false, false, false],
      rerolls: maxRerolls,
      maxRerolls,
      lootBonus: 0,
      turn: 1,
      phase: 'plan',
      aim: 15,
      aimStart: 0,
      hitFx: '',
      log: bDef.quote
    };
    sfx('dice');
    render();
  }

  function nextBossIntent(turn, bDef, enraged) {
    const mult = enraged ? 1.25 : 1;
    const atk = Math.round(bDef.atk * mult);
    const roll = (turn + rand(3)) % 4;
    if (roll === 0) return { kind: 'strike', val: atk, label: `⚔️ Assaut (${atk} dég.)` };
    if (roll === 1) return { kind: 'heavy', val: Math.round(atk * 1.42), label: `💥 Coup Brise-Garde (${Math.round(atk * 1.42)} dég.)` };
    if (roll === 2) return { kind: 'guard', val: Math.round(atk * 0.82), shield: Math.round(bDef.maxHp * 0.10), label: `🛡️ Rempart + Coup (${Math.round(atk * 0.82)} dég.)` };
    return { kind: 'drain', val: Math.round(atk * 0.96), label: `🩸 Drain Vital (${Math.round(atk * 0.96)} dég.)` };
  }

  function evalDiceSynergy(dice) {
    const [a, b, c] = dice;
    if (a === b && b === c) return { mult: 1.95, label: `TRINITÉ ${RUNES[a].name.toUpperCase()} (×1,95)`, bonusEnergy: 1 };
    if (a !== b && b !== c && a !== c) return { mult: 1.45, label: 'TRIADE COMPLÈTE (×1,45)', bonusEnergy: 0 };
    if (a === b || b === c || a === c) return { mult: 1.22, label: 'PAIRE RUNIQUE (×1,22)', bonusEnergy: 0 };
    return { mult: 1.0, label: 'Combo Simple (×1,0)', bonusEnergy: 0 };
  }

  function rerollDice() {
    if (!battle || battle.phase !== 'plan' || battle.rerolls <= 0) return;
    if (battle.locked.every(Boolean)) return notify('Déverrouille au moins une Rune pour relancer.');
    battle.rerolls--;
    for (let i = 0; i < 3; i++) {
      if (!battle.locked[i]) battle.dice[i] = rand(4);
    }
    sfx('dice');
    render();
  }

  function castSkill(kind) {
    if (!battle || battle.phase !== 'plan') return;
    const pow = heroBasePow();
    if (kind === 'ult') {
      if (battle.you.energy < 3) return notify('3 points d’Énergie requis.');
      battle.you.energy -= 3;
      const dmg = Math.round(pow * 2.65);
      battle.boss.shield = 0;
      battle.boss.hp = Math.max(0, battle.boss.hp - dmg);
      battle.boss.dot += Math.round(pow * 0.45);
      battle.hitFx = `-${dmg} 💥`;
      battle.log = fire ? `🔥 NOVA DU PHÉNIX ! Garde brisée et -${dmg} PV !` : `✦ SUPERNOVA ! Garde brisée et -${dmg} PV !`;
      sfx('crit');
      if (battle.boss.hp <= 0) return handleVictory();
      render();
    } else if (kind === 'heal') {
      if (battle.you.energy < 2) return notify('2 points d’Énergie requis.');
      battle.you.energy -= 2;
      const heal = Math.round(battle.you.maxHp * 0.24);
      const sh = Math.round(pow * 1.05);
      battle.you.hp = Math.min(battle.you.maxHp, battle.you.hp + heal);
      battle.you.shield += sh;
      battle.log = `🛡️ Bastion : +${heal} PV et +${sh} Armure.`;
      sfx('shield');
      render();
    }
  }

  function launchOverdrive() {
    if (!battle || battle.phase !== 'plan') return;
    battle.phase = 'overdrive';
    battle.aimStart = performance.now();
    battle.zoneCenter = 32 + rand(36);
    // Zone exigeante : demande du vrai timing !
    battle.zoneHalf = 8.5 + store.relicRank('overdrive') * 1.6;
    sfx('chip', 2);
    render();

    const speed = (fire ? 780 : 890) - battle.stage * 18;
    function stepAim(now) {
      if (!battle || battle.phase !== 'overdrive') return;
      const cycle = (now - battle.aimStart) / Math.max(540, speed);
      battle.aim = 100 * (1 - Math.abs(1 - (cycle % 2)));
      const needle = root.querySelector('#odNeedle');
      if (needle) needle.style.left = battle.aim + '%';
      overdriveAnim = requestAnimationFrame(stepAim);
    }
    cancelAnimationFrame(overdriveAnim);
    overdriveAnim = requestAnimationFrame(stepAim);
  }

  function resolveOverdriveStrike() {
    if (!battle || battle.phase !== 'overdrive') return;
    cancelAnimationFrame(overdriveAnim);

    const dist = Math.abs(battle.aim - battle.zoneCenter);
    const isPerfect = dist <= battle.zoneHalf;
    const isOk = dist <= battle.zoneHalf * 2.0;
    // Raté = ×0.60 (vrai impact du skill du joueur !)
    const odMult = isPerfect ? 1.75 : isOk ? 1.12 : 0.60;

    if (isPerfect) store.unlockAchievement('rpg_crit');

    const syn = evalDiceSynergy(battle.dice);
    const pow = heroBasePow();
    const totalMult = syn.mult * odMult;

    let dmg = 0, addShield = 0, addHeal = 0, addDot = 0, addEnergy = syn.bonusEnergy, pillage = 0;
    for (const d of battle.dice) {
      if (d === 0) dmg += pow * 0.88;
      else if (d === 1) { addShield += pow * 0.70; addHeal += pow * 0.16; dmg += pow * 0.22; }
      else if (d === 2) { addEnergy += 1; addDot += pow * 0.36; dmg += pow * 0.48; }
      else if (d === 3) {
        dmg += pow * 0.58;
        // Pillage strictement plafonné et réaliste (5 à 45 jetons, zéro abus !)
        if (!battle.isReplay) pillage += Math.min(45, Math.max(5, Math.round(battle.boss.chest * 0.025)));
      }
    }

    dmg = Math.round(dmg * totalMult);
    addShield = Math.round(addShield * syn.mult);
    addHeal = Math.round(addHeal * (isPerfect ? 1.2 : 0.9));
    addDot = Math.round(addDot * odMult);
    pillage = Math.min(180 - battle.lootBonus, Math.max(0, Math.round(pillage * odMult)));

    battle.you.shield += addShield;
    battle.you.hp = Math.min(battle.you.maxHp, battle.you.hp + addHeal);
    battle.you.energy = Math.min(5, battle.you.energy + addEnergy);
    battle.boss.dot += addDot;
    battle.lootBonus += pillage;

    let remDmg = dmg + battle.boss.dot;
    const totalDealt = remDmg;
    if (battle.boss.shield > 0) {
      const absorbed = Math.min(battle.boss.shield, remDmg);
      battle.boss.shield -= absorbed;
      remDmg -= absorbed;
    }
    battle.boss.hp = Math.max(0, battle.boss.hp - remDmg);
    battle.hitFx = isPerfect ? `CRITIQUE -${totalDealt} !` : isOk ? `-${totalDealt}` : `Éraflé -${totalDealt}`;

    sfx(isPerfect ? 'crit' : isOk ? 'sword' : 'miss');

    if (battle.boss.hp <= 0) {
      return handleVictory();
    }

    // Rage du Boss sous 35 % de PV
    if (!battle.boss.enraged && battle.boss.hp <= battle.boss.maxHp * 0.35) {
      battle.boss.enraged = true;
    }

    // Riposte du Boss
    const intent = battle.boss.intent;
    if (intent.shield) battle.boss.shield += intent.shield;
    let incoming = intent.val;
    if (intent.kind === 'heavy' && battle.you.shield > 0) {
      // Le Coup Brise-Garde ignore 30 % de l'armure !
      const direct = Math.round(incoming * 0.3);
      const rest = incoming - direct;
      const blk = Math.min(battle.you.shield, rest);
      battle.you.shield -= blk;
      incoming = direct + (rest - blk);
    } else if (battle.you.shield > 0) {
      const blk = Math.min(battle.you.shield, incoming);
      battle.you.shield -= blk;
      incoming -= blk;
    }
    battle.you.hp = Math.max(0, battle.you.hp - incoming);
    if (intent.kind === 'drain' && incoming > 0) {
      battle.boss.hp = Math.min(battle.boss.maxHp, battle.boss.hp + Math.round(incoming * 0.45));
    }

    if (battle.you.hp <= 0 && !battle.you.revived && store.relicRank('rebirth') > 0) {
      battle.you.revived = true;
      battle.you.hp = Math.round(battle.you.maxHp * (0.25 * store.relicRank('rebirth')));
      sfx('relic');
      notify(`🔥 Plume de Vie : survie in extremis avec ${battle.you.hp} PV !`);
    }

    if (battle.you.hp <= 0) {
      battle.phase = 'defeat';
      battle.log = 'Défaite ! Adapte tes Runes (Garde 🛡️ face aux coups lourds) et vise le cœur Overdrive.';
      sfx('lose');
      render();
      return;
    }

    battle.turn++;
    battle.phase = 'plan';
    battle.dice = [rand(4), rand(4), rand(4)];
    battle.locked = [false, false, false];
    battle.rerolls = battle.maxRerolls;
    battle.boss.intent = nextBossIntent(battle.turn, battle.boss, battle.boss.enraged);
    const qualTxt = isPerfect ? '💥 IMPACT PARFAIT ! ' : (!isOk ? '⚠️ Timing raté (×0,6) · ' : '');
    battle.log = `${qualTxt}Tu infliges ${totalDealt} dég. · Le Boss riposte pour -${incoming} PV${battle.boss.enraged ? ' (ENRAGÉ !)' : ''}.`;
    render();
  }

  function handleVictory() {
    battle.phase = 'victory';
    const mult = 1 + 0.1 * store.relicRank('lootMult');
    // Anti-Farm strict : un Boss déjà battu ne donne que 15 % d'entraînement (max 350 jetons) et 0 éclat !
    if (battle.isReplay) {
      battle.finalChest = Math.min(350, Math.max(20, Math.round(battle.boss.chest * 0.15)));
      battle.shardGain = 0;
    } else {
      battle.finalChest = Math.round((battle.boss.chest + battle.lootBonus) * mult);
      battle.shardGain = (selectedStage % 5 === 0) ? 3 : 2;
    }
    sfx('win');
    render();
  }

  function claimVictory(tryDouble = false) {
    if (!battle || battle.phase !== 'victory') return;
    let chest = battle.finalChest;
    let msg = '';

    // Le Quitte ou Double est un VRAI 50/50 risqué (uniquement sur 1re victoire) : si tu perds, tu perds 80 % du coffre !
    if (tryDouble && !battle.isReplay) {
      const wonDouble = rand(100) < 50;
      if (wonDouble) {
        chest = chest * 2;
        msg = `🎲 Quitte ou Double GAGNÉ : +${fmt(chest)} jetons !`;
        store.unlockAchievement('rpg_double');
        sfx('bigwin');
      } else {
        chest = Math.round(chest * 0.2);
        msg = `🎲 Quitte ou Double PERDU… Il ne reste que +${fmt(chest)} jetons.`;
        sfx('lose');
      }
    } else {
      msg = `Prime de victoire encaissée : +${fmt(chest)} jetons`;
      sfx('cashout');
    }

    data.balance += chest;
    hero.stars += battle.shardGain;
    if (selectedStage > hero.cleared) {
      hero.cleared = selectedStage;
    }

    const gl = globalStage(selectedStage);
    if (gl >= 1) store.unlockAchievement('boss_1');
    if (gl >= 5) store.unlockAchievement('boss_5');
    if (gl >= 10) store.unlockAchievement('boss_10');
    if (gl >= 15) store.unlockAchievement('boss_15');
    if (gl >= 20) store.unlockAchievement('boss_20');

    store.progressQuest('boss', 1);
    store.addXp(battle.isReplay ? 10 : 30 + gl * 10);
    save();
    notify(battle.shardGain ? `${msg} (+${battle.shardGain} ${fire ? '✧ Braises' : '✦ Cristaux'})` : msg);
    onUpdate();

    if (chest >= 10000) {
      celebrateWin({
        amount: chest,
        mult: 15,
        title: `GARDIEN VAINCU`,
        subtitle: battle.boss.name,
        sfx
      });
    }

    battle = null;
    render();
  }

  function buyEvolution() {
    if (hero.cleared < hero.level) return notify('Bats d’abord le Gardien de ton palier actuel !');
    if (hero.level === 10 && !fire) {
      location.hash = 'phenix';
      return;
    }
    if (hero.level >= 10) return;
    const c = upgradeCost();
    if (data.balance < c) return notify(`Il te faut ${fmt(c)} jetons (gagne-les sur les tables du Royal Gold !).`);
    data.balance -= c;
    hero.level++;
    selectedStage = hero.level;
    save();
    sfx('up');
    notify(`Niveau ${globalStage(hero.level)} débloqué !`);
    onUpdate();
    render();
  }

  function buyRelic(relicId) {
    const def = RELICS.find(r => r.id === relicId);
    if (!def) return;
    const curRank = store.relicRank(relicId);
    if (curRank >= def.max) return;
    const cost = def.baseCost + curRank * 2;
    const walletHero = def.curr === 'embers' ? data.phoenix : data.hero;
    if (walletHero.stars < cost) {
      return notify(`Il te faut ${cost} ${def.curr === 'embers' ? '✧ Braises (Kaël)' : '✦ Cristaux (Chap. I)'} — bats de nouveaux Boss !`);
    }
    walletHero.stars -= cost;
    data.relics[relicId] = curRank + 1;
    save();
    sfx('relic');
    store.unlockAchievement('relic_1');
    const totalRanks = Object.values(data.relics).reduce((a, b) => a + b, 0);
    if (totalRanks >= 5) store.unlockAchievement('relic_5');
    notify(`Relique améliorée : ${def.name} (${curRank + 1}/${def.max})`);
    onUpdate();
    render();
  }

  function chaptersNavHTML() {
    return `
      <div class="chapters" aria-label="Chapitres">
        <a href="#aventure" aria-current="${fire ? 'false' : 'page'}">
          <b>I</b><span>Chapitre I · Tour Astrale<small>Niv. 1–10 · ✦ ${data.hero.stars} cristaux</small></span>
        </a>
        <a href="#phenix" aria-current="${fire ? 'page' : 'false'}">
          <b>II</b><span>Chapitre II · Kaël & le Phénix<small>Niv. 11–20 · ✧ ${data.phoenix.stars} braises</small></span>
        </a>
      </div>
      <div class="rpgSubTabs">
        <button data-rpgtab="battle" class="${tab === 'battle' ? 'on' : ''}">⚔️ Duels de Gardiens</button>
        <button data-rpgtab="relics" class="${tab === 'relics' ? 'on' : ''}">🔮 Reliques (${Object.values(data.relics).reduce((a, b) => a + b, 0)})</button>
        <button data-rpgtab="gallery" class="${tab === 'gallery' ? 'on' : ''}">👑 Formes & Histoire</button>
      </div>
    `;
  }

  function portraitHTML(rIdx, preview = false) {
    const shownLevel = preview ? (fire ? 10 : 0) + MILESTONES[rIdx] : globalStage(hero.level);
    const art = fire
      ? phoenixSprite(rIdx, `Kaël, ${story.ranks[rIdx]}`)
      : `<img src="/nova/heros/${rIdx + 1}.png" alt="${story.ranks[rIdx]}">`;
    return `
      <aside class="portrait">
        ${art}
        <div class="heroname">
          <small>${fire ? 'KAËL · ' : 'HÉROS · '}PALIER ${shownLevel} / ${fire ? 20 : 10}</small>
          <h2>${story.ranks[rIdx]}</h2>
          <div class="heroStatsMini">
            <span>❤️ ${heroMaxHp()} PV</span>
            <span>⚔️ ${heroBasePow()} Attaque</span>
            <span>${fire ? `✧ ${data.phoenix.stars}` : `✦ ${data.hero.stars}`}</span>
          </div>
          <div class="steps">${Array.from({ length: 10 }, (_, i) => `<i class="${hero.level > i ? 'lit' : ''}"></i>`).join('')}</div>
        </div>
      </aside>
    `;
  }

  function render() {
    root.classList.toggle('fire', fire);

    if (tab === 'gallery' || (fire && !unlockedPhoenix && tab === 'battle')) {
      root.innerHTML = chaptersNavHTML() + portraitHTML(galleryIdx, true) + `
        <section class="quest gallery">
          <small>${fire ? 'CHAPITRE II · KAËL, FILS DES CENDRES' : 'CHAPITRE I · LES GARDIENS DU ROYAL GOLD'}</small>
          <h2>${story.ranks[galleryIdx]}</h2>
          <p>${fire
            ? 'Dans les forges secrètes sous le Royal Gold, Kaël affronte les dix Maîtres du Volcan pour sceller les Reliques de Cendres.'
            : 'Finance ton ascension grâce à tes gains au Casino, bats chaque Gardien une première fois pour obtenir ses Cristaux, et forge des Reliques permanentes.'}</p>
          <div class="forms">
            ${MILESTONES.map((n, i) => `
              <button data-form="${i}" aria-pressed="${galleryIdx === i}" title="${story.ranks[i]}">
                ${fire ? phoenixSprite(i, story.ranks[i]) : `<img src="/nova/heros/${i + 1}.png" alt="${story.ranks[i]}" class="thumbHero">`}
                <b>Niv. ${(fire ? 10 : 0) + n}</b>
              </button>`).join('')}
          </div>
          <div class="unlock">${fire && !unlockedPhoenix
            ? '🔒 Bats l’Archonte du Niveau 10 au Chapitre I pour débloquer Kaël.'
            : 'Chaque évolution renforce ton héros et débloque des cosmétiques exclusifs dans la Boutique 3D.'}</div>
          <button class="primary" id="rpgResumeBtn">${fire && !unlockedPhoenix ? 'Revenir au Chapitre I →' : 'Aller aux Duels ⚔️'}</button>
        </section>
      `;
      bindCommonTabs();
      root.querySelectorAll('[data-form]').forEach(b => {
        b.onclick = () => { galleryIdx = +b.dataset.form; sfx('chip'); render(); };
      });
      root.querySelector('#rpgResumeBtn').onclick = () => {
        if (fire && !unlockedPhoenix) location.hash = 'aventure';
        else { tab = 'battle'; render(); }
      };
      return;
    }

    if (tab === 'relics') {
      root.innerHTML = chaptersNavHTML() + portraitHTML(rankIdx()) + `
        <section class="quest relicsPane">
          <div class="relicHead">
            <div>
              <small>BONUS PERMANENTS CASINO & COMBAT</small>
              <h2>Sanctuaire des Reliques</h2>
            </div>
            <div class="shardWallet">
              <span class="swAstral">✦ <b>${data.hero.stars}</b> Cristaux</span>
              <span class="swFire">✧ <b>${data.phoenix.stars}</b> Braises</span>
            </div>
          </div>
          <div class="relicGrid">
            ${RELICS.map(r => {
              const rk = store.relicRank(r.id);
              const maxed = rk >= r.max;
              const cost = r.baseCost + rk * 2;
              const isEmber = r.curr === 'embers';
              const avail = isEmber ? data.phoenix.stars : data.hero.stars;
              return `
                <div class="relicCard ${isEmber ? 'emberRelic' : ''} ${rk > 0 ? 'owned' : ''}">
                  <div class="rcTop">
                    <strong>${r.name}</strong>
                    <span class="rcRank">${rk}/${r.max}</span>
                  </div>
                  <p>${r.desc}</p>
                  <button data-buyrelic="${r.id}" class="qBtn ${!maxed && avail >= cost ? 'gold' : ''}" ${maxed ? 'disabled' : ''}>
                    ${maxed ? '✓ Max' : `Forger · ${cost} ${isEmber ? '✧' : '✦'}`}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
      bindCommonTabs();
      root.querySelectorAll('[data-buyrelic]').forEach(b => {
        b.onclick = () => buyRelic(b.dataset.buyrelic);
      });
      return;
    }

    const bPreview = story.bosses[selectedStage - 1];
    const stageCleared = hero.cleared >= selectedStage;
    const canEvolve = hero.cleared >= hero.level;

    if (!battle) {
      const mult = 1 + 0.1 * store.relicRank('lootMult');
      const rewardPreview = stageCleared
        ? Math.min(350, Math.max(20, Math.round(bPreview.chest * 0.15)))
        : Math.round(bPreview.chest * mult);
      const isFinal10 = hero.level === 10;

      root.innerHTML = chaptersNavHTML() + portraitHTML(rankIdx()) + `
        <section class="quest battleLobby">
          <div class="stageSelector">
            <small>PALIERS DÉBLOQUÉS :</small>
            <div class="stagePills">
              ${Array.from({ length: 10 }, (_, i) => {
                const st = i + 1;
                const locked = st > hero.level;
                const done = hero.cleared >= st;
                return `<button data-pickstage="${st}" class="${selectedStage === st ? 'on' : ''} ${done ? 'done' : ''}" ${locked ? 'disabled' : ''}>${globalStage(st)}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="bossDossier">
            <div class="bossCrest">${bPreview.icon}</div>
            <small>GARDIEN NIVEAU ${globalStage(selectedStage)} ${stageCleared ? '· ✓ DÉJÀ VAINCU (ENTRAÎNEMENT)' : '· 1re VICTOIRE DISPONIBLE'}</small>
            <h2>${bPreview.name}</h2>
            <p class="bossQuote">${bPreview.quote}</p>
            <div class="bossMetrics">
              <div><small>PV du Boss</small><strong>❤️ ${fmt(bPreview.hp)}</strong></div>
              <div><small>Attaque</small><strong>⚔️ ${bPreview.atk}</strong></div>
              <div><small>${stageCleared ? 'Prime Entraînement' : 'Coffre 1re Victoire'}</small><strong class="goldTxt">🪙 +${fmt(rewardPreview)}</strong></div>
              <div><small>Éclats Reliques</small><strong>${stageCleared ? '0 (déjà pris)' : `+${selectedStage % 5 === 0 ? 3 : 2} ${fire ? '✧' : '✦'}`}</strong></div>
            </div>
          </div>

          <div class="questbuttons">
            <button class="primary" id="startDuelBtn">⚔️ Affronter ${bPreview.name}</button>
            ${!(isFinal10 && fire) ? `
              <button id="evolveHeroBtn" class="${canEvolve ? 'evolveReady' : ''}" ${canEvolve ? '' : 'disabled'}>
                ${isFinal10 && !fire ? '🔥 Passer à Kaël (Chapitre II) →' : `⬆️ Débloquer Niv. ${globalStage(hero.level) + 1} (${fmt(upgradeCost())} 🪙)`}
              </button>` : ''}
          </div>
          <small class="questnote">Comment jouer : 1) Clique sur les Runes à garder pour former une Paire ou Trinité · 2) Clique sur Frapper puis stoppe le curseur dans l’or !</small>
        </section>
      `;
      bindCommonTabs();
      root.querySelectorAll('[data-pickstage]').forEach(b => {
        b.onclick = () => { selectedStage = +b.dataset.pickstage; sfx('chip'); render(); };
      });
      root.querySelector('#startDuelBtn').onclick = () => startBattle(selectedStage);
      const evBtn = root.querySelector('#evolveHeroBtn');
      if (evBtn) evBtn.onclick = buyEvolution;
      return;
    }

    const b = battle.boss, y = battle.you;
    const syn = evalDiceSynergy(battle.dice);
    const bossPct = Math.max(0, Math.round((b.hp / b.maxHp) * 100));
    const youPct = Math.max(0, Math.round((y.hp / y.maxHp) * 100));

    root.innerHTML = chaptersNavHTML() + portraitHTML(rankIdx()) + `
      <section class="quest combatArena">
        <div class="combatHud">
          <div class="fighterBox youBox">
            <div class="fbTop"><strong>Vous</strong><span>${y.shield ? `🛡️ ${y.shield} · ` : ''}⚡ ${y.energy}/5</span></div>
            <div class="hpBar"><i style="width:${youPct}%"></i><span>${y.hp} / ${y.maxHp} PV</span></div>
          </div>
          <div class="bossAvatarMid ${battle.hitFx ? 'hitShake' : ''}">
            <span>${b.icon}</span>
            ${battle.hitFx ? `<em>${battle.hitFx}</em>` : `<small>T${battle.turn}</small>`}
          </div>
          <div class="fighterBox bossBox">
            <div class="fbTop"><strong>${b.name}${b.enraged ? ' 🔥' : ''}</strong><span>${b.shield ? `🛡️ ${b.shield} ` : ''}${b.dot ? `🔥 ${b.dot}/t` : ''}</span></div>
            <div class="hpBar enemy"><i style="width:${bossPct}%"></i><span>${b.hp} / ${b.maxHp} PV</span></div>
            <small class="intentTag">Prochain coup : ${b.intent.label}</small>
          </div>
        </div>

        <div class="combatLog">${battle.log}</div>

        ${battle.phase === 'victory' ? `
          <div class="victoryBox">
            <small>${battle.isReplay ? 'ENTRAÎNEMENT TERMINÉ' : `1re VICTOIRE AU NIVEAU ${globalStage(battle.stage)} !`}</small>
            <h3>Gain : <span class="goldTxt">+${fmt(battle.finalChest)} jetons</span>${battle.shardGain ? ` & +${battle.shardGain} ${fire ? '✧ Braises' : '✦ Cristaux'}` : ''}</h3>
            ${!battle.isReplay ? `<p>Tu peux encaisser ce coffre sûr, ou tenter un vrai <b>Quitte ou Double 50/50</b> (double à +${fmt(battle.finalChest * 2)}, ou chute à +${fmt(Math.round(battle.finalChest * 0.2))} si perdu).</p>` : ''}
            <div class="questbuttons">
              <button class="primary" id="claimSafeBtn">🪙 Encaisser +${fmt(battle.finalChest)}</button>
              ${!battle.isReplay ? `<button class="gambleChestBtn" id="claimDoubleBtn">🎲 Risquer le Quitte ou Double (50 %)</button>` : ''}
            </div>
          </div>
        ` : battle.phase === 'defeat' ? `
          <div class="victoryBox defeat">
            <h3>Défaite au combat</h3>
            <p>Conseil : garde des Runes <b>🛡️ Garde</b> quand le Boss prépare un Coup Brise-Garde, et ne rate pas la barre dorée !</p>
            <div class="questbuttons">
              <button class="primary" id="retryDuelBtn">⚔️ Réessayer</button>
              <button id="backLobbyBtn">Retour</button>
            </div>
          </div>
        ` : `
          <div class="runeForge">
            <div class="synergyHeader">
              <span>${syn.label}</span>
              ${battle.lootBonus > 0 ? `<b class="goldTxt">🪙 +${fmt(battle.lootBonus)} bonus</b>` : ''}
            </div>
            <div class="diceRow">
              ${battle.dice.map((d, idx) => {
                const r = RUNES[d];
                const lck = battle.locked[idx];
                return `
                  <button class="runeDie ${lck ? 'locked' : ''}" data-lockdie="${idx}" style="--rc:${r.color}" ${battle.phase !== 'plan' ? 'disabled' : ''}>
                    <span class="rIcon">${r.icon}</span>
                    <b>${r.name}</b>
                    <small>${lck ? '🔒 Verrouillée' : r.desc}</small>
                  </button>`;
              }).join('')}
            </div>

            ${battle.phase === 'overdrive' ? `
              <div class="overdriveWrap">
                <small>⚡ STOPPE LE TRAIT DANS L’OR (ESPACE OU CLIC) — ATTENTION : HORS ZONE = DÉGÂTS RÉDUITS !</small>
                <div class="meter odMeter">
                  <div class="zone" style="left:${battle.zoneCenter - battle.zoneHalf}%;width:${battle.zoneHalf * 2}%"></div>
                  <i id="odNeedle" style="left:${battle.aim}%"></i>
                </div>
                <button class="primary" id="impactNowBtn">💥 FRAPPER MAINTENANT !</button>
              </div>
            ` : `
              <div class="skillRow">
                <button id="rerollBtn" class="qBtn" ${battle.rerolls <= 0 ? 'disabled' : ''}>🎲 Relancer non-gardées (${battle.rerolls})</button>
                <button id="skillHealBtn" class="qBtn" ${y.energy < 2 ? 'disabled' : ''}>🛡️ Bastion (2⚡)</button>
                <button id="skillUltBtn" class="qBtn gold" ${y.energy < 3 ? 'disabled' : ''}>${fire ? '🔥 Nova Phénix (3⚡)' : '✦ Supernova (3⚡)'}</button>
              </div>
              <div class="questbuttons">
                <button class="primary" id="strikeBtn">⚔️ Lancer l’Attaque (Espace)</button>
                <button id="fleeBtn" class="fleeBtn">Quitter</button>
              </div>
            `}
          </div>
        `}
      </section>
    `;

    bindCommonTabs();

    if (battle.phase === 'victory') {
      root.querySelector('#claimSafeBtn').onclick = () => claimVictory(false);
      const dbl = root.querySelector('#claimDoubleBtn');
      if (dbl) dbl.onclick = () => claimVictory(true);
      return;
    }
    if (battle.phase === 'defeat') {
      root.querySelector('#retryDuelBtn').onclick = () => startBattle(selectedStage);
      root.querySelector('#backLobbyBtn').onclick = () => { battle = null; render(); };
      return;
    }
    if (battle.phase === 'overdrive') {
      root.querySelector('#impactNowBtn').onclick = resolveOverdriveStrike;
      return;
    }

    root.querySelectorAll('[data-lockdie]').forEach(b => {
      b.onclick = () => {
        const idx = +b.dataset.lockdie;
        battle.locked[idx] = !battle.locked[idx];
        sfx('chip');
        render();
      };
    });
    root.querySelector('#rerollBtn').onclick = rerollDice;
    root.querySelector('#skillHealBtn').onclick = () => castSkill('heal');
    root.querySelector('#skillUltBtn').onclick = () => castSkill('ult');
    root.querySelector('#strikeBtn').onclick = launchOverdrive;
    root.querySelector('#fleeBtn').onclick = () => { battle = null; sfx('unbet'); render(); };
  }

  function bindCommonTabs() {
    root.querySelectorAll('[data-rpgtab]').forEach(b => {
      b.onclick = () => {
        cancelAnimationFrame(overdriveAnim);
        tab = b.dataset.rpgtab;
        sfx('chip');
        render();
      };
    });
  }

  function onKey(e) {
    if (e.code !== 'Space' || document.querySelector('dialog[open]')) return;
    if (!battle) return;
    if (battle.phase === 'overdrive') {
      e.preventDefault();
      if (!e.repeat) resolveOverdriveStrike();
    } else if (battle.phase === 'plan' && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      if (!e.repeat) launchOverdrive();
    }
  }

  render();
  document.addEventListener('keydown', onKey);
  return () => {
    cancelAnimationFrame(overdriveAnim);
    document.removeEventListener('keydown', onKey);
    sfx('mood', 'lounge');
  };
}
