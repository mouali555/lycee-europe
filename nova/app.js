// LE ROYAL GOLD — Orchestrateur Principal : Roulette 3D En Direct 24/7, Blackjack 3D, Slots, Crash, Plinko, Patrimoine & Négoce, Boutique Diamant & Radio/Spotify
import { studio } from './audio.js?v=rg4';
import {
  createStore, SALONS, COSMETICS, RIVALS, ACHIEVEMENTS,
  fmt, fmtShort, chipLabel
} from './state.js?v=rg4';
import { getChipSprite, celebrateWin } from './chips3d.js?v=rg4';
import { createRouletteController } from './roulette-ui.js?v=rg4';
import { createBlackjackController } from './blackjack.js?v=rg4';
import { createSlotsController, createCrashController, createPlinkoController } from './arcade.js?v=rg4';
import { createMarketController } from './market.js?v=rg4';
import { initMusicDock } from './radio.js?v=rg4';
import { adventure } from './astral.js?v=rg4';

const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const icon = n => `<svg class="icon" aria-hidden="true"><use href="/nova/icons.svg?v=rg3#${n}"/></svg>`;
const escapeHTML = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

all('[data-i]').forEach(e => { e.outerHTML = icon(e.dataset.i); });

const store = createStore();
const { data, save } = store;

let game = '';
let busy = false;
let unit = 10;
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
  achTimer = setTimeout(() => el.classList.remove('show'), 4000);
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
const musicDock = initMusicDock({ store, notify });
$('#musicBtn').onclick = () => musicDock.openPanel();

store.onEvent((type, payload) => {
  if (type === 'achievement') {
    sfx('relic');
    showBanner('🏆 TROPHÉE ROYAL GOLD', payload.name, `+${fmt(payload.prize)} jetons`);
    updateUI();
  } else if (type === 'levelup') {
    sfx('levelup');
    showBanner(`👑 NIVEAU VIP ${payload.vip}`, payload.title, `+${fmt(payload.bonus)} jetons`);
    updateUI();
  }
});

const wheelPromise = import('./wheel.js?v=rg4')
  .then(m => {
    const run = m.init($('#wheel'), (kind, val) => sfx(kind, val));
    run.setBallSkin(data.cosmetics.ballSkin);
    run.setLightning(data.lightning);
    return run;
  })
  .catch(() => null);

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
const market = createMarketController({
  store, sfx, notify, modal, onUpdate: updateUI
});

roulette.mount($('#grid'), $('#mathead'), wheelPromise);

const GAME_NAMES = {
  roulette:  'Roulette En Direct',
  blackjack: 'Blackjack Royal 3D',
  slots:     'Royal Phoenix',
  crash:     'Royal Crash',
  plinko:    'Plinko Impérial',
  market:    'Patrimoine & Négoce',
  aventure:  'Les Chroniques',
  phenix:    'Le Serment de Kaël'
};

function applyTableSkin() {
  document.body.dataset.table = data.cosmetics.tableSkin || 'obsidian';
}
applyTableSkin();

function animateBankTo(target) {
  const el = $('#bank');
  if (!el) return;
  cancelAnimationFrame(bankRaf);
  const startVal = displayedBank;
  const diff = target - startVal;
  if (Math.abs(diff) < 2) {
    displayedBank = target;
    el.textContent = fmtShort(target);
    $('#wallet').title = `Solde : ${fmt(target)} jetons · Coffre : ${fmt(data.vault)} jetons`;
    return;
  }
  const t0 = performance.now();
  const dur = 380;
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    displayedBank = Math.round(startVal + diff * (1 - Math.pow(1 - p, 3)));
    el.textContent = fmtShort(displayedBank);
    if (p < 1) bankRaf = requestAnimationFrame(tick);
    else {
      displayedBank = target;
      el.textContent = fmtShort(target);
      $('#wallet').title = `Solde : ${fmt(target)} jetons · Coffre : ${fmt(data.vault)} jetons`;
    }
  };
  bankRaf = requestAnimationFrame(tick);
}

function renderChipRack() {
  const visible = store.visibleChips();
  if (!visible.includes(unit)) {
    unit = visible.find(v => v <= Math.max(5, data.balance / 12)) || visible[0];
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
      if (game === 'blackjack' && !blackjack.inActiveHand()) blackjack.render();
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
  const roulPending = game === 'roulette' && roulette.phase() === 'betting' ? roulette.total() : 0;
  const effectiveBank = Math.max(0, data.balance - roulPending);
  animateBankTo(effectiveBank);

  $('#stake').textContent = fmtShort(currentStake());
  const lastLog = data.log.find(o => o.g === game);
  $('#won').textContent = fmtShort(lastLog ? lastLog.win : 0);

  $('#vipLvl').textContent = `VIP ${data.vip}`;
  const xpPct = Math.min(100, Math.round((data.xp / store.vipNeeded(data.vip)) * 100));
  $('#vipBar').style.width = xpPct + '%';

  const readyQuests = data.quests.filter(q => q.progress >= q.target).length;
  $('#questDot').hidden = readyQuests === 0;
  const qc = $('#questCount');
  qc.hidden = readyQuests === 0;
  qc.textContent = readyQuests;

  const dailyReady = Date.now() - (data.lastDaily || 0) >= 3600 * 1000 * 12;
  const poolsReady = (data.tributePool >= 25) || (data.cashbackPool >= 25) || (data.balance < 10 && data.vault === 0 && !busy);
  $('#walletDot').hidden = !(dailyReady || poolsReady);

  const salonObj = SALONS.find(s => s.id === data.salon) || SALONS[0];
  $('#salonBtn').textContent = `♛ ${salonObj.name} (Max ${fmtShort(salonObj.maxBet)})`;

  all('nav button').forEach(b => {
    const active = game === b.dataset.game || (game === 'phenix' && b.dataset.game === 'aventure');
    b.setAttribute('aria-current', active ? 'page' : 'false');
  });

  all('#chips .chip3dBtn').forEach(b => {
    b.setAttribute('aria-pressed', +b.dataset.unit === unit);
    b.disabled = game === 'roulette' ? roulette.isLocked() : busy;
  });

  $('#roulEdits').hidden = game !== 'roulette';
  if (game === 'roulette') {
    $('#undo').disabled = $('#clear').disabled = roulette.isLocked() || !roulette.hasBets();
  }

  const go = $('#go'), alt = $('#secondary');
  alt.hidden = true;
  go.disabled = busy;

  if (game === 'roulette') {
    const locked = roulette.isLocked();
    alt.hidden = false;
    alt.innerHTML = icon('rotate-ccw') + 'Rejouer (R)';
    alt.disabled = locked || !roulette.hasPrevious() || roulette.hasBets();
    go.disabled = true;
    go.innerHTML = locked
      ? '🔒 Tirage en direct…'
      : roulette.hasBets()
      ? `✓ ${fmtShort(roulette.total())} en jeu (Départ auto)`
      : 'Posez vos jetons (En direct)';
  } else if (game === 'blackjack') {
    if (blackjack.inActiveHand() && !blackjack.isWaitingInsurance()) {
      alt.hidden = false;
      alt.disabled = busy;
      alt.innerHTML = 'Rester';
      go.innerHTML = 'Tirer une carte';
    } else if (blackjack.isFinishedScreen()) {
      go.innerHTML = icon('layers') + 'Nouvelle main';
    } else {
      go.innerHTML = icon('layers') + 'Distribuer';
    }
  } else if (game === 'slots') {
    const fs = slots.freeSpinsLeft();
    go.innerHTML = icon('play') + (busy ? 'En rotation…' : fs > 0 ? `🔥 Free Spin (${fs})` : 'Lancer les rouleaux');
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
  if (game === 'blackjack') return blackjack.primaryAction();
  if (game === 'slots') return slots.spin();
  if (game === 'crash') return crash.primaryAction();
  if (game === 'plinko') return plinko.primaryAction();
};

function showGame(next) {
  if (!Object.prototype.hasOwnProperty.call(GAME_NAMES, next)) next = 'roulette';
  if (next === game) return;
  if ((game !== 'roulette' && busy) || blackjack.inActiveHand() || slots.isFreeSpins()) {
    notify('Termine la manche en cours avant de quitter la table.');
    history.replaceState(null, '', '#' + game);
    return;
  }
  if (game === 'roulette' && roulette.hasBets() && !roulette.isLocked()) {
    roulette.clear(true);
    notify('Jetons non engagés restitués au solde.');
  }
  if (game === 'blackjack') blackjack.stop();
  if (game === 'slots') slots.stop();
  if (game === 'crash') crash.stop();
  if (game === 'plinko') plinko.stop();
  leaveAdventure?.();
  leaveAdventure = null;

  game = next;
  roulette.setActiveView(game === 'roulette');

  const badgeTxt = game === 'roulette' ? 'DIRECT 24/7'
    : game === 'blackjack' ? 'TABLE 3D'
    : game === 'slots' ? 'RTP 95,4%'
    : game === 'crash' ? 'RTP 95,5%'
    : game === 'plinko' ? '×1000'
    : game === 'market' ? 'NÉGOCE'
    : 'CAMPAGNE';
  $('#title').innerHTML = `${GAME_NAMES[game]} <span class="badge">${badgeTxt}</span>`;

  const isRpg = game === 'aventure' || game === 'phenix';
  const hideBar = isRpg || game === 'market';
  $('#salonBtn').hidden = hideBar;
  $('#casinoBar').hidden = hideBar;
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
    } else if (game === 'market') {
      market.mount($('#other'));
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
// MODALE 1 : BANQUE & COFFRE-FORT ROYAL GOLD
// ============================================================================
function openWalletModal() {
  if ((game !== 'roulette' && busy) || blackjack.inActiveHand()) return notify('Termine la manche en cours.');
  store.tickPassive();

  const now = Date.now();
  const cdMs = Math.max(0, 12 * 3600 * 1000 - (now - (data.lastDaily || 0)));
  const dailyReady = cdMs === 0;
  const cdHours = (cdMs / 3600000).toFixed(1).replace('.', ',');
  const cbPct = (1.5 * store.relicRank('cashback')).toFixed(1).replace('.', ',');
  const bailout = store.bailoutAmount();

  modal('Banque & Coffre-Fort Royal Gold', `
    <div class="vaultHero">
      <div><small>Portefeuille actif</small><strong class="goldTxt">${fmt(data.balance)} 🪙</strong></div>
      <div><small>Coffre-Fort sécurisé</small><strong>${fmt(data.vault)} 🪙</strong></div>
    </div>

    <div class="vaultActions">
      <input type="number" id="vaultAmt" min="1" step="50" value="${Math.max(50, Math.floor(data.balance / 2))}" placeholder="Montant">
      <button class="qBtn gold" id="depVaultBtn">Déposer au Coffre</button>
      <button class="qBtn" id="witVaultBtn">Retirer</button>
      <button class="qBtn" id="witAllVaultBtn">Tout retirer</button>
    </div>

    <div class="perksGrid">
      <div class="perkBox">
        <small>🎡 ROUE BONUS (Toutes les 12h)</small>
        <p>Dotation de fidélité entre <b>50</b> et <b>${fmt(Math.round(1000 * (1 + 0.15 * store.relicRank('dailyWheel'))))}</b> jetons.</p>
        <button class="primary" id="spinDailyBtn" ${dailyReady ? '' : 'disabled'}>
          ${dailyReady ? '🎡 Lancer la Roue Bonus' : `Disponible dans ${cdHours} h`}
        </button>
      </div>

      <div class="perkBox">
        <small>✨ DIVIDENDES PATRIMOINE & ASSURANCE (${cbPct}%)</small>
        <p>Dividendes & Rente : <b>${fmt(data.tributePool)}</b> 🪙 · Assurance : <b>${fmt(data.cashbackPool)}</b> 🪙</p>
        <button class="qBtn gold fullW" id="claimPoolsBtn" ${(data.tributePool + data.cashbackPool) > 0 ? '' : 'disabled'}>
          Encaisser +${fmt(data.tributePool + data.cashbackPool)} jetons
        </button>
      </div>
    </div>

    ${data.balance < 10 && data.vault === 0 ? `
      <div class="bailoutBox">
        <strong>🛡️ Secours de Table Royal Gold</strong>
        <p>Plus de jetons liquides : vous pouvez <b>mettre un bien en gage</b> dans Patrimoine, ou recevoir une petite cave de secours de <b>+${fmt(bailout)} jetons</b>.</p>
        <button class="primary" id="claimBailoutBtn">Recevoir +${fmt(bailout)} jetons</button>
      </div>
    ` : ''}
  `, true);

  document.getElementById('depVaultBtn').onclick = () => {
    const v = Math.floor(Number(document.getElementById('vaultAmt').value) || 0);
    if (v <= 0 || v > data.balance) return notify('Montant invalide.');
    data.balance -= v;
    data.vault += v;
    save();
    sfx('chip', 4);
    store.unlockAchievement('vault_save');
    updateUI();
    openWalletModal();
  };
  document.getElementById('witVaultBtn').onclick = () => {
    const v = Math.floor(Number(document.getElementById('vaultAmt').value) || 0);
    if (v <= 0 || v > data.vault) return notify('Montant supérieur au Coffre-Fort.');
    data.vault -= v;
    data.balance += v;
    save();
    sfx('chip', 4);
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
    const segments = [50, 100, 100, 150, 200, 250, 350, 500, 1000];
    const base = segments[store.rand(segments.length)];
    const prize = Math.round(base * (1 + 0.15 * store.relicRank('dailyWheel')));
    data.lastDaily = Date.now();
    data.balance += prize;
    save();
    sfx('cashout');
    notify(`🎡 Roue Bonus : +${fmt(prize)} jetons crédités !`);
    $('#modal').close();
    renderChipRack();
    updateUI();
  };
  document.getElementById('claimPoolsBtn').onclick = () => {
    const tot = data.tributePool + data.cashbackPool;
    if (tot <= 0) return;
    data.balance += tot;
    data.tributePool = 0;
    data.cashbackPool = 0;
    save();
    sfx('cashout');
    notify(`+${fmt(tot)} jetons ajoutés à ton solde.`);
    updateUI();
    openWalletModal();
  };
  const bailBtn = document.getElementById('claimBailoutBtn');
  if (bailBtn) {
    bailBtn.onclick = () => {
      data.balance += bailout;
      save();
      sfx('win');
      notify(`Cave de secours reçue : +${fmt(bailout)} jetons.`);
      $('#modal').close();
      renderChipRack();
      updateUI();
    };
  }
}

$('#wallet').onclick = $('#vaultQuick').onclick = openWalletModal;

// ============================================================================
// MODALE 2 : CERCLE ROYAL GOLD — VIP, CONTRATS, TROPHÉES & CLASSEMENT
// ============================================================================
function openEmpireModal(initialTab = 'quests') {
  let activeTab = initialTab;

  function draw() {
    const wealth = store.totalWealth();
    const xpNeed = store.vipNeeded(data.vip);
    const board = [...RIVALS.map(r => ({ ...r, you: false })), { name: 'VOUS', wealth, title: store.vipTitle(), you: true }]
      .sort((a, b) => b.wealth - a.wealth);
    const myRank = board.findIndex(x => x.you) + 1;

    modal(`Le Royal Gold · VIP ${data.vip} — ${store.vipTitle()}`, `
      <div class="empireSummary">
        <div><small>Patrimoine Total</small><strong class="goldTxt">${fmt(wealth)} 🪙</strong></div>
        <div><small>Classement</small><strong>#${myRank} / ${board.length}</strong></div>
        <div><small>Record sur 1 coup</small><strong>${fmt(data.bestWin)} 🪙</strong></div>
        <div><small>Expérience VIP ${data.vip}</small><strong>${fmt(data.xp)} / ${fmt(xpNeed)}</strong></div>
      </div>

      <div class="modalTabs">
        <button data-etab="quests" class="${activeTab === 'quests' ? 'on' : ''}">📜 Contrats (${data.quests.filter(q => q.progress >= q.target).length}/3)</button>
        <button data-etab="trophies" class="${activeTab === 'trophies' ? 'on' : ''}">🏆 Trophées (${data.achievements.length}/${ACHIEVEMENTS.length})</button>
        <button data-etab="hall" class="${activeTab === 'hall' ? 'on' : ''}">👑 Classement</button>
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
                    <small>${fmt(q.progress)} / ${fmt(q.target)} · Prime : <b class="goldTxt">+${fmt(q.reward)} 🪙</b></small>
                    <div class="qProg"><i style="width:${pct}%"></i></div>
                  </div>
                  <button data-claimq="${q.id}" class="qBtn ${done ? 'gold' : ''}" ${done ? '' : 'disabled'}>
                    ${done ? 'Encaisser' : `${pct}%`}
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
                  <div class="trHead"><strong>${got ? '🏆 ' : '🔒 '}${escapeHTML(a.name)}</strong><span>+${fmt(a.reward)} 🪙</span></div>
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
        store.addXp(35);
        save();
        sfx('cashout');
        notify(`Contrat honoré : +${fmt(q.reward)} jetons !`);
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
// MODALE 3 : BOUTIQUE DIAMANT ROYAL GOLD (VRAIS APERÇUS VISUELS POUR CHAQUE ARTICLE !)
// ============================================================================
function renderShopPreview(prefix, item) {
  if (prefix === 'chip') {
    return `<img src="${getChipSprite(5000, item.id, true)}" alt="${escapeHTML(item.name)}" class="shopChipPrev">`;
  }
  if (prefix === 'table') {
    return `
      <div class="shopTablePrev" style="background:radial-gradient(circle at 50% 45%,${item.c1},${item.c2});border-color:${item.accent}">
        <span style="color:${item.accent}">♛</span>
      </div>`;
  }
  if (prefix === 'ball') {
    const [g1, g2, g3] = item.grad;
    return `
      <div class="shopBallWrap">
        <div class="shopBallPrev" style="background:radial-gradient(circle at 32% 28%,${g1} 0%,${g2} 48%,${g3} 100%)"></div>
      </div>`;
  }
  if (prefix === 'card') {
    return `
      <div class="shopCardPrev" style="background:radial-gradient(circle,${item.c1},${item.c2});border-color:${item.border}">
        <span style="color:${item.border}">♛</span>
      </div>`;
  }
  return '';
}

function openShopModal() {
  const sections = [
    ['chipSkins',  'chip',  'chipSkin',  '🪙 Collections de Jetons 3D'],
    ['tableSkins', 'table', 'tableSkin', '🎨 Draps & Tables de Luxe'],
    ['ballSkins',  'ball',  'ballSkin',  '⚪ Billes de Roulette (Aperçu 3D)'],
    ['cardBacks',  'card',  'cardBack',  '🃏 Dos de Cartes Blackjack 3D']
  ];

  modal('Boutique Diamant — Le Royal Gold', `
    <p>Découvrez exactement à quoi ressemble chaque collection avant de l’acquérir. Les pièces de prestige se méritent aux tables !</p>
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
          const preview = renderShopPreview(prefix, item);
          return `
            <div class="shopCard ${equipped ? 'equipped' : ''}">
              <div class="scTop">
                ${preview}
                <div>
                  <strong>${escapeHTML(item.name)}</strong>
                  ${item.desc ? `<small>${escapeHTML(item.desc)}</small>` : ''}
                </div>
              </div>
              <button data-shopitem="${tag}" data-prop="${prop}" data-id="${item.id}" data-cost="${item.cost}" data-lock="${heroLock}" class="qBtn ${equipped ? '' : 'gold'}" ${equipped || heroLock ? 'disabled' : ''}>
                ${equipped ? '✓ Équipé' : heroLock ? `🔒 ${heroLock}` : owned ? 'Équiper' : `Acheter · ${fmt(item.cost)} 🪙`}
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
        if (data.balance < cost) return notify(`Il vous manque ${fmt(cost - data.balance)} jetons.`);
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
// SALONS, RÈGLES & HISTORIQUE
// ============================================================================
$('#salonBtn').onclick = () => {
  modal('Salons Privés — Le Royal Gold', `
    <p>Les salons supérieurs exigent un vrai statut VIP obtenu après de longues sessions de jeu.</p>
    <div class="questList">
      ${SALONS.map(s => {
        const unlocked = data.vip >= s.minVip;
        const active = data.salon === s.id;
        return `
          <div class="qCard ${active ? 'ready' : ''}">
            <div class="qcInfo">
              <strong>♛ ${escapeHTML(s.name)}</strong>
              <small>${escapeHTML(s.sub)}</small>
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
      save();
      sfx('win');
      $('#modal').close();
      renderChipRack();
      updateUI();
    };
  });
};

const RULES_HTML = {
  roulette: `<p><b>Roulette En Direct 24/7</b> : la roue tourne en continu et lance un tirage universel toutes les 26 secondes. Posez vos piles de jetons 3D pendant les <b>15 secondes</b> de mise ; à l’annonce <i>« Rien ne va plus »</i>, les mises sont verrouillées pendant que la roue tourne en direct.</p><dl><dt>Plein Classique / Lightning ⚡</dt><dd>×36 / jusqu’à ×500</dd><dt>Cheval / Transversale</dt><dd>×18 / ×12</dd><dt>Carré / Sixain</dt><dd>×9 / ×6</dd><dt>Douzaine, Colonne / Chances simples</dt><dd>×3 / ×2</dd></dl>`,
  blackjack: `<p>Sur la <b>table 3D</b>, cliquez sur le cercle d’or pour empiler vos jetons 3D puis sur <b>Distribuer</b>. Les cartes sortent physiquement du sabot 3D. Règles officielles (RTP 99,5 % en stratégie optimale).</p><dl><dt>Blackjack Naturel</dt><dd>3 contre 2 (×2,5)</dd><dt>Side Bet Paires / 21+3</dt><dd>×6..×25 / ×5..×100</dd></dl>`,
  slots: `<p><b>Royal Phoenix 5×3</b> · 20 lignes de paiement (mise par ligne = mise ÷ 20), RTP authentique de casino (<b>95,4 %</b>), Wilds Expansifs et Free Spins.</p>`,
  crash: `<p><b>Royal Crash</b> · RTP authentique <b>95,5 %</b> (4,5 % avantage maison). Encaissez avant le crash sur les mises A et B.</p>`,
  plinko: `<p><b>Plinko Impérial</b> · Pyramide 8/12/16 rangées (RTP 93,4 % – 96,0 %) jusqu’à <b>×1000</b>.</p>`,
  market: `<p><b>Patrimoine & Négoce</b> · Achetez des biens de luxe, <b>négociez les prix</b> avec les vendeurs/acheteurs (attention à leur patience !), percevez des dividendes passifs ou mettez un bien en gage pour obtenir des liquidités.</p>`,
  aventure: `<p>Affrontez les 20 Gardiens pour forger les <b>18 Reliques</b>. Primes réalistes versées à la première victoire.</p>`,
  phenix: `<p>Kaël affronte les Maîtres du Volcan (Niveaux 11–20) et débloque les Reliques de Cendres.</p>`
};

$('#rules').onclick = () => modal(GAME_NAMES[game], RULES_HTML[game] || RULES_HTML.roulette);

$('#history').onclick = () => modal('Historique des manches', data.log.length
  ? `<p>Volume joué : <b>${fmt(data.totalWagered)}</b> · Record : <b class="goldTxt">${fmt(data.bestWin)}</b></p>` +
    data.log.map(o => `
      <div class="record">
        <div><b>${escapeHTML(GAME_NAMES[o.g] || o.g)}</b><small>${new Date(o.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · ${escapeHTML(o.result)} · Mise ${fmt(o.bet)}</small></div>
        <b class="${o.win > o.bet ? 'green' : ''}">${o.win >= o.bet ? '+' : ''}${fmt(o.win - o.bet)}</b>
      </div>`).join('')
  : '<p>Vos prochaines manches apparaîtront ici.</p>');

$('#fsBtn').onclick = () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
};

let secretCode = '';
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('#modal').open) return;
  if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

  if (/^[1-7]$/.test(e.key) && !busy) {
    const chips = store.visibleChips();
    const pick = chips[+e.key - 1];
    if (pick) {
      unit = pick;
      sfx('chip', 2);
      renderChipRack();
      if (game === 'blackjack' && !blackjack.inActiveHand()) blackjack.render();
      updateUI();
    }
  }
  if (e.key.toLowerCase() === 'z' && game === 'roulette') roulette.undo();
  if (e.key.toLowerCase() === 'r' && game === 'roulette' && !roulette.hasBets()) roulette.replay(1);
  if (e.code === 'Space' && !['aventure', 'phenix', 'roulette', 'market'].includes(game) && document.activeElement?.tagName !== 'BUTTON') {
    e.preventDefault();
    if (!e.repeat) $('#go').click();
  }

  if (e.key.length === 1 && e.key !== ' ' && !e.repeat) {
    secretCode = (secretCode + e.key.toLowerCase()).slice(-5);
    if (secretCode === 'ramig') {
      secretCode = '';
      if ((game !== 'roulette' && busy) || blackjack.inActiveHand()) return notify('Termine la manche avant d’ouvrir la console Admin.');
      modal('♛ Console Admin Secrète (ramig)', `
        <p>Outils de test local Royal Gold.</p>
        <form id="adminCreditForm">
          <label class="fieldlabel">Jetons à ajouter
            <input type="number" step="100" min="1" max="1000000000" required id="adminAmt" value="5000">
          </label>
          <button class="primary">Créditer le solde</button>
        </form>
        <div class="adminQuickGrid">
          <button class="qBtn" id="admReset500">🔄 Reset départ réaliste (500 🪙)</button>
          <button class="qBtn gold" id="admShards">+15 Cristaux & +15 Braises</button>
          <button class="qBtn" id="admUnlockBoss">Débloquer Niveaux 1–20</button>
          <button class="qBtn" id="admTestShow">Tester Fontaine 3D</button>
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
        notify(`+${fmt(n)} jetons crédités.`);
      };
      $('#admReset500').onclick = () => {
        localStorage.removeItem('royalgold-v1');
        location.reload();
      };
      $('#admShards').onclick = () => {
        data.hero.stars += 15;
        data.phoenix.stars += 15;
        save();
        sfx('relic');
        notify('+15 ✦ Cristaux & +15 ✧ Braises ajoutés.');
      };
      $('#admUnlockBoss').onclick = () => {
        data.hero.level = 10; data.hero.cleared = 10;
        data.phoenix.level = 10; data.phoenix.cleared = 10;
        save();
        sfx('levelup');
        notify('Paliers 1–20 débloqués.');
        $('#modal').close();
        if (game === 'aventure' || game === 'phenix') { const g = game; game = ''; showGame(g); }
      };
      $('#admTestShow').onclick = () => {
        $('#modal').close();
        celebrateWin({ amount: 50000, mult: 100, title: 'JACKPOT ROYAL GOLD', subtitle: 'Fontaine 3D Three.js', sfx });
      };
    }
  }
});

setInterval(() => {
  store.tickPassive();
  updateUI();
}, 25000);

renderChipRack();
showGame(location.hash.slice(1) || 'roulette');
