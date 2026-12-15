// LE ROYAL GOLD — Interface Minimaliste Mobile-First : Roulette En Direct 24/7, Blackjack 3D, Slots, Crash, Plinko, Luxe, Aventure & Musique Live
import { studio } from './audio.js?v=rg7';
import {
  createStore, SALONS, COSMETICS, RIVALS, ACHIEVEMENTS,
  fmt, fmtShort, chipLabel
} from './state.js?v=rg7';
import { getChipSprite, celebrateWin } from './chips3d.js?v=rg7';
import { createRouletteController } from './roulette-ui.js?v=rg7';
import { createBlackjackController } from './blackjack.js?v=rg7';
import { createSlotsController, createCrashController, createPlinkoController } from './arcade.js?v=rg7';
import { createMarketController } from './market.js?v=rg7';
import { initMusicDock } from './radio.js?v=rg8';
import { adventure } from './astral.js?v=rg7';

const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const icon = n => `<svg class="icon" aria-hidden="true"><use href="/nova/icons.svg?v=rg7#${n}"/></svg>`;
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
  toastTimer = setTimeout(() => el.classList.remove('visible'), 2700);
}

function showBanner(kicker, title, rewardTxt = '') {
  const el = $('#achBanner');
  el.innerHTML = `<small>${escapeHTML(kicker)}</small><strong>${escapeHTML(title)}</strong>${rewardTxt ? `<b>${escapeHTML(rewardTxt)}</b>` : ''}`;
  el.classList.add('show');
  clearTimeout(achTimer);
  achTimer = setTimeout(() => el.classList.remove('show'), 3800);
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

// Bouton son virtuel pour studio audio (accessible depuis le Menu ⚙️)
const sfx = studio(data, save, modal, icon);
const musicDock = initMusicDock({ store });

store.onEvent((type, payload) => {
  if (type === 'achievement') {
    sfx('relic');
    showBanner(`${payload.icon || '🏆'} TROPHÉE DÉBLOQUÉ`, payload.name, `+${fmt(payload.prize)} 🪙`);
    updateUI();
  } else if (type === 'levelup') {
    sfx('levelup');
    showBanner(`👑 NIVEAU VIP ${payload.vip}`, payload.title, `+${fmt(payload.bonus)} 🪙`);
    updateUI();
  }
});

const wheelPromise = import('./wheel.js?v=rg7')
  .then(m => {
    const run = m.init($('#wheel'), (kind, val) => sfx(kind, val));
    run.setBallSkin(data.cosmetics.ballSkin);
    run.setLightning(data.lightning);
    return run;
  })
  .catch(() => null);

const getUnit = () => unit;
const setBusyState = b => { busy = b; updateUI(); };

const roulette = createRouletteController({ store, sfx, notify, modal, getUnit, setBusyState, onUpdate: updateUI });
const blackjack = createBlackjackController({ store, sfx, notify, getUnit, setBusyState, onUpdate: updateUI });
const slots = createSlotsController({ store, sfx, notify, getUnit, setBusyState, onUpdate: updateUI });
const crash = createCrashController({ store, sfx, notify, getUnit, setBusyState, onUpdate: updateUI });
const plinko = createPlinkoController({ store, sfx, notify, getUnit, onUpdate: updateUI });
const market = createMarketController({ store, sfx, notify, modal, onUpdate: updateUI });

roulette.mount($('#grid'), $('#mathead'), wheelPromise);

const GAME_NAMES = {
  roulette:  'Roulette En Direct',
  blackjack: 'Blackjack 3D',
  slots:     'Royal Phoenix',
  crash:     'Royal Crash',
  plinko:    'Plinko Impérial',
  market:    'Patrimoine & Luxe',
  aventure:  'Aventure RPG',
  phenix:    'Kaël · Chapitre II'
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
    return;
  }
  const t0 = performance.now();
  const dur = 340;
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    displayedBank = Math.round(startVal + diff * (1 - Math.pow(1 - p, 3)));
    el.textContent = fmtShort(displayedBank);
    if (p < 1) bankRaf = requestAnimationFrame(tick);
    else { displayedBank = target; el.textContent = fmtShort(target); }
  };
  bankRaf = requestAnimationFrame(tick);
}

function renderChipRack() {
  const salonObj = SALONS.find(s => s.id === data.salon) || SALONS[0];
  const visible = store.visibleChips().filter(v => v <= salonObj.maxBet).slice(0, 6);
  if (!visible.length) visible.push(1);
  if (!visible.includes(unit)) {
    unit = visible.find(v => v <= Math.max(5, data.balance / 10)) || visible[0];
  }
  const skin = data.cosmetics.chipSkin;
  $('#chips').innerHTML = visible.map((v, idx) => `
    <button class="chip3dBtn" data-unit="${v}" aria-pressed="${v === unit}" aria-label="${fmt(v)} jetons" title="${fmt(v)} jetons (${idx + 1})">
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
}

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

  const dailyReady = Date.now() - (data.lastDaily || 0) >= 3600 * 1000 * 12;
  const poolsReady = (data.tributePool >= 25) || (data.cashbackPool >= 25) || (data.balance < 10 && data.vault === 0 && !busy);
  $('#walletDot').hidden = !(dailyReady || poolsReady);

  const salonObj = SALONS.find(s => s.id === data.salon) || SALONS[0];
  $('#salonBtn').textContent = `♛ ${salonObj.name}`;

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
    alt.innerHTML = icon('rotate-ccw') + 'Rejouer';
    alt.disabled = locked || !roulette.hasPrevious() || roulette.hasBets();
    go.disabled = true;
    go.innerHTML = locked
      ? '🔒 Tirage en direct…'
      : roulette.hasBets()
      ? `✓ ${fmtShort(roulette.total())} en jeu`
      : 'Posez vos jetons';
  } else if (game === 'blackjack') {
    if (blackjack.inActiveHand() && !blackjack.isWaitingInsurance()) {
      alt.hidden = false;
      alt.disabled = busy;
      alt.innerHTML = 'Rester';
      go.innerHTML = 'Tirer une carte';
    } else if (blackjack.isFinishedScreen()) {
      go.innerHTML = icon('layers') + 'Rejouer';
    } else {
      go.innerHTML = icon('layers') + 'Distribuer';
    }
  } else if (game === 'slots') {
    const fs = slots.freeSpinsLeft();
    go.innerHTML = icon('play') + (busy ? 'En cours…' : fs > 0 ? `🔥 Free Spin (${fs})` : 'Tourner');
  } else if (game === 'crash') {
    if (crash.isFlying()) {
      go.disabled = !crash.hasLiveCashout();
      go.innerHTML = crash.hasLiveCashout() ? '💰 ENCAISSER !' : 'En vol…';
    } else {
      go.innerHTML = icon('rocket') + 'Décoller';
    }
  } else if (game === 'plinko') {
    alt.hidden = false;
    alt.disabled = false;
    alt.innerHTML = '⚡ ×10';
    go.disabled = false;
    go.innerHTML = icon('play') + 'Lâcher';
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
    notify('Termine la manche en cours avant de changer.');
    history.replaceState(null, '', '#' + game);
    return;
  }
  if (game === 'roulette' && roulette.hasBets() && !roulette.isLocked()) {
    roulette.clear(true);
    notify('Jetons non engagés rendus au solde.');
  }
  if (game === 'blackjack') blackjack.stop();
  if (game === 'slots') slots.stop();
  if (game === 'crash') crash.stop();
  if (game === 'plinko') plinko.stop();
  if (game === 'market') market.stop();
  leaveAdventure?.();
  leaveAdventure = null;

  game = next;
  roulette.setActiveView(game === 'roulette');

  const badgeTxt = game === 'roulette' ? 'DIRECT'
    : game === 'blackjack' ? '3D'
    : game === 'slots' ? '5×3'
    : game === 'crash' ? 'LIVE'
    : game === 'plinko' ? '×1000'
    : game === 'market' ? 'LUXE'
    : 'RPG';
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
    leaveAdventure = adventure({ store, root: $('#astral'), fire: game === 'phenix', sfx, notify, onUpdate: updateUI });
  } else {
    $('#astral').innerHTML = '';
    sfx('mood', 'lounge');
    if (game === 'roulette') { $('#other').innerHTML = ''; roulette.renderFeltState(); }
    else if (game === 'blackjack') blackjack.mount($('#other'));
    else if (game === 'slots') slots.mount($('#other'));
    else if (game === 'crash') crash.mount($('#other'));
    else if (game === 'plinko') plinko.mount($('#other'));
    else if (game === 'market') market.mount($('#other'));
  }
  renderChipRack();
  updateUI();
}

all('nav button').forEach(b => { b.onclick = () => { location.hash = b.dataset.game; }; });
window.addEventListener('hashchange', () => showGame(location.hash.slice(1)));

// ============================================================================
// BANQUE & COFFRE-FORT
// ============================================================================
function openWalletModal() {
  if ((game !== 'roulette' && busy) || blackjack.inActiveHand()) return notify('Termine la manche en cours.');
  store.tickPassive();

  const now = Date.now();
  const cdMs = Math.max(0, 12 * 3600 * 1000 - (now - (data.lastDaily || 0)));
  const dailyReady = cdMs === 0;
  const cdHours = (cdMs / 3600000).toFixed(1).replace('.', ',');
  const bailout = store.bailoutAmount();

  modal('Banque & Coffre-Fort', `
    <div class="vaultHero">
      <div><small>Solde</small><strong class="goldTxt">${fmt(data.balance)} 🪙</strong></div>
      <div><small>Coffre-Fort</small><strong>${fmt(data.vault)} 🪙</strong></div>
    </div>

    <div class="vaultActions">
      <input type="number" id="vaultAmt" min="1" step="50" value="${Math.max(50, Math.floor(data.balance / 2))}">
      <button class="qBtn gold" id="depVaultBtn">Déposer</button>
      <button class="qBtn" id="witVaultBtn">Retirer</button>
    </div>

    <div class="perksGrid">
      <div class="perkBox">
        <small>🎡 BONUS TOUTES LES 12H</small>
        <p>Gagne entre <b>50</b> et <b>1 000</b> jetons.</p>
        <button class="primary" id="spinDailyBtn" ${dailyReady ? '' : 'disabled'}>
          ${dailyReady ? '🎡 Réclamer le Bonus' : `Dans ${cdHours} h`}
        </button>
      </div>
      <div class="perkBox">
        <small>✨ REVENUS PASSIFS</small>
        <p>Luxe & Reliques : <b>${fmt(data.tributePool + data.cashbackPool)} 🪙</b></p>
        <button class="qBtn gold fullW" id="claimPoolsBtn" ${(data.tributePool + data.cashbackPool) > 0 ? '' : 'disabled'}>
          Encaisser +${fmt(data.tributePool + data.cashbackPool)} 🪙
        </button>
      </div>
    </div>

    ${data.balance < 10 && data.vault === 0 ? `
      <div class="bailoutBox">
        <p>Plus de jetons : reçois une cave de secours de <b>+${fmt(bailout)} jetons</b>.</p>
        <button class="primary" id="claimBailoutBtn">Recevoir +${fmt(bailout)} 🪙</button>
      </div>
    ` : ''}
  `);

  document.getElementById('depVaultBtn').onclick = () => {
    const v = Math.floor(Number(document.getElementById('vaultAmt').value) || 0);
    if (v <= 0 || v > data.balance) return notify('Montant invalide.');
    data.balance -= v; data.vault += v; save(); sfx('chip', 4); updateUI(); openWalletModal();
  };
  document.getElementById('witVaultBtn').onclick = () => {
    const v = Math.floor(Number(document.getElementById('vaultAmt').value) || 0);
    if (v <= 0 || v > data.vault) return notify('Montant supérieur au Coffre.');
    data.vault -= v; data.balance += v; save(); sfx('chip', 4); updateUI(); openWalletModal();
  };
  document.getElementById('spinDailyBtn').onclick = () => {
    if (!dailyReady) return;
    const segments = [50, 100, 100, 150, 200, 250, 350, 500, 1000];
    const prize = segments[store.rand(segments.length)];
    data.lastDaily = Date.now(); data.balance += prize; save(); sfx('cashout');
    notify(`🎡 Bonus reçu : +${fmt(prize)} jetons !`);
    $('#modal').close(); renderChipRack(); updateUI();
  };
  document.getElementById('claimPoolsBtn').onclick = () => {
    const tot = data.tributePool + data.cashbackPool;
    if (tot <= 0) return;
    data.balance += tot; data.tributePool = 0; data.cashbackPool = 0; save(); sfx('cashout');
    notify(`+${fmt(tot)} jetons ajoutés !`); updateUI(); openWalletModal();
  };
  const bailBtn = document.getElementById('claimBailoutBtn');
  if (bailBtn) bailBtn.onclick = () => {
    data.balance += bailout; save(); sfx('win');
    notify(`+${fmt(bailout)} jetons ajoutés.`); $('#modal').close(); renderChipRack(); updateUI();
  };
}

$('#wallet').onclick = openWalletModal;

// ============================================================================
// HUB SIMPLIFIÉ : VIP, 12 TROPHÉES CLAIRS & CLASSEMENT
// ============================================================================
function openEmpireModal(initialTab = 'trophies') {
  let activeTab = initialTab;

  function draw() {
    const wealth = store.totalWealth();
    const xpNeed = store.vipNeeded(data.vip);
    const board = [...RIVALS.map(r => ({ ...r, you: false })), { name: 'VOUS', wealth, title: store.vipTitle(), you: true }]
      .sort((a, b) => b.wealth - a.wealth);
    const myRank = board.findIndex(x => x.you) + 1;

    modal(`VIP ${data.vip} · ${store.vipTitle()}`, `
      <div class="empireSummary">
        <div><small>Patrimoine</small><strong class="goldTxt">${fmtShort(wealth)} 🪙</strong></div>
        <div><small>Rang</small><strong>#${myRank}</strong></div>
        <div><small>VIP ${data.vip}</small><strong>${fmt(data.xp)} / ${fmt(xpNeed)} XP</strong></div>
      </div>

      <div class="modalTabs">
        <button data-etab="trophies" class="${activeTab === 'trophies' ? 'on' : ''}">🏆 12 Trophées (${data.achievements.length}/12)</button>
        <button data-etab="hall" class="${activeTab === 'hall' ? 'on' : ''}">👑 Classement</button>
      </div>

      ${activeTab === 'trophies' ? `
        <div class="simpleTrophies">
          ${ACHIEVEMENTS.map(a => {
            const got = data.achievements.includes(a.id);
            return `
              <div class="sTrophy ${got ? 'done' : ''}">
                <span class="stIcon">${got ? a.icon : '🔒'}</span>
                <div class="stInfo"><b>${escapeHTML(a.name)}</b><small>${escapeHTML(a.desc)}</small></div>
                <strong class="stPrize">+${fmt(a.reward)} 🪙</strong>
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
    `, true);

    all('[data-etab]').forEach(b => { b.onclick = () => { activeTab = b.dataset.etab; sfx('chip'); draw(); }; });
  }
  draw();
}

$('#vipBtn').onclick = () => openEmpireModal('trophies');

// ============================================================================
// BOUTIQUE DIAMANT AVEC VRAIS APERÇUS VISUELS
// ============================================================================
function renderShopPreview(prefix, item) {
  if (prefix === 'chip') return `<img src="${getChipSprite(5000, item.id, true)}" alt="" class="shopChipPrev">`;
  if (prefix === 'table') return `<div class="shopTablePrev" style="background:radial-gradient(circle at 50% 45%,${item.c1},${item.c2});border-color:${item.accent}"><span style="color:${item.accent}">♛</span></div>`;
  if (prefix === 'ball') {
    const [g1, g2, g3] = item.grad;
    return `<div class="shopBallWrap"><div class="shopBallPrev" style="background:radial-gradient(circle at 32% 28%,${g1} 0%,${g2} 48%,${g3} 100%)"></div></div>`;
  }
  if (prefix === 'card') return `<div class="shopCardPrev" style="background:radial-gradient(circle,${item.c1},${item.c2});border-color:${item.border}"><span style="color:${item.border}">♛</span></div>`;
  return '';
}

function openShopModal() {
  const sections = [
    ['chipSkins',  'chip',  'chipSkin',  '🪙 Jetons 3D'],
    ['tableSkins', 'table', 'tableSkin', '🎨 Tapis de Table'],
    ['ballSkins',  'ball',  'ballSkin',  '⚪ Billes 3D'],
    ['cardBacks',  'card',  'cardBack',  '🃏 Dos de Cartes 3D']
  ];

  modal('Boutique Diamant', `
    ${sections.map(([listKey, prefix, prop, heading]) => `
      <h3 class="shopSecTitle">${heading}</h3>
      <div class="shopGrid">
        ${COSMETICS[listKey].map(item => {
          const tag = `${prefix}:${item.id}`;
          const owned = data.cosmetics.owned.includes(tag) || item.cost === 0;
          const equipped = data.cosmetics[prop] === item.id;
          const heroLock = (item.unlockPhoenix && data.phoenix.cleared < item.unlockPhoenix)
            ? `Kaël Niv. ${10 + item.unlockPhoenix}` : '';
          return `
            <div class="shopCard ${equipped ? 'equipped' : ''}">
              <div class="scTop">${renderShopPreview(prefix, item)}<div><strong>${escapeHTML(item.name)}</strong>${item.desc ? `<small>${escapeHTML(item.desc)}</small>` : ''}</div></div>
              <button data-shopitem="${tag}" data-prop="${prop}" data-id="${item.id}" data-cost="${item.cost}" data-lock="${heroLock}" class="qBtn ${equipped ? '' : 'gold'}" ${equipped || heroLock ? 'disabled' : ''}>
                ${equipped ? '✓ Équipé' : heroLock ? `🔒 ${heroLock}` : owned ? 'Équiper' : `${fmt(item.cost)} 🪙`}
              </button>
            </div>`;
        }).join('')}
      </div>
    `).join('')}
  `, true);

  all('[data-shopitem]').forEach(b => {
    b.onclick = () => {
      const tag = b.dataset.shopitem, prop = b.dataset.prop, id = b.dataset.id, cost = +b.dataset.cost;
      if (b.dataset.lock) return;
      if (!data.cosmetics.owned.includes(tag) && cost > 0) {
        if (data.balance < cost) return notify(`Manque ${fmt(cost - data.balance)} jetons.`);
        data.balance -= cost;
        data.cosmetics.owned.push(tag);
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
// MENU OPTIONS UNIFIÉ (Effets, Musique, Historique, Plein Écran)
// ============================================================================
$('#menuBtn').onclick = () => {
  modal('Options & Historique', `
    <div class="menuStack">
      <button class="qBtn fullW" id="mMusicBtn">🎵 Ouvrir Musique & Spotify</button>
      <button class="qBtn fullW" id="mSfxBtn">🔊 Réglages Effets de table</button>
      <button class="qBtn fullW" id="mHistBtn">📜 Historique des parties (${data.log.length})</button>
      <button class="qBtn fullW" id="mFsBtn">⛶ Mode Plein Écran</button>
    </div>
  `);
  $('#mMusicBtn').onclick = () => { $('#modal').close(); musicDock.openPanel(); };
  $('#mSfxBtn').onclick = () => {
    modal('Effets sonores de table', `
      <label class="volume"><span>Volume Effets</span>
        <input type="range" class="rgSlider" style="--pct:${data.mix.fx}%" min="0" max="100" value="${data.mix.fx}" id="vol_fx_only">
        <output>${data.mix.fx} %</output>
      </label>
    `);
    const el = $('#vol_fx_only');
    el.oninput = () => {
      data.mix.fx = +el.value;
      el.style.setProperty('--pct', el.value + '%');
      el.nextElementSibling.textContent = el.value + ' %';
      save();
    };
    el.onchange = () => sfx('chip');
  };
  $('#mHistBtn').onclick = () => {
    modal('Historique', data.log.length
      ? data.log.slice(0, 35).map(o => `
        <div class="record">
          <div><b>${escapeHTML(GAME_NAMES[o.g] || o.g)}</b><small>${escapeHTML(o.result)} · Mise ${fmt(o.bet)}</small></div>
          <b class="${o.win > o.bet ? 'green' : ''}">${o.win >= o.bet ? '+' : ''}${fmt(o.win - o.bet)}</b>
        </div>`).join('')
      : '<p>Aucune manche enregistrée.</p>');
  };
  $('#mFsBtn').onclick = () => {
    $('#modal').close();
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };
};

// SALONS
$('#salonBtn').onclick = () => {
  modal('Salons Privés', `
    <div class="questList">
      ${SALONS.map(s => {
        const unlocked = data.vip >= s.minVip;
        const active = data.salon === s.id;
        return `
          <div class="qCard ${active ? 'ready' : ''}">
            <div class="qcInfo"><strong>♛ ${escapeHTML(s.name)}</strong><small>${escapeHTML(s.sub)}</small></div>
            <button data-picksalon="${s.id}" class="qBtn ${unlocked && !active ? 'gold' : ''}" ${!unlocked || active ? 'disabled' : ''}>
              ${active ? '✓ Actif' : unlocked ? 'Entrer' : `🔒 VIP ${s.minVip}`}
            </button>
          </div>`;
      }).join('')}
    </div>
  `);
  all('[data-picksalon]').forEach(b => {
    b.onclick = () => { data.salon = b.dataset.picksalon; save(); sfx('win'); $('#modal').close(); renderChipRack(); updateUI(); };
  });
};

const RULES_HTML = {
  roulette: `<p>Roulette En Direct 24/7 : posez vos jetons 3D pendant 15,5 s puis le tirage tourne en direct pendant 6,5 s. Plein ×36 (ou jusqu’à ×500 en Lightning), Cheval ×18, Carré ×9, Douzaine ×3, Rouge/Noir ×2.</p>`,
  blackjack: `<p>Cliquez sur le cercle d’or pour empiler vos jetons 3D puis sur Distribuer. Blackjack Naturel paie 3:2 (×2,5).</p>`,
  slots: `<p>Royal Phoenix 5×3 · 20 lignes, Wilds Expansifs et Free Spins.</p>`,
  crash: `<p>Encaissez avant le crash sur la mise A ou B !</p>`,
  plinko: `<p>Choisissez 8, 12 ou 16 rangées et le niveau de risque (jusqu’à ×1000).</p>`,
  market: `<p>Achetez et négociez des biens de luxe pour gagner des dividendes passifs, spéculer à la revente ou mettre en gage.</p>`,
  aventure: `<p>Affrontez les Gardiens avec vos Runes et améliorez les 6 Reliques royales.</p>`,
  phenix: `<p>Kaël affronte les Maîtres du Volcan (Niveaux 11–20).</p>`
};

$('#rules').onclick = () => modal(GAME_NAMES[game], RULES_HTML[game] || RULES_HTML.roulette);

let secretCode = '';
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('#modal').open) return;
  if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

  if (/^[1-6]$/.test(e.key) && !busy) {
    const chips = store.visibleChips();
    const pick = chips[+e.key - 1];
    if (pick) { unit = pick; sfx('chip', 2); renderChipRack(); if (game === 'blackjack' && !blackjack.inActiveHand()) blackjack.render(); updateUI(); }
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
      if ((game !== 'roulette' && busy) || blackjack.inActiveHand()) return notify('Termine la manche avant.');
      modal('♛ Admin (ramig)', `
        <form id="adminCreditForm">
          <label class="fieldlabel">Jetons à créditer<input type="number" step="100" min="1" max="1000000000" required id="adminAmt" value="5000"></label>
          <button class="primary">Créditer</button>
        </form>
        <div class="adminQuickGrid">
          <button class="qBtn" id="admReset500">🔄 Reset 500 🪙</button>
          <button class="qBtn gold" id="admShards">+15 Cristaux & Braises</button>
          <button class="qBtn" id="admUnlockBoss">Débloquer Niveaux 1–20</button>
          <button class="qBtn" id="admTestShow">Fontaine 3D</button>
        </div>
      `);
      $('#adminAmt').select();
      $('#adminCreditForm').onsubmit = ev => {
        ev.preventDefault();
        const n = Math.floor(Number($('#adminAmt').value));
        if (!Number.isSafeInteger(n) || n <= 0) return;
        data.balance += n; store.checkWealthAchievements(); save(); renderChipRack(); updateUI(); $('#modal').close(); sfx('cashout');
      };
      $('#admReset500').onclick = () => { localStorage.removeItem('royalgold-v1'); location.reload(); };
      $('#admShards').onclick = () => { data.hero.stars += 15; data.phoenix.stars += 15; save(); sfx('relic'); notify('+15 ✦ & ✧'); };
      $('#admUnlockBoss').onclick = () => { data.hero.level = 10; data.hero.cleared = 10; data.phoenix.level = 10; data.phoenix.cleared = 10; save(); $('#modal').close(); if (game === 'aventure' || game === 'phenix') { const g = game; game = ''; showGame(g); } };
      $('#admTestShow').onclick = () => { $('#modal').close(); celebrateWin({ amount: 50000, mult: 100, title: 'JACKPOT ROYAL GOLD', subtitle: 'Le Royal Gold', sfx }); };
    }
  }
});

setInterval(() => { store.tickPassive(); updateUI(); }, 25000);

renderChipRack();
showGame(location.hash.slice(1) || 'roulette');
