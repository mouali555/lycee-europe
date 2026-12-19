// Jetons virtuels, montants entiers. Les seuils de Crash sont stockés en centièmes.
import { celebrateWin } from './chips3d.js?v=rg12';
import { SALONS, fmt, fmtShort } from './state.js?v=rg12';

const $ = id => document.getElementById(id);

function canWager(data, bet, notify) {
  const limits = SALONS.find(s => s.id === data.salon) || SALONS[0];
  if (!Number.isSafeInteger(bet) || bet < limits.minBet || bet > limits.maxBet) {
    notify(`Choisis une mise de ${fmt(limits.minBet)} à ${fmt(limits.maxBet)} jetons.`);
    return false;
  }
  if (bet > data.balance) {
    notify('Solde insuffisant. Réduis ta mise.');
    return false;
  }
  return true;
}

// ─── Machine à sous ─────────────────────────────────────────────────────────
// Les prix sont exprimés en multiples de la mise par ligne, sauf le Bonus.
export const SLOT_SYMBOLS = [
  { id: 'wild',    name: 'Joker Phénix',     weight: 4,  pays: [0, 0, 25, 90, 400],  color: '#ff9d3b' },
  { id: 'scatter', name: 'Œil Royal',       weight: 3,  pays: [0, 0, 2,  10, 40],   color: '#6ce3ff' },
  { id: 'crown',   name: 'Couronne d’Or',   weight: 7,  pays: [0, 0, 15, 55, 220],  color: '#ffd66b' },
  { id: 'diamond', name: 'Diamant Solaire', weight: 9,  pays: [0, 0, 10, 35, 130],  color: '#9be8ff' },
  { id: 'chalice', name: 'Calice Royal',    weight: 12, pays: [0, 0, 8,  24, 85],   color: '#d79eff' },
  { id: 'A',       name: 'As Impérial',     weight: 18, pays: [0, 0, 5,  14, 45],   color: '#f5d07a' },
  { id: 'K',       name: 'Roi Écarlate',    weight: 20, pays: [0, 0, 4,  11, 35],   color: '#ff6b81' },
  { id: 'Q',       name: 'Dame Émeraude',   weight: 23, pays: [0, 0, 3,  9,  28],   color: '#5ce6b0' },
  { id: 'J',       name: 'Valet Saphir',    weight: 26, pays: [0, 0, 2,  7,  22],   color: '#8ab8ff' }
];

export const PAYLINES = [
  [1,1,1,1,1], [0,0,0,0,0], [2,2,2,2,2], [0,1,2,1,0], [2,1,0,1,2],
  [0,0,1,2,2], [2,2,1,0,0], [1,0,0,0,1], [1,2,2,2,1], [0,1,1,1,0],
  [2,1,1,1,2], [1,0,1,2,1], [1,2,1,0,1], [0,1,0,1,0], [2,1,2,1,2],
  [1,1,0,1,1], [1,1,2,1,1], [0,2,0,2,0], [2,0,2,0,2], [0,2,2,2,0]
];

// Un seul prix par ligne. Trois jokers suivis d'un Bonus paient bien
// comme trois jokers. S'ils complètent un autre symbole, garder le meilleur prix.
export function scoreSlots(grid, bet, multiplier = 1) {
  const wins = [], hits = new Set(), bonus = [];
  let units = 0;
  for (const line of PAYLINES) {
    const sequence = line.map((row, col) => grid[row][col]);
    let leading = 0;
    while (sequence[leading] === 0) leading++;
    let count = leading, pay = SLOT_SYMBOLS[0].pays[leading - 1] || 0;
    const target = sequence[leading];
    if (target > 1) {
      let n = leading;
      while (sequence[n] === target || sequence[n] === 0) n++;
      const combined = SLOT_SYMBOLS[target].pays[n - 1];
      if (combined > pay) { count = n; pay = combined; }
    }
    if (!pay) continue;
    units += pay;
    wins.push({ line, count });
    for (let c = 0; c < count; c++) hits.add(line[c] * 5 + c);
  }
  grid.flat().forEach((symbol, i) => { if (symbol === 1) bonus.push(i); });
  if (bonus.length >= 3) {
    bonus.forEach(i => hits.add(i));
    units += PAYLINES.length * SLOT_SYMBOLS[1].pays[Math.min(4, bonus.length - 1)];
  }
  // Une seule division en fin de calcul, pour éviter de perdre un jeton par erreur d'arrondi.
  return { units, win: Math.floor(units * bet * multiplier / PAYLINES.length), wins, hits, scatters: bonus.length };
}

export function createSlotsController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, rand } = store;
  const totalWeight = SLOT_SYMBOLS.reduce((s, x) => s + x.weight, 0);
  let host = null, turbo = false, busy = false;
  let autoLeft = 0, autoBet = 0, nextTimer, reelTimer, finishSpin;
  let grid = [[2, 5, 3, 6, 2], [0, 2, 1, 2, 4], [7, 4, 8, 5, 6]];
  let bonus = data.slotBonus;
  if (!bonus || !Number.isSafeInteger(bonus.left) || bonus.left < 1 || bonus.left > 1000 ||
      !Number.isSafeInteger(bonus.bet) || bonus.bet < 1 || bonus.bet > Math.max(...SALONS.map(s => s.maxBet)) ||
      !Number.isInteger(bonus.mult) || bonus.mult < 2 || bonus.mult > 10) bonus = null;

  function pickSymbol(free) {
    if (free && rand(100) < 5) return 0;
    let r = rand(totalWeight);
    return SLOT_SYMBOLS.findIndex(s => (r -= s.weight) < 0);
  }

  function roll(free, buy) {
    const next = [[], [], []], expanded = new Set();
    const forced = new Set();
    if (buy) {
      const cols = [0, 1, 2, 3, 4];
      for (let n = 0; n < 3; n++) forced.add(cols.splice(rand(cols.length), 1)[0]);
    }
    for (let c = 0; c < 5; c++) {
      let hasScatter = false, hasWild = false;
      const bonusRow = forced.has(c) ? rand(3) : -1;
      for (let r = 0; r < 3; r++) {
        let s = pickSymbol(free);
        if (s === 1 && (hasScatter || forced.has(c))) s = 5 + rand(4);
        if (r === bonusRow) s = 1;
        if (s === 1) hasScatter = true;
        if (s === 0) hasWild = true;
        next[r][c] = s;
      }
      if (c > 0 && c < 4 && hasWild && !hasScatter && rand(100) < (free ? 32 : 18)) {
        next[0][c] = next[1][c] = next[2][c] = 0;
        expanded.add(c);
      }
    }
    return { next, expanded };
  }

  function mount(el) {
    host = el;
    host.innerHTML = `
      <div id="slotsArena" class="slotsArena rgArcade">
        <div class="jackpotTicker" aria-label="Jackpots">
          ${[['Mini', 50], ['Major', 100], ['Grand', 500]].map(([name, min]) => `
            <div class="jpBox" title="À partir de ${min} jetons misés">
              <small>${name}</small><strong id="jp${name}"></strong>
            </div>`).join('')}
        </div>
        <div class="slotCabinet">
          <div class="reels5x3" id="reels5x3" role="img"></div>
          <svg id="paylineSvg" viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true"></svg>
          <div id="slotWinFlash" class="slotWinFlash" hidden aria-live="polite"></div>
        </div>
        <div class="arcStatus" id="slotStatus" role="status">Aligne trois symboles depuis la gauche.</div>
        <div class="slotCtrls">
          <button id="slotTurboBtn" aria-pressed="${turbo}">Rapide</button>
          <button id="slotAutoBtn">10 tours</button>
          <button id="slotBuyBonus">Bonus ×100</button>
        </div>
        <div class="slotConfirm" id="slotConfirm" hidden>
          <span id="slotCost"></span>
          <button id="slotCancelBuy">Annuler</button>
          <button id="slotConfirmBuy">Confirmer</button>
        </div>
      </div>`;
    $('slotAutoBtn').title = 'Le prix total correspond à 10 tours payants. Tu peux arrêter la série à tout moment.';
    $('slotTurboBtn').onclick = () => {
      turbo = !turbo;
      $('slotTurboBtn').setAttribute('aria-pressed', String(turbo));
      sfx('chip');
    };
    $('slotAutoBtn').onclick = () => {
      if (autoLeft) return cancelAuto();
      if (busy || bonus) return;
      autoBet = getUnit();
      autoLeft = 10;
      spin();
    };
    $('slotBuyBonus').onclick = () => {
      const bet = getUnit();
      if (busy || bonus || autoLeft) return;
      if (bet * 100 > data.balance) return notify(`Le bonus coûte ${fmt(bet * 100)} jetons. Réduis ta mise.`);
      if (!canWager(data, bet * 100, notify)) return;
      $('slotCost').textContent = `Au moins 8 tours bonus pour ${fmt(bet * 100)} jetons`;
      $('slotConfirm').hidden = false;
      $('slotConfirmBuy').onclick = () => {
        $('slotConfirm').hidden = true;
        if (getUnit() !== bet) return notify('Ta mise a changé. Vérifie le prix du bonus.');
        if (!busy && !bonus && !autoLeft) spin(true);
      };
      $('slotCancelBuy').focus();
    };
    $('slotCancelBuy').onclick = () => { $('slotConfirm').hidden = true; $('slotBuyBonus').focus(); };
    renderGrid();
    updateControls();
    if (bonus) $('slotStatus').textContent = bonusLabel();
  }

  function bonusLabel() {
    return `${bonus.left} tour${bonus.left > 1 ? 's offerts' : ' offert'} · Gains ×${bonus.mult}`;
  }

  function updateControls() {
    if (!host || !$('reels5x3')) return;
    const auto = $('slotAutoBtn');
    auto.textContent = autoLeft ? `Arrêter (${autoLeft})` : `10 tours · ${fmt(10 * getUnit())}`;
    $('slotBuyBonus').textContent = `Bonus ×100 · ${fmt(getUnit() * 100)}`;
    auto.setAttribute('aria-pressed', String(autoLeft > 0));
    auto.disabled = !autoLeft && (busy || !!bonus);
    $('slotBuyBonus').disabled = !!(busy || bonus || autoLeft);
    for (const key of ['Mini', 'Major', 'Grand']) {
      const amount = data.jackpots[key.toLowerCase()];
      $('jp' + key).textContent = amount < 1e6 ? fmt(amount) : fmtShort(amount);
    }
  }

  function column(c) {
    return grid.map((row, r) => {
      const sym = SLOT_SYMBOLS[row[c]];
      const svg = `<img src="/nova/reel${row[c]}.webp" alt="${sym.name}">${row[c]<2?`<b>${row[c]?'Bonus':'Joker'}</b>`:''}`;
      return `<div class="slotCell sym-${sym.id}" title="${sym.name}">${svg}</div>`;
    }).join('');
  }

  const LINE_COLORS = ['#ffcb66', '#4ce6a8', '#78d8ff', '#ff82a8', '#d7a8ff', '#ffa654', '#ffe994', '#72f0dc'];
  function renderGrid(hits = new Set(), wins = [], expanded = new Set()) {
    const reels = $('reels5x3');
    if (!reels) return;
    reels.innerHTML = grid[0].map((_, c) =>
      `<div class="slotCol ${expanded.has(c) ? 'expandedWild' : ''}">${column(c)}</div>`).join('');
    for (const n of hits) reels.children[n % 5].children[Math.floor(n / 5)].classList.add('winSym');
    reels.setAttribute('aria-label', grid.map(row => row.map(i => SLOT_SYMBOLS[i].name).join(', ')).join('. '));
    // Afficher toutes les lignes gagnantes (jusqu'à 8) avec des tracés distincts et lumineux
    $('paylineSvg').innerHTML = wins.slice(0, 8).map(({ line, count }, idx) => {
      const col = LINE_COLORS[idx % LINE_COLORS.length];
      const pts = line.slice(0, count).map((r, c) => `${c * 100 + 50},${r * 100 + 50}`).join(' ');
      return `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>`;
    }).join('');
  }

  function cancelAuto() {
    autoLeft = 0;
    if (!bonus) clearTimeout(nextTimer);
    updateControls();
    if (!busy && host) { setBusyState(false); onUpdate(); }
  }

  function jackpot(bet) {
    if (bet < 50) return null;
    const roll = rand(50000);
    if (roll >= 10) return null;
    const key = !roll && bet >= 500 ? 'grand' : roll <= 3 && bet >= 100 ? 'major' : 'mini';
    const value = data.jackpots[key];
    data.jackpots[key] = { mini: 500, major: 2500, grand: 25000 }[key];
    return { key, value };
  }

  function spin(buy = false) {
    if (!host || busy) return;
    clearTimeout(nextTimer);
    const free = !!bonus;
    const bet = bonus?.bet ?? (autoLeft ? autoBet : getUnit());
    const cost = free ? 0 : buy ? bet * 100 : bet;
    if (!free && !canWager(data, cost, notify)) return cancelAuto();
    if (!free && autoLeft) autoLeft--;
    busy = true;
    data.balance -= cost;
    setBusyState(true);
    $('slotConfirm').hidden = true;
    const winFlash = $('slotWinFlash');
    if (winFlash) winFlash.hidden = true;
    $('slotStatus').textContent = free ? bonusLabel() : 'Les rouleaux tournent…';
    $('paylineSvg').innerHTML = '';
    updateControls();
    const { next, expanded } = roll(free, buy);
    const reels = [...$('reels5x3').children];
    for (const reel of reels) {
      reel.className = 'slotCol spinningCol';
      for (const cell of reel.children) cell.classList.remove('winSym');
    }

    // Règlement unique, y compris si la page est rechargée pendant l'animation.
    finishSpin = (leaving = false) => {
      clearTimeout(reelTimer);
      finishSpin = null;
      grid = next;
      const mult = bonus?.mult ?? 1;
      const { units, win, hits, wins, scatters } = scoreSlots(grid, bet, mult);
      const prize = jackpot(bet);
      const total = win + (prize?.value || 0);
      if (free) {
        bonus.left--;
        if (win > 0) bonus.mult = Math.min(10, mult + 1);
      }
      if (scatters >= 3) {
        if (free) bonus.left += 4;
        else bonus = { bet, left: 8 + (scatters - 3) * 2, mult: 2 };
      }
      if (!bonus?.left) bonus = null;
      data.slotBonus = bonus;
      const lines = `${wins.length} ligne${wins.length > 1 ? 's' : ''}`;
      const summary = prize ? 'Jackpot ' + prize.key :
        scatters >= 3 ? `${scatters} Bonus` : wins.length ? lines + (free ? ' ×' + mult : '') : 'Aucune ligne';
      store.recordRound({ game: 'slots', bet: cost, win: total, result: summary });
      if (prize || scatters >= 3) store.unlockAchievement('slot_fs');
      busy = false;
      renderGrid(hits, wins, expanded);
      const calculation = units ? `${fmt(units)} points × ${fmt(bet)} / 20${mult>1?' × '+mult:''} = ${fmt(win)}` : '';
      const net = total - cost;
      const bilan = `Net ${net>0?'+':net<0?'−':''}${fmt(Math.abs(net))}`;
      $('slotStatus').textContent = [bonus && bonusLabel(), summary, calculation, prize && '+'+fmt(prize.value), bilan].filter(Boolean).join(' · ');
      const wf = $('slotWinFlash');
      if (wf && !leaving && (total > cost || scatters >= 3 || prize)) {
        wf.innerHTML = `<small>${prize ? 'JACKPOT' : scatters >= 3 ? 'BONUS' : 'GAIN'}</small><strong>+${fmt(total)}</strong>`;
        wf.hidden = false;
        setTimeout(() => { if (wf && !busy) wf.hidden = true; }, turbo ? 700 : 1200);
      }
      if (!leaving) {
        sfx(total > cost ? (scatters >= 3 ? 'scatter' : 'win') : total === cost ? 'draw' : 'lose');
        if (total > cost && (prize || total >= Math.max(15 * bet, 10000))) {
          celebrateWin({ amount: total, mult: total / bet, title: prize ? 'Jackpot' : '', subtitle: summary, sfx });
        }
      }
      if (leaving || document.hidden) autoLeft = 0;
      const another = !leaving && (bonus || autoLeft);
      updateControls();
      setBusyState(!!another);
      onUpdate();
      if (another) nextTimer = setTimeout(() => {
        if (!bonus && (document.hidden || document.querySelector('dialog[open]'))) cancelAuto();
        else spin();
      }, turbo ? 400 : 800);
    };

    let index = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stopReel = () => {
      const c = index++;
      for (let r = 0; r < 3; r++) grid[r][c] = next[r][c];
      reels[c].innerHTML = column(c);
      reels[c].classList.remove('spinningCol');
      sfx('reel', c);
      if (index === 5) finishSpin();
      else reelTimer = setTimeout(stopReel, turbo ? 55 : 145);
    };
    reelTimer = setTimeout(reduced ? finishSpin : stopReel, reduced ? 130 : turbo ? 120 : 280);
    sfx('roll');
  }

  function suspend() {
    autoLeft = 0;
    clearTimeout(nextTimer);
    if (finishSpin) finishSpin(true);
    else if (host) { setBusyState(false); updateControls(); }
  }
  window.addEventListener('pagehide', suspend);
  document.addEventListener('visibilitychange', () => { if (document.hidden && autoLeft) cancelAuto(); });

  return {
    mount,
    updateControls,
    spin: () => { if (!autoLeft) spin(); },
    stake: () => bonus?.bet ?? (autoLeft ? autoBet : getUnit()),
    isFreeSpins: () => !!host && !!bonus,
    freeSpinsLeft: () => bonus?.left ?? 0,
    stop() { suspend(); host = null; }
  };
}

// ─── Crash ──────────────────────────────────────────────────────────────────
// Les seuils sont des centièmes. Le montant affiché est celui qui sera crédité.
const multiplierText = cents => (cents / 100).toFixed(2).replace('.', ',') + '×';

export function createCrashController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, randFloat } = store;
  const panels = [
    { auto: 200, autoOn: false },
    { auto: 500, autoOn: false }
  ];
  let host = null, second = false, secondBet = 0;
  let flight = null, animId, stage, lastTick = 100;
  let lastResult = null;
  const stake = () => flight?.bet ?? getUnit() + (second ? secondBet : 0);

  function mount(el) {
    host = el;
    host.innerHTML = `
      <div class="crashArena rgArcade">
        <div class="crashStage">
          <svg class="crashGridSvg" viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true">
            <line x1="60" y1="60" x2="960" y2="60"/>
            <line x1="60" y1="145" x2="960" y2="145"/>
            <line x1="60" y1="230" x2="960" y2="230"/>
            <line x1="60" y1="313" x2="960" y2="313"/>
            <line x1="220" y1="40" x2="220" y2="313"/>
            <line x1="420" y1="40" x2="420" y2="313"/>
            <line x1="620" y1="40" x2="620" y2="313"/>
            <line x1="820" y1="40" x2="820" y2="313"/>
          </svg>
          <img class="launchPad" src="/nova/pad.svg" alt="">
          <svg class="orbitTrail" viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="crashAreaGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f5c96b" stop-opacity="0.34"/>
                <stop offset="100%" stop-color="#f5c96b" stop-opacity="0.02"/>
              </linearGradient>
              <linearGradient id="crashAreaRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f04a5a" stop-opacity="0.38"/>
                <stop offset="100%" stop-color="#f04a5a" stop-opacity="0.02"/>
              </linearGradient>
            </defs>
            <path id="flightFill" fill="url(#crashAreaGold)" />
            <path id="flightPath" vector-effect="non-scaling-stroke" />
          </svg>
          <div id="vessel" aria-hidden="true"><img src="/nova/rest.svg" alt=""><img src="/nova/rocket.svg" alt=""></div>
          <div class="crashOverlay">
            <strong id="crashReadout">1,00×</strong>
            <div class="arcStatus" id="crashSub" role="status">Encaisse avant le crash.</div>
          </div>
          <div id="crashHist" aria-label="Derniers points de crash"></div>
        </div>
        <div class="crashPanels">
          ${panels.map((p, i) => `
            <div class="cPanel" data-cp="${i}" ${i && !second ? 'hidden' : ''}>
              <div class="cpHeading">
                <label for="${i ? 'cpSecond' : 'cpFirst'}">Mise ${i ? 'B' : 'A'}</label>
                ${i ? `<input id="cpSecond" type="number" step="1" min="1" inputmode="numeric" value="${secondBet}" aria-label="Deuxième mise">` : '<output id="cpFirst"></output>'}
              </div>
              <div class="cpAuto">
                <label><input type="checkbox" data-auto-chk="${i}" ${p.autoOn ? 'checked' : ''}> Encaisser à</label>
                <input type="number" inputmode="decimal" step="0.01" min="1.1" max="500" value="${Number.isFinite(p.auto) ? p.auto / 100 : ''}" data-auto-val="${i}" aria-label="Seuil automatique de la mise ${i ? 'B' : 'A'}">×
              </div>
              <button class="cpAction" id="cpAct${i}" data-cp-act="${i}" hidden></button>
            </div>`).join('')}
          <button id="cpToggle"></button>
        </div>
      </div>`;
    stage = host.querySelector('.crashStage');
    $('cpToggle').onclick = () => {
      if (flight) return;
      second = !second;
      if (second) {
        secondBet = getUnit();
        $('cpSecond').value = secondBet;
      }
      refresh();
      onUpdate();
    };
    $('cpSecond').oninput = e => {
      if (flight) return;
      const n = e.target.valueAsNumber;
      secondBet = Number.isSafeInteger(n) && n > 0 ? n : 0;
      onUpdate();
    };
    panels.forEach((p, i) => {
      const field = host.querySelector(`[data-auto-val="${i}"]`);
      const check = host.querySelector(`[data-auto-chk="${i}"]`);
      check.onchange = () => { if (!flight) p.autoOn = check.checked; };
      field.oninput = () => {
        if (flight) return;
        check.checked = p.autoOn = true;
        p.auto = Math.round(field.valueAsNumber * 100);
      };
      field.onchange = () => {
        if (flight) return;
        if (Number.isFinite(p.auto)) field.value = p.auto / 100;
      };
      $('cpAct' + i).onclick = () => cashout(i);
    });

    renderHistory();
    refresh();
    renderStage();
  }

  function renderHistory() {
    const history = data.log.filter(item => item.g === 'crash' && Number.isInteger(item.crashCents)).slice(0, 8);
    $('crashHist').innerHTML = history.map(item => {
      const c = item.crashCents;
      const tier = c >= 1000 ? 'mega' : c >= 500 ? 'high' : c >= 200 ? 'good' : 'low';
      return `<span class="${tier}">${multiplierText(c)}</span>`;
    }).join('');
  }

  function refresh() {
    if (!host || !$('cpFirst')) return;
    $('cpFirst').textContent = fmt(flight?.bets[0].bet ?? getUnit());
    $('cpToggle').textContent = second ? 'Retirer la deuxième mise' : '+ Deuxième mise';
    $('cpToggle').disabled = !!flight;
    const controls = host.querySelector('.crashPanels');
    controls.classList.toggle('cpDouble', second);
    controls.classList.toggle('largeStake', second && $('cpSecond').value.length > 4);
    controls.classList.toggle('cpFlying', !!flight);
    host.querySelector('[data-cp="1"]').hidden = !second;
    host.querySelectorAll('.cPanel input').forEach(field => { field.disabled = !!flight; });
    renderBets();
  }

  function renderBets() {
    panels.forEach((_, i) => {
      const action = $('cpAct' + i);
      const placed = flight?.bets[i];
      action.hidden = !placed || !second;
      if (action.hidden) return;
      action.disabled = !!placed.at;
      const label = placed.at ? `Encaissé · ${fmt(placed.win)}` : `Encaisser ${fmt(payout(placed.bet, flight.cents))}`;
      if (action.textContent !== label) action.textContent = label;
    });
  }

  function sampleCrashPoint() {
    const u = randFloat();
    return u < 0.045 ? 100 : Math.min(100000, Math.max(101, Math.floor(95.5 / (1 - u))));
  }

  const payout = (bet, cents) => Math.floor(bet * cents / 100);

  function launch() {
    if (!host) return;
    if (flight) return cashout();
    const amounts = second ? [getUnit(), secondBet] : [getUnit()];
    for (let i = 0; i < amounts.length; i++) {
      if (!canWager(data, amounts[i], notify)) return;
      if (panels[i].autoOn && !(panels[i].auto >= 110 && panels[i].auto <= 50000)) {
        notify('Choisis un seuil entre 1,10× et 500×.');
        host.querySelector(`[data-auto-val="${i}"]`).focus();
        return;
      }
    }
    const bet = stake();
    if (!canWager(data, bet, notify)) return;
    data.balance -= bet;
    lastTick = 100;
    $('vessel').getAnimations?.().forEach(a=>a.cancel());
    lastResult = null;
    flight = {
      start: performance.now(), point: sampleCrashPoint(), cents: 100, bet,
      bets: amounts.map((amount, i) => ({ bet: amount, auto: panels[i].autoOn ? panels[i].auto : 0, at: 0, win: 0 }))
    };
    setBusyState(true);
    refresh();
    onUpdate();
    $('crashSub').textContent = 'Encaisse avant le crash.';
    step(performance.now());
  }

  function collect(p, cents) {
    p.at = cents;
    p.win = payout(p.bet, cents);
    sfx('cashout');
  }

  // Appliquer les seuils dans le bon ordre même si une image couvre à la fois
  // le seuil et le crash (onglet en arrière-plan ou appareil lent).
  function advance(now) {
    const elapsed = Math.max(0, now - flight.start) / 1000;
    const cents = Math.floor(Math.exp(0.085 * elapsed * (1 + elapsed * 0.08)) * 100);
    const reached = Math.min(flight.point, cents);
    flight.cents = reached;
    for (const p of flight.bets) {
      if (!p.at && p.auto && p.auto <= reached) collect(p, p.auto);
    }
    if (flight.bets.every(p => p.at) || reached >= flight.point) finish();
  }

  function cashout(index) {
    if (!flight) return;
    // Un clic entre deux images doit aussi respecter le point de crash.
    advance(performance.now());
    if (!flight) return;
    flight.bets.forEach((p, i) => {
      if (!p.at && (index === undefined || index === i)) collect(p, flight.cents);
    });
    if (flight.bets.every(p => p.at)) finish();
    else { renderBets(); onUpdate(); }
  }

  function step(now) {
    if (!flight) return;
    advance(now);
    if (!flight) return;
    if (flight.cents >= lastTick + 40) {
      lastTick = flight.cents;
      sfx('crashTick', lastTick / 100);
    }
    renderStage();
    renderBets();
    animId = requestAnimationFrame(step);
  }

  function finish() {
    if (!flight) return;
    cancelAnimationFrame(animId);
    const { bets, point, bet } = flight;
    flight = null;
    const allCashed = bets.every(p => p.at);
    const lastCash = Math.max(...bets.map(p => p.at));
    const win = bets.reduce((sum, p) => sum + p.win, 0);
    const result = allCashed
      ? 'Encaissé à ' + bets.map(p => multiplierText(p.at)).join(' et ')
      : 'Crash à ' + multiplierText(point);
    lastResult = { bet, cents: allCashed ? lastCash : point, allCashed, win, point };
    if (!allCashed) sfx('boom');
    store.recordRound({ game: 'crash', bet, win, result, meta: { crashCents: point } });
    if (lastCash >= 1000) store.unlockAchievement('crash_10x');
    renderStage();
    renderHistory();
    refresh();
    setBusyState(false);
    onUpdate();
  }

  function renderStage() {
    const cents = flight?.cents ?? lastResult?.cents ?? 100;
    const lost = lastResult && !lastResult.allCashed;
    const readout = $('crashReadout');
    if (readout.textContent !== multiplierText(cents)) readout.textContent = multiplierText(cents);
    readout.className = lost ? 'crashedTxt' : flight || lastResult ? 'high' : '';
    if (lastResult) {
      const net = lastResult.win - lastResult.bet;
      $('crashSub').textContent = `${lost?'Crash':'Encaissé'} · Net ${net>0?'+':net<0?'−':''}${fmt(Math.abs(net))} jeton${Math.abs(net)>1?'s':''}`;
    } else if (flight) {
      if ($('crashSub').textContent !== 'En vol') $('crashSub').textContent = 'En vol';
      updateCashout();
    }
    const launched = !!(flight || lastResult);
    stage.classList.toggle('launched', launched);
    stage.classList.toggle('crashed', !!lost);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = !launched || reduced ? 0 : 1 - Math.pow(cents / 100, -1.32);
    const narrow = matchMedia('(max-width: 650px)').matches;
    const rise = narrow ? 46 : 64;
    const startX = narrow ? 10 : 8, startY = 87;
    const x = startX + (narrow ? 76 : 80) * t;
    const y = startY - rise * Math.pow(t, 1.35);
    const ship = $('vessel');
    ship.style.left = x + '%';
    ship.style.top = y + '%';
    ship.style.setProperty('--tilt', (-28 - 22 * Math.min(1, t * 1.4)) + 'deg');
    ship.style.setProperty('--zoom', 1 - 0.35 * t);
    const px = x * 10, py = y * 3.6;
    const sx = startX * 10, sy = startY * 3.6;
    const cpx = sx + (px - sx) * 0.62;
    const cpy = sy;
    const d = t ? `M${sx} ${sy} Q${cpx} ${cpy} ${px} ${py}` : '';
    $('flightPath').setAttribute('d', d);
    const fill = $('flightFill');
    if (fill) {
      fill.setAttribute('d', t ? `${d} L${px} ${sy} Z` : '');
      fill.setAttribute('fill', lost ? 'url(#crashAreaRed)' : 'url(#crashAreaGold)');
    }
  }

  function updateCashout() {
    if (!flight) return;
    const amount = flight.bets.reduce((n,p) => p.at ? n : n + payout(p.bet,flight.cents),0);
    const label = `Encaisser · ${fmt(amount)}`;
    if ($('go').textContent !== label) $('go').textContent = label;
  }

  function settle() {
    if (!flight) return;
    advance(performance.now());
    if (flight) finish();
  }
  window.addEventListener('pagehide', settle);

  return {
    mount, refresh, stake, updateCashout,
    primaryAction: launch,
    isFlying: () => !!flight,
    hasLiveCashout: () => !!flight,
    stop() { settle(); host = null; }
  };
}

// ─── Plinko ──────────────────────────────────────────────────────────────────
export const PLINKO_MULTS = {
  8: {
    low:  [5.4, 2.0, 1.1, 0.95, 0.5, 0.95, 1.1, 2.0, 5.4],
    med:  [12.5, 2.8, 1.3, 0.7, 0.35, 0.7, 1.3, 2.8, 12.5],
    high: [28, 3.8, 1.4, 0.3, 0.2, 0.3, 1.4, 3.8, 28]
  },
  12: {
    low:  [9, 2.8, 1.5, 1.2, 1.05, 1.0, 0.5, 1.0, 1.05, 1.2, 1.5, 2.8, 9],
    med:  [32, 10, 3.8, 1.9, 1.0, 0.6, 0.3, 0.6, 1.0, 1.9, 3.8, 10, 32],
    high: [160, 22, 7.6, 1.9, 0.65, 0.2, 0.2, 0.2, 0.65, 1.9, 7.6, 22, 160]
  },
  16: {
    low:  [15, 8, 2.0, 1.35, 1.2, 1.05, 1.05, 0.95, 0.6, 0.95, 1.05, 1.05, 1.2, 1.35, 2.0, 8, 15],
    med:  [105, 38, 9.5, 4.5, 2.7, 1.35, 0.9, 0.55, 0.3, 0.55, 0.9, 1.35, 2.7, 4.5, 9.5, 38, 105],
    high: [1000, 125, 24, 8.5, 3.8, 1.8, 0.2, 0.2, 0.2, 0.2, 0.2, 1.8, 3.8, 8.5, 24, 125, 1000]
  }
};

export function createPlinkoController({ store, sfx, notify, getUnit, onUpdate }) {
  const { data, rand } = store;
  let host = null, canvas, rows = 16, risk = 'high';
  let balls = [], animId = null, lastSfx = -Infinity;
  let series = null;
  const flashes = new Map();

  function mount(el) {
    host = el;
    host.innerHTML = `
      <div class="plinkoArena rgArcade">
        <div class="plinkoToolbar">
          <div class="pGroup" role="group" aria-label="Rangées">
            <span>Rangées</span>
            ${[8, 12, 16].map(n => `<button data-prows="${n}">${n}</button>`).join('')}
          </div>
          <div class="pGroup" role="group" aria-label="Risque">
            <span>Risque</span>
            ${[['low','Faible'],['med','Moyen'],['high','Élevé']].map(([key, name]) =>
              `<button data-prisk="${key}">${name}</button>`).join('')}
          </div>
        </div>
        <div class="plinkoBoard">
          <canvas id="plinkoCanvas" aria-hidden="true"></canvas>
          <div id="plinkoBuckets" aria-label="Multiplicateurs des cases"></div>
          <div id="symmetry" role="group" aria-label="Multiplicateurs symétriques"></div>
        </div>
        <div id="plinkoStatus" class="arcStatus" role="status"></div>
      </div>`;
    canvas = $('plinkoCanvas');
    series=null;
    for (const button of host.querySelectorAll('.pGroup button')) {
      button.onclick = () => {
        if (balls.length) return;
        if (button.dataset.prows) rows = Number(button.dataset.prows);
        if (button.dataset.prisk) risk = button.dataset.prisk;
        sfx('chip');
        renderBoard();
      };
    }
    renderBoard();
  }

  function updateControls() {
    for (const b of host.querySelectorAll('.pGroup button')) {
      b.disabled = !!balls.length;
      b.setAttribute('aria-pressed', String(Number(b.dataset.prows) === rows || b.dataset.prisk === risk));
    }
  }

  function renderBoard() {
    cancelAnimationFrame(animId);
    animId = null;
    flashes.clear();
    const mults = PLINKO_MULTS[rows][risk];
    canvas.width = (rows + 1) * 56;
    canvas.height = (rows + 2) * 32;
    canvas.parentElement.style.setProperty('--cols', rows + 1);
    $('plinkoBuckets').dataset.rows = rows;
    const formatted = m => m.toLocaleString('fr-FR',{useGrouping:false}) + '×';
    const color = i => ['#ff9149','#ffb451','#ffd177','#95efcd','#65dfd7','#3bcdc9','#239da8','#127887','#115566'][Math.round(16*Math.min(i,rows-i)/rows)];
    const inspect = (indexes) => {
      for (const tile of $('plinkoBuckets').children) tile.classList.toggle('peek',indexes.includes(+tile.dataset.bucket));
      $('plinkoStatus').textContent = `Case${indexes.length>1?'s':''} ${indexes.map(i=>i+1).join(' et ')} · ${formatted(mults[indexes[0]])}`;
    };
    $('plinkoBuckets').innerHTML = mults.map((m,i) =>
      `<button type="button" data-bucket="${i}" style="--bucket:${color(i)};--ink:${Math.round(16*Math.min(i,rows-i)/rows)>=7?'#fff':'#071725'}" aria-label="Case ${i+1}, ${formatted(m)}"><b>${formatted(m)}</b></button>`).join('');
    $('symmetry').innerHTML = mults.slice(0,rows/2+1).map((m,i) =>
      `<button type="button" data-pair="${i}" style="--bucket:${color(i)}"><i></i>${formatted(m)}</button>`).join('');
    host.querySelectorAll('[data-bucket],[data-pair]').forEach(button=>{
      const i = +(button.dataset.bucket ?? button.dataset.pair);
      const indexes = button.dataset.pair && i !== rows-i ? [i,rows-i] : [i];
      button.onfocus = button.onclick = () => inspect(indexes);
      button.onblur = () => host.querySelectorAll('.peek').forEach(el => el.classList.remove('peek'));
    });
    $('plinkoStatus').textContent = 'Sélectionne une case pour voir sa valeur.';
    updateControls();
    draw(performance.now());
  }

  // La mise de chaque bille est fixée au clic. Les dix billes d'une série
  // sont réservées ensemble, y compris celles qui attendent leur départ.
  function drop(n) {
    if (!host) return;
    if (balls.length + n > 40) return notify('Attends que des billes arrivent en bas.');
    const bet = getUnit();
    if (!canWager(data, bet, notify)) return;
    if (bet * n > data.balance) return notify(`${n} billes coûtent ${fmt(bet * n)} jetons. Réduis ta mise.`);
    const now = performance.now();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spacing = reduced ? 20 : 85;
    const start = Math.max(now, (balls.at(-1)?.start ?? -Infinity) + spacing);
    if (!balls.length) {
      series = { count: 0, bet: 0, win: 0 };
      host.querySelectorAll('.landed,.peek').forEach(x=>x.classList.remove('landed','peek'));
    }
    series.count += n;
    series.bet += n * bet;
    data.balance -= n * bet;
    for (let i = 0; i < n; i++) {
      const path = [0];
      for (let r = 0; r < rows; r++) path.push(path[r] + rand(2));
      const bucket = path[rows];
      const mult = PLINKO_MULTS[rows][risk][bucket];
      const win = Math.floor(bet * Math.round(mult * 100) / 100);
      balls.push({ bet, start: start + i * spacing, path, bucket, mult, win, step: reduced ? 14 : 130, last: -1 });
    }
    updateControls();
    updateResult();
    onUpdate();
    sfx('chip', 2);
    if (animId === null) animId = requestAnimationFrame(loop);
  }

  function settle(ball, silent) {
    const { bet, bucket, mult, win } = ball;
    const label = mult.toLocaleString('fr-FR', { useGrouping: false }) + '×';
    series.win += win;
    series.last = `Case ${bucket+1} · ${label}`;
    store.recordRound({ game: 'plinko', bet, win, result: `${label} · ${rows} rangées` });
    if (mult >= 100) store.unlockAchievement('plinko_100');
    if (silent) return;
    const el = $('plinkoBuckets').children[bucket];
    host.querySelectorAll('.landed').forEach(x=>x.classList.remove('landed'));
    el.classList.add('landed');
    if (el.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.animate([{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], 350);
    }
    sfx('bucket', mult);
    if (mult >= 100 && win >= 10000) {
      celebrateWin({ amount: win, mult, title: 'Plinko ' + label, subtitle: `${rows} rangées`, sfx });
    }
  }

  function updateResult() {
    const { count, bet, win, last } = series;
    const progress = balls.length ? (count === 1 ? 'Bille en jeu' : `${count - balls.length} sur ${count} billes`)
      : count === 1 ? last : `${count} billes`;
    const net = win - bet;
    $('plinkoStatus').textContent = balls.length ? `${progress} · Mise ${fmt(bet)}` :
      `${last} · Net ${net>0?'+':net<0?'−':''}${fmt(Math.abs(net))}${count>1 ? ' sur '+count+' billes' : ' jetons'}`;
  }

  function loop(now) {
    animId = null;
    const landed = balls.filter(b => now >= b.start + rows * b.step);
    if (landed.length) {
      balls = balls.filter(b => now < b.start + rows * b.step);
      for (const b of landed) settle(b, false);
      updateResult();
      updateControls();
      onUpdate();
    }
    draw(now);
    if (balls.length || flashes.size) animId = requestAnimationFrame(loop);
  }

  function draw(now) {
    const g = canvas.getContext('2d');
    if (!g) return;
    const cssW = canvas.clientWidth || 720;
    const cssH = canvas.clientHeight || 380;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(cssW * dpr), targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = cssW, h = cssH;
    const padX = Math.max(14, w * 0.03);
    const padTop = Math.max(18, h * 0.06);
    const padBot = Math.max(12, h * 0.04);
    const dx = (w - padX * 2) / (rows + 0.5);
    const dy = (h - padTop - padBot) / rows;
    const x = (r, pos) => w / 2 + (pos - r / 2) * dx;
    const y = r => padTop + r * dy;
    const pegR = Math.max(3, Math.min(5.5, dx * 0.14));
    const ballR = Math.max(5.5, Math.min(10, dx * 0.25));

    g.clearRect(0, 0, w, h);
    for (const [k, t] of flashes) if (now - t > 260) flashes.delete(k);
    for (const b of balls) {
      if (now < b.start || b.step === 14) break;
      const r = Math.min(rows - 1, Math.floor((now - b.start) / b.step));
      if (b.last === r) continue;
      b.last = r;
      flashes.set(r * 32 + b.path[r], now);
      if (now - lastSfx > 55) {
        lastSfx = now;
        sfx('peg', r);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let i = -1; i <= r + 1; i++) {
        const px = x(r, i), py = y(r);
        const t = flashes.get(r * 32 + i);
        const glow = t == null ? 0 : Math.max(0, 1 - (now - t) / 260);
        if (glow > 0) {
          g.fillStyle = `rgba(246, 203, 115, ${0.42 * glow})`;
          g.beginPath();
          g.arc(px, py, pegR + 9 * glow, 0, Math.PI * 2);
          g.fill();
        }
        const pegGrad = g.createRadialGradient(px - pegR * 0.3, py - pegR * 0.35, 0.4, px, py, pegR);
        if (glow > 0) {
          pegGrad.addColorStop(0, '#fffdf0');
          pegGrad.addColorStop(0.55, '#ffd478');
          pegGrad.addColorStop(1, '#c98824');
        } else {
          pegGrad.addColorStop(0, '#f4efe2');
          pegGrad.addColorStop(0.55, '#b6bcc8');
          pegGrad.addColorStop(1, '#586070');
        }
        g.fillStyle = pegGrad;
        g.beginPath();
        g.arc(px, py, pegR, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (const b of balls) {
      if (now < b.start || b.step === 14) break;
      const progress = (now - b.start) / b.step;
      const r = Math.min(rows - 1, Math.floor(progress));
      const t = progress - r;
      const x0 = x(r, b.path[r]), x1 = x(r + 1, b.path[r + 1]);
      const bx = x0 + (x1 - x0) * t;
      const by = y(r) - ballR * 0.9 + dy * (1.65 * t * t - 0.65 * t);
      if (b === balls[0] && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        g.beginPath();
        g.strokeStyle = 'rgba(255, 208, 108, 0.72)';
        g.lineWidth = Math.max(1.8, ballR * 0.3);
        g.lineCap = 'round';
        for (let k = Math.max(0, r - 3); k <= r; k++) {
          const u = k === r ? t : 1;
          const sx = x(k, b.path[k]), ex = x(k + 1, b.path[k + 1]);
          if (k === Math.max(0, r - 3)) g.moveTo(sx, y(k) - ballR * 0.9);
          g.quadraticCurveTo(sx + (ex - sx) * u / 2, y(k) - ballR * 0.9 - 0.32 * u * dy, sx + (ex - sx) * u, y(k) - ballR * 0.9 + dy * (1.65 * u * u - 0.65 * u));
        }
        g.stroke();
      }
      g.save();
      g.shadowColor = 'rgba(255, 190, 75, 0.55)';
      g.shadowBlur = 10;
      const gradient = g.createRadialGradient(bx - ballR * 0.3, by - ballR * 0.32, 0.6, bx, by, ballR);
      gradient.addColorStop(0, '#fffdf0');
      gradient.addColorStop(0.42, '#ffd068');
      gradient.addColorStop(0.85, '#e07a18');
      gradient.addColorStop(1, '#9a3e08');
      g.fillStyle = gradient;
      g.beginPath();
      g.arc(bx, by, ballR, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  function settleRemaining() {
    cancelAnimationFrame(animId);
    animId = null;
    flashes.clear();
    if (!balls.length) return;
    for (const b of balls.splice(0)) settle(b, true);
    updateControls();
    updateResult();
    draw(performance.now());
    onUpdate();
  }

  window.addEventListener('pagehide', settleRemaining);
  return {
    mount,
    primaryAction: () => drop(1),
    dropBurst: () => drop(10),
    hasActiveBalls: () => balls.length > 0,
    stake: getUnit,
    stop() { settleRemaining(); host = null; }
  };
}
