// NOVA EMPIRE — Orchestrateur Principal : Hub VIP, Râtelier de Pièces 3D, 5 Tables & Machines AAA, Campagne RPG 20 Boss, Boutique 3D, Coffre-Fort & Classement
import { studio } from './audio.js?v=empire1';
import {
  createStore, CHIP_VALUES, SALONS, COSMETICS, RIVALS, ACHIEVEMENTS,
  fmt, fmtShort, chipLabel
} from './state.js';
import { getChipSprite, celebrateWin } from './chips3d.js';
import { createRouletteController } from './roulette-ui.js';
import { createBlackjackController } from './blackjack.js';
import { createSlotsController, createCrashController, createPlinkoController } from './arcade.js';
import { adventure } from './astral.js?v=empire1';

const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const icon = n => `<svg class="icon" aria-hidden="true"><use href="/nova/icons.svg#${n}"/></svg>`;
const escapeHTML = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

all('[data-i]').forEach(e => { e.outerHTML = icon(e.dataset.i); });

const store = createStore();
const { data, save } = store;

let game = '';
let busy = false;
let unit = 25;
let toastTimer = null;
let achTimer = null;
let leaveAdventure = null;
let displayedBank = data.balance;
let bankRaf = null;

function notify(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 2900);
}

function showBanner(kicker, title, rewardTxt = '') {
  const el = $('#achBanner');
  el.innerHTML = `<small>${escapeHTML(kicker)}</small><strong>${escapeHTML(title)}</strong>${rewardTxt ? `<b>${escapeHTML(rewardTxt)}</b>` : ''}`;
  el.classList.add('show');
  clearTimeout(achTimer);
  achTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

function modal(title, html, wide = false) {
  $('#modal').classList.toggle('wideModal', wide);
  $('#modalName').textContent = title;
  $('#body').innerHTML = html;
  if (!$('#modal').open) $('#modal').showModal();
}

$('#close').onclick = () => $('#modal').close();
$('#modal').onclick = e => {
  const r = $('#modal').getBoundingClientRect();
  if (e.target === $('#modal') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
    $('#modal').close();
  }
};

const sfx = studio(data, save, modal, icon);

store.onEvent((type, payload) => {
  if (type === 'achievement') {
    sfx('relic');
    showBanner('🏆 TROPHÉE DÉBLOQUÉ', payload.name, `+${fmt(payload.prize)} jetons`);
    updateUI();
  } else if (type === 'levelup') {
    sfx('levelup');
    showBanner(`👑 NIVEAU VIP ${payload.vip} ATTEINT`, payload.title, `+${fmt(payload.bonus)} jetons`);
    updateUI();
  }
});

// Initialisation de la Roue 3D Three.js (physique 360° libre)
const wheelPromise = import('./wheel.js?v=empire1')
  .then(m => {
    const run = m.init($('#wheel'), (kind, val) => sfx(kind, val));
    run.setBallSkin(data.cosmetics.ballSkin);
    run.setLightning(data.lightning);
    return run;
  })
  .catch(() => null);

// Contrôleurs des 5 Jeux de Casino
const getUnit = () => unit;
const setBusyState = b => { busy = b; updateUI(); };

const roulette = createRouletteController({
  store, sfx, notify, modal, getUnit, setBusyState, onUpdate: updateUI
});
const blackjack = createBlackjackController({
  store, sfx, notify, getUnit, setBusyState, onUpdate: updateUI
});
const slots = createSlotsController({
  store, sfx, notify, getUnit, setBusyState, onUpdate: updateUI
});
const crash = createCrashController({
  store, sfx, notify, getUnit, setBusyState, onUpdate: updateUI
});
const plinko = createPlinkoController({
  store, sfx, notify, getUnit, onUpdate: updateUI
});

roulette.mount($('#grid'), $('#mathead'));

const GAME_NAMES = {
  roulette:  'Roulette Européenne',
  blackjack: 'Blackjack Royal VIP',
  slots:     'Celestial Phoenix',
  crash:     'Astral Crash',
  plinko:    'Plinko Impérial',
  aventure:  'Chroniques de l’Éclipse',
  phenix:    'Le Serment du Phénix'
};

// Application du Skin de Table
function applyTableSkin() {
  document.body.dataset.table = data.cosmetics.tableSkin || 'obsidian';
}
applyTableSkin();

// Compteur animé fluide du solde dans le header (zéro scrollbar !)
function animateBankTo(target) {
  const el = $('#bank');
  if (!el) return;
  cancelAnimationFrame(bankRaf);
  const startVal = displayedBank;
  const diff = target - startVal;
  if (Math.abs(diff) < 2) {
    displayedBank = target;
    el.textContent = fmtShort(target);
    $('#wallet').title = `Solde exact : ${fmt(target)} jetons · Coffre-Fort : ${fmt(data.vault)} jetons`;
    return;
  }
  const t0 = performance.now();
  const dur = 420;
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    displayedBank = Math.round(startVal + diff * (1 - Math.pow(1 - p, 3)));
    el.textContent = fmtShort(displayedBank);
    if (p < 1) bankRaf = requestAnimationFrame(tick);
    else {
      displayedBank = target;
      el.textContent = fmtShort(target);
      $('#wallet').title = `Solde exact : ${fmt(target)} jetons · Coffre-Fort : ${fmt(data.vault)} jetons`;
    }
  };
  bankRaf = requestAnimationFrame(tick);
}

// Rendu du Râtelier Croupier de Vraies Pièces 3D
function renderChipRack() {
  const visible = store.visibleChips();
  if (!visible.includes(unit)) {
    // Choisit une coupure cohérente disponible dans le râtelier actif
    unit = visible.find(v => v <= Math.max(5, data.balance / 10)) || visible[0];
  }
  const skin = data.cosmetics.chipSkin;
  $('#chips').innerHTML = visible.map((v, idx) => `
    <button class="chip3dBtn" data-unit="${v}" aria-pressed="${v === unit}" aria-label="${fmt(v)} jetons" title="${fmt(v)} jetons (Touche ${idx + 1})">
      <img src="${getChipSprite(v, skin, false)}" alt="${chipLabel(v)}">
    </button>
  `).join('');

  all('#chips .chip3dBtn').forEach(b => {
    b.onclick = () => {
      if (busy) return;
      unit = +b.dataset.unit;
      sfx('chip', 2);
      renderChipRack();
      updateUI();
    };
  });

  all('#rackModes button').forEach(b => {
    b.classList.toggle('on', b.dataset.rack === data.chipRack);
  });
}

all('#rackModes button').forEach(b => {
  b.onclick = () => {
    data.chipRack = b.dataset.rack;
    save();
    sfx('chip');
    renderChipRack();
    updateUI();
  };
});

function currentStake() {
  if (game === 'roulette') return roulette.total();
  if (game === 'blackjack') return blackjack.stake();
  if (game === 'slots') return slots.stake();
  if (game === 'crash') return crash.stake();
  if (game === 'plinko') return plinko.stake();
  return 0;
}

function updateUI() {
  const effectiveBank = Math.max(0, data.balance - (game === 'roulette' && !busy ? roulette.total() : 0));
  animateBankTo(effectiveBank);

  $('#stake').textContent = fmtShort(currentStake());
  const lastLog = data.log.find(o => o.g === game);
  $('#won').textContent = fmtShort(lastLog ? lastLog.win : 0);

  // Badge VIP & XP
  $('#vipLvl').textContent = `VIP ${data.vip}`;
  const xpPct = Math.min(100, Math.round((data.xp / store.vipNeeded(data.vip)) * 100));
  $('#vipBar').style.width = xpPct + '%';

  // Indicateurs de récompenses prêtes (Quêtes / Roue Quotidienne / Tribut / Cashback)
  const readyQuests = data.quests.filter(q => q.progress >= q.target).length;
  $('#questDot').hidden = readyQuests === 0;
  const qc = $('#questCount');
  qc.hidden = readyQuests === 0;
  qc.textContent = readyQuests;

  const dailyReady = Date.now() - (data.lastDaily || 0) >= 3600 * 1000 * 4; // Roue de Fortune toutes les 4h !
  const poolsReady = (data.tributePool >= 100) || (data.cashbackPool >= 50) || (data.balance === 0 && !busy);
  $('#walletDot').hidden = !(dailyReady || poolsReady);

  // Salon actif
  const salonObj = SALONS.find(s => s.id === data.salon) || SALONS[0];
  $('#salonBtn').textContent = `🏛️ ${salonObj.name}`;

  // Navigation active
  all('nav button').forEach(b => {
    const active = game === b.dataset.game || (game === 'phenix' && b.dataset.game === 'aventure');
    b.setAttribute('aria-current', active ? 'page' : 'false');
  });

  // Râtelier 3D
  all('#chips .chip3dBtn').forEach(b => {
    b.setAttribute('aria-pressed', +b.dataset.unit === unit);
    b.disabled = busy;
  });

  $('#roulEdits').hidden = game !== 'roulette';
  if (game === 'roulette') {
    $('#undo').disabled = $('#clear').disabled = busy || !roulette.hasBets();
  }

  // Boutons d'action principaux selon la table
  const go = $('#go'), alt = $('#secondary');
  alt.hidden = true;
  go.disabled = busy;

  if (game === 'roulette') {
    alt.hidden = false;
    alt.innerHTML = icon('rotate-ccw') + 'Rejouer';
    alt.disabled = busy || !roulette.hasPrevious() || roulette.hasBets();
    go.innerHTML = icon('play') + (busy ? 'La bille tourne…' : (data.lightning ? '⚡ Lancer Lightning' : 'Lancer la bille'));
  } else if (game === 'blackjack') {
    if (blackjack.inActiveHand() && !blackjack.isWaitingInsurance()) {
      alt.hidden = false;
      alt.disabled = busy;
      alt.innerHTML = 'Rester';
      go.innerHTML = 'Tirer une carte';
    } else if (blackjack.isFinishedScreen()) {
      go.innerHTML = icon('layers') + 'Nouvelle donne';
    } else {
      go.innerHTML = icon('layers') + 'Distribuer';
    }
  } else if (game === 'slots') {
    const fs = slots.freeSpinsLeft();
    go.innerHTML = icon('play') + (busy ? 'En rotation…' : fs > 0 ? `🔥 Free Spin (${fs})` : 'Lancer les 5 rouleaux');
  } else if (game === 'crash') {
    if (crash.isFlying()) {
      go.disabled = !crash.hasLiveCashout();
      go.innerHTML = crash.hasLiveCashout() ? '💰 ENCAISSER MAINTENANT !' : 'En vol…';
    } else {
      go.innerHTML = icon('rocket') + 'Décoller';
    }
  } else if (game === 'plinko') {
    alt.hidden = false;
    alt.disabled = false;
    alt.innerHTML = '⚡ Rafale ×10';
    go.disabled = false;
    go.innerHTML = icon('play') + 'Lâcher une bille';
  }
}

$('#undo').onclick = () => roulette.undo();
$('#clear').onclick = () => roulette.clear();

$('#secondary').onclick = () => {
  if (game === 'roulette') return roulette.replay(1);
  if (game === 'blackjack') return blackjack.secondaryAction();
  if (game === 'plinko') return plinko.dropBurst();
};

$('#go').onclick = () => {
  if (busy && game !== 'crash' && game !== 'plinko') return;
  if (game === 'roulette') return roulette.spin(wheelPromise);
  if (game === 'blackjack') return blackjack.primaryAction();
  if (game === 'slots') return slots.spin();
  if (game === 'crash') return crash.primaryAction();
  if (game === 'plinko') return plinko.primaryAction();
};

// Navigation entre les 6 onglets
function showGame(next) {
  if (!Object.prototype.hasOwnProperty.call(GAME_NAMES, next)) next = 'roulette';
  if (next === game) return;
  if (busy || blackjack.inActiveHand() || slots.isFreeSpins()) {
    notify('Termine la manche en cours avant de changer de table.');
    history.replaceState(null, '', '#' + game);
    return;
  }
  if (game === 'roulette' && roulette.hasBets()) {
    roulette.clear(true);
    notify('Pièces non jouées remises dans ton portefeuille.');
  }
  if (game === 'slots') slots.stop();
  if (game === 'crash') crash.stop();
  if (game === 'plinko') plinko.stop();
  leaveAdventure?.();
  leaveAdventure = null;

  game = next;
  const badgeTxt = game === 'roulette' ? (data.lightning ? '⚡ 3D ×500' : '3D 360°')
    : game === 'slots' ? '5×3 JACKPOT'
    : game === 'crash' ? 'LIVE'
    : game === 'plinko' ? '×1000'
    : (game === 'aventure' || game === 'phenix') ? 'RPG 20 BOSS' : 'MULTI-MAINS';
  $('#title').innerHTML = `${GAME_NAMES[game]} <span class="badge">${badgeTxt}</span>`;

  const isRpg = game === 'aventure' || game === 'phenix';
  $('#salonBtn').hidden = isRpg;
  $('#casinoBar').hidden = isRpg;
  $('#roulette').hidden = game !== 'roulette';
  $('#astral').hidden = !isRpg;
  $('#other').hidden = game === 'roulette' || isRpg;

  if (isRpg) {
    $('#other').innerHTML = '';
    leaveAdventure = adventure({
      store,
      root: $('#astral'),
      fire: game === 'phenix',
      sfx,
      notify,
      onUpdate: updateUI
    });
  } else {
    $('#astral').innerHTML = '';
    sfx('mood', 'lounge');
    if (game === 'roulette') {
      $('#other').innerHTML = '';
      roulette.renderFeltState();
    } else if (game === 'blackjack') {
      blackjack.mount($('#other'));
    } else if (game === 'slots') {
      slots.mount($('#other'));
    } else if (game === 'crash') {
      crash.mount($('#other'));
    } else if (game === 'plinko') {
      plinko.mount($('#other'));
    }
  }
  renderChipRack();
  updateUI();
}

all('nav button').forEach(b => {
  b.onclick = () => { location.hash = b.dataset.game; };
});
window.addEventListener('hashchange', () => showGame(location.hash.slice(1)));

// ============================================================================
// MODALE 1 : PORTEFEUILLE, COFFRE-FORT NOVA VAULT, ROUE QUOTIDIENNE & CASHBACK
// ============================================================================
function openWalletModal() {
  if (busy || blackjack.inActiveHand()) return notify('Termine la manche en cours.');
  store.tickPassive();

  const now = Date.now();
  const cdMs = Math.max(0, 4 * 3600 * 1000 - (now - (data.lastDaily || 0)));
  const dailyReady = cdMs === 0;
  const cdMin = Math.ceil(cdMs / 60000);
  const yieldPct = (0.2 + 0.15 * store.relicRank('vaultRate')).toFixed(2).replace('.', ',');
  const cbPct = (2.5 * store.relicRank('cashback')).toFixed(1).replace('.', ',');
  const bailout = store.bailoutAmount();

  modal('Banque & Coffre-Fort NOVA Vault', `
    <div class="vaultHero">
      <div><small>Portefeuille actif</small><strong class="goldTxt">${fmt(data.balance)} 🪙</strong></div>
      <div><small>Coffre-Fort (Protégé · +${yieldPct}%/min)</small><strong>${fmt(data.vault)} 🪙</strong></div>
    </div>

    <div class="vaultActions">
      <input type="number" id="vaultAmt" min="1" step="100" value="${Math.max(100, Math.floor(data.balance / 2))}" placeholder="Montant">
      <button class="qBtn gold" id="depVaultBtn">Déposer au Coffre</button>
      <button class="qBtn" id="witVaultBtn">Retirer du Coffre</button>
      <button class="qBtn" id="witAllVaultBtn">Tout retirer</button>
    </div>

    <div class="perksGrid">
      <div class="perkBox">
        <small>🎡 ROUE DE FORTUNE (Toutes les 4h)</small>
        <p>Gagne entre <b>1 000</b> et <b>${fmt(Math.round(50000 * (1 + 0.35 * store.relicRank('dailyWheel'))))}</b> jetons gratuits !</p>
        <button class="primary" id="spinDailyBtn" ${dailyReady ? '' : 'disabled'}>
          ${dailyReady ? '🎡 Tourner la Roue Gratuite !' : `Prochain tour dans ${cdMin} min`}
        </button>
      </div>

      <div class="perkBox">
        <small>✨ RÉSERVES PASSIVES & CASHBACK (${cbPct}%)</small>
        <p>Tribut Astral : <b>${fmt(data.tributePool)}</b> 🪙 · Cendres Kaël : <b>${fmt(data.cashbackPool)}</b> 🪙</p>
        <button class="qBtn gold fullW" id="claimPoolsBtn" ${(data.tributePool + data.cashbackPool) > 0 ? '' : 'disabled'}>
          Réclamer +${fmt(data.tributePool + data.cashbackPool)} jetons
        </button>
      </div>
    </div>

    ${data.balance < 100 && data.vault === 0 ? `
      <div class="bailoutBox">
        <strong>🛡️ Fonds de Relance VIP (${store.vipTitle()})</strong>
        <p>Ton solde est bas : la Maison NOVA t’accorde immédiatement une dotation gratuite de <b>+${fmt(bailout)} jetons</b> !</p>
        <button class="primary" id="claimBailoutBtn">Recevoir +${fmt(bailout)} jetons</button>
      </div>
    ` : ''}
  `, true);

  document.getElementById('depVaultBtn').onclick = () => {
    const v = Math.floor(Number(document.getElementById('vaultAmt').value) || 0);
    if (v <= 0 || v > data.balance) return notify('Montant invalide ou supérieur à ton solde.');
    data.balance -= v;
    data.vault += v;
    save();
    sfx('chip', 6);
    store.unlockAchievement('vault_save');
    updateUI();
    openWalletModal();
  };
  document.getElementById('witVaultBtn').onclick = () => {
    const v = Math.floor(Number(document.getElementById('vaultAmt').value) || 0);
    if (v <= 0 || v > data.vault) return notify('Montant supérieur au contenu du Coffre-Fort.');
    data.vault -= v;
    data.balance += v;
    save();
    sfx('chip', 6);
    updateUI();
    openWalletModal();
  };
  document.getElementById('witAllVaultBtn').onclick = () => {
    if (!data.vault) return;
    data.balance += data.vault;
    data.vault = 0;
    save();
    sfx('cashout');
    updateUI();
    openWalletModal();
  };

  document.getElementById('spinDailyBtn').onclick = () => {
    if (!dailyReady) return;
    const segments = [1200, 2500, 5000, 10000, 25000, 50000];
    const base = segments[store.rand(segments.length)] + data.vip * 400;
    const prize = Math.round(base * (1 + 0.35 * store.relicRank('dailyWheel')));
    data.lastDaily = Date.now();
    data.balance += prize;
    save();
    $('#modal').close();
    updateUI();
    celebrateWin({ amount: prize, mult: 20, title: 'ROUE DE LA FORTUNE !', subtitle: 'Dotation royale créditée', sfx });
  };

  document.getElementById('claimPoolsBtn').onclick = () => {
    const tot = data.tributePool + data.cashbackPool;
    if (tot <= 0) return;
    data.balance += tot;
    data.tributePool = 0;
    data.cashbackPool = 0;
    save();
    sfx('cashout');
    notify(`+${fmt(tot)} jetons ajoutés à ton portefeuille !`);
    updateUI();
    openWalletModal();
  };

  const bailBtn = document.getElementById('claimBailoutBtn');
  if (bailBtn) {
    bailBtn.onclick = () => {
      data.balance += bailout;
      save();
      sfx('win');
      notify(`Fonds de Relance VIP accordé : +${fmt(bailout)} jetons !`);
      $('#modal').close();
      renderChipRack();
      updateUI();
    };
  }
}

$('#wallet').onclick = $('#vaultQuick').onclick = openWalletModal;

// ============================================================================
// MODALE 2 : HUB EMPIRE — PROFIL VIP, CONTRATS, 40 TROPHÉES & HALL OF FAME
// ============================================================================
function openEmpireModal(initialTab = 'quests') {
  let activeTab = initialTab; // 'quests' | 'trophies' | 'hall'

  function draw() {
    const wealth = store.totalWealth();
    const xpNeed = store.vipNeeded(data.vip);
    const board = [...RIVALS.map(r => ({ ...r, you: false })), { name: 'TOI (Joueur)', wealth, title: store.vipTitle(), you: true }]
      .sort((a, b) => b.wealth - a.wealth);
    const myRank = board.findIndex(x => x.you) + 1;

    modal(`Empire NOVA · VIP ${data.vip} — ${store.vipTitle()}`, `
      <div class="empireSummary">
        <div><small>Fortune Totale</small><strong class="goldTxt">${fmt(wealth)} 🪙</strong></div>
        <div><small>Rang Mondial</small><strong>#${myRank} / ${board.length}</strong></div>
        <div><small>Plus Gros Gain</small><strong>${fmt(data.bestWin)} 🪙</strong></div>
        <div><small>Progression VIP ${data.vip}</small><strong>${fmt(data.xp)} / ${fmt(xpNeed)} XP</strong></div>
      </div>

      <div class="modalTabs">
        <button data-etab="quests" class="${activeTab === 'quests' ? 'on' : ''}">📜 Contrats (${data.quests.filter(q => q.progress >= q.target).length}/3)</button>
        <button data-etab="trophies" class="${activeTab === 'trophies' ? 'on' : ''}">🏆 Trophées (${data.achievements.length}/${ACHIEVEMENTS.length})</button>
        <button data-etab="hall" class="${activeTab === 'hall' ? 'on' : ''}">👑 Classement Mondial</button>
      </div>

      <div class="empireBody">
        ${activeTab === 'quests' ? `
          <div class="questList">
            ${data.quests.map(q => {
              const done = q.progress >= q.target;
              const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
              return `
                <div class="qCard ${done ? 'ready' : ''}">
                  <div class="qcInfo">
                    <strong>${escapeHTML(q.title)}</strong>
                    <small>${fmt(q.progress)} / ${fmt(q.target)} · Récompense : <b class="goldTxt">+${fmt(q.reward)} 🪙</b></small>
                    <div class="qProg"><i style="width:${pct}%"></i></div>
                  </div>
                  <button data-claimq="${q.id}" class="qBtn ${done ? 'gold' : ''}" ${done ? '' : 'disabled'}>
                    ${done ? 'Réclamer !' : `${pct}%`}
                  </button>
                </div>`;
            }).join('')}
          </div>
        ` : activeTab === 'trophies' ? `
          <div class="trophyGrid">
            ${ACHIEVEMENTS.map(a => {
              const got = data.achievements.includes(a.id);
              return `
                <div class="trCard ${got ? 'unlocked' : ''}">
                  <div class="trHead"><strong>${got ? '🏆 ' : '🔒 '}${escapeHTML(a.name)}</strong><span>+${fmtShort(a.reward)} 🪙</span></div>
                  <small>${escapeHTML(a.desc)}</small>
                </div>`;
            }).join('')}
          </div>
        ` : `
          <div class="hallList">
            ${board.map((r, idx) => `
              <div class="hallRow ${r.you ? 'me' : ''}">
                <span class="hRank">#${idx + 1}</span>
                <div class="hName"><strong>${escapeHTML(r.name)}</strong><small>${escapeHTML(r.title)}</small></div>
                <strong class="goldTxt">${fmt(r.wealth)} 🪙</strong>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `, true);

    all('[data-etab]').forEach(b => {
      b.onclick = () => { activeTab = b.dataset.etab; sfx('chip'); draw(); };
    });
    all('[data-claimq]').forEach(b => {
      b.onclick = () => {
        const idx = data.quests.findIndex(q => q.id === b.dataset.claimq);
        if (idx < 0) return;
        const q = data.quests[idx];
        if (q.progress < q.target) return;
        data.balance += q.reward;
        data.questsDone++;
        data.quests.splice(idx, 1);
        store.ensureQuests();
        store.addXp(85);
        if (data.questsDone >= 3) store.unlockAchievement('quest_3');
        save();
        sfx('cashout');
        notify(`Contrat validé : +${fmt(q.reward)} jetons !`);
        updateUI();
        draw();
      };
    });
  }
  draw();
}

$('#vipBtn').onclick = $('#questBtn').onclick = () => openEmpireModal('quests');
$('#hallQuick').onclick = () => openEmpireModal('hall');

// ============================================================================
// MODALE 3 : BOUTIQUE HAUTE COUTURE 3D (SKINS PIÈCES 3D, TAPIS, BILLES & CARTES)
// ============================================================================
function openShopModal() {
  const sections = [
    ['chipSkins', 'chip', 'chipSkin', '🪙 Skins de Pièces 3D'],
    ['tableSkins','table','tableSkin','🎨 Feutres & Salons de Table'],
    ['ballSkins', 'ball', 'ballSkin', '⚪ Billes 3D de Roulette'],
    ['cardBacks', 'card', 'cardBack', '🃏 Dos de Cartes Blackjack']
  ];

  modal('Boutique Haute Couture 3D', `
    <p>Personnalise tes vraies pièces 3D, ta table, ta bille de roulette et tes cartes avec tes jetons ou tes hauts faits RPG.</p>
    ${sections.map(([listKey, prefix, prop, heading]) => `
      <h3 class="shopSecTitle">${heading}</h3>
      <div class="shopGrid">
        ${COSMETICS[listKey].map(item => {
          const tag = `${prefix}:${item.id}`;
          const owned = data.cosmetics.owned.includes(tag) || item.cost === 0;
          const equipped = data.cosmetics[prop] === item.id;
          const heroLock = (item.unlockHero && data.hero.cleared < item.unlockHero)
            ? `Boss Niv. ${item.unlockHero} requis`
            : (item.unlockPhoenix && data.phoenix.cleared < item.unlockPhoenix)
            ? `Kaël Niv. ${10 + item.unlockPhoenix} requis`
            : '';
          const preview = prefix === 'chip'
            ? `<img src="${getChipSprite(1000, item.id, true)}" alt="" class="shopChipPrev">`
            : '';
          return `
            <div class="shopCard ${equipped ? 'equipped' : ''}">
              <div class="scTop">${preview}<div><strong>${escapeHTML(item.name)}</strong>${item.desc ? `<small>${escapeHTML(item.desc)}</small>` : ''}</div></div>
              <button data-shopitem="${tag}" data-prop="${prop}" data-id="${item.id}" data-cost="${item.cost}" data-lock="${heroLock}" class="qBtn ${equipped ? '' : 'gold'}" ${equipped || heroLock ? 'disabled' : ''}>
                ${equipped ? '✓ Équipé' : heroLock ? `🔒 ${heroLock}` : owned ? 'Équiper' : `Acheter · ${fmtShort(item.cost)} 🪙`}
              </button>
            </div>`;
        }).join('')}
      </div>
    `).join('')}
  `, true);

  all('[data-shopitem]').forEach(b => {
    b.onclick = () => {
      const tag = b.dataset.shopitem;
      const prop = b.dataset.prop;
      const id = b.dataset.id;
      const cost = +b.dataset.cost;
      if (b.dataset.lock) return;

      if (!data.cosmetics.owned.includes(tag) && cost > 0) {
        if (data.balance < cost) return notify(`Il te manque ${fmt(cost - data.balance)} jetons.`);
        data.balance -= cost;
        data.cosmetics.owned.push(tag);
        store.unlockAchievement('shop_first');
      }
      data.cosmetics[prop] = id;
      save();
      applyTableSkin();
      wheelPromise.then(run => run?.setBallSkin?.(data.cosmetics.ballSkin));
      renderChipRack();
      if (game === 'roulette') roulette.renderFeltState();
      if (game === 'blackjack') blackjack.render();
      sfx('relic');
      updateUI();
      openShopModal();
    };
  });
}

$('#shopBtn').onclick = openShopModal;

// ============================================================================
// MODALE 4 : SÉLECTION DU SALON VIP, RÈGLES & HISTORIQUE
// ============================================================================
$('#salonBtn').onclick = () => {
  modal('Salons de Casino NOVA', `
    <p>Accède aux salons supérieurs en montant ton Niveau VIP.</p>
    <div class="questList">
      ${SALONS.map(s => {
        const unlocked = data.vip >= s.minVip;
        const active = data.salon === s.id;
        return `
          <div class="qCard ${active ? 'ready' : ''}">
            <div class="qcInfo">
              <strong>🏛️ ${escapeHTML(s.name)}</strong>
              <small>${escapeHTML(s.sub)} · Requis : VIP ${s.minVip}</small>
            </div>
            <button data-picksalon="${s.id}" class="qBtn ${unlocked && !active ? 'gold' : ''}" ${!unlocked || active ? 'disabled' : ''}>
              ${active ? '✓ Actif' : unlocked ? 'Entrer' : `🔒 VIP ${s.minVip}`}
            </button>
          </div>`;
      }).join('')}
    </div>
  `);
  all('[data-picksalon]').forEach(b => {
    b.onclick = () => {
      data.salon = b.dataset.picksalon;
      if (data.salon === 'imperial') data.chipRack = 'imperial';
      else if (data.salon === 'ornoir' && data.chipRack === 'classic') data.chipRack = 'vip';
      save();
      sfx('win');
      $('#modal').close();
      renderChipRack();
      updateUI();
    };
  });
};

const RULES_HTML = {
  roulette: `<p>Pose tes <b>vraies piles de pièces 3D</b> directement sur les cases, les lignes (Cheval ×18), les croisements (Carré ×9, Trio ×12, Sixain ×6) ou ouvre l’<b>Hippodrome Français</b> (Voisins, Tiers, Orphelins). Maintiens le clic pour arroser le tapis, clic droit pour retirer une pièce.</p><dl><dt>Plein Classique / Lightning ⚡</dt><dd>×36 / jusqu’à ×500</dd><dt>Cheval (2 n°) / Transversale (3 n°)</dt><dd>×18 / ×12</dd><dt>Carré (4 n°) / Sixain (6 n°)</dt><dd>×9 / ×6</dd><dt>Douzaine ou Colonne / Chances simples</dt><dd>×3 / ×2</dd></dl><p>La roue 3D tourne en continu et la bille rebondit librement sur 360° sans aucun angle scripté.</p>`,
  blackjack: `<p>Joue <b>1 à 3 sièges simultanément</b> en empilant tes pièces 3D. Le croupier tire carte par carte jusqu’à 17 et reste sur tout 17.</p><dl><dt>Blackjack Naturel (2 cartes)</dt><dd>×2,5 (3:2)</dd><dt>Perfect Pairs (Mixte / Colorée / Parfaite)</dt><dd>×6 / ×12 / ×25</dd><dt>21+3 Poker (Couleur → Brelan Parfait)</dt><dd>×5 à ×100</dd><dt>Assurance (sur As) / Abandon</dt><dd>2:1 / récupère 50 %</dd></dl>`,
  slots: `<p><b>Celestial Phoenix 5×3</b> offre 20 lignes de paiement, des <b>Wilds Phénix Expansifs</b>, 3 Jackpots Progressifs alimentés par toutes tes mises, et un mode <b>Free Spins Volcaniques</b> (3+ Œils Astraux ou Achat Bonus 80×) où chaque gain augmente le multiplicateur sans limite !</p>`,
  crash: `<p>Empile tes pièces 3D sur un ou deux propulseurs (Alpha & Phénix) et clique sur <b>Encaisser</b> avant que la comète n’explose ! Utilise l’Auto-Cashout sur le Propulseur Alpha pour sécuriser pendant que le second vise les étoiles.</p>`,
  plinko: `<p>Choisis 8, 12 ou 16 rangées et ton niveau de risque. En <b>16 rangées Extrême</b>, les paniers extérieurs paient jusqu’à <b>×1000</b> ta mise ! Lance une bille ou une <b>Rafale ×10</b>.</p>`,
  aventure: `<p>Affronte les 20 Boss des <b>Chroniques de l’Éclipse</b> (Niv. 1–10) et de <b>Kaël</b> (Niv. 11–20). Verrouille tes Runes pour forger une <b>Trinité (×2,25)</b>, réussis l’impact <b>Overdrive (×2,0)</b>, empoche des coffres jusqu’à 5 000 000 de jetons (avec Quitte ou Double !) et forge les <b>18 Reliques</b> qui boostent tout ton Casino !</p>`,
  phenix: `<p>Kaël manie les Braises du Volcan (Niveaux 11 à 20). Ses Reliques débloquent notamment le <b>Cashback Éternel (jusqu’à 12,5 % de tes pertes remboursées)</b>, la Résurrection en duel et les cosmétiques Solaire Légendaire.</p>`
};

$('#rules').onclick = () => modal(GAME_NAMES[game], RULES_HTML[game] || RULES_HTML.roulette);

$('#history').onclick = () => modal('Historique des 80 dernières manches', data.log.length
  ? `<p>Total misé : <b>${fmt(data.totalWagered)}</b> · Record : <b class="goldTxt">${fmt(data.bestWin)}</b></p>` +
    data.log.map(o => `
      <div class="record">
        <div><b>${escapeHTML(GAME_NAMES[o.g] || o.g)}</b><small>${new Date(o.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · ${escapeHTML(o.result)} · Mise ${fmt(o.bet)}</small></div>
        <b class="${o.win > o.bet ? 'green' : ''}">${o.win >= o.bet ? '+' : ''}${fmt(o.win - o.bet)}</b>
      </div>`).join('')
  : '<p>Tes prochaines manches apparaîtront ici.</p>');

// Plein écran
$('#fsBtn').onclick = () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
};

// Raccourcis clavier Pro + Code Admin Secret "ramig" conservé et enrichi !
let secretCode = '';
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('#modal').open) return;
  if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

  // Sélection rapide des pièces 3D avec les touches 1 à 7
  if (/^[1-7]$/.test(e.key) && !busy) {
    const chips = store.visibleChips();
    const pick = chips[+e.key - 1];
    if (pick) {
      unit = pick;
      sfx('chip', 2);
      renderChipRack();
      updateUI();
    }
  }
  if (e.key.toLowerCase() === 'z' && game === 'roulette' && !busy) roulette.undo();
  if (e.key.toLowerCase() === 'r' && game === 'roulette' && !busy && !roulette.hasBets()) roulette.replay(1);
  if (e.code === 'Space' && !['aventure', 'phenix'].includes(game) && document.activeElement?.tagName !== 'BUTTON') {
    e.preventDefault();
    if (!e.repeat) $('#go').click();
  }

  if (e.key.length === 1 && e.key !== ' ' && !e.repeat) {
    secretCode = (secretCode + e.key.toLowerCase()).slice(-5);
    if (secretCode === 'ramig') {
      secretCode = '';
      if (busy || blackjack.inActiveHand()) return notify('Termine la manche avant d’ouvrir la console Admin.');
      modal('👑 Console Admin Secrète (ramig)', `
        <p>Outils développeur & test rapide sur cet appareil.</p>
        <form id="adminCreditForm">
          <label class="fieldlabel">Jetons à créditer
            <input type="number" step="1000" min="1" max="1000000000000" required id="adminAmt" value="500000">
          </label>
          <button class="primary">Créditer mon portefeuille</button>
        </form>
        <div class="adminQuickGrid">
          <button class="qBtn gold" id="admShards">+50 Cristaux & +50 Braises</button>
          <button class="qBtn gold" id="admUnlockBoss">Débloquer Niveaux 1–20</button>
          <button class="qBtn" id="admVipUp">+10 Niveaux VIP</button>
          <button class="qBtn" id="admTestShow">Tester Pluie 3D JACKPOT</button>
        </div>
      `);
      $('#adminAmt').select();
      $('#adminCreditForm').onsubmit = ev => {
        ev.preventDefault();
        const n = Math.floor(Number($('#adminAmt').value));
        if (!Number.isSafeInteger(n) || n <= 0) return;
        data.balance += n;
        store.checkWealthAchievements();
        save();
        renderChipRack();
        updateUI();
        $('#modal').close();
        sfx('cashout');
        notify(`+${fmt(n)} jetons crédités !`);
      };
      $('#admShards').onclick = () => {
        data.hero.stars += 50;
        data.phoenix.stars += 50;
        save();
        sfx('relic');
        notify('+50 ✦ Cristaux & +50 ✧ Braises ajoutés !');
      };
      $('#admUnlockBoss').onclick = () => {
        data.hero.level = 10; data.hero.cleared = 10;
        data.phoenix.level = 10; data.phoenix.cleared = 10;
        save();
        sfx('levelup');
        notify('Tous les 20 Boss & Kaël sont débloqués !');
        $('#modal').close();
        if (game === 'aventure' || game === 'phenix') { const g = game; game = ''; showGame(g); }
      };
      $('#admVipUp').onclick = () => {
        data.vip = Math.min(100, data.vip + 10);
        store.checkWealthAchievements();
        save();
        sfx('levelup');
        updateUI();
        notify(`Niveau VIP monté à VIP ${data.vip} (${store.vipTitle()}) !`);
      };
      $('#admTestShow').onclick = () => {
        $('#modal').close();
        celebrateWin({ amount: 2500000, mult: 500, title: 'JACKPOT LÉGENDAIRE ×500', subtitle: 'Démonstration Fontaine 3D Three.js', sfx });
      };
    }
  }
});

// Tick passif toutes les 25s (Coffre-Fort & Tribut Astral)
setInterval(() => {
  store.tickPassive();
  updateUI();
}, 25000);

renderChipRack();
showGame(location.hash.slice(1) || 'roulette');
