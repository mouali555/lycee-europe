// Le Royal Gold — navigation, commandes communes et profil local
import { studio } from './audio.js?v=rg12';
import {
  createStore, SALONS, COSMETICS, RIVALS, ACHIEVEMENTS,
  fmt, fmtShort
} from './state.js?v=rg12';
import { getChipSprite, celebrateWin } from './chips3d.js?v=rg12';
import { createRouletteController } from './roulette-ui.js?v=rg12';
import { createBlackjackController, getCardBackTexture, getCardFrontTexture } from './blackjack.js?v=rg12';
import { createSlotsController, createCrashController, createPlinkoController } from './arcade.js?v=rg12';
import { createMarketController } from './market.js?v=rg12';
import { initMusicDock } from './radio.js?v=rg12';
import { adventure } from './astral.js?v=rg12';

const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const icon = n => `<svg class="icon" aria-hidden="true"><use href="/nova/icons.svg?v=rg12#${n}"/></svg>`;
const escapeHTML = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

all('[data-i]').forEach(e => { e.outerHTML = icon(e.dataset.i); });

const store = createStore();
const { data, save } = store;

let game = '';
let busy = false;
let unit = 10;
let toastTimer, achTimer, leaveAdventure, wheelPromise;
let musicDock;
let rackKey = '';
const modalEl = $('#modal');
const go = $('#go'), alt = $('#secondary');
const controls = $('#casinoBar');

function notify(text) {
  const el = modalEl.open ? $('#modalStatus') : $('#toast');
  if (modalEl.open) $('#toast').classList.remove('visible');
  el.textContent = text;
  el.hidden = false;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('visible');
    el.hidden = true;
  }, 3100);
}

function showBanner(kicker, title, rewardTxt) {
  const el = $('#achBanner');
  el.innerHTML = `<small>${escapeHTML(kicker)}</small><strong>${escapeHTML(title)}</strong><b>${escapeHTML(rewardTxt)}</b>`;
  el.classList.add('show');
  clearTimeout(achTimer);
  achTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

function modal(title, html, wide = false) {
  musicDock?.closePanel();
  modalEl.classList.toggle('wideModal', wide);
  $('#modalName').textContent = title;
  $('#modalStatus').hidden = true;
  $('#body').innerHTML = html;
  if (!modalEl.open) modalEl.showModal();
  else if (!modalEl.contains(document.activeElement)) $('#close').focus({preventScroll:true});
  modalEl.scrollTop = 0;
}

$('#close').onclick = () => modalEl.close();
modalEl.onclick = e => {
  const r = modalEl.getBoundingClientRect();
  if (e.target === modalEl && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) modalEl.close();
};

const playEffect = studio(data);
let interacted = false;
for (const type of ['pointerdown','keydown']) window.addEventListener(type, () => { interacted = true; }, { once:true, capture:true });
const sfx = (...args) => { if (interacted && !document.hidden) playEffect(...args); };
const netText = (n, short = false) => (n > 0 ? '+' : n < 0 ? '−' : '') + (short ? fmtShort : fmt)(Math.abs(n));
let lobbyScroll = 0, selection;
$('#lobby').addEventListener('click', e => {
  const tile = e.target.closest('a,button');
  if (tile) { selection = tile; lobbyScroll = window.scrollY; }
});
// Un double-clic physique ne doit pas être interprété comme deux mises.
document.addEventListener('click', e => {
  if (e.detail === 2 && !(game === 'crash' && crash.isFlying()) &&
    e.target.closest('#go,#secondary,#slotAutoBtn,#slotConfirmBuy,#rComboAdd,[data-buy-direct],[data-vunlock],[data-spot],[data-call],[data-racenum],[data-add]')) {
    e.preventDefault(); e.stopImmediatePropagation();
  }
}, true);

// Une ancienne copie de la page ne doit jamais écraser la dernière partie enregistrée.
let stale = false;
function showConflict() {
  if (stale) return;
  stale = true;
  musicDock?.closePanel();
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'conflictTitle');
  dialog.innerHTML = '<h2 id="conflictTitle">Partie mise à jour</h2><p>Un autre onglet a modifié ta partie. Recharge le jeu pour retrouver ton dernier solde.</p><button class="primary">Recharger le jeu</button>';
  dialog.addEventListener('cancel', e => e.preventDefault());
  dialog.querySelector('button').onclick = () => location.reload();
  document.body.appendChild(dialog);
  dialog.showModal();
}
window.addEventListener('storage', e => {
  if (e.storageArea === localStorage && (e.key === 'royalgold-v1' || e.key === null)) showConflict();
});
store.onEvent((type, p) => {
  if (type === 'conflict') return showConflict();
  if (type === 'storageError') return notify('Sauvegarde indisponible sur ce navigateur. Les changements resteront temporaires.');
  if (type === 'achievement') {
    sfx('relic');
    showBanner('Trophée débloqué', p.name, `+${fmt(p.prize)} jetons`);
  } else if (type === 'levelup') {
    sfx('levelup');
    showBanner(`Niveau VIP ${p.vip}`, p.title, `+${fmt(p.bonus)} jetons`);
  }
  updateUI();
});

const getUnit = () => unit;
const setBusyState = b => { busy = b; updateUI(); };
const shared = { store, sfx, notify, modal, getUnit, setBusyState, onUpdate: updateUI };
const roulette = createRouletteController(shared);
const blackjack = createBlackjackController(shared);
const slots = createSlotsController(shared);
const crash = createCrashController(shared);
const plinko = createPlinkoController(shared);
const market = createMarketController(shared);
const games = { blackjack, slots, crash, plinko, market, arcade: market };
const GAME_NAMES = {
  jeux: 'Salon de jeux', roulette: 'Roulette', blackjack: 'Blackjack', slots: 'Machine à sous',
  crash: 'Crash', plinko: 'Plinko', market: 'Marché de luxe', arcade: 'Arcade VIP',
  aventure: 'Aventure', phenix: 'Aventure · Phénix'
};
const isTable = () => ['roulette','blackjack','slots','crash','plinko'].includes(game);
const currentSalon = () => SALONS.find(s => s.id === data.salon) || SALONS[0];

function setupWheel() {
  if (wheelPromise) return;
  wheelPromise = import('./wheel.js?v=rg12').then(m => {
    const run = m.init($('#wheel'), (...args) => { if (game === 'roulette') sfx(...args); });
    run.setBallSkin(data.cosmetics.ballSkin);
    run.setLightning(data.lightning);
    return run;
  }).catch(() => null);
  roulette.mount($('#grid'), $('#mathead'), wheelPromise);
}

function applyTableSkin() {
  document.body.dataset.table = data.cosmetics.tableSkin || 'obsidian';
}
applyTableSkin();

function renderChipRack() {
  if (!isTable()) return;
  const { minBet, maxBet } = currentSalon();
  const values = store.visibleChips().filter(v => v >= minBet && v <= maxBet);
  if (!values.includes(minBet)) values.unshift(minBet);
  const visible = values.slice(0, 6);
  if (!visible.includes(unit)) unit = visible[0];
  const skin = data.cosmetics.chipSkin;
  const key = skin + visible.join('-');
  if (rackKey === key) return;
  rackKey = key;
  $('#chips').innerHTML = visible.map((v, idx) => `
    <button class="chip3dBtn" data-unit="${v}" aria-pressed="${v === unit}" aria-label="${fmt(v)} jetons" title="${fmt(v)} jetons (${idx + 1})">
      <img src="${getChipSprite(v, skin, false)}" alt="">
    </button>`).join('');
}
$('#chips').onclick = e => {
  const btn = e.target.closest('[data-unit]');
  if (!btn || btn.disabled || !isTable()) return;
  unit = Number(btn.dataset.unit);
  sfx('chip', 2);
  if (game === 'blackjack') blackjack.render();
  updateUI();
};

function currentStake() {
  if (game === 'roulette') return roulette.total();
  if (game === 'blackjack') return blackjack.suggestedStake();
  return games[game]?.stake?.() ?? 0;
}

function hasPendingBet() {
  return (game === 'roulette' && roulette.total() > 0) ||
    (game === 'blackjack' && blackjack.stake() > 0 && !blackjack.isFinishedScreen());
}

function availableBalance() {
  const reserved = game === 'roulette' && roulette.phase() === 'betting' ? roulette.total()
    : game === 'blackjack' && !blackjack.inActiveHand() && !blackjack.isFinishedScreen() ? blackjack.stake() : 0;
  return Math.max(0, data.balance - reserved);
}

function updateUI() {
  const balance = availableBalance();
  $('#bank').textContent = fmtShort(balance);
  $('#wallet').setAttribute('aria-label', `Mes jetons, ${fmt(balance)} disponibles`);
  const vipNum = $('#vipNum');
  if (vipNum) {
    vipNum.textContent = data.vip;
    $('#vipPill').setAttribute('aria-label', `Niveau VIP ${data.vip}, ${store.vipTitle()}`);
    $('#vipPill').title = `VIP ${data.vip} · ${store.vipTitle()}`;
  }
  if (!isTable()) return;
  const stake = currentStake();
  $('#stake').textContent = fmt(stake);
  $('#stake').title = fmt(stake);
  $('#stakeLabel').textContent = game === 'plinko' ? 'Par bille' : 'Mise';
  const last = data.log.find(o => o.g === game);
  $('#won').textContent = last ? netText(last.win - last.bet, true) : '—';
  $('#won').dataset.net = last ? Math.sign(last.win - last.bet) : 0;
  $('#won').title = last ? `Mise ${fmt(last.bet)} · Retour brut ${fmt(last.win)} · Net ${netText(last.win-last.bet)}` : 'Aucune partie';
  $('#salonBtn').textContent = currentSalon().name.replace(/^Salon /, '');
  $('#salonBtn').setAttribute('aria-label', currentSalon().name + ' · Changer de salon');

  const isRoulette = game === 'roulette';
  const locked = isRoulette && roulette.isLocked();
  const playingHand = game === 'blackjack' && blackjack.inActiveHand();
  const free = game === 'slots' && slots.isFreeSpins();
  const hideRack = playingHand || free;
  $('.stakesRow').hidden = hideRack;
  all('#chips button').forEach(b => {
    b.setAttribute('aria-pressed', Number(b.dataset.unit) === unit);
    b.disabled = hideRack || locked || busy;
  });
  $('#roulEdits').hidden = !isRoulette;
  $('#undo').disabled = $('#clear').disabled = !isRoulette || locked || !roulette.hasBets();
  alt.hidden = go.hidden = false;
  alt.disabled = go.disabled = busy;
  if (isRoulette) {
    go.hidden = true;
    alt.hidden = !roulette.hasPrevious();
    alt.innerHTML = icon('rotate-ccw') + 'Même mise';
    alt.disabled = locked || roulette.hasBets();
  } else if (game === 'blackjack') {
    alt.hidden = !playingHand || blackjack.isWaitingInsurance();
    go.hidden = blackjack.isWaitingInsurance();
    alt.textContent = 'Rester';
    go.textContent = playingHand ? 'Tirer' : blackjack.isFinishedScreen() ? 'Nouvelle main' : `Distribuer · ${fmt(stake)}`;
  } else if (game === 'slots') {
    alt.hidden = true;
    slots.updateControls();
    const fs = slots.freeSpinsLeft();
    go.innerHTML = icon('play') + (busy ? 'En cours…' : fs > 0 ? `Tour offert (${fs})` : 'Tourner');
  } else if (game === 'crash') {
    crash.refresh?.();
    alt.hidden = true;
    if (crash.isFlying()) {
      go.disabled = !crash.hasLiveCashout();
      crash.updateCashout();
    } else go.textContent = 'Décoller';
  } else if (game === 'plinko') {
    alt.textContent = `10 billes · ${fmt(10 * stake)}`;
    alt.title = `Lâcher 10 billes pour ${fmt(10 * stake)} jetons`;
    go.textContent = `1 bille · ${fmt(stake)}`;
  }
  $('.actions').hidden = alt.hidden && go.hidden;
}

$('#undo').onclick = () => roulette.undo();
$('#clear').onclick = () => roulette.clear();
alt.onclick = () => {
  if (busy || alt.hidden) return;
  if (game === 'roulette') return roulette.replay(1);
  if (game === 'blackjack') return blackjack.secondaryAction();
  if (game === 'plinko') return plinko.dropBurst();
};
go.onclick = () => {
  if (go.hidden || (busy && game !== 'crash')) return;
  if (game === 'slots') return slots.spin();
  games[game]?.primaryAction?.();
};

function canLeave() {
  if (game === 'roulette') return !(roulette.isLocked() && roulette.total() > 0);
  return !busy && !blackjack.inActiveHand() && !slots.isFreeSpins() && !crash.isFlying();
}

function showGame(next) {
  if (!Object.hasOwn(GAME_NAMES, next)) next = 'jeux';
  if (next === game) return;
  if (game && !canLeave()) {
    notify('Termine la manche avant de changer de jeu.');
    history.replaceState(null, '', '#' + game);
    return;
  }
  if (game === 'roulette' && roulette.hasBets() && !roulette.isLocked()) {
    roulette.clear(true);
    notify('Mises annulées. Tes jetons restent disponibles.');
  }
  const firstView = !game;
  const fromLobby = game === 'jeux';
  if (fromLobby) lobbyScroll = window.scrollY;
  const launch = fromLobby && next === 'crash' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prior = launch && $('.hero .rocket').getBoundingClientRect();
  if (modalEl.open) modalEl.close();
  musicDock?.closePanel();
  games[game]?.stop?.();
  leaveAdventure?.();
  leaveAdventure = null;
  game = next;
  document.title = GAME_NAMES[game] + ' · Le Royal Gold';
  document.body.dataset.view = game;
  const home = game === 'jeux';
  $('#lobby').hidden = !home;
  $('#play').hidden = home;
  for (const link of all('.tabs a')) link.setAttribute('aria-current', link.hash === '#' + game ? 'page' : 'false');
  $('#title').textContent = GAME_NAMES[game];
  const isRpg = game === 'aventure' || game === 'phenix';
  controls.hidden = $('#salonBtn').hidden = !isTable();
  $('#roulette').hidden = game !== 'roulette';
  $('#astral').hidden = !isRpg;
  $('#other').hidden = home || game === 'roulette' || isRpg;
  $('#astral').replaceChildren();
  $('#other').replaceChildren();
  renderChipRack();
  if (game === 'roulette') setupWheel();
  if (wheelPromise) roulette.setActiveView(game === 'roulette');
  if (isRpg) {
    leaveAdventure = adventure({ ...shared, root: $('#astral'), fire: game === 'phenix' });
  } else if (game === 'roulette') roulette.renderFeltState();
  else if (!home) games[game].mount($('#other'), game);
  updateUI();
  if (!firstView) (home ? selection || $('#lobbyTitle') : $('#title')).focus({ preventScroll: true });
  window.scrollTo(0, home ? lobbyScroll : 0);
  if (launch) {
    const ship = $('#vessel');
    if (ship?.animate && !ship.closest('.launched')) {
      const area = ship.parentElement.getBoundingClientRect();
      const dx = prior.x + prior.width * 166 / 520 - area.x - ship.offsetLeft;
      const dy = prior.y + prior.height * 254 / 360 - area.y - ship.offsetTop;
      ship.animate([{transform:`translate(calc(-31.923% + ${dx}px),calc(-70.556% + ${dy}px)) scale(${prior.width / ship.offsetWidth})`}, {transform:getComputedStyle(ship).transform}], {duration:300,easing:'ease-out'});
    }
  }
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', () => showGame(location.hash.slice(1)));

// Laisser Encaisser accessible pendant le vol.
document.querySelectorAll('header button, #rules, #salonBtn').forEach(btn => {
  btn.addEventListener('click', e => {
    if (game === 'crash' && crash.isFlying()) {
      e.stopImmediatePropagation();
      notify('Le vol est en cours.');
    }
  }, true);
});

const COOLDOWN = 12 * 3600000;
function canManage() {
  if (!data.pendingRoulette && canLeave() && !hasPendingBet() && !(game === 'plinko' && plinko.hasActiveBalls())) return true;
  notify('Termine la manche ou retire tes mises avant cette opération.');
  return false;
}

function openWalletModal() {
  if (!canManage()) return;
  store.tickPassive();
  const remaining = Math.max(0, data.lastDaily + COOLDOWN - Date.now());
  const minutes = Math.ceil(remaining / 60000);
  const cooldown = (minutes >= 60 ? Math.floor(minutes / 60) + ' h ' : '') + (minutes % 60) + ' min';
  const pool = data.tributePool + data.cashbackPool;
  const bailout = store.bailoutAmount();
  modal('Portefeuille', `
    <div class="vaultHero">
      <div><small>Disponibles</small><strong class="goldTxt">${fmt(data.balance)}</strong></div>
      <div><small>Dans le coffre</small><strong>${fmt(data.vault)}</strong></div>
    </div>
    ${data.balance < 10 && !data.vault ? `<button class="primary" id="claimBailoutBtn">Recevoir ${fmt(bailout)} jetons de secours</button>` : ''}
    <div class="record">
      <div><b>Bonus gratuit</b><small>Disponible toutes les 12 h</small></div>
      <button class="qBtn gold" id="spinDailyBtn" ${remaining ? 'disabled' : ''}>${remaining ? 'Dans ' + cooldown : 'Récupérer'}</button>
    </div>
    ${pool ? `<div class="record"><b>Revenus et remboursements</b>
      <button class="qBtn gold" id="claimPoolsBtn">Encaisser ${fmt(pool)}</button></div>` : ''}
    <p>Le coffre met tes jetons de côté. Tu peux les retirer à tout moment.</p>
    <div class="vaultActions">
      <input type="number" inputmode="numeric" id="vaultAmt" aria-label="Nombre de jetons" placeholder="Montant" min="1" step="1">
      <button class="qBtn" id="depVaultBtn">Déposer</button>
      <button class="qBtn" id="witVaultBtn" ${data.vault ? '' : 'disabled'}>Retirer</button>
    </div>
    <small>Jetons virtuels sans argent réel. Ta progression est enregistrée dans ce navigateur.</small>
  `);
  function finish(msg) {
    store.checkWealthAchievements();
    save();
    sfx('chip', 3);
    renderChipRack();
    updateUI();
    openWalletModal();
    notify(msg);
  }
  function transfer(from, to) {
    const n = $('#vaultAmt').valueAsNumber;
    if (!Number.isSafeInteger(n) || n < 1) return notify('Saisis un nombre entier de jetons.');
    if (n > data[from]) return notify(`Seulement ${fmt(data[from])} jetons disponibles.`);
    data[from] -= n;
    data[to] += n;
    finish(`${fmt(n)} jetons ${to === 'vault' ? 'déposés dans le coffre' : 'retirés du coffre'}.`);
  }
  $('#depVaultBtn').onclick = () => transfer('balance', 'vault');
  $('#witVaultBtn').onclick = () => transfer('vault', 'balance');
  $('#spinDailyBtn').onclick = () => {
    if (Date.now() - data.lastDaily < COOLDOWN) return;
    const prizes = [50, 100, 100, 150, 200, 250, 350, 500, 1000];
    const prize = prizes[store.rand(prizes.length)];
    data.lastDaily = Date.now();
    data.balance += prize;
    finish(`Bonus de ${fmt(prize)} jetons ajouté.`);
  };
  $('#claimPoolsBtn')?.addEventListener('click', () => {
    const amount = data.tributePool + data.cashbackPool;
    data.balance += amount;
    data.tributePool = data.cashbackPool = 0;
    finish(`${fmt(amount)} jetons ajoutés.`);
  });
  $('#claimBailoutBtn')?.addEventListener('click', () => {
    if (data.balance >= 10 || data.vault > 0) return;
    data.balance += bailout;
    finish(`${fmt(bailout)} jetons ajoutés.`);
  });
}
$('#wallet').onclick = openWalletModal;
$('#vipPill')?.addEventListener('click', () => openEmpireModal());

function openEmpireModal(initialTab = 'trophies') {
  let activeTab = initialTab;

  function draw() {
    const wealth = store.totalWealth();
    const xpNeed = store.vipNeeded(data.vip);
    const board = [...RIVALS.map(r => ({ ...r, you: false })), { name: 'Toi', wealth, title: store.vipTitle(), you: true }]
      .sort((a, b) => b.wealth - a.wealth);
    const myRank = board.findIndex(x => x.you) + 1;

    modal(`Niveau ${data.vip} · ${store.vipTitle()}`, `
      <div class="empireSummary">
        <div><small>Patrimoine</small><strong class="goldTxt">${fmtShort(wealth)}</strong></div>
        <div><small>Rang</small><strong>#${myRank}</strong></div>
        <div><small>VIP ${data.vip}</small><strong>${fmt(data.xp)} / ${fmt(xpNeed)} XP</strong></div>
      </div>

      <div class="modalTabs">
        <button data-etab="trophies" class="${activeTab === 'trophies' ? 'on' : ''}">Trophées (${data.achievements.length}/12)</button>
        <button data-etab="hall" class="${activeTab === 'hall' ? 'on' : ''}">Classement simulé</button>
      </div>

      ${activeTab === 'trophies' ? `
        <div class="simpleTrophies">
          ${ACHIEVEMENTS.map(a => {
            const got = data.achievements.includes(a.id);
            return `
              <div class="sTrophy ${got ? 'done' : ''}">
                <span class="stIcon">${icon(got ? 'trophy' : 'lock')}</span>
                <div class="stInfo"><b>${escapeHTML(a.name)}</b><small>${escapeHTML(a.desc)}</small></div>
                <strong class="stPrize">+${fmt(a.reward)}</strong>
              </div>`;
          }).join('')}
        </div>
      ` : `
        <div class="hallList">
          ${board.map((r, idx) => `
            <div class="hallRow ${r.you ? 'me' : ''}">
              <span class="hRank">#${idx + 1}</span>
              <div class="hName"><strong>${escapeHTML(r.name)}</strong><small>${escapeHTML(r.title)}</small></div>
              <strong class="goldTxt">${fmt(r.wealth)}</strong>
            </div>
          `).join('')}
        </div>
      `}
    `, true);

    all('[data-etab]').forEach(b => { b.onclick = () => { activeTab = b.dataset.etab; sfx('chip'); draw(); }; });
  }
  draw();
}

function renderShopPreview(prefix, item) {
  if (prefix === 'chip') return `<img src="${getChipSprite(5000, item.id, true)}" alt="" class="shopChipPrev">`;
  if (prefix === 'table') return `<div class="shopTablePrev" style="background:radial-gradient(circle at 50% 45%,${item.c1},${item.c2});border-color:${item.accent}"><span style="color:${item.accent}">${icon('crown')}</span></div>`;
  if (prefix === 'ball') {
    const [g1, g2, g3] = item.grad;
    return `<div class="shopBallWrap"><div class="shopBallPrev" style="background:radial-gradient(circle at 32% 28%,${g1} 0%,${g2} 48%,${g3} 100%)"></div></div>`;
  }
  if (prefix === 'card') return `<div class="shopCardPrev" style="background:radial-gradient(circle,${item.c1},${item.c2});border-color:${item.border}"><span style="color:${item.border}">${icon('crown')}</span></div>`;
  return '';
}

function scenePreview(prefix, item) {
  const equipped = data.cosmetics;
  const table = prefix === 'table' ? item : COSMETICS.tableSkins.find(x=>x.id===equipped.tableSkin) || COSMETICS.tableSkins[0];
  const chip = getChipSprite(25,prefix === 'chip' ? item.id : equipped.chipSkin,true);
  const card = getCardBackTexture(prefix === 'card' ? item.id : equipped.cardBack);
  return `<div class="sampleScene" style="background:radial-gradient(ellipse at 50% 30%,${table.c1},${table.c2});--accent:${table.accent}" aria-hidden="true">
     ${prefix === 'ball' ? `<img class="miniWheel" src="/nova/roulette.webp" alt="">${renderShopPreview(prefix,item)}` :
     `<img class="face" alt="" src="${getCardFrontTexture(0)}"><img class="deck" alt="" src="${card}">
       <img class="miniChip" alt="" src="${chip}"><img class="miniChip second" alt="" src="${chip}">`}
    </div>`;
}
function sampleSet() {
  $('.sampleSet').innerHTML = [getCardFrontTexture(13),getCardBackTexture(data.cosmetics.cardBack),getChipSprite(25,data.cosmetics.chipSkin,true)].map(src=>`<img src="${src}" alt="">`).join('');
}
sampleSet();
function openShopModal(active = 0) {
  if (!canManage()) return;
  const sections = [
    ['chipSkins', 'chip', 'chipSkin', 'Jetons'],
    ['tableSkins', 'table', 'tableSkin', 'Tapis'],
    ['ballSkins', 'ball', 'ballSkin', 'Billes'],
    ['cardBacks', 'card', 'cardBack', 'Cartes']
  ];
  const [listKey, prefix, prop] = sections[active];
  const list = COSMETICS[listKey];
  modal('Personnaliser ma table', `
    <div class="modalTabs">
      ${sections.map((s, i) => `<button data-cat="${i}" class="${active === i ? 'on' : ''}" aria-pressed="${active === i}">${s[3]}</button>`).join('')}
    </div>
    <p>Solde disponible <b class="goldTxt">${fmt(data.balance)} jetons</b></p>
    <div class="shopGrid">
    ${list.map((item, i) => {
      const owned = data.cosmetics.owned.includes(prefix + ':' + item.id) || !item.cost;
      const equipped = data.cosmetics[prop] === item.id;
      const locked = !owned && item.unlockPhoenix > data.phoenix.cleared;
      return `<div class="shopCard ${equipped ? 'equipped' : ''}">
        <div class="scTop">${renderShopPreview(prefix, item)}<strong>${escapeHTML(item.name)}</strong></div>
        <button data-shopitem="${i}" class="qBtn ${equipped ? '' : 'gold'}" >
        ${equipped ? 'Équipé' : locked ? `Verrouillé · Niv. ${10 + item.unlockPhoenix}` : owned ? 'Possédé · Voir' : `Voir · ${fmt(item.cost)} jetons`}
        </button>
      </div>`;
    }).join('')}
    </div>`, true);
  all('[data-cat]').forEach(btn => btn.onclick = () => {
    openShopModal(Number(btn.dataset.cat));
    $('[data-cat][aria-pressed=true]').focus({preventScroll:true});
  });
  all('[data-shopitem]').forEach(btn => btn.onclick = () => {
    const item = list[Number(btn.dataset.shopitem)];
    const tag = prefix + ':' + item.id;
    function equip() {
      data.cosmetics[prop] = item.id;
      save();
      applyTableSkin();
      sampleSet();
      wheelPromise?.then(run => run?.setBallSkin?.(data.cosmetics.ballSkin));
      renderChipRack();
      if (game === 'roulette') roulette.renderFeltState();
      if (game === 'blackjack') blackjack.render();
      sfx('chip');
      updateUI();
      openShopModal(active);
    }
    const owned = data.cosmetics.owned.includes(tag) || !item.cost;
    const equipped = data.cosmetics[prop] === item.id;
    const locked = !owned && item.unlockPhoenix > data.phoenix.cleared;
    const missing = item.cost - data.balance;
    const message = equipped ? 'Cet objet est équipé.' : locked ? `Bats le gardien du niveau ${10 + item.unlockPhoenix} pour pouvoir acheter cet objet.` :
      owned ? 'Tu possèdes cet objet.' : missing > 0 ? `Il manque ${fmt(missing)} jetons.` : `Solde après achat · ${fmt(-missing)} jetons`;
    modal(item.name, `${scenePreview(prefix,item)}<p>${escapeHTML(item.desc || 'Dos de carte pour le blackjack.')}</p>
      <p>${message}</p><div class="modalTabs"><button id="cancelShop">Retour</button>
      <button id="confirmShop" class="on" ${equipped || locked || (!owned && missing>0) ? 'disabled':''}>${equipped?'Équipé':owned?'Équiper':`Acheter et équiper · ${fmt(item.cost)}`}</button></div>`);
    $('#cancelShop').onclick = () => { openShopModal(active); $(`[data-shopitem="${list.indexOf(item)}"]`).focus(); };
    $('#confirmShop').onclick = () => {
      if (locked || equipped) return;
      if (!owned) {
        if (data.balance < item.cost || data.cosmetics.owned.includes(tag)) return;
        data.balance -= item.cost;
        data.cosmetics.owned.push(tag);
      }
      equip();
    };
  });
}
$('#custom').onclick = $('#shopBtn').onclick = () => openShopModal();

function openHistory() {
  modal('Historique', data.log.length
    ? '<p>Résultat net de chaque partie, après déduction de la mise.</p>' + data.log.map(o => `
      <div class="record">
        <div><b>${escapeHTML(GAME_NAMES[o.g] || o.g)}</b>
          <small>${escapeHTML(o.result)}</small><small>Mise ${fmt(o.bet)} · Retour brut ${fmt(o.win)}</small>
          <small>${new Date(o.t).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}</small></div>
        <b class="${o.win > o.bet ? 'green' : ''}"><small>Net</small>${netText(o.win - o.bet)} jeton${Math.abs(o.win-o.bet)>1?'s':''}</b>
      </div>`).join('')
    : '<p>Tu n’as pas encore joué. Tes 80 dernières manches apparaîtront ici.</p>');
}
$('#historyBtn').onclick = openHistory;

$('#menuBtn').onclick = () => {
  const links = [
    ['vipBtn', 'trophy', `Trophées · VIP ${data.vip}`, () => openEmpireModal()],
    ['mHistBtn', 'history', 'Historique', openHistory],
    ['mArcade', 'controller', 'Arcade VIP', () => { modalEl.close(); location.hash = 'arcade'; }],
    ['mMarket', 'bag', 'Marché de luxe', () => { modalEl.close(); location.hash = 'market'; }],
    ['mShopBtn', 'sliders', 'Personnaliser', () => openShopModal()],
    ['mSalons', 'crown', 'Salons de jeu', openSalons],
    ['mMusicBtn', 'music', 'Musique', () => {
      modalEl.close();
      musicDock ??= initMusicDock({ store });
      musicDock.openPanel();
    }]
  ];
  if (document.fullscreenEnabled) links.push(['mFsBtn', 'maximize', document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran', () => {
    modalEl.close();
    (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())
      .catch(() => notify('Plein écran indisponible.'));
  }]);
  modal('Menu', `<div class="menuStack">
    ${links.map(([id, glyph, label]) => `<button id="${id}">${icon(glyph)}${label}${icon('right')}</button>`).join('')}
    <label class="volume"><span>Effets sonores</span>
      <input type="range" class="rgSlider" style="--pct:${data.mix.fx}%" min="0" max="100" value="${data.mix.fx}" id="vol_fx_only">
      <output>${data.mix.fx} %</output>
    </label>
  </div>`);
  links.forEach(([id,,,handler]) => { $('#' + id).onclick = handler; });
  const slider = $('#vol_fx_only');
  slider.oninput = () => {
    data.mix.fx = Number(slider.value);
    slider.style.setProperty('--pct', slider.value + '%');
    slider.nextElementSibling.textContent = slider.value + ' %';
    save();
  };
  slider.onchange = () => sfx('chip');
};

function openSalons() {
  if (!canManage()) return;
  modal('Salons de jeu', `<div class="questList">
    ${SALONS.map(s => {
      const unlocked = data.vip >= s.minVip;
      const active = data.salon === s.id;
      return `<div class="qCard ${active ? 'ready' : ''}">
        <div class="qcInfo"><strong>${s.name}</strong><small>${fmt(s.minBet)} à ${fmt(s.maxBet)} jetons</small></div>
        <button data-picksalon="${s.id}" class="qBtn ${unlocked && !active ? 'gold' : ''}" ${!unlocked || active ? 'disabled' : ''}>
          ${active ? 'Actif' : unlocked ? 'Entrer' : `VIP ${s.minVip}`}
        </button>
      </div>`;
    }).join('')}
  </div>`);
  all('[data-picksalon]').forEach(b => b.onclick = () => {
    data.salon = b.dataset.picksalon;
    unit = currentSalon().minBet;
    save();
    modalEl.close();
    renderChipRack();
    if (game === 'blackjack') blackjack.render();
    updateUI();
  });
}
$('#salonBtn').onclick = openSalons;

const rules = {
  roulette: [
    'Choisis un jeton et touche un numéro, une couleur ou une zone du tapis. Chaque pression ajoute un jeton. Les mises sont validées automatiquement à la fin du décompte.',
    'Un tour dure 22 secondes. Tu as 15,5 secondes pour miser, puis la bille tourne pendant 6,5 secondes. La roulette est une simulation synchronisée.',
    'Un numéro rapporte ×36, deux ×18, trois ×12, quatre ×9 et six ×6. Une colonne ou une douzaine rapporte ×3. Les chances simples rapportent ×2 et perdent au zéro. Ces montants incluent la mise.',
    'Ouvre Intersections pour choisir une combinaison précise, miser sur des voisins ou consulter les statistiques.',
    'Avec le mode Éclair, un numéro seul rapporte ×30 ou de ×50 à ×500 si la foudre le désigne.'
  ],
  blackjack: [
    'Choisis un jeton puis distribue. Pour miser davantage, pose plusieurs jetons sur la table avant de distribuer.',
    'Approche-toi de 21 sans dépasser. Tire une carte ou reste sur ton score. Un as vaut 1 ou 11, les figures valent 10. Le croupier s’arrête à partir de 17.',
    'Une victoire rapporte ×2, un blackjack naturel ×2,5. En cas d’égalité, tu récupères ta mise. Avec deux cartes, tu peux aussi doubler, abandonner pour récupérer la moitié ou séparer deux cartes de même rang.',
    'Si le croupier montre un as, l’assurance coûte une demi-mise et rapporte ×3 en cas de blackjack du croupier. Les paris annexes sont facultatifs.',
    'Paires paie si tes deux premières cartes sont de même rang. Pour 21 + 3, tes deux cartes et celle du croupier doivent former une suite, une couleur ou un brelan.'
  ],
  slots: [
    'Choisis ta mise pour les 20 lignes, puis touche Tourner. Les combinaisons se lisent de gauche à droite. Le joker remplace tous les symboles sauf le Bonus.',
    'Avec 3, 4 ou 5 Bonus, tu obtiens 8, 10 ou 12 tours offerts. Les gains sur les lignes augmentent le multiplicateur jusqu’à ×10. Un nouveau groupe de 3 Bonus ou plus ajoute 4 tours.',
    'Le retour des rouleaux correspond aux points des lignes et des Bonus multipliés par la mise, divisés par 20, puis multipliés par le coefficient des tours offerts. Le total est arrondi au jeton inférieur. Un jackpot éventuel est ajouté ensuite.',
    'Le bouton Bonus ×100 permet d’acheter les tours bonus pour 100 fois ta mise, après confirmation. Les jackpots Mini, Major et Grand sont accessibles dès 50, 100 et 500 jetons de mise.'
  ],
  crash: [
    'Choisis ta mise puis touche Décoller. Le multiplicateur monte jusqu’à un arrêt imprévisible. Encaisse avant cet arrêt pour récupérer ta mise multipliée. Sinon, tu la perds.',
    'Tu peux ajouter une deuxième mise et choisir un seuil automatique pour chacune. Le bouton Encaisser récupère toutes les mises encore en vol.'
  ],
  plinko: [
    'Choisis la mise par bille, le nombre de rangées et le risque. Une bille rebondit de chaque côté des picots et termine dans une case.',
    'Le multiplicateur de la case s’applique à ta mise. Le résultat est arrondi au jeton inférieur pour chaque bille. Le bouton « 10 billes » affiche le coût total.'
  ],
  aventure: [
    'Choisis un gardien et commence le duel. Conserve les runes utiles, relance les autres, puis attaque. Surveille tes points de vie et le prochain coup adverse.',
    'Les victoires permettent de progresser et d’améliorer tes reliques. Bats le dixième gardien pour ouvrir le chapitre du Phénix.'
  ],
  phenix: ['Affronte les gardiens des niveaux 11 à 20. Dépense tes braises pour renforcer tes reliques.'],
  market: ['Achète un bien au prix affiché ou négocie. Sa cote change toutes les trois minutes. Les biens libres génèrent des revenus à récupérer dans le portefeuille.',
    'Un bien en gage cesse de rapporter. Pour le récupérer, rembourse la somme empruntée majorée de 15 %.'],
  arcade: ['Essaie les cinq mini-jeux gratuitement. La démo ne rapporte aucun jeton et ne modifie pas les records. Débloque un jeu avec tes jetons virtuels pour conserver tes résultats.']
};
$('#rules').onclick = () => modal(GAME_NAMES[game], rules[game].map(p => `<p>${p}</p>`).join(''));

let secretCode = '';
document.addEventListener('keydown', e => {
  if (stale || e.ctrlKey || e.altKey || e.metaKey || modalEl.open || e.defaultPrevented) return;
  if (document.querySelector('.musicDock.expanded') || e.target.closest?.('input, select, textarea, [contenteditable]')) return;
  if ($('#winShow.active')) {
    if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); $('#winShow').click(); }
    return;
  }
  if (e.repeat) return;
  if (isTable() && /^[1-6]$/.test(e.key)) all('#chips button')[Number(e.key) - 1]?.click();
  if (e.key.toLowerCase() === 'z' && game === 'roulette') $('#undo').click();
  if (e.key.toLowerCase() === 'r' && game === 'roulette') alt.click();
  if (e.code === 'Space' && isTable() && !go.hidden && !e.target.closest?.('button, a, summary')) {
    e.preventDefault();
    go.click();
  }
  if (e.key.length === 1 && e.key !== ' ' && !e.repeat) {
    secretCode = (secretCode + e.key.toLowerCase()).slice(-5);
    if (secretCode === 'ramig') {
      secretCode = '';
      if (!canManage()) return;
      modal('Administration', `
        <form id="adminCreditForm">
          <label class="fieldlabel">Jetons à créditer<input type="number" step="1" min="1" max="1000000000" required id="adminAmt" value="5000"></label>
          <button class="primary">Créditer</button>
        </form>
        <div class="adminSection">
          <h3>Niveau VIP (actuel : ${data.vip} · ${escapeHTML(store.vipTitle())})</h3>
          <form id="adminVipForm" class="adminVipRow">
            <input type="number" step="1" min="1" max="100" required id="adminVipAmt" value="${Math.min(100, data.vip + 1)}" aria-label="Niveau VIP cible">
            <button class="qBtn gold" type="submit">Définir niveau</button>
          </form>
          <div class="adminVipBtns">
            <button class="qBtn" type="button" data-vipadd="1">+1 niv.</button>
            <button class="qBtn" type="button" data-vipadd="5">+5 niv.</button>
            <button class="qBtn" type="button" data-vipadd="10">+10 niv.</button>
            <button class="qBtn gold" type="button" id="admVipMax">VIP MAX (100)</button>
          </div>
        </div>
        <div class="adminSection">
          <div class="adminQuickGrid">
            <button class="qBtn" id="admReset500">Réinitialiser à 500</button>
            <button class="qBtn gold" id="admShards">+15 Cristaux & Braises</button>
            <button class="qBtn" id="admUnlockBoss">Débloquer Niveaux 1–20</button>
            <button class="qBtn" id="admTestShow">Fontaine 3D</button>
          </div>
        </div>
      `);
      $('#adminAmt').select();
      const applyVipLevel = nextLvl => {
        const clamped = Math.max(1, Math.min(100, Math.floor(Number(nextLvl) || 1)));
        const increased = clamped > data.vip;
        data.vip = clamped;
        data.xp = 0;
        if (data.vip >= 8) store.unlockAchievement('vip_8');
        save();
        updateUI();
        sfx(increased ? 'levelup' : 'chip');
        showBanner(`Niveau VIP ${data.vip}`, store.vipTitle(), increased ? 'Niveau augmenté' : 'Niveau défini');
        $('#modal').close();
      };
      $('#adminVipForm').onsubmit = ev => {
        ev.preventDefault();
        applyVipLevel($('#adminVipAmt').value);
      };
      all('[data-vipadd]').forEach(btn => {
        btn.onclick = () => applyVipLevel(data.vip + Number(btn.dataset.vipadd));
      });
      $('#admVipMax').onclick = () => applyVipLevel(100);
      $('#adminCreditForm').onsubmit = ev => {
        ev.preventDefault();
        const n = Math.floor(Number($('#adminAmt').value));
        if (!Number.isSafeInteger(n) || n <= 0) return;
        data.balance += n; store.checkWealthAchievements(); save(); renderChipRack(); updateUI(); $('#modal').close(); sfx('cashout');
      };
      $('#admReset500').onclick = () => { if (confirm('Effacer la progression de ce navigateur et repartir avec 500 jetons ?')) { localStorage.removeItem('royalgold-v1'); location.reload(); } };
      $('#admShards').onclick = () => { data.hero.stars += 15; data.phoenix.stars += 15; save(); sfx('relic'); notify('+15 ✦ & ✧'); };
      $('#admUnlockBoss').onclick = () => { data.hero.level = 10; data.hero.cleared = 10; data.phoenix.level = 10; data.phoenix.cleared = 10; save(); $('#modal').close(); if (game === 'aventure' || game === 'phenix') { const g = game; game = ''; showGame(g); } };
      $('#admTestShow').onclick = () => { $('#modal').close(); celebrateWin({ amount: 50000, mult: 100, title: 'JACKPOT ROYAL GOLD', subtitle: 'Le Royal Gold', sfx }); };
    }
  }
});


setInterval(() => {
  if (stale || document.hidden || !canLeave() || hasPendingBet() || plinko.hasActiveBalls()) return;
  store.tickPassive();
  updateUI();
}, 25000);
if (data.pendingRoulette) setupWheel();
const initial = data.pendingBlackjack ? 'blackjack' : location.hash.slice(1) || 'jeux';
if (initial === 'blackjack' && location.hash !== '#blackjack') history.replaceState(null, '', '#blackjack');
showGame(initial);
window.addEventListener('pageshow', () => window.scrollTo(0, 0), { once: true });


