// NOVA EMPIRE — Campagne RPG Roguelite "CHRONIQUES DE L'ÉCLIPSE & LE SERMENT DU PHÉNIX"
// 20 Boss Scénarisés, Dés/Runes Tactiques Verrouillables, Frappe Overdrive Critique, Sorts Ultimes, Quitte-ou-Double & Sanctuaire des 18 Reliques Casino
import { RELICS, fmt, fmtShort } from './state.js';
import { celebrateWin } from './chips3d.js';

const MILESTONES = [1, 2, 4, 6, 8, 10];

const ASTRAL_STORY = {
  ranks: ['Vagabond Stellaire', 'Éclaireur des Brumes', 'Mercenaire d’Argent', 'Paladin Runique', 'Seigneur Draconique', 'Parangon Astral'],
  bosses: [
    { name: 'Rôdeur de la Clairière',   hp: 95,  atk: 14, chest: 800,    quote: '« Tes jetons brillent dans l’ombre, voyageur… »' },
    { name: 'Passeur du Gué Oublié',    hp: 135, atk: 18, chest: 1600,   quote: '« Nul ne franchit l’eau noire sans payer le tribut. »' },
    { name: 'Oracle des Deux Lunes',    hp: 180, atk: 22, chest: 3000,   quote: '« J’ai déjà lu ta défaite dans les cartes. »' },
    { name: 'Sentinelle du Col de Verre',hp:235, atk: 26, chest: 5500,   quote: '« Mon armure reflète mille faillites. »' },
    { name: 'Roi de la Cité Enfouie',   hp: 300, atk: 31, chest: 10000,  quote: '« Toute fortune finit ensevelie sous mes dalles ! »' },
    { name: 'Chœur des Pierres',        hp: 375, atk: 36, chest: 18000,  quote: '« Entends-tu le glas de ta chance ? »' },
    { name: 'Spectre du Pic des Brumes',hp: 460, atk: 42, chest: 30000,  quote: '« Même l’or gèle à cette altitude. »' },
    { name: 'Wyverne au Cœur d’Or',     hp: 570, atk: 49, chest: 50000,  quote: '« Je dors sur un million de jetons volés ! »' },
    { name: 'Gardien de la Porte Solaire',hp:700,atk: 56, chest: 85000,  quote: '« Seul un Parangon peut rallumer la Roue Céleste. »' },
    { name: 'Archonte du Dernier Astre',hp: 880, atk: 65, chest: 150000, quote: '« L’Éclipse est éternelle. Joue ton âme ! »' }
  ]
};

const PHOENIX_STORY = {
  ranks: ['Porte-Braise', 'Invocateur Ardent', 'Alchimiste du Volcan', 'Mage des Flammes', 'Seigneur des Cendres', 'Avatar du Phénix'],
  bosses: [
    { name: 'Golem de la Première Étincelle', hp: 1050, atk: 74,  chest: 220000,  quote: '« La cendre ne brûle plus, petit héritier… »' },
    { name: 'Marteleur des Forges Oubliées',  hp: 1280, atk: 84,  chest: 320000,  quote: '« Je fonds les couronnes des flambeurs ! »' },
    { name: 'Hydre de la Rivière de Lave',    hp: 1550, atk: 95,  chest: 460000,  quote: '« Trois têtes, trois mises mortelles. »' },
    { name: 'Liche du Grimoire Ardent',       hp: 1880, atk: 108, chest: 650000,  quote: '« Ton serment est écrit dans la suie. »' },
    { name: 'Bourreau du Cercle de Suie',     hp: 2250, atk: 122, chest: 900000,  quote: '« Rien ne va plus dans l’arène de basalte ! »' },
    { name: 'Dame de la Pluie de Braises',    hp: 2700, atk: 138, chest: 1250000, quote: '« Danse sous mes météores d’or en fusion. »' },
    { name: 'Titan de la Nuit du Volcan',     hp: 3250, atk: 156, chest: 1750000, quote: '« La montagne entière mise contre toi ! »' },
    { name: 'Séraphin à la Plume de Feu',     hp: 3900, atk: 176, chest: 2400000, quote: '« Es-tu digne des ailes immortelles ? »' },
    { name: 'Régent du Soleil Écarlate',      hp: 4700, atk: 198, chest: 3400000, quote: '« Un seul trône survivra à l’embrasement. »' },
    { name: 'Empereur Solarius de l’Éclipse', hp: 5800, atk: 225, chest: 5000000, quote: '« Je suis la Banque Suprême. Viens tout prendre ! »' }
  ]
};

const RUNES = [
  { id: 'sword',  icon: '⚔️', name: 'Lame',    color: '#ff6b7a', desc: 'Dégâts directs & brise-garde' },
  { id: 'shield', icon: '🛡️', name: 'Égide',   color: '#6ec6ff', desc: 'Bouclier + régénération' },
  { id: 'magic',  icon: '🔥', name: 'Arcane',  color: '#ffb347', desc: '+1 Énergie & Brûlure/Éclat' },
  { id: 'crown',  icon: '👑', name: 'Fortune', color: '#ffe074', desc: 'Frappe dorée + Pillage de Jetons' }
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

  let tab = (fire && !unlockedPhoenix) ? 'gallery' : 'battle'; // 'battle' | 'relics' | 'gallery'
  let galleryIdx = Math.max(0, MILESTONES.findLastIndex(n => hero.level >= n));
  let selectedStage = hero.level; // 1..10 dans le chapitre actif

  // État d'un duel de Boss en cours
  let battle = null;
  let overdriveAnim = null;

  sfx('mood', 'boss');

  const globalStage = (st = selectedStage) => st + (fire ? 10 : 0);
  const rankIdx = () => Math.max(0, MILESTONES.findLastIndex(n => hero.level >= n));
  const upgradeCost = () => {
    const gl = hero.level + (fire ? 10 : 0);
    return Math.round(350 * Math.pow(gl, 1.85));
  };

  function heroMaxHp() {
    const gl = hero.level + (fire ? 10 : 0);
    return 110 + gl * 28 + store.relicRank('heroHp') * 35;
  }

  function heroBasePow() {
    const gl = hero.level + (fire ? 10 : 0);
    return Math.round((16 + gl * 7.5) * (1 + 0.18 * store.relicRank('fireDmg')));
  }

  function startBattle(stage = selectedStage) {
    selectedStage = Math.max(1, Math.min(hero.level, stage));
    const bDef = story.bosses[selectedStage - 1];
    const maxHp = heroMaxHp();
    const initShield = store.relicRank('heroHp') * 4;
    const maxRerolls = 1 + store.relicRank('heroReroll');

    battle = {
      stage: selectedStage,
      boss: { ...bDef, maxHp: bDef.hp, hp: bDef.hp, shield: 0, dot: 0, intent: nextBossIntent(0, bDef) },
      you: { maxHp, hp: maxHp, shield: initShield, energy: 1, revived: false },
      dice: [rand(4), rand(4), rand(4)],
      locked: [false, false, false],
      rerolls: maxRerolls,
      maxRerolls,
      lootBonus: 0,
      turn: 1,
      phase: 'plan', // 'plan' | 'overdrive' | 'victory' | 'defeat'
      aim: 15,
      aimStart: 0,
      log: bDef.quote
    };
    sfx('dice');
    render();
  }

  function nextBossIntent(turn, bDef) {
    const roll = (turn + rand(3)) % 4;
    if (roll === 0) return { kind: 'strike', val: bDef.atk, label: `⚔️ Attaque (${bDef.atk} dég.)` };
    if (roll === 1) return { kind: 'heavy', val: Math.round(bDef.atk * 1.38), label: `💥 Frappe Lourde (${Math.round(bDef.atk * 1.38)} dég.)` };
    if (roll === 2) return { kind: 'guard', val: Math.round(bDef.atk * 0.8), shield: Math.round(bDef.maxHp * 0.11), label: `🛡️ Garde + Frappe (${Math.round(bDef.atk * 0.8)} dég.)` };
    return { kind: 'drain', val: Math.round(bDef.atk * 0.95), label: `🩸 Drain d’Ombre (${Math.round(bDef.atk * 0.95)} dég.)` };
  }

  function evalDiceSynergy(dice) {
    const [a, b, c] = dice;
    if (a === b && b === c) return { mult: 2.25, label: `TRINITÉ ${RUNES[a].name.toUpperCase()} ×2,25 !`, bonusEnergy: 1 };
    if (a !== b && b !== c && a !== c) return { mult: 1.65, label: 'TRIADE ÉLÉMENTAIRE ×1,65 !', bonusEnergy: 0 };
    if (a === b || b === c || a === c) return { mult: 1.35, label: 'PAIRE RUNIQUE ×1,35', bonusEnergy: 0 };
    return { mult: 1.0, label: 'Salve Standard ×1,0', bonusEnergy: 0 };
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
      if (battle.you.energy < 3) return notify('Il faut 3 points d’Énergie pour déclencher ton Sort Ultime.');
      battle.you.energy -= 3;
      const dmg = Math.round(pow * 3.1);
      battle.boss.shield = 0;
      battle.boss.hp = Math.max(0, battle.boss.hp - dmg);
      battle.boss.dot += Math.round(pow * 0.55);
      battle.log = fire ? `🔥 NOVA DU PHÉNIX ! Bouclier brisé et -${dmg} PV + Brûlure !` : `✦ SUPERNOVA ASTRALE ! Bouclier pulvérisé et -${dmg} PV !`;
      sfx('crit');
      if (battle.boss.hp <= 0) return handleVictory();
      render();
    } else if (kind === 'heal') {
      if (battle.you.energy < 2) return notify('Il faut 2 points d’Énergie pour Canaliser la Garde.');
      battle.you.energy -= 2;
      const heal = Math.round(battle.you.maxHp * 0.28);
      const sh = Math.round(pow * 1.15);
      battle.you.hp = Math.min(battle.you.maxHp, battle.you.hp + heal);
      battle.you.shield += sh;
      battle.log = `🛡️ Bénédiction Runique : +${heal} PV et +${sh} Bouclier !`;
      sfx('shield');
      render();
    }
  }

  function launchOverdrive() {
    if (!battle || battle.phase !== 'plan') return;
    battle.phase = 'overdrive';
    battle.aimStart = performance.now();
    // Largeur de la zone Critique Overdrive élargie par la relique Cœur en Fusion
    battle.zoneCenter = 36 + rand(30);
    battle.zoneHalf = 11 + store.relicRank('overdrive') * 2.5;
    sfx('chip', 3);
    render();

    const speed = fire ? 920 : 1040;
    function stepAim(now) {
      if (!battle || battle.phase !== 'overdrive') return;
      const cycle = (now - battle.aimStart) / speed;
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
    const isGood = dist <= battle.zoneHalf * 2.1;
    const odMult = isPerfect ? 2.0 : isGood ? 1.3 : 0.95;

    if (isPerfect) store.unlockAchievement('rpg_crit');

    const syn = evalDiceSynergy(battle.dice);
    const pow = heroBasePow();
    const totalMult = syn.mult * odMult;

    let dmg = 0, addShield = 0, addHeal = 0, addDot = 0, addEnergy = syn.bonusEnergy, pillage = 0;
    for (const d of battle.dice) {
      if (d === 0) dmg += pow * 0.92;
      else if (d === 1) { addShield += pow * 0.72; addHeal += pow * 0.22; dmg += pow * 0.25; }
      else if (d === 2) { addEnergy += 1; addDot += pow * 0.42; dmg += pow * 0.55; }
      else if (d === 3) { dmg += pow * 0.65; pillage += Math.round(battle.boss.chest * 0.08); }
    }

    dmg = Math.round(dmg * totalMult);
    addShield = Math.round(addShield * syn.mult);
    addHeal = Math.round(addHeal * syn.mult);
    addDot = Math.round(addDot * syn.mult);
    pillage = Math.round(pillage * totalMult);

    battle.you.shield += addShield;
    battle.you.hp = Math.min(battle.you.maxHp, battle.you.hp + addHeal);
    battle.you.energy = Math.min(5, battle.you.energy + addEnergy);
    battle.boss.dot += addDot;
    battle.lootBonus += pillage;

    // Application des dégâts au bouclier puis aux PV du Boss
    let remDmg = dmg + battle.boss.dot;
    const dotApplied = battle.boss.dot;
    if (battle.boss.shield > 0) {
      const absorbed = Math.min(battle.boss.shield, remDmg);
      battle.boss.shield -= absorbed;
      remDmg -= absorbed;
    }
    battle.boss.hp = Math.max(0, battle.boss.hp - remDmg);

    sfx(isPerfect ? 'crit' : 'sword');

    if (battle.boss.hp <= 0) {
      return handleVictory(isPerfect, dmg + dotApplied);
    }

    // Riposte du Boss
    const intent = battle.boss.intent;
    if (intent.shield) battle.boss.shield += intent.shield;
    let incoming = intent.val;
    if (battle.you.shield > 0) {
      const blk = Math.min(battle.you.shield, incoming);
      battle.you.shield -= blk;
      incoming -= blk;
    }
    battle.you.hp = Math.max(0, battle.you.hp - incoming);
    if (intent.kind === 'drain' && incoming > 0) {
      battle.boss.hp = Math.min(battle.boss.maxHp, battle.boss.hp + Math.round(incoming * 0.5));
    }

    // Serment de Résurrection (Relique de Kaël) !
    if (battle.you.hp <= 0 && !battle.you.revived && store.relicRank('rebirth') > 0) {
      battle.you.revived = true;
      const pct = 0.35 * store.relicRank('rebirth');
      battle.you.hp = Math.round(battle.you.maxHp * Math.min(1, pct));
      const bonusCoins = 1500 * store.relicRank('rebirth');
      battle.lootBonus += bonusCoins;
      sfx('relic');
      notify(`🔥 SERMENT DU PHÉNIX : Résurrection avec ${battle.you.hp} PV (+${fmt(bonusCoins)} jetons) !`);
    }

    if (battle.you.hp <= 0) {
      battle.phase = 'defeat';
      battle.log = 'Tu as vacillé sous l’assaut… Mais l’essai est gratuit : relance le duel ou forge une Relique !';
      sfx('lose');
      render();
      return;
    }

    battle.turn++;
    battle.phase = 'plan';
    battle.dice = [rand(4), rand(4), rand(4)];
    battle.locked = [false, false, false];
    battle.rerolls = battle.maxRerolls;
    battle.boss.intent = nextBossIntent(battle.turn, battle.boss);
    battle.log = `${isPerfect ? '💥 CRITIQUE OVERDRIVE ! ' : ''}-${dmg + dotApplied} PV au Boss${pillage ? ` · +${fmt(pillage)} pillés` : ''} · Riposte subie : -${incoming} PV.`;
    render();
  }

  function computeVictoryChest() {
    const mult = (1 + 0.25 * store.relicRank('lootMult')) * (store.relicRank('avatarAura') ? 1.15 : 1);
    return Math.round((battle.boss.chest + battle.lootBonus) * mult);
  }

  function handleVictory() {
    battle.phase = 'victory';
    battle.finalChest = computeVictoryChest();
    battle.shardGain = (selectedStage >= hero.cleared + 1) ? 3 : 1; // Premier triomphe = +3 Cristaux/Braises, Farm = +1 !
    battle.doubleTried = false;
    sfx('bigwin');
    render();
  }

  function claimVictory(tryDouble = false) {
    if (!battle || battle.phase !== 'victory') return;
    let chest = battle.finalChest;
    let msg = '';

    if (tryDouble && !battle.doubleTried) {
      battle.doubleTried = true;
      // 55 % de chance de DOUBLER le coffre complet, sinon garde 40 % de consolation !
      const wonDouble = rand(100) < 55;
      if (wonDouble) {
        chest = chest * 2;
        msg = `🔥 QUITTE OU DOUBLE RÉUSSI ! Coffre doublé : +${fmt(chest)} jetons !`;
        store.unlockAchievement('rpg_double');
        sfx('jackpot');
      } else {
        chest = Math.round(chest * 0.4);
        msg = `Le sort a résisté… Tu conserves +${fmt(chest)} jetons et tes éclats !`;
        sfx('draw');
      }
    } else {
      msg = `Coffre royal encaissé : +${fmt(chest)} jetons !`;
      sfx('win');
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
    store.addXp(45 + gl * 18);
    save();
    notify(`${msg} (+${battle.shardGain} ${fire ? '✧ Braises' : '✦ Cristaux'})`);
    onUpdate();

    if (chest >= 25000) {
      celebrateWin({
        amount: chest,
        mult: 0,
        title: `BOSS VAINCU : ${battle.boss.name.toUpperCase()}`,
        subtitle: `+${battle.shardGain} ${fire ? 'Braises du Phénix' : 'Cristaux Astraux'}`,
        sfx
      });
    }

    battle = null;
    render();
  }

  function buyEvolution() {
    if (hero.cleared < hero.level) return notify('Triomphe d’abord du Gardien de ton niveau actuel !');
    if (hero.level === 10 && !fire) {
      location.hash = 'phenix';
      return;
    }
    if (hero.level >= 10) return;
    const c = upgradeCost();
    if (data.balance < c) return notify(`Il manque ${fmt(c - data.balance)} jetons pour cette évolution.`);
    data.balance -= c;
    hero.level++;
    selectedStage = hero.level;
    save();
    sfx('up');
    notify(`Évolution atteinte : Niveau ${globalStage(hero.level)} !`);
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
      return notify(`Il te faut ${cost} ${def.curr === 'embers' ? '✧ Braises (Chapitre II)' : '✦ Cristaux (Chapitre I)'}.`);
    }
    walletHero.stars -= cost;
    data.relics[relicId] = curRank + 1;
    save();
    sfx('relic');
    store.unlockAchievement('relic_1');
    const totalRanks = Object.values(data.relics).reduce((a, b) => a + b, 0);
    if (totalRanks >= 5) store.unlockAchievement('relic_5');
    notify(`Relique forgée : ${def.name} (Rang ${curRank + 1}/${def.max}) !`);
    onUpdate();
    render();
  }

  function chaptersNavHTML() {
    return `
      <div class="chapters" aria-label="Chapitres RPG">
        <a href="#aventure" aria-current="${fire ? 'false' : 'page'}">
          <b>I</b><span>Chroniques Astrales<small>Niveaux 1–10 · ✦ ${data.hero.stars} cristaux</small></span>
        </a>
        <a href="#phenix" aria-current="${fire ? 'page' : 'false'}">
          <b>II</b><span>Le Serment du Phénix<small>Kaël · Niveaux 11–20 · ✧ ${data.phoenix.stars} braises</small></span>
        </a>
      </div>
      <div class="rpgSubTabs">
        <button data-rpgtab="battle" class="${tab === 'battle' ? 'on' : ''}">⚔️ Arène des Boss</button>
        <button data-rpgtab="relics" class="${tab === 'relics' ? 'on' : ''}">🔮 Sanctuaire des 18 Reliques</button>
        <button data-rpgtab="gallery" class="${tab === 'gallery' ? 'on' : ''}">👑 Évolutions & Lore</button>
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
          <small>${fire ? 'KAËL · ' : 'ÉLU ASTRAL · '}NIVEAU ${shownLevel} / ${fire ? 20 : 10}</small>
          <h2>${story.ranks[rIdx]}</h2>
          <div class="heroStatsMini">
            <span>❤️ ${heroMaxHp()} PV</span>
            <span>⚔️ ${heroBasePow()} Puissance</span>
            <span>${fire ? `✧ ${data.phoenix.stars} Braises` : `✦ ${data.hero.stars} Cristaux`}</span>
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
          <small>${fire ? 'CHAPITRE II · KAËL, FILS DES CENDRES' : 'CHAPITRE I · LA TOUR DE L’ÉCLIPSE'}</small>
          <h2>${story.ranks[galleryIdx]}</h2>
          <p>${fire
            ? 'Sous le Grand Casino de NOVA brûle la forge du Phénix. Kaël affronte les dix Archontes du Volcan pour débloquer le Cashback Éternel et la Couronne Impériale.'
            : 'Les Dix Seigneurs de l’Éclipse ont gelé la Roue Céleste. Triomphe de leurs gardiens pour amasser d’immenses coffres de jetons et forger des Reliques permanentes pour tout le Casino.'}</p>
          <div class="forms">
            ${MILESTONES.map((n, i) => `
              <button data-form="${i}" aria-pressed="${galleryIdx === i}" title="${story.ranks[i]}">
                ${fire ? phoenixSprite(i, story.ranks[i]) : `<img src="/nova/heros/${i + 1}.png" alt="${story.ranks[i]}" class="thumbHero">`}
                <b>Niv. ${(fire ? 10 : 0) + n}</b>
              </button>`).join('')}
          </div>
          <div class="unlock">${fire && !unlockedPhoenix
            ? '🔒 Triomphe du Niveau 10 (Archonte du Dernier Astre) au Chapitre I pour éveiller gratuitement Kaël !'
            : `✓ Chaque évolution augmente tes PV, ta Puissance de Rune et ouvre des Boss aux coffres jusqu’à ${fire ? '5 000 000' : '150 000'} jetons.`}</div>
          <button class="primary" id="rpgResumeBtn">${fire && !unlockedPhoenix ? 'Aller au Chapitre I →' : 'Retourner à l’Arène des Boss ⚔️'}</button>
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
              <small>SANCTUAIRE PERMANENT CASINO × RPG</small>
              <h2>Forge des 18 Reliques</h2>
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
                    <span class="rcRank">Rang ${rk}/${r.max}</span>
                  </div>
                  <p>${r.desc}</p>
                  <button data-buyrelic="${r.id}" class="qBtn ${!maxed && avail >= cost ? 'gold' : ''}" ${maxed ? 'disabled' : ''}>
                    ${maxed ? '✓ Niveau Max' : `Forger · ${cost} ${isEmber ? '✧ Braises' : '✦ Cristaux'}`}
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

    // Onglet BATTLE (Campagne & Combat Tactique de Boss)
    const bPreview = story.bosses[selectedStage - 1];
    const stageCleared = hero.cleared >= selectedStage;
    const canEvolve = hero.cleared >= hero.level;

    if (!battle) {
      const mult = (1 + 0.25 * store.relicRank('lootMult')) * (store.relicRank('avatarAura') ? 1.15 : 1);
      const chestEst = Math.round(bPreview.chest * mult);
      const isFinal10 = hero.level === 10;

      root.innerHTML = chaptersNavHTML() + portraitHTML(rankIdx()) + `
        <section class="quest battleLobby">
          <div class="stageSelector">
            <small>SÉLECTION DU GARDIEN (NIVEAUX DÉBLOQUÉS) :</small>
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
            <small>BOSS NIVEAU ${globalStage(selectedStage)} ${stageCleared ? '· ✓ VAINCU (REJOUABLE POUR FARMER)' : '· NOUVEAU DÉFI'}</small>
            <h2>${bPreview.name}</h2>
            <p class="bossQuote">${bPreview.quote}</p>
            <div class="bossMetrics">
              <div><small>PV du Boss</small><strong>❤️ ${fmt(bPreview.hp)}</strong></div>
              <div><small>Puissance</small><strong>⚔️ ${bPreview.atk}</strong></div>
              <div><small>Coffre Garanti</small><strong class="goldTxt">🪙 +${fmt(chestEst)}</strong></div>
              <div><small>Butin Arcanique</small><strong>${stageCleared ? '+1' : '+3'} ${fire ? '✧' : '✦'}</strong></div>
            </div>
          </div>

          <div class="questbuttons">
            <button class="primary" id="startDuelBtn">⚔️ Engager le Duel (Gratuit)</button>
            ${!(isFinal10 && fire) ? `
              <button id="evolveHeroBtn" class="${canEvolve ? 'evolveReady' : ''}" ${canEvolve ? '' : 'disabled'}>
                ${isFinal10 && !fire ? '🔥 Jouer avec Kaël (Chapitre II) →' : `⬆️ Évoluer Niv. ${globalStage(hero.level) + 1} · ${fmtShort(upgradeCost())} 🪙`}
              </button>` : ''}
          </div>
          <small class="questnote">Astuce : Verrouille tes Runes pour former une Trinité (×2,25), vise le cœur Overdrive (×2,0) et tente le Quitte ou Double sur le coffre !</small>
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

    // Combat en cours !
    const b = battle.boss, y = battle.you;
    const syn = evalDiceSynergy(battle.dice);
    const bossPct = Math.max(0, Math.round((b.hp / b.maxHp) * 100));
    const youPct = Math.max(0, Math.round((y.hp / y.maxHp) * 100));

    root.innerHTML = chaptersNavHTML() + portraitHTML(rankIdx()) + `
      <section class="quest combatArena">
        <div class="combatHud">
          <div class="fighterBox youBox">
            <div class="fbTop"><strong>Toi</strong><span>${y.shield ? `🛡️ ${y.shield} · ` : ''}⚡ ${y.energy}/5</span></div>
            <div class="hpBar"><i style="width:${youPct}%"></i><span>${y.hp} / ${y.maxHp} PV</span></div>
          </div>
          <div class="vsBadge">T${battle.turn}</div>
          <div class="fighterBox bossBox">
            <div class="fbTop"><strong>${b.name}</strong><span>${b.shield ? `🛡️ ${b.shield} ` : ''}${b.dot ? `🔥 ${b.dot}/t` : ''}</span></div>
            <div class="hpBar enemy"><i style="width:${bossPct}%"></i><span>${b.hp} / ${b.maxHp} PV</span></div>
            <small class="intentTag">Prochain coup : ${b.intent.label}</small>
          </div>
        </div>

        <div class="combatLog">${battle.log}</div>

        ${battle.phase === 'victory' ? `
          <div class="victoryBox">
            <small>TRIOMPHE AU NIVEAU ${globalStage(battle.stage)} !</small>
            <h3>Coffre du Gardien : <span class="goldTxt">+${fmt(battle.finalChest)} jetons</span> & +${battle.shardGain} ${fire ? '✧ Braises' : '✦ Cristaux'}</h3>
            <p>Veux-tu encaisser ce trésor en sécurité ou tenter le <b>Pari du Vainqueur (55 % de chance de DOUBLER à +${fmt(battle.finalChest * 2)} jetons)</b> ?</p>
            <div class="questbuttons">
              <button class="primary" id="claimSafeBtn">🪙 Encaisser +${fmt(battle.finalChest)}</button>
              <button class="gambleChestBtn" id="claimDoubleBtn">🎲 Quitte ou Double (×2 !)</button>
            </div>
          </div>
        ` : battle.phase === 'defeat' ? `
          <div class="victoryBox defeat">
            <h3>Le Gardien a tenu bon…</h3>
            <p>Aucun jeton perdu ! Ajuste ta stratégie ou améliore tes Reliques au Sanctuaire.</p>
            <div class="questbuttons">
              <button class="primary" id="retryDuelBtn">⚔️ Rejouer immédiatement</button>
              <button id="backLobbyBtn">Choisir un autre niveau</button>
            </div>
          </div>
        ` : `
          <div class="runeForge">
            <div class="synergyHeader">
              <span>${syn.label}</span>
              ${battle.lootBonus > 0 ? `<b class="goldTxt">🪙 +${fmt(battle.lootBonus)} pillés</b>` : ''}
            </div>
            <div class="diceRow">
              ${battle.dice.map((d, idx) => {
                const r = RUNES[d];
                const lck = battle.locked[idx];
                return `
                  <button class="runeDie ${lck ? 'locked' : ''}" data-lockdie="${idx}" style="--rc:${r.color}" ${battle.phase !== 'plan' ? 'disabled' : ''}>
                    <span class="rIcon">${r.icon}</span>
                    <b>${r.name}</b>
                    <small>${lck ? '🔒 Gardé' : 'Cliquer p/ garder'}</small>
                  </button>`;
              }).join('')}
            </div>

            ${battle.phase === 'overdrive' ? `
              <div class="overdriveWrap">
                <small>⚡ APPUIE SUR ESPACE OU « IMPACT ! » DANS LE CŒUR DORÉ POUR UN CRITIQUE ×2,0 !</small>
                <div class="meter odMeter">
                  <div class="zone" style="left:${battle.zoneCenter - battle.zoneHalf}%;width:${battle.zoneHalf * 2}%"></div>
                  <i id="odNeedle" style="left:${battle.aim}%"></i>
                </div>
                <button class="primary pulseImpact" id="impactNowBtn">💥 IMPACT OVERDRIVE !</button>
              </div>
            ` : `
              <div class="skillRow">
                <button id="rerollBtn" class="qBtn" ${battle.rerolls <= 0 ? 'disabled' : ''}>🎲 Relancer Runes (${battle.rerolls})</button>
                <button id="skillHealBtn" class="qBtn" ${y.energy < 2 ? 'disabled' : ''}>🛡️ Garde & Soin (2⚡)</button>
                <button id="skillUltBtn" class="qBtn gold" ${y.energy < 3 ? 'disabled' : ''}>${fire ? '🔥 Nova Phénix (3⚡)' : '✦ Supernova (3⚡)'}</button>
              </div>
              <div class="questbuttons">
                <button class="primary" id="strikeBtn">⚔️ Frapper avec ces Runes (Espace)</button>
                <button id="fleeBtn" class="fleeBtn">Retraite</button>
              </div>
            `}
          </div>
        `}
      </section>
    `;

    bindCommonTabs();

    if (battle.phase === 'victory') {
      root.querySelector('#claimSafeBtn').onclick = () => claimVictory(false);
      root.querySelector('#claimDoubleBtn').onclick = () => claimVictory(true);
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
