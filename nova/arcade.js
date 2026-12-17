// Jetons virtuels, montants entiers. Les seuils de Crash sont stockés en centièmes.
import { celebrateWin } from './chips3d.js?v=rg10';
import { SALONS, fmt, fmtShort } from './state.js?v=rg10';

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
  { id: 'wild',    name: 'Joker Phénix',     weight: 4,  pays: [0, 0, 25, 90, 400],  color: '#ff9d3b', svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="pw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4b0"/><stop offset=".5" stop-color="#ff9922"/><stop offset="1" stop-color="#e32909"/></linearGradient></defs><path fill="url(#pw)" d="M32 6c4 9 11 13 24 8-3 11-10 18-18 22 9 1 15-2 20-7-4 11-13 17-22 18l-4 11-4-11C19 46 10 40 6 29c5 5 11 8 20 7C18 32 11 25 8 14c13 5 20 1 24-8Z"/><text x="32" y="59" text-anchor="middle" fill="#fff7cc" font-size="11" font-weight="900">JOKER</text></svg>` },
  { id: 'scatter', name: 'Œil Royal',       weight: 3,  pays: [0, 0, 2,  10, 40],   color: '#6ce3ff', svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="30" r="21" fill="#102b46" stroke="#7ce8ff" stroke-width="3"/><polygon fill="#b8f5ff" points="32,8 38,24 54,30 38,36 32,52 26,36 10,30 26,24"/><circle cx="32" cy="30" r="6" fill="#fff"/><text x="32" y="60" text-anchor="middle" fill="#8eeeff" font-size="10" font-weight="900">BONUS</text></svg>` },
  { id: 'crown',   name: 'Couronne d’Or',   weight: 7,  pays: [0, 0, 15, 55, 220],  color: '#ffd66b', svg: `<svg viewBox="0 0 64 64"><path fill="#ffd15c" stroke="#fff3be" stroke-width="2" d="M8 46 13 18l11 12 8-16 8 16 11-12 5 28Z"/><rect x="10" y="47" width="44" height="7" rx="3" fill="#e09b22"/><circle cx="32" cy="29" r="3.5" fill="#ff3b5c"/></svg>` },
  { id: 'diamond', name: 'Diamant Solaire', weight: 9,  pays: [0, 0, 10, 35, 130],  color: '#9be8ff', svg: `<svg viewBox="0 0 64 64"><polygon fill="#7be0ff" points="18,12 46,12 58,26 32,54 6,26"/><polygon fill="#d9f9ff" points="18,12 46,12 39,26 25,26"/><polygon fill="#3ab0e2" points="6,26 25,26 32,54"/></svg>` },
  { id: 'chalice', name: 'Calice Royal',    weight: 12, pays: [0, 0, 8,  24, 85],   color: '#d79eff', svg: `<svg viewBox="0 0 64 64"><path fill="#c482ff" d="M16 12h32c0 16-8 24-16 26-8-2-16-10-16-26Z"/><rect x="29" y="37" width="6" height="12" fill="#e2beff"/><rect x="20" y="49" width="24" height="5" rx="2.5" fill="#c482ff"/></svg>` },
  { id: 'A',       name: 'As Impérial',     weight: 18, pays: [0, 0, 5,  14, 45],   color: '#f5d07a', svg: `<svg viewBox="0 0 64 64"><text x="32" y="46" text-anchor="middle" fill="#f5d07a" font-size="42" font-weight="900" font-family="Georgia,serif">A</text></svg>` },
  { id: 'K',       name: 'Roi Écarlate',    weight: 20, pays: [0, 0, 4,  11, 35],   color: '#ff6b81', svg: `<svg viewBox="0 0 64 64"><text x="32" y="46" text-anchor="middle" fill="#ff6b81" font-size="42" font-weight="900" font-family="Georgia,serif">K</text></svg>` },
  { id: 'Q',       name: 'Dame Émeraude',   weight: 23, pays: [0, 0, 3,  9,  28],   color: '#5ce6b0', svg: `<svg viewBox="0 0 64 64"><text x="32" y="46" text-anchor="middle" fill="#5ce6b0" font-size="40" font-weight="900" font-family="Georgia,serif">Q</text></svg>` },
  { id: 'J',       name: 'Valet Saphir',    weight: 26, pays: [0, 0, 2,  7,  22],   color: '#8ab8ff', svg: `<svg viewBox="0 0 64 64"><text x="32" y="46" text-anchor="middle" fill="#8ab8ff" font-size="40" font-weight="900" font-family="Georgia,serif">J</text></svg>` }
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
  return { win: Math.floor(units * bet * multiplier / PAYLINES.length), wins, hits, scatters: bonus.length };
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
    auto.textContent = autoLeft ? `Arrêter (${autoLeft})` : '10 tours';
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
      const svg = sym.svg.replaceAll('pw', 'pw' + r + c);
      return `<div class="slotCell sym-${sym.id}" title="${sym.name}">${svg}</div>`;
    }).join('');
  }

  function renderGrid(hits = new Set(), wins = [], expanded = new Set()) {
    const reels = $('reels5x3');
    if (!reels) return;
    reels.innerHTML = grid[0].map((_, c) =>
      `<div class="slotCol ${expanded.has(c) ? 'expandedWild' : ''}">${column(c)}</div>`).join('');
    for (const n of hits) reels.children[n % 5].children[Math.floor(n / 5)].classList.add('winSym');
    reels.setAttribute('aria-label', grid.map(row => row.map(i => SLOT_SYMBOLS[i].name).join(', ')).join('. '));
    // Un seul tracé suffit lorsque plusieurs lignes se croisent. Toutes les cases restent surlignées.
    $('paylineSvg').innerHTML = wins.slice(0, 1).map(({ line, count }) => {
      const pts = line.slice(0, count).map((r, c) => `${c * 100 + 50},${r * 100 + 50}`).join(' ');
      return `<polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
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
      const { win, hits, wins, scatters } = scoreSlots(grid, bet, mult);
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
      const result = total ? `${fmt(total)} jeton${total > 1 ? 's' : ''}` : 'Aucun gain';
      $('slotStatus').textContent = bonus ? `${bonusLabel()} · ${result}` :
        (total || wins.length ? `${summary} · ${result}` : result);
      if (!leaving) {
        sfx(scatters >= 3 ? 'scatter' : total > cost ? 'win' : 'lose');
        if (prize || total >= Math.max(15 * bet, 10000)) {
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
  let flight = null, animId, canvas, lastTick = 100;
  let lastResult = null;
  const stake = () => flight?.bet ?? getUnit() + (second ? secondBet : 0);

  function mount(el) {
    host = el;
    host.innerHTML = `
      <div class="crashArena rgArcade">
        <div class="crashStage">
          <canvas id="crashCanvas" width="1000" height="360" aria-hidden="true"></canvas>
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
    canvas = $('crashCanvas');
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
    const history = data.log.filter(item => item.g === 'crash' && Number.isInteger(item.crashCents)).slice(0, 6);
    $('crashHist').innerHTML = history.map(item =>
      `<span class="${item.crashCents >= 200 ? 'good' : ''}">${multiplierText(item.crashCents)}</span>`).join('');
  }

  function refresh() {
    if (!host || !$('cpFirst')) return;
    $('cpFirst').textContent = fmtShort(flight?.bets[0].bet ?? getUnit());
    $('cpToggle').textContent = second ? 'Retirer la deuxième mise' : '+ Deuxième mise';
    $('cpToggle').disabled = !!flight;
    const controls = host.querySelector('.crashPanels');
    controls.classList.toggle('cpDouble', second);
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
      const label = placed.at ? `Encaissé · ${fmtShort(placed.win)}` : `Encaisser ${fmtShort(payout(placed.bet, flight.cents))}`;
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
    lastResult = { cents: allCashed ? lastCash : point, allCashed, win, point };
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
    readout.textContent = multiplierText(cents);
    readout.className = lost ? 'crashedTxt' : flight || lastResult ? 'high' : '';
    if (lastResult) {
      $('crashSub').textContent = lost
        ? (lastResult.win ? `Crash · ${fmt(lastResult.win)} jetons encaissés` : 'Crash · Mise perdue')
        : `${fmt(lastResult.win)} jetons encaissés · Crash à ${multiplierText(lastResult.point)}`;
    } else if (flight && !second) {
      const label = `${fmt(payout(flight.bet, cents))} jetons à encaisser`;
      if ($('crashSub').textContent !== label) $('crashSub').textContent = label;
    }

    const g = canvas.getContext('2d');
    if (!g) return;
    const w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.07)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 1; i < 6; i++) {
      const y = h / 6 * i;
      g.moveTo(20, y); g.lineTo(w - 20, y);
    }
    g.stroke();
    if (!flight && !lastResult) return;

    const log = Math.log(cents / 100);
    const endX = 44 + (w - 86) * (1 - Math.exp(-1.85 * log));
    const endY = h - 36 - (h - 72) * (1 - Math.exp(-log));
    const color = lost ? '#ff8686' : '#f3d288';
    const fill = g.createLinearGradient(0, endY, 0, h);
    fill.addColorStop(0, color + '42');
    fill.addColorStop(1, color + '00');
    g.beginPath();
    g.moveTo(32, h - 36);
    g.quadraticCurveTo(32 + (endX - 32) * 0.65, h - 36, endX, endY);
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.stroke();
    g.lineTo(endX, h - 10);
    g.lineTo(32, h - 10);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.beginPath();
    g.fillStyle = color;
    const scale = (canvas.clientWidth || w) / w / ((canvas.clientHeight || h) / h);
    g.ellipse(endX, endY, 8 / Math.sqrt(scale), 8 * Math.sqrt(scale), 0, 0, Math.PI * 2);
    g.fill();
  }

  function settle() {
    if (!flight) return;
    advance(performance.now());
    if (flight) finish();
  }
  window.addEventListener('pagehide', settle);

  return {
    mount, refresh, stake,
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
        </div>
        <div id="plinkoStatus" class="arcStatus" role="status"></div>
      </div>`;
    canvas = $('plinkoCanvas');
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
    $('plinkoBuckets').innerHTML = mults.map((m, i) => {
      const cls = m >= 10 ? 'top' : m > 1 ? 'high' : m === 1 ? 'even' : 'low';
      return `<span data-tier="${cls}" data-bucket="${i}"><b>${m.toLocaleString('fr-FR', { useGrouping: false })}×</b></span>`;
    }).join('');
    $('plinkoStatus').textContent = 'Chaque bille vaut une mise.';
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
    if (!balls.length) series = { count: 0, bet: 0, win: 0 };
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
    series.last = label;
    store.recordRound({ game: 'plinko', bet, win, result: `${label} · ${rows} rangées` });
    if (mult >= 100) store.unlockAchievement('plinko_100');
    if (silent) return;
    const el = $('plinkoBuckets').children[bucket];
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
    const result = balls.length === count ? `Mise de ${fmt(bet)} jeton${bet > 1 ? 's' : ''}`
      : win ? `${fmt(win)} jeton${win > 1 ? 's reçus' : ' reçu'}` : 'Aucun gain';
    $('plinkoStatus').textContent = progress + ' · ' + result;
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
    const w = canvas.width, h = canvas.height;
    const dx = w / (rows + 1), dy = h / (rows + 1);
    const ratio = Math.sqrt((canvas.clientWidth || w) / w / ((canvas.clientHeight || h) / h));
    const x = (r, pos) => Math.min(w - 6, Math.max(6, w / 2 + (pos - r / 2) * dx));
    const y = r => (r + 1) * dy;
    g.clearRect(0, 0, w, h);
    for (const [k, t] of flashes) if (now - t > 220) flashes.delete(k);
    for (const b of balls) {
      if (now < b.start) break;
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
        const t = flashes.get(r * 32 + i);
        const glow = t == null ? 0 : 1 - (now - t) / 220;
        if (glow) {
          g.fillStyle = `rgba(246,203,115,${0.38 * glow})`;
          g.beginPath();
          g.arc(x(r, i), y(r), 6 + 12 * glow, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = glow ? '#ffebaf' : '#d6d8c5';
        g.beginPath();
        g.ellipse(x(r, i), y(r), 4 / ratio, 4 * ratio, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (const b of balls) {
      if (now < b.start) break;
      const progress = (now - b.start) / b.step;
      const r = Math.min(rows - 1, Math.floor(progress));
      const t = progress - r;
      const x0 = x(r, b.path[r]), x1 = x(r + 1, b.path[r + 1]);
      const bx = x0 + (x1 - x0) * t;
      const by = y(r) - 12 + dy * (1.65 * t * t - 0.65 * t);
      const gradient = g.createRadialGradient(bx - 3, by - 3, 0, bx, by, 9);
      gradient.addColorStop(0, '#fffdee');
      gradient.addColorStop(0.5, '#ffdc7e');
      gradient.addColorStop(1, '#e99c2c');
      g.fillStyle = gradient;
      g.beginPath();
      g.ellipse(bx, by, 9 / ratio, 9 * ratio, 0, 0, Math.PI * 2);
      g.fill();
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
