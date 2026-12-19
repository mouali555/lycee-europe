import { RELICS, fmt } from './state.js?v=rg11';
import { celebrateWin } from './chips3d.js?v=rg11';

const MILESTONES = [1, 2, 4, 6, 8, 10];

const ASTRAL_STORY = {
  ranks: ['Vagabond Stellaire', 'Éclaireur des Brumes', 'Mercenaire d’Argent', 'Paladin Runique', 'Seigneur Draconique', 'Parangon Astral'],
  bosses: [
    { name: 'Rôdeur de la Clairière',     hp: 110,  atk: 17, chest: 120,  quote: '« Tes premiers jetons resteront dans ces bois. »' },
    { name: 'Passeur du Gué Oublié',      hp: 155,  atk: 22, chest: 180,  quote: '« Nul ne franchit l’eau noire sans payer le tribut. »' },
    { name: 'Oracle des Deux Lunes',      hp: 210,  atk: 27, chest: 260,  quote: '« J’ai déjà lu ta défaite dans les cartes. »' },
    { name: 'Sentinelle du Col de Verre', hp: 275,  atk: 33, chest: 360,  quote: '« Mon armure a brisé cent flambeurs imprudents. »' },
    { name: 'Roi de la Cité Enfouie',     hp: 350,  atk: 40, chest: 500,  quote: '« Toute fortune finit sous mes dalles ! »' },
    { name: 'Chœur des Pierres',          hp: 440,  atk: 47, chest: 680,  quote: '« Seule une garde parfaite survivra à notre écho. »' },
    { name: 'Spectre du Pic des Brumes',  hp: 545,  atk: 55, chest: 900,  quote: '« Même l’or gèle à cette altitude. »' },
    { name: 'Wyverne au Cœur d’Or',       hp: 670,  atk: 64, chest: 1200, quote: '« Approche si tu oses défier mes crocs ! »' },
    { name: 'Gardien de la Porte Solaire',hp: 820,  atk: 74, chest: 1550, quote: '« Seul un vrai stratège franchit ce seuil. »' },
    { name: 'Archonte du Dernier Astre',  hp: 1020, atk: 86, chest: 2200, quote: '« Prouve ta valeur ou retourne aux petites tables ! »' }
  ]
};

const PHOENIX_STORY = {
  ranks: ['Porte-Braise', 'Invocateur Ardent', 'Alchimiste du Volcan', 'Mage des Flammes', 'Seigneur des Cendres', 'Avatar du Phénix'],
  bosses: [
    { name: 'Golem de la Première Étincelle', hp: 1220, atk: 98,  chest: 2600,  quote: '« La cendre ne brûle plus, jeune héritier… »' },
    { name: 'Marteleur des Forges',           hp: 1460, atk: 112, chest: 3200,  quote: '« Je broie les boucliers des présomptueux ! »' },
    { name: 'Hydre de la Rivière de Lave',    hp: 1750, atk: 126, chest: 3900,  quote: '« Trois têtes, trois morsures ardentes. »' },
    { name: 'Liche du Grimoire Ardent',       hp: 2080, atk: 142, chest: 4700,  quote: '« Une seule erreur de timing te coûtera cher. »' },
    { name: 'Bourreau du Cercle de Suie',     hp: 2450, atk: 160, chest: 5600,  quote: '« Rien ne va plus dans l’arène de basalte ! »' },
    { name: 'Dame de la Pluie de Braises',    hp: 2880, atk: 178, chest: 6800,  quote: '« Danse sous mes météores en fusion. »' },
    { name: 'Titan de la Nuit du Volcan',     hp: 3380, atk: 198, chest: 8200,  quote: '« La montagne entière pèse sur ta garde ! »' },
    { name: 'Séraphin à la Plume de Feu',     hp: 3950, atk: 220, chest: 10000, quote: '« Es-tu vraiment digne des ailes immortelles ? »' },
    { name: 'Régent du Soleil Écarlate',      hp: 4650, atk: 246, chest: 12000, quote: '« Un seul trône survivra à l’embrasement. »' },
    { name: 'Empereur Solarius',              hp: 5500, atk: 275, chest: 15000, quote: '« Je suis le Maître Suprême du Royal Gold ! »' }
  ]
};

const RUNES = [
  { id: 'sword',  name: 'Lame',    color: '#ff6b7a', desc: 'Attaque' },
  { id: 'shield', name: 'Garde',   color: '#6ec6ff', desc: 'Protection' },
  { id: 'magic',  name: 'Arcane',  color: '#ffb347', desc: '+1 énergie' },
  { id: 'crown',  name: 'Pillage', color: '#ffe074', desc: 'Butin' }
];

const activeDuels = new WeakMap();
const replayReward = chest => Math.min(350, Math.max(20, Math.round(chest * .15)));

export function adventure({ store, root, fire, sfx, notify, onUpdate }) {
  const { data, save, rand } = store;
  const original = data.hero;
  const unlockedPhoenix = original.cleared >= 10;
  const hero = fire ? data.phoenix : original;
  const story = fire ? PHOENIX_STORY : ASTRAL_STORY;

  let tab = (fire && !unlockedPhoenix) ? 'gallery' : 'battle';
  let galleryIdx = Math.max(0, MILESTONES.findLastIndex(n => hero.level >= n));
  let battle = activeDuels.get(hero) || null;
  let selectedStage = battle?.stage || hero.level;
  let overdriveAnim = null;

  sfx('mood', 'boss');

  const globalStage = (st = selectedStage) => st + (fire ? 10 : 0);
  const rankIdx = () => Math.max(0, MILESTONES.findLastIndex(n => hero.level >= n));

  const upgradeCost = () => {
    const gl = hero.level + (fire ? 10 : 0);
    return Math.round(110 * Math.pow(gl, 1.52));
  };

  function heroMaxHp(level = hero.level) {
    const gl = level + (fire ? 10 : 0);
    return 100 + gl * 24 + store.relicRank('heroHp') * 35;
  }

  function heroBasePow(level = hero.level) {
    const gl = level + (fire ? 10 : 0);
    return Math.round((15 + gl * 6.8) * (1 + 0.18 * store.relicRank('fireDmg')));
  }

  function startBattle(stage = selectedStage, pending = null) {
    selectedStage = Math.max(1, Math.min(hero.level, stage));
    const bDef = story.bosses[selectedStage - 1];
    const isReplay = selectedStage <= hero.cleared;
    const maxHp = heroMaxHp();
    const initShield = store.relicRank('heroHp') * 4;
    const maxRerolls = 1;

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
      log: bDef.quote
    };
    if (pending) {
      battle.boss.hp = 0;
      battle.phase = 'victory';
      battle.finalChest = pending.chest;
      battle.shardGain = isReplay ? 0 : (selectedStage % 5 === 0 ? 3 : 2);
    } else {
      sfx('dice');
    }
    render();
  }

  function nextBossIntent(turn, bDef, enraged) {
    const mult = enraged ? 1.25 : 1;
    const atk = Math.round(bDef.atk * mult);
    const roll = (turn + rand(3)) % 4;
    if (roll === 0) return { kind: 'strike', val: atk, label: `Assaut · ${atk} dégâts` };
    if (roll === 1) return { kind: 'heavy', val: Math.round(atk * 1.42), label: `Brise-garde · ${Math.round(atk * 1.42)} dégâts` };
    if (roll === 2) return { kind: 'guard', val: Math.round(atk * 0.82), shield: Math.round((bDef.maxHp ?? bDef.hp) * 0.10), label: `Rempart · ${Math.round(atk * .82)} dégâts` };
    return { kind: 'drain', val: Math.round(atk * 0.96), label: `Drain · ${Math.round(atk * .96)} dégâts` };
  }

  function evalDiceSynergy(dice) {
    const [a, b, c] = dice;
    if (a === b && b === c) return { mult: 1.95, label: 'Brelan ×1,95', bonusEnergy: 1 };
    if (a !== b && b !== c && a !== c) return { mult: 1.45, label: 'Trois runes différentes ×1,45', bonusEnergy: 0 };
    return { mult: 1.22, label: 'Paire ×1,22', bonusEnergy: 0 };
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

      battle.log = `Garde brisée. Le gardien perd ${dmg} PV.`;
      sfx('crit');
      if (battle.boss.hp <= 0) return handleVictory();
      render();
    } else if (kind === 'heal') {
      if (battle.you.energy < 2) return notify('2 points d’Énergie requis.');
      battle.you.energy -= 2;
      const heal = Math.min(battle.you.maxHp - battle.you.hp, Math.round(battle.you.maxHp * 0.24));
      const sh = Math.round(pow * 1.05);
      battle.you.hp = Math.min(battle.you.maxHp, battle.you.hp + heal);
      battle.you.shield += sh;
      battle.log = `Bastion · +${heal} PV et +${sh} en armure.`;
      sfx('shield');
      render();
    }
  }

  function launchOverdrive() {
    if (!battle || battle.phase !== 'plan') return;
    battle.phase = 'overdrive';
    battle.aimStart = null;
    battle.aim = 0;
    battle.zoneCenter = 32 + rand(36);

    battle.zoneHalf = 8.5;
    sfx('chip', 2);
    render();

    const speed = (fire ? 780 : 890) - battle.stage * 18;
    function stepAim(now) {
      if (!battle || battle.phase !== 'overdrive') return;
      battle.aimStart ??= now;
      const cycle = Math.max(0, now - battle.aimStart) / Math.max(540, speed);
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

    const odMult = isPerfect ? 1.75 : isOk ? 1.12 : 0.60;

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
    const initialHp = battle.boss.hp;
    if (battle.boss.shield > 0) {
      const absorbed = Math.min(battle.boss.shield, remDmg);
      battle.boss.shield -= absorbed;
      remDmg -= absorbed;
    }
    battle.boss.hp = Math.max(0, battle.boss.hp - remDmg);
    const totalDealt = initialHp - battle.boss.hp;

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
      battle.you.hp = Math.round(battle.you.maxHp * (0.30 * store.relicRank('rebirth')));
      sfx('relic');
      notify(`Seconde vie · Tu repars avec ${battle.you.hp} PV.`);
    }

    if (battle.you.hp <= 0) {
      battle.phase = 'defeat';
      battle.log = `Tu as perdu ${incoming} PV.`;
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
    const qualTxt = isPerfect ? 'Coup parfait' : isOk ? 'Bien joué' : 'Coup affaibli';
    battle.log = `${qualTxt} · ${totalDealt} dégâts infligés, ${incoming} reçus.`;
    render();
  }

  function handleVictory() {
    battle.phase = 'victory';
    const mult = 1 + 0.15 * store.relicRank('lootMult');

    if (battle.isReplay) {
      battle.finalChest = replayReward(battle.boss.chest);
      battle.shardGain = 0;
    } else {
      battle.finalChest = Math.round((battle.boss.chest + battle.lootBonus) * mult);
      battle.shardGain = (selectedStage % 5 === 0) ? 3 : 2;
    }
    hero.pendingReward = {stage: battle.stage, chest: battle.finalChest};
    save();
    sfx('win');
    render();
  }

  function claimVictory(tryDouble = false) {
    if (!battle || battle.phase !== 'victory') return;
    delete hero.pendingReward;
    battle.phase = 'claimed';
    let chest = battle.finalChest;
    let msg = '';

    if (tryDouble && !battle.isReplay) {
      const wonDouble = rand(100) < 50;
      if (wonDouble) {
        chest = chest * 2;
        msg = `Coffre doublé, +${fmt(chest)} jetons.`;
        sfx('bigwin');
      } else {
        chest = Math.round(chest * 0.2);
        msg = `Coffre réduit, +${fmt(chest)} jetons.`;
        sfx('lose');
      }
    } else {
      msg = `+${fmt(chest)} jetons`;
      sfx('cashout');
    }

    data.balance += chest;
    hero.stars += battle.shardGain;
    if (selectedStage > hero.cleared) {
      hero.cleared = selectedStage;
    }

    const gl = globalStage(selectedStage);
    if (gl >= 10) store.unlockAchievement('boss_10');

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
    if (data.balance < c) return notify(`Il te manque ${fmt(c - data.balance)} jetons pour ce niveau.`);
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
    notify(`${def.name} · Rang ${curRank + 1}/${def.max}`);
    onUpdate();
    render();
  }

  function chaptersNavHTML() {
    return `
      <div class="chapters" aria-label="Chapitres">
        <a href="#aventure" aria-current="${fire ? 'false' : 'page'}">
          <b>I</b><span>Tour astrale<small>Niveaux 1 à 10</small></span>
        </a>
        <a href="#phenix" aria-current="${fire ? 'page' : 'false'}">
          <b>II</b><span>Kaël et le Phénix<small>${unlockedPhoenix ? 'Niveaux 11 à 20' : 'Bats le gardien 10'}</small></span>
        </a>
      </div>
      <div class="rpgSubTabs" role="group" aria-label="Aventure">
        ${[['battle', 'Duels'], ['relics', 'Reliques'], ['gallery', 'Héros']].map(([key, name]) =>
          `<button data-rpgtab="${key}" aria-pressed="${tab === key}" class="${tab === key ? 'on' : ''}" ${key === 'battle' && fire && !unlockedPhoenix ? 'disabled' : ''}>${name}</button>`
        ).join('')}
      </div>`;
  }

  function portrait(index,alt='',thumb=false) {
    const n = index + (fire ? 6 : 0);
    const src = n ? `/nova/hero${n}.webp` : '/nova/aventure.webp';
    return `<img src="${src}" alt="${alt}" ${thumb?'class="thumbHero" loading="lazy"':''}>`;
  }

  function portraitHTML(rIdx, preview = false) {
    const level = preview ? MILESTONES[rIdx] : hero.level;
    const art = portrait(rIdx, story.ranks[rIdx]);
    return `
      <aside class="portrait">
        ${art}
        <div class="heroname">
          <small>${fire ? 'Kaël' : 'Héros'} · Niveau ${globalStage(level)}</small>
          <h2>${story.ranks[rIdx]}</h2>
          <div class="heroStatsMini"><span>${heroMaxHp(level)} PV</span> · <span>${heroBasePow(level)} en attaque</span></div>
        </div>
      </aside>`;
  }

  function gallery() {
    const locked = fire && !unlockedPhoenix;
    root.innerHTML = chaptersNavHTML() + portraitHTML(galleryIdx, true) + `
      <section class="quest gallery">
        <h2>${fire ? 'Kaël, fils des cendres' : 'Les gardiens de la tour'}</h2>
        <p>${fire
          ? 'Dans les forges sous le Royal Gold, Kaël affronte les dix maîtres du volcan pour sceller les reliques de cendres.'
          : 'Ta première victoire contre chaque gardien te rapporte des cristaux. Utilise-les pour forger des reliques et renforcer ton héros.'}</p>
        <div class="forms">
          ${MILESTONES.map((n, i) => `
            <button data-form="${i}" aria-pressed="${galleryIdx === i}" title="${story.ranks[i]}">
              ${portrait(i,story.ranks[i],true)}
              <b>Niv. ${globalStage(n)}</b>
            </button>`).join('')}
        </div>
        ${locked ? '<div class="unlock">Bats le gardien du niveau 10 pour débloquer Kaël.</div>' : ''}
        <button class="primary" id="rpgResumeBtn">${locked ? 'Revenir au chapitre I' : 'Voir les duels'}</button>
      </section>`;
    root.querySelectorAll('[data-form]').forEach(b => {
      b.onclick = () => { galleryIdx = +b.dataset.form; sfx('chip'); render();
        root.querySelector(`[data-form="${galleryIdx}"]`).focus({preventScroll:true}); };
    });
    root.querySelector('#rpgResumeBtn').onclick = () => {
      if (locked) location.hash = 'aventure';
      else { tab = 'battle'; render(); }
    };
  }

  function relics() {
    root.innerHTML = chaptersNavHTML() + portraitHTML(rankIdx()) + `
      <section class="quest relicsPane">
        <div class="relicHead">
          <h2>Reliques</h2>
          <div class="shardWallet">
            <span class="swAstral">✦ ${data.hero.stars} cristaux</span>
            <span class="swFire">✧ ${data.phoenix.stars} braises</span>
          </div>
        </div>
        <div class="relicGrid">
          ${RELICS.map(r => {
            const rk = store.relicRank(r.id);
            const maxed = rk >= r.max;
            const cost = r.baseCost + rk * 2;
            const ember = r.curr === 'embers';
            const available = (ember ? data.phoenix.stars : data.hero.stars) >= cost;
            return `
              <div class="relicCard ${ember ? 'emberRelic' : ''} ${rk > 0 ? 'owned' : ''}">
                <div class="rcTop"><strong>${r.name}</strong><span class="rcRank">${rk}/${r.max}</span></div>
                <p>${r.desc}</p>
                <button data-buyrelic="${r.id}" class="qBtn ${!maxed && available ? 'gold' : ''}" ${maxed || !available ? 'disabled' : ''}>
                  ${maxed ? 'Maximum atteint' : `Forger · ${cost} ${ember ? 'braises' : 'cristaux'}`}
                </button>
              </div>`;
          }).join('')}
        </div>
      </section>`;
    root.querySelectorAll('[data-buyrelic]').forEach(b => {
      b.onclick = () => buyRelic(b.dataset.buyrelic);
    });
  }

  function lobby() {
    const boss = story.bosses[selectedStage - 1];
    const replay = hero.cleared >= selectedStage;
    const canEvolve = hero.cleared >= hero.level && (!fire || hero.level < 10);
    const mult = 1 + .15 * store.relicRank('lootMult');
    const reward = replay ? replayReward(boss.chest) : Math.round(boss.chest * mult);
    const shards = selectedStage % 5 === 0 ? 3 : 2;
    const heights = [9,-9,4,-10,7,10,-7,4,-10,8];
    const dots = heights.map((dy,i)=>`${5+i*10},${32+dy}`).join(' ');
    const guardian = globalStage() - 1;
    const rank = rankIdx();
    const heroArt = portrait(rank);
    root.innerHTML = chaptersNavHTML() + `
      <section class="encounter">
        <div class="vista">
          <div class="fighter ally">
            ${heroArt}
            <div class="stats"><small>${fire?'Kaël':'Héros'} · Niv. ${globalStage(hero.level)}</small>
              <h2>${story.ranks[rank]}</h2><strong>${fmt(heroMaxHp())} PV</strong> · ATQ ${heroBasePow()}</div>
          </div>
          <div class="fighter enemy">
            <img src="/nova/guardian${guardian}.webp" alt="">
            <div class="stats"><small>Gardien · Niv. ${globalStage()}</small>
              <h2>${boss.name}</h2><strong>${fmt(boss.hp)} PV</strong> · ATQ ${boss.atk}</div>
          </div>
        </div>
        <div class="mapTitle"><b>${fire?'Kaël et le Phénix':'Tour astrale'}</b><span>${hero.cleared}/10 gardiens vaincus</span></div>
        <div class="constellation" role="group" aria-label="Niveaux">
          <svg viewBox="0 0 100 64" class="skyline" aria-hidden="true" preserveAspectRatio="none"><polyline points="${dots}" vector-effect="non-scaling-stroke"/></svg>
          <svg viewBox="0 0 100 128" class="skyline compact" aria-hidden="true" preserveAspectRatio="none"><polyline points="10,41 30,23 50,36 70,22 90,39 90,106 70,89 50,100 30,86 10,104" vector-effect="non-scaling-stroke"/></svg>
          ${heights.map((dy,i)=>{
            const st=i+1,done=hero.cleared>=st;
            return `<button data-pickstage="${st}" style="--dy:${dy}px;--pos:${i<5?i+1:10-i}" aria-label="Niveau ${globalStage(st)} · ${story.bosses[i].name}${done?', terminé':''}" title="${story.bosses[i].name}" aria-pressed="${selectedStage===st}" class="${done?'done':''}" ${st > hero.level ? 'disabled' : ''}><span>${globalStage(st)}</span></button>`;
          }).join('')}
        </div>
        <div class="duelBar">
          <div><small>${replay?'Entraînement':'Récompense du duel'}</small><b>${fmt(reward)} jetons</b>${replay?'':` · ${shards} ${fire?'braises':'cristaux'}`}</div>
          <div class="questbuttons">
          <button class="${canEvolve ? 'qBtn' : 'primary'}" id="startDuelBtn">${replay ? 'Rejouer le duel' : 'Commencer le duel'}</button>
          ${canEvolve ? `
            <button id="evolveHeroBtn" class="primary">${hero.level === 10 ? 'Passer au chapitre II' : `Niveau ${globalStage(hero.level) + 1} · ${fmt(upgradeCost())} jetons`}</button>` : ''}
        </div>
        </div>
        ${fire && hero.cleared === 10 ? '<p class="questnote">Tu as vaincu les vingt gardiens.</p>' : ''}
      </section>`;
    root.querySelectorAll('[data-pickstage]').forEach(b => {
      b.onclick = () => { selectedStage = +b.dataset.pickstage; sfx('chip'); render(); root.querySelector('[aria-pressed=true][data-pickstage]').focus({preventScroll:true}); };
    });
    root.querySelector('#startDuelBtn').onclick = () => startBattle();
    if (canEvolve) root.querySelector('#evolveHeroBtn').onclick = buyEvolution;
  }

  function combat() {
    const {boss: b, you: y, phase} = battle;
    const syn = evalDiceSynergy(battle.dice);
    const hp = (actor, enemy = false) => `
      <div class="hpBar ${enemy ? 'enemy' : ''}">
        <i style="width:${Math.max(0, Math.round(actor.hp / actor.maxHp * 100))}%"></i>
        <span>${actor.hp} / ${actor.maxHp} PV</span>
      </div>`;
    root.innerHTML = portraitHTML(rankIdx()) + `
      <section class="quest combatArena">
        <div class="duelVista" aria-hidden="true">${portrait(rankIdx())}<b>Tour ${battle.turn}</b><img src="/nova/guardian${globalStage()-1}.webp" alt=""></div>
        <div class="combatHud">
          <div class="fighterBox youBox">
            <div class="fbTop"><strong>Toi</strong><span>${y.shield ? `${y.shield} armure · ` : ''}${y.energy}/5 énergie</span></div>
            ${hp(y)}
          </div>
          <div class="bossAvatarMid"><img src="/nova/guardian${globalStage()-1}.webp" alt=""><small>Tour ${battle.turn}</small></div>
          <div class="fighterBox bossBox">
            <div class="fbTop"><strong>${b.name}${b.enraged ? ' · Furie' : ''}</strong></div>
            ${hp(b, true)}
            ${b.shield || b.dot ? `<small>${b.shield} armure · ${b.dot} brûlure</small>` : ''}
          </div>
        </div>
        ${phase === 'victory' ? `
          <div class="victoryBox" role="status">
            <h2>Victoire au niveau ${globalStage()}</h2>
            <h3 class="goldTxt">+${fmt(battle.finalChest)} jetons ${battle.shardGain ? `· +${battle.shardGain} ${fire ? 'braises' : 'cristaux'}` : ''}</h3>
            <button class="primary" id="claimSafeBtn">Encaisser</button>
            ${battle.isReplay ? '' : `
              <p>En tentant ta chance, tu as une chance sur deux de recevoir ${fmt(battle.finalChest * 2)} jetons. Sinon, tu en gardes ${fmt(Math.round(battle.finalChest * .2))}.</p>
              <button class="qBtn" id="claimDoubleBtn">Tenter de doubler</button>`}
          </div>
        ` : phase === 'defeat' ? `
          <div class="victoryBox defeat">
            <h2>Duel perdu</h2>
            <p>Les runes de garde réduisent les dégâts. Vise la zone dorée pour renforcer ton attaque.</p>
            <div class="questbuttons">
              <button class="primary" id="retryDuelBtn">Réessayer</button>
              <button id="backLobbyBtn">Retour</button>
            </div>
          </div>
        ` : `
          <div class="combatLog" role="status">${battle.log}</div>
          <div class="runeForge">
            <div class="synergyHeader">
              <span>${syn.label}</span>
              <span class="intentTag">${b.intent.label}</span>
            </div>
            <div class="diceRow">
              ${battle.dice.map((d, idx) => {
                const r = RUNES[d];
                const locked = battle.locked[idx];
                return `
                  <button class="runeDie ${locked ? 'locked' : ''}" data-lockdie="${idx}" aria-pressed="${locked}" style="--rc:${r.color}" ${phase !== 'plan' ? 'disabled' : ''}>
                    <span class="rIcon" aria-hidden="true"><svg class="icon" aria-hidden="true"><use href="/nova/icons.svg?v=rg11#${['sword','guard','zap','crown'][d]}"/></svg></span><b>${r.name}</b>
                    <small>${locked ? '✓ Gardée' : d === 3 && battle.isReplay ? 'Attaque' : r.desc}</small>
                  </button>`;
              }).join('')}
            </div>
            ${phase === 'overdrive' ? `
              <div class="overdriveWrap">
                <small>Frappe quand le trait passe dans la zone dorée.</small>
                <div class="meter odMeter">
                  <div class="zone" style="left:${battle.zoneCenter - battle.zoneHalf}%;width:${battle.zoneHalf * 2}%"></div>
                  <i id="odNeedle" style="left:${battle.aim}%"></i>
                </div>
                <button class="primary" id="impactNowBtn">Frapper</button>
              </div>
            ` : `
              <small class="questnote">${battle.rerolls ? 'Sélectionne les runes à garder avant de relancer.' : 'Tes runes sont prêtes. Lance ton attaque.'}</small>
              <div class="skillRow">
                <button id="rerollBtn" class="qBtn" ${battle.rerolls <= 0 || battle.locked.every(Boolean) ? 'disabled' : ''}>Relancer (${battle.rerolls})</button>
                <button id="skillHealBtn" class="qBtn" title="Soin et bouclier" ${y.energy < 2 ? 'disabled' : ''}>Soin · 2 énergie</button>
                <button id="skillUltBtn" class="qBtn" title="Dégâts et brûlure" ${y.energy < 3 ? 'disabled' : ''}>Nova · 3 énergie</button>
              </div>
              <div class="questbuttons">
                <button class="primary" id="strikeBtn">Attaquer</button>
                <button id="fleeBtn" class="fleeBtn">Quitter</button>
              </div>
            `}
          </div>
        `}
      </section>`;

    if (phase === 'victory') {
      root.querySelector('#claimSafeBtn').onclick = () => claimVictory(false);
      const dbl = root.querySelector('#claimDoubleBtn');
      if (dbl) dbl.onclick = () => claimVictory(true);
    } else if (phase === 'defeat') {
      root.querySelector('#retryDuelBtn').onclick = () => startBattle();
      root.querySelector('#backLobbyBtn').onclick = () => { battle = null; render(); };
    } else if (phase === 'overdrive') {
      root.querySelector('#impactNowBtn').onclick = resolveOverdriveStrike;
    } else {
      root.querySelectorAll('[data-lockdie]').forEach(button => {
        button.onclick = () => {
          const i = +button.dataset.lockdie;
          const keyboard = button.matches(':focus-visible');
          battle.locked[i] = !battle.locked[i];
          sfx('chip');
          render();
          if (keyboard) root.querySelector(`[data-lockdie="${i}"]`).focus();
        };
      });
      root.querySelector('#rerollBtn').onclick = rerollDice;
      root.querySelector('#skillHealBtn').onclick = () => castSkill('heal');
      root.querySelector('#skillUltBtn').onclick = () => castSkill('ult');
      root.querySelector('#strikeBtn').onclick = launchOverdrive;
      root.querySelector('#fleeBtn').onclick = () => { battle = null; sfx('unbet'); render(); };
    }
  }

  function render() {
    root.classList.toggle('fire', fire);
    root.classList.toggle('inDuel', !!battle);
    if (battle) return combat();
    if (tab === 'gallery') gallery();
    else if (tab === 'relics') relics();
    else lobby();
    root.querySelectorAll('[data-rpgtab]').forEach(b => {
      b.onclick = () => {
        tab = b.dataset.rpgtab;
        sfx('chip');
        render();
        root.querySelector(`[data-rpgtab="${tab}"]`).focus({preventScroll:true});
      };
    });
  }

  function onKey(e) {
    if (!battle || e.defaultPrevented || e.code !== 'Space' || e.altKey || e.ctrlKey || e.metaKey ||
        document.querySelector('dialog[open]') || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (battle.phase === 'overdrive') {
      e.preventDefault();
      if (!e.repeat) resolveOverdriveStrike();
    } else if (battle.phase === 'plan' && !document.activeElement?.matches('button,a')) {
      e.preventDefault();
      if (!e.repeat) launchOverdrive();
    }
  }

  // Un changement de jeu suspend le duel. Un coffre non encaissé survit aussi au rechargement.
  const pending = hero.pendingReward;
  if (!battle && (!fire || unlockedPhoenix) && pending && Number.isInteger(pending.stage) &&
      pending.stage >= 1 && pending.stage <= hero.level && Number.isInteger(pending.chest) &&
      pending.chest >= 1 && pending.chest <= 30000) {
    startBattle(pending.stage, pending);
  } else {
    render();
  }
  document.addEventListener('keydown', onKey);
  return () => {
    cancelAnimationFrame(overdriveAnim);
    if (battle?.phase === 'overdrive') battle.phase = 'plan';
    if (battle) activeDuels.set(hero, battle);
    else activeDuels.delete(hero);
    document.removeEventListener('keydown', onKey);
    sfx('mood', 'lounge');
  };
}
