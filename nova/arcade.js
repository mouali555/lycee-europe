// ═══════════════════════════════════════════════════════════════════════════
// LE ROYAL GOLD — Moteurs AAA v13 : Machine à sous 5×3, Royal Crash & Plinko
// Jetons virtuels, montants entiers, animations 60fps haute résolution & particules
// ═══════════════════════════════════════════════════════════════════════════
import { celebrateWin } from './chips3d.js?v=rg13';
import { SALONS, fmt, fmtShort } from './state.js?v=rg13';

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

// ─── Machine à sous : Phoenix Royal 5×3 ─────────────────────────────────────
export const SLOT_SYMBOLS = [
  { id: 'wild',    name: 'Joker Phénix',     weight: 4,  pays: [0, 0, 25, 90, 400],  color: '#ff9d3b' },
  { id: 'scatter', name: 'Œil Royal',        weight: 3,  pays: [0, 0, 2,  10, 40],   color: '#6ce3ff' },
  { id: 'crown',   name: 'Couronne d’Or',    weight: 7,  pays: [0, 0, 15, 55, 220],  color: '#ffd66b' },
  { id: 'diamond', name: 'Diamant Solaire',  weight: 9,  pays: [0, 0, 10, 35, 130],  color: '#9be8ff' },
  { id: 'chalice', name: 'Calice Royal',     weight: 12, pays: [0, 0, 8,  24, 85],   color: '#d79eff' },
  { id: 'A',       name: 'As Impérial',      weight: 18, pays: [0, 0, 5,  14, 45],   color: '#f5d07a' },
  { id: 'K',       name: 'Roi Écarlate',     weight: 20, pays: [0, 0, 4,  11, 35],   color: '#ff6b81' },
  { id: 'Q',       name: 'Dame Émeraude',    weight: 23, pays: [0, 0, 3,  9,  28],   color: '#5ce6b0' },
  { id: 'J',       name: 'Valet Saphir',     weight: 26, pays: [0, 0, 2,  7,  22],   color: '#8ab8ff' }
];

export const PAYLINES = [
  [1,1,1,1,1], [0,0,0,0,0], [2,2,2,2,2], [0,1,2,1,0], [2,1,0,1,2],
  [0,0,1,2,2], [2,2,1,0,0], [1,0,0,0,1], [1,2,2,2,1], [0,1,1,1,0],
  [2,1,1,1,2], [1,0,1,2,1], [1,2,1,0,1], [0,1,0,1,0], [2,1,2,1,2],
  [1,1,0,1,1], [1,1,2,1,1], [0,2,0,2,0], [2,0,2,0,2], [0,2,2,2,0]
];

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
  return { units, win: Math.floor(units * bet * multiplier / PAYLINES.length), wins, hits, scatters: bonus.length };
}

const LINE_COLORS = ['#ffd46e', '#3de09e', '#6ad8ff', '#ff7aa8', '#c89bff', '#ff9e4a', '#fff09c', '#5ff2d6'];

export function createSlotsController({ store, sfx, notify, modal, getUnit, setBusyState, onUpdate }) {
  const { data, rand } = store;
  const totalWeight = SLOT_SYMBOLS.reduce((s, x) => s + x.weight, 0);
  let host = null, turbo = false, busy = false;
  let autoLeft = 0, autoBet = 0, nextTimer, reelTimers = [], finishSpin;
  let fxCanvas, fxCtx, fxParticles = [], fxRaf = 0;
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

  function spawnWinBurst(hits, intense = false) {
    if (!fxCanvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = fxCanvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    fxCanvas.width = Math.max(1, Math.round(rect.width * dpr));
    fxCanvas.height = Math.max(1, Math.round(rect.height * dpr));
    fxCtx = fxCanvas.getContext('2d');
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = rect.height;
    const cellW = w / 5, cellH = h / 3;
    const colors = ['#fff5cc', '#ffd166', '#ff9e3b', '#3de09e', '#ffffff'];
    for (const idx of hits) {
      const cx = (idx % 5 + 0.5) * cellW;
      const cy = (Math.floor(idx / 5) + 0.5) * cellH;
      const n = intense ? 18 : 10;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * (intense ? 5.2 : 3.4);
        fxParticles.push({
          x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 1.2,
          life: 1, decay: 0.018 + Math.random() * 0.018,
          r: 2 + Math.random() * (intense ? 4 : 2.8),
          col: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(tickFx);
  }

  function tickFx() {
    fxRaf = 0;
    if (!fxCanvas || !fxCtx) return;
    const w = fxCanvas.clientWidth, h = fxCanvas.clientHeight;
    fxCtx.clearRect(0, 0, w, h);
    fxParticles = fxParticles.filter(p => p.life > 0);
    for (const p of fxParticles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.14;
      p.life -= p.decay;
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.fillStyle = p.col;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;
    if (fxParticles.length) fxRaf = requestAnimationFrame(tickFx);
  }

  function openPaytable() {
    modal('Table des gains · Phoenix Royal', `
      <p>20 lignes fixes payant de gauche à droite (gains affichés en multiples de la mise par ligne, hors Bonus).</p>
      <div class="slotPayGrid">
        ${SLOT_SYMBOLS.map(s => `
          <div class="slotPayCard">
            <img src="/nova/reel${SLOT_SYMBOLS.indexOf(s)}.webp" alt="${s.name}">
            <div>
              <strong>${s.name}</strong>
              <small>×3 : <b>${s.pays[2]}</b> · ×4 : <b>${s.pays[3]}</b> · ×5 : <b>${s.pays[4]}</b></small>
            </div>
          </div>
        `).join('')}
      </div>
      <p style="margin-top:12px"><b>Joker Phénix</b> remplace tout sauf Bonus et peut s'étendre sur toute une colonne (2–4). <b>3+ Bonus</b> déclenchent 8 à 12 tours offerts avec multiplicateur progressif jusqu'à <b>×10</b>.</p>
    `, true);
  }

  function mount(el) {
    host = el;
    host.innerHTML = `
      <div id="slotsArena" class="slotsArena rgArcade slotPro">
        <div class="jackpotTicker" aria-label="Jackpots">
          ${[['Mini', 50, 'tierMini'], ['Major', 100, 'tierMajor'], ['Grand', 500, 'tierGrand']].map(([name, min, cls]) => `
            <div class="jpBox ${cls}" title="Éligible dès ${min} jetons misés">
              <small>${name}</small>
              <strong id="jp${name}"></strong>
              <span class="jpMin">min. ${min}</span>
            </div>`).join('')}
        </div>

        <div class="slotMachineShell" id="slotShell">
          <div class="slotMarquee" aria-hidden="true">
            <span class="slotTitleChip">PHOENIX ROYAL · 20 LIGNES</span>
            <span class="slotMultChip" id="slotMultBadge">×1</span>
          </div>
          <div class="slotCabinet">
            <div class="slotBulbs top" aria-hidden="true">${'<i></i>'.repeat(16)}</div>
            <div class="reels5x3" id="reels5x3" role="img"></div>
            <svg id="paylineSvg" viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true"></svg>
            <canvas id="slotFxCanvas" class="slotFxCanvas" aria-hidden="true"></canvas>
            <div id="slotWinFlash" class="slotWinFlash" hidden aria-live="polite"></div>
            <div class="slotBulbs bot" aria-hidden="true">${'<i></i>'.repeat(16)}</div>
          </div>
        </div>

        <div class="arcStatus" id="slotStatus" role="status">Aligne trois symboles identiques depuis la gauche.</div>
        <div class="slotCtrls">
          <button id="slotPayBtn">Table des gains</button>
          <button id="slotTurboBtn" aria-pressed="${turbo}">⚡ Rapide</button>
          <button id="slotAutoBtn">10 tours</button>
          <button id="slotBuyBonus" class="buyBonusBtn">Bonus ×100</button>
        </div>
        <div class="slotConfirm" id="slotConfirm" hidden>
          <span id="slotCost"></span>
          <button id="slotCancelBuy">Annuler</button>
          <button id="slotConfirmBuy">Confirmer</button>
        </div>
      </div>`;
    fxCanvas = $('slotFxCanvas');
    $('slotPayBtn').onclick = openPaytable;
    $('slotAutoBtn').title = '10 tours payants automatiques (arrêtable à tout moment).';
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
      $('slotCost').textContent = `Acheter 8+ tours bonus pour ${fmt(bet * 100)} jetons ?`;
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
    return `${bonus.left} tour${bonus.left > 1 ? 's offerts' : ' offert'} · Multiplicateur ×${bonus.mult}`;
  }

  function updateControls() {
    if (!host || !$('reels5x3')) return;
    const auto = $('slotAutoBtn');
    auto.textContent = autoLeft ? `Arrêter (${autoLeft})` : `10 tours · ${fmt(10 * getUnit())}`;
    $('slotBuyBonus').textContent = `Bonus ×100 · ${fmt(getUnit() * 100)}`;
    auto.setAttribute('aria-pressed', String(autoLeft > 0));
    auto.disabled = !autoLeft && (busy || !!bonus);
    $('slotBuyBonus').disabled = !!(busy || bonus || autoLeft);
    $('slotShell')?.classList.toggle('freeMode', !!bonus);
    const mb = $('slotMultBadge');
    if (mb) mb.textContent = bonus ? `BONUS ×${bonus.mult} (${bonus.left})` : '×1';
    for (const key of ['Mini', 'Major', 'Grand']) {
      const amount = data.jackpots[key.toLowerCase()];
      $('jp' + key).textContent = amount < 1e6 ? fmt(amount) : fmtShort(amount);
    }
  }

  function cellMarkup(symIdx) {
    const sym = SLOT_SYMBOLS[symIdx];
    const badge = symIdx === 0 ? '<b class="symBadge wild">WILD</b>' : symIdx === 1 ? '<b class="symBadge bonus">BONUS</b>' : '';
    return `<div class="slotCell sym-${sym.id}" title="${sym.name}"><img src="/nova/reel${symIdx}.webp" alt="${sym.name}" draggable="false">${badge}</div>`;
  }

  function column(c) {
    return grid.map(row => cellMarkup(row[c])).join('');
  }

  function renderGrid(hits = new Set(), wins = [], expanded = new Set()) {
    const reels = $('reels5x3');
    if (!reels) return;
    reels.innerHTML = grid[0].map((_, c) =>
      `<div class="slotCol ${expanded.has(c) ? 'expandedWild' : ''}">${column(c)}</div>`).join('');
    for (const n of hits) reels.children[n % 5].children[Math.floor(n / 5)].classList.add('winSym');
    reels.setAttribute('aria-label', grid.map(row => row.map(i => SLOT_SYMBOLS[i].name).join(', ')).join('. '));
    $('paylineSvg').innerHTML = wins.slice(0, 8).map(({ line, count }, idx) => {
      const col = LINE_COLORS[idx % LINE_COLORS.length];
      const pts = line.slice(0, count).map((r, c) => `${c * 100 + 50},${r * 100 + 50}`).join(' ');
      return `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.95" stroke-dasharray="10 5"/>`;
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
    const rollVal = rand(50000);
    if (rollVal >= 10) return null;
    const key = !rollVal && bet >= 500 ? 'grand' : rollVal <= 3 && bet >= 100 ? 'major' : 'mini';
    const value = data.jackpots[key];
    data.jackpots[key] = { mini: 500, major: 2500, grand: 25000 }[key];
    return { key, value };
  }

  function clearReelTimers() {
    for (const t of reelTimers) clearTimeout(t);
    reelTimers = [];
  }

  function spin(buy = false) {
    if (!host || busy) return;
    clearTimeout(nextTimer);
    clearReelTimers();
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
    const reelsEl = $('reels5x3');
    const reels = [...reelsEl.children];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Création de vrais rubans verticaux qui défilent à haute vitesse puis freinent avec rebond !
    for (let c = 0; c < 5; c++) {
      reels[c].className = 'slotCol isSpinning';
      const strip = document.createElement('div');
      strip.className = 'reelStrip';
      const fakeSyms = Array.from({ length: 7 }, () => rand(SLOT_SYMBOLS.length));
      strip.innerHTML = [...fakeSyms, next[0][c], next[1][c], next[2][c]].map(s => cellMarkup(s)).join('');
      reels[c].replaceChildren(strip);
    }

    finishSpin = (leaving = false) => {
      clearReelTimers();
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
      const calculation = units ? `${fmt(units)} pts × ${fmt(bet)} / 20${mult > 1 ? ' × ' + mult : ''} = ${fmt(win)}` : '';
      const net = total - cost;
      const bilan = `Net ${net > 0 ? '+' : net < 0 ? '−' : ''}${fmt(Math.abs(net))}`;
      $('slotStatus').textContent = [bonus && bonusLabel(), summary, calculation, prize && '+' + fmt(prize.value), bilan].filter(Boolean).join(' · ');

      if (!leaving && (total > cost || scatters >= 3 || prize)) {
        spawnWinBurst(hits, total >= bet * 10 || scatters >= 3 || !!prize);
        const wf = $('slotWinFlash');
        if (wf) {
          wf.innerHTML = `<small>${prize ? 'JACKPOT ROYAL' : scatters >= 3 ? 'TOURS OFFERTS !' : total >= bet * 10 ? 'MÉGA GAIN !' : 'GAIN'}</small><strong>+${fmt(total)}</strong>`;
          wf.hidden = false;
          setTimeout(() => { if (wf && !busy) wf.hidden = true; }, turbo ? 750 : 1400);
        }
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
      }, turbo ? 420 : 950);
    };

    if (reduced) {
      reelTimers.push(setTimeout(finishSpin, 120));
      return;
    }

    sfx('roll');
    let scatterCountSoFar = 0;
    let delay = turbo ? 140 : 280;
    for (let c = 0; c < 5; c++) {
      const tease = c >= 2 && scatterCountSoFar >= 2;
      delay += tease ? (turbo ? 190 : 480) : (turbo ? 75 : 160);
      for (let r = 0; r < 3; r++) if (next[r][c] === 1) scatterCountSoFar++;
      if (tease && c < 4) {
        const idxTease = c;
        reelTimers.push(setTimeout(() => reels[idxTease]?.classList.add('teaseCol'), delay - (turbo ? 160 : 380)));
      }
      const colIdx = c;
      const isLast = c === 4;
      reelTimers.push(setTimeout(() => {
        for (let r = 0; r < 3; r++) grid[r][colIdx] = next[r][colIdx];
        if (!reels[colIdx]) return;
        reels[colIdx].className = `slotCol reelLand ${expanded.has(colIdx) ? 'expandedWild' : ''}`;
        reels[colIdx].innerHTML = column(colIdx);
        sfx('reel', colIdx);
        if (isLast) finishSpin();
      }, delay));
    }
  }

  function suspend() {
    autoLeft = 0;
    clearTimeout(nextTimer);
    clearReelTimers();
    cancelAnimationFrame(fxRaf);
    fxRaf = 0;
    if (finishSpin) finishSpin(true);
    else if (host) { setBusyState(false); updateControls(); }
  }
  window.addEventListener('pagehide', suspend);
  document.addEventListener('visibilitychange', () => { if (document.hidden && autoLeft) cancelAuto(); });

  return {
    mount, updateControls,
    spin: () => { if (!autoLeft) spin(); },
    stake: () => bonus?.bet ?? (autoLeft ? autoBet : getUnit()),
    isFreeSpins: () => !!host && !!bonus,
    freeSpinsLeft: () => bonus?.left ?? 0,
    stop() { suspend(); host = null; }
  };
}

// ─── Royal Jet Crash (60fps Canvas Haute Tension + Particules + Feed Live) ──
const multiplierText = cents => (cents / 100).toFixed(2).replace('.', ',') + '×';
const BOT_NAMES = ['Alexandre M.', 'Chloé V.', 'Sébastien R.', 'Yassine K.', 'Léa D.', 'Maxime L.', 'Sofia B.', 'Victor P.'];

export function createCrashController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, randFloat } = store;
  const panels = [
    { auto: 200, autoOn: false },
    { auto: 500, autoOn: false }
  ];
  let host = null, second = false, secondBet = 0;
  let flight = null, animId = 0, lastTick = 100;
  let lastResult = null;
  let canvas, ctx, particles = [], stars = [], shockwave = 0;
  let simPlayers = [], idleRaf = 0, lastDrawTime = 0;
  const stake = () => flight?.bet ?? getUnit() + (second ? secondBet : 0);

  function initStars() {
    stars = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      sz: 0.7 + Math.random() * 1.6,
      sp: 0.08 + Math.random() * 0.25,
      a: 0.2 + Math.random() * 0.65
    }));
  }
  initStars();

  function seedSimPlayers() {
    const base = Math.max(50, Math.min(50000, getUnit() * 5));
    simPlayers = BOT_NAMES.slice(0, 6).map((name, i) => ({
      name,
      bet: Math.round((base * (0.4 + ((i * 37) % 19) * 0.14)) / 10) * 10 || 20,
      target: Math.round((130 + Math.random() * 480)),
      cashed: false
    }));
  }

  function renderPlayers() {
    const feed = $('crashLiveFeed');
    if (!feed) return;
    feed.innerHTML = simPlayers.map(p => {
      const lost = lastResult && !lastResult.allCashed && !p.cashed;
      return `<div class="cfRow ${p.cashed ? 'won' : lost ? 'lost' : ''}">
        <span class="cfName">${p.name}</span>
        <span class="cfBet">${fmtShort(p.bet)}</span>
        <span class="cfOut">${p.cashed ? multiplierText(p.target) : lost ? 'Crash' : '—'}</span>
      </div>`;
    }).join('');
  }

  function mount(el) {
    host = el;
    seedSimPlayers();
    host.innerHTML = `
      <div class="crashArena rgArcade crashPro">
        <div class="crashLayout">
          <div class="crashStage" id="crashStageEl">
            <canvas id="crashCanvas" class="crashCanvas" aria-hidden="true"></canvas>
            <div class="crashOverlay">
              <span class="crashStatusPill" id="crashPill">PRÊT AU DÉCOLLAGE</span>
              <strong id="crashReadout">1,00×</strong>
              <div class="arcStatus" id="crashSub" role="status">Encaisse avant le crash.</div>
            </div>
            <div id="crashHist" aria-label="Derniers points de crash"></div>
          </div>
          <aside class="crashFeed" aria-label="Mises simulées en direct">
            <div class="cfHead"><span>JOUEURS EN DIRECT</span><span class="liveDot">LIVE</span></div>
            <div id="crashLiveFeed"></div>
          </aside>
        </div>

        <div class="crashPanels">
          ${panels.map((p, i) => `
            <div class="cPanel" data-cp="${i}" ${i && !second ? 'hidden' : ''}>
              <div class="cpHeading">
                <label for="${i ? 'cpSecond' : 'cpFirst'}">Mise ${i ? 'B' : 'A'}</label>
                ${i ? `<input id="cpSecond" type="number" step="1" min="1" inputmode="numeric" value="${secondBet}" aria-label="Deuxième mise">` : '<output id="cpFirst"></output>'}
              </div>
              <div class="cpAuto">
                <label><input type="checkbox" data-auto-chk="${i}" ${p.autoOn ? 'checked' : ''}> Auto</label>
                <input type="number" inputmode="decimal" step="0.01" min="1.1" max="500" value="${Number.isFinite(p.auto) ? p.auto / 100 : ''}" data-auto-val="${i}" aria-label="Seuil automatique de la mise ${i ? 'B' : 'A'}">×
              </div>
              <button class="cpAction" id="cpAct${i}" data-cp-act="${i}" hidden></button>
            </div>`).join('')}
          <button id="cpToggle"></button>
        </div>
      </div>`;
    canvas = $('crashCanvas');
    ctx = canvas.getContext('2d');
    const crashRO = new ResizeObserver(() => { if (host && canvas && ctx) drawCrashCanvas(performance.now()); });
    crashRO.observe(canvas);
    $('cpToggle').onclick = () => {
      if (flight) return;
      second = !second;
      if (second) { secondBet = getUnit(); $('cpSecond').value = secondBet; }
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
      check.onchange = () => { if (!flight) { p.autoOn = check.checked; drawCrashCanvas(performance.now()); } };
      field.oninput = () => {
        if (flight) return;
        check.checked = p.autoOn = true;
        p.auto = Math.round(field.valueAsNumber * 100);
        drawCrashCanvas(performance.now());
      };
      field.onchange = () => { if (!flight && Number.isFinite(p.auto)) field.value = p.auto / 100; };
      $('cpAct' + i).onclick = () => cashout(i);
    });

    renderHistory();
    renderPlayers();
    refresh();
    renderStage(performance.now());
    startIdleLoop();
  }

  function startIdleLoop() {
    cancelAnimationFrame(idleRaf);
    const loop = now => {
      if (!host || flight) return;
      if (now - lastDrawTime >= 24) {
        lastDrawTime = now;
        drawCrashCanvas(now);
      }
      if (particles.length || shockwave > 0.01) idleRaf = requestAnimationFrame(loop);
    };
    idleRaf = requestAnimationFrame(loop);
  }

  function renderHistory() {
    const history = data.log.filter(item => item.g === 'crash' && Number.isInteger(item.crashCents)).slice(0, 10);
    const el = $('crashHist');
    if (!el) return;
    el.innerHTML = history.map(item => {
      const c = item.crashCents;
      const tier = c >= 1000 ? 'mega' : c >= 500 ? 'high' : c >= 200 ? 'good' : 'low';
      return `<span class="${tier}">${multiplierText(c)}</span>`;
    }).join('');
  }

  function refresh() {
    if (!host || !$('cpFirst')) return;
    $('cpFirst').textContent = fmt(flight?.bets[0].bet ?? getUnit());
    $('cpToggle').textContent = second ? 'Retirer mise B' : '+ Deuxième mise';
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

  function spawnExhaust(px, py, angle, crashed = false) {
    const count = crashed ? 36 : 3;
    for (let i = 0; i < count; i++) {
      const a = crashed ? Math.random() * Math.PI * 2 : angle + Math.PI + (Math.random() - 0.5) * 0.55;
      const sp = crashed ? 1.8 + Math.random() * 6.5 : 1.5 + Math.random() * 2.8;
      particles.push({
        x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 1, decay: crashed ? 0.015 + Math.random() * 0.016 : 0.045 + Math.random() * 0.03,
        r: crashed ? 2.5 + Math.random() * 5 : 2 + Math.random() * 3.2,
        col: crashed
          ? (i % 3 === 0 ? '#fff2cc' : i % 2 === 0 ? '#ff6448' : '#e0243c')
          : (i === 0 ? '#fff8d6' : '#f5c25b')
      });
    }
  }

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
    particles = [];
    shockwave = 0;
    seedSimPlayers();
    renderPlayers();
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

  function advance(now) {
    const elapsed = Math.max(0, now - flight.start) / 1000;
    const cents = Math.floor(Math.exp(0.085 * elapsed * (1 + elapsed * 0.08)) * 100);
    const reached = Math.min(flight.point, cents);
    flight.cents = reached;
    let simDirty = false;
    for (const sp of simPlayers) {
      if (!sp.cashed && sp.target <= reached) { sp.cashed = true; simDirty = true; }
    }
    if (simDirty) renderPlayers();
    for (const p of flight.bets) {
      if (!p.at && p.auto && p.auto <= reached) collect(p, p.auto);
    }
    if (flight.bets.every(p => p.at) || reached >= flight.point) finish();
  }

  function cashout(index) {
    if (!flight) return;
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
    renderStage(now);
    renderBets();
    animId = requestAnimationFrame(step);
  }

  function finish() {
    if (!flight) return;
    cancelAnimationFrame(animId);
    const { bets, point, bet } = flight;
    const lastCents = flight.cents;
    flight = null;
    const allCashed = bets.every(p => p.at);
    const lastCash = Math.max(...bets.map(p => p.at));
    const win = bets.reduce((sum, p) => sum + p.win, 0);
    const result = allCashed
      ? 'Encaissé à ' + bets.map(p => multiplierText(p.at)).join(' et ')
      : 'Crash à ' + multiplierText(point);
    lastResult = { bet, cents: allCashed ? lastCash : point, allCashed, win, point };
    if (!allCashed) {
      sfx('boom');
      const tip = computeJetTip(lastCents);
      spawnExhaust(tip.x, tip.y, 0, true);
      shockwave = 1;
    }
    renderPlayers();
    store.recordRound({ game: 'crash', bet, win, result, meta: { crashCents: point } });
    if (lastCash >= 1000) store.unlockAchievement('crash_10x');
    renderStage(performance.now());
    renderHistory();
    refresh();
    setBusyState(false);
    onUpdate();
    startIdleLoop();
  }

  function computeJetTip(cents) {
    const w = canvas?.clientWidth || 680;
    const h = canvas?.clientHeight || 330;
    const padL = 52, padR = 32, padT = 56, padB = 38;
    const mult = Math.max(1, cents / 100);
    const yMax = Math.max(2.0, mult * 1.18);
    const elapsed = Math.min(1, Math.log(mult) / Math.log(Math.max(2.2, yMax)));
    const x = padL + (w - padL - padR) * Math.min(0.92, Math.pow(elapsed, 0.9) * 0.95);
    const yFrac = Math.min(1, (mult - 1) / (yMax - 1));
    const y = h - padB - (h - padT - padB) * yFrac;
    return { x, y, padL, padR, padT, padB, w, h, yMax, mult };
  }

  function drawJet(x, y, angle, crashed, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Halo moteur
    if (!crashed) {
      const fl = 14 + Math.random() * 10;
      const fg = ctx.createLinearGradient(-16, 0, -16 - fl, 0);
      fg.addColorStop(0, '#fff7cc');
      fg.addColorStop(0.45, '#ffba42');
      fg.addColorStop(1, 'rgba(255,100,40,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(-12, -4.5);
      ctx.lineTo(-14 - fl, 0);
      ctx.lineTo(-12, 4.5);
      ctx.closePath();
      ctx.fill();
    }
    // Fuselage supersonic or/obsidienne façon horlogerie de luxe
    ctx.shadowColor = crashed ? '#ff4058' : accent;
    ctx.shadowBlur = 14;
    ctx.fillStyle = crashed ? '#ff6b78' : '#181c24';
    ctx.strokeStyle = crashed ? '#ffc4cc' : '#ffe39a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(6, -6);
    ctx.lineTo(-10, -5);
    ctx.lineTo(-16, -11);
    ctx.lineTo(-12, -2);
    ctx.lineTo(-12, 2);
    ctx.lineTo(-16, 11);
    ctx.lineTo(-10, 5);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Verrière lumineuse
    ctx.fillStyle = crashed ? '#ffe0e4' : '#ffeaa8';
    ctx.beginPath();
    ctx.ellipse(5, 0, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCrashCanvas(now) {
    if (!canvas || !ctx) return;
    const w = canvas.clientWidth || 680;
    const h = canvas.clientHeight || 330;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const tw = Math.round(w * dpr), th = Math.round(h * dpr);
    if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cents = flight?.cents ?? lastResult?.cents ?? 100;
    const lost = lastResult && !lastResult.allCashed;
    const mult = Math.max(1, cents / 100);
    const accent = lost ? '#f0485d' : mult >= 10 ? '#d8a6ff' : mult >= 5 ? '#ffe390' : mult >= 2 ? '#3de09e' : '#e9c46f';

    // Ciel dégradé profond qui évolue selon le multiplicateur
    const bg = ctx.createRadialGradient(w * 0.6, h * 0.9, 10, w * 0.5, h * 0.4, Math.max(w, h) * 0.9);
    if (lost) {
      bg.addColorStop(0, '#301018'); bg.addColorStop(0.55, '#120a10'); bg.addColorStop(1, '#07090e');
    } else if (mult >= 10) {
      bg.addColorStop(0, '#2a1848'); bg.addColorStop(0.5, '#101020'); bg.addColorStop(1, '#06080f');
    } else if (mult >= 2) {
      bg.addColorStop(0, '#0f2d24'); bg.addColorStop(0.55, '#091418'); bg.addColorStop(1, '#06090f');
    } else {
      bg.addColorStop(0, '#181c28'); bg.addColorStop(0.55, '#0c1018'); bg.addColorStop(1, '#06080e');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Étoiles / trainées de vitesse parallaxe
    const speedFactor = flight ? 1 + Math.min(8, (mult - 1) * 0.9) : 0.15;
    for (const st of stars) {
      st.x -= st.sp * 0.002 * speedFactor;
      if (st.x < 0) { st.x = 1; st.y = Math.random(); }
      const sx = st.x * w, sy = st.y * h;
      ctx.fillStyle = `rgba(255, 240, 200, ${st.a * (flight ? 0.85 : 0.35)})`;
      if (flight && mult >= 2.2) {
        ctx.fillRect(sx, sy, Math.min(26, st.sz * speedFactor * 2.2), st.sz * 0.8);
      } else {
        ctx.beginPath(); ctx.arc(sx, sy, st.sz, 0, Math.PI * 2); ctx.fill();
      }
    }

    const { padL, padR, padT, padB, yMax, x: tipX, y: tipY } = computeJetTip(cents);

    // Grille mathématique avec vrais ticks de multiplicateur
    ctx.font = '700 11px Manrope, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const steps = [1, 1.5, 2, 3, 5, 10, 20, 50, 100, 250, 500].filter(v => v <= yMax * 1.05);
    const chosen = steps.length > 5 ? steps.filter((_, i) => i % 2 === 0 || i === steps.length - 1) : steps;
    for (const v of chosen) {
      const yf = (v - 1) / (yMax - 1);
      const gy = h - padB - (h - padT - padB) * yf;
      if (gy < padT - 10 || gy > h - padB + 4) continue;
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(w - padR, gy); ctx.stroke();
      ctx.fillStyle = 'rgba(195,206,222,0.58)';
      ctx.fillText(v.toFixed(v >= 5 ? 0 : 1).replace('.', ',') + '×', padL - 8, gy);
    }

    // Axes X & Y propres
    ctx.strokeStyle = 'rgba(233,196,111,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT - 8);
    ctx.lineTo(padL, h - padB);
    ctx.lineTo(w - padR, h - padB);
    ctx.stroke();

    // Lignes horizontales seuils auto-cashout
    panels.forEach((p, idx) => {
      if (idx && !second) return;
      if (!p.autoOn || !(p.auto >= 110)) return;
      const mv = p.auto / 100;
      if (mv > yMax) return;
      const gy = h - padB - (h - padT - padB) * ((mv - 1) / (yMax - 1));
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = idx ? 'rgba(106,216,255,0.6)' : 'rgba(61,224,158,0.6)';
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(w - padR, gy); ctx.stroke();
      ctx.fillStyle = idx ? '#6ad8ff' : '#3de09e';
      ctx.textAlign = 'right';
      ctx.fillText(`AUTO ${idx ? 'B' : 'A'} · ${mv.toFixed(2).replace('.', ',')}×`, w - padR - 4, gy - 8);
      ctx.restore();
    });

    // Courbe lumineuse de vol + aire dégradée
    const sx = padL, sy = h - padB;
    const cpx = sx + (tipX - sx) * 0.62;
    const cpy = sy;
    if (flight || lastResult) {
      const grad = ctx.createLinearGradient(0, tipY, 0, sy);
      grad.addColorStop(0, lost ? 'rgba(240,72,93,0.38)' : mult >= 10 ? 'rgba(200,145,255,0.36)' : 'rgba(233,196,111,0.34)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx, cpy, tipX, tipY);
      ctx.lineTo(tipX, sy);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx, cpy, tipX, tipY);
      ctx.stroke();
      ctx.restore();
    }

    // Angle tangentiel exact de la courbe quadratique à t=1 : vecteur (tip - cp)
    const ang = (flight || lastResult) ? Math.atan2(tipY - cpy, tipX - cpx) : -0.45;
    if (flight) spawnExhaust(tipX - Math.cos(ang) * 14, tipY - Math.sin(ang) * 14, ang, false);
    if (!lost) drawJet(flight || lastResult ? tipX : sx + 30, flight || lastResult ? tipY : sy - 20, ang, false, accent);

    // Onde de choc rouge en cas de crash
    if (shockwave > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 90, 108, ${shockwave * 0.8})`;
      ctx.lineWidth = 3.5 * shockwave;
      ctx.beginPath();
      ctx.arc(tipX, tipY, (1 - shockwave) * 110 + 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      shockwave = Math.max(0, shockwave - 0.026);
    }

    // Particules (échappement doré & explosion)
    particles = particles.filter(p => p.life > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      if (lost) p.vy += 0.09;
      p.life -= p.decay;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function renderStage(now = performance.now()) {
    const cents = flight?.cents ?? lastResult?.cents ?? 100;
    const lost = lastResult && !lastResult.allCashed;
    const readout = $('crashReadout');
    if (readout && readout.textContent !== multiplierText(cents)) readout.textContent = multiplierText(cents);
    if (readout) readout.className = lost ? 'crashedTxt' : cents >= 1000 ? 'mega' : flight || lastResult ? 'high' : '';
    const pill = $('crashPill');
    if (pill) {
      pill.textContent = lost ? 'CRASHÉ !' : flight ? 'EN VOL · EN DIRECT' : lastResult ? 'ENCAISSÉ' : 'PRÊT AU DÉCOLLAGE';
      pill.dataset.state = lost ? 'crash' : flight ? 'fly' : lastResult ? 'win' : 'idle';
    }
    if (lastResult) {
      const net = lastResult.win - lastResult.bet;
      $('crashSub').textContent = `${lost ? 'Crash' : 'Encaissé'} · Net ${net > 0 ? '+' : net < 0 ? '−' : ''}${fmt(Math.abs(net))} jeton${Math.abs(net) > 1 ? 's' : ''}`;
    } else if (flight) {
      if ($('crashSub').textContent !== 'Encaisse avant le crash.') $('crashSub').textContent = 'Encaisse avant le crash.';
      updateCashout();
    }
    $('crashStageEl')?.classList.toggle('crashed', !!lost);
    drawCrashCanvas(now);
  }

  function updateCashout() {
    if (!flight) return;
    const amount = flight.bets.reduce((n, p) => p.at ? n : n + payout(p.bet, flight.cents), 0);
    const label = `Encaisser · ${fmt(amount)}`;
    if ($('go').textContent !== label) $('go').textContent = label;
  }

  function settle() {
    cancelAnimationFrame(idleRaf);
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

// ─── Plinko Royal (Physique fluide, Étincelles, Rail Or & Ticker Live) ─────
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
  let series = null, recentHits = [], sparks = [];
  const flashes = new Map();

  const bucketPalette = (i) => {
    const dist = Math.min(i, rows - i) / (rows / 2); // 0 = bord jackpot, 1 = centre
    if (dist < 0.14) return { bg: 'linear-gradient(180deg, #ff5464, #b51228)', fg: '#fffaf0', solid: '#ff5464' };
    if (dist < 0.32) return { bg: 'linear-gradient(180deg, #ffaa42, #c96210)', fg: '#1a0b02', solid: '#ffaa42' };
    if (dist < 0.54) return { bg: 'linear-gradient(180deg, #f3ce6c, #b58420)', fg: '#191103', solid: '#f3ce6c' };
    if (dist < 0.78) return { bg: 'linear-gradient(180deg, #2fb888, #146a4d)', fg: '#ebfff6', solid: '#2fb888' };
    return { bg: 'linear-gradient(180deg, #1b3648, #0e1e2b)', fg: '#9ab8ce', solid: '#2c5470' };
  };

  function mount(el) {
    host = el;
    host.innerHTML = `
      <div class="plinkoArena rgArcade plinkoPro">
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
        <div id="plinkoHistoryStrip" class="plinkoHist" aria-label="Derniers multiplicateurs"></div>
        <div class="plinkoBoard">
          <div class="plinkoChute" aria-hidden="true"><span></span></div>
          <canvas id="plinkoCanvas" aria-hidden="true"></canvas>
          <div id="plinkoBuckets" aria-label="Multiplicateurs des cases"></div>
          <div id="symmetry" role="group" aria-label="Multiplicateurs symétriques"></div>
        </div>
        <div id="plinkoStatus" class="arcStatus" role="status"></div>
      </div>`;
    canvas = $('plinkoCanvas');
    series = null;
    const plinkoRO = new ResizeObserver(() => { if (host && canvas) draw(performance.now()); });
    plinkoRO.observe(canvas);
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
    renderRecentHits();
  }

  function renderRecentHits() {
    const strip = $('plinkoHistoryStrip');
    if (!strip) return;
    if (!recentHits.length) {
      strip.innerHTML = '<small>Les derniers multiplicateurs apparaîtront ici.</small>';
      return;
    }
    strip.innerHTML = recentHits.slice(0, 10).map(h =>
      `<b style="background:${h.color};color:${h.fg}">${h.label}</b>`).join('');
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
    sparks = [];
    const mults = PLINKO_MULTS[rows][risk];
    canvas.parentElement.style.setProperty('--cols', rows + 1);
    $('plinkoBuckets').dataset.rows = rows;
    const formatted = m => m.toLocaleString('fr-FR', { useGrouping: false }) + '×';
    const inspect = indexes => {
      for (const tile of $('plinkoBuckets').children) tile.classList.toggle('peek', indexes.includes(+tile.dataset.bucket));
      $('plinkoStatus').textContent = `Case${indexes.length > 1 ? 's' : ''} ${indexes.map(i => i + 1).join(' et ')} · ${formatted(mults[indexes[0]])}`;
    };
    $('plinkoBuckets').innerHTML = mults.map((m, i) => {
      const p = bucketPalette(i);
      return `<button type="button" data-bucket="${i}" style="background:${p.bg};color:${p.fg};--bucket:${p.solid}" aria-label="Case ${i + 1}, ${formatted(m)}"><b>${formatted(m)}</b></button>`;
    }).join('');
    $('symmetry').innerHTML = mults.slice(0, rows / 2 + 1).map((m, i) => {
      const p = bucketPalette(i);
      return `<button type="button" data-pair="${i}" style="--bucket:${p.solid}"><i></i>${formatted(m)}</button>`;
    }).join('');
    host.querySelectorAll('[data-bucket],[data-pair]').forEach(button => {
      const i = +(button.dataset.bucket ?? button.dataset.pair);
      const indexes = button.dataset.pair && i !== rows - i ? [i, rows - i] : [i];
      button.onfocus = button.onclick = () => inspect(indexes);
      button.onblur = () => host.querySelectorAll('.peek').forEach(el => el.classList.remove('peek'));
    });
    $('plinkoStatus').textContent = 'Choisis une mise et lâche une bille dorée.';
    updateControls();
    draw(performance.now());
  }

  function drop(n) {
    if (!host) return;
    if (balls.length + n > 40) return notify('Attends que des billes arrivent en bas.');
    const bet = getUnit();
    if (!canWager(data, bet, notify)) return;
    if (bet * n > data.balance) return notify(`${n} billes coûtent ${fmt(bet * n)} jetons. Réduis ta mise.`);
    const now = performance.now();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spacing = reduced ? 20 : 95;
    const start = Math.max(now, (balls.at(-1)?.start ?? -Infinity) + spacing);
    if (!balls.length) {
      series = { count: 0, bet: 0, win: 0 };
      host.querySelectorAll('.landed,.peek').forEach(x => x.classList.remove('landed', 'peek'));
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
      balls.push({ bet, start: start + i * spacing, path, bucket, mult, win, step: reduced ? 14 : 135, last: -1 });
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
    const pal = bucketPalette(bucket);
    series.win += win;
    series.last = `Case ${bucket + 1} · ${label}`;
    recentHits.unshift({ label, color: pal.solid, fg: pal.fg });
    if (recentHits.length > 10) recentHits.pop();
    store.recordRound({ game: 'plinko', bet, win, result: `${label} · ${rows} rangées` });
    if (mult >= 100) store.unlockAchievement('plinko_100');
    if (silent) return;
    renderRecentHits();
    const el = $('plinkoBuckets').children[bucket];
    host.querySelectorAll('.landed').forEach(x => x.classList.remove('landed'));
    el.classList.add('landed');
    if (el.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.animate([{ transform: 'translateY(6px) scale(1.1)', filter: 'brightness(1.8)' }, { transform: 'translateY(0) scale(1)', filter: 'brightness(1)' }], 320);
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
      `${last} · Net ${net > 0 ? '+' : net < 0 ? '−' : ''}${fmt(Math.abs(net))}${count > 1 ? ' sur ' + count + ' billes' : ' jetons'}`;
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
    if (balls.length || flashes.size || sparks.length) animId = requestAnimationFrame(loop);
  }

  function draw(now) {
    const g = canvas.getContext('2d');
    if (!g) return;
    const cssW = canvas.clientWidth || 720;
    const cssH = canvas.clientHeight || 390;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(cssW * dpr), targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) { canvas.width = targetW; canvas.height = targetH; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = cssW, h = cssH;
    const padX = Math.max(16, w * 0.032);
    const padTop = Math.max(20, h * 0.065);
    const padBot = Math.max(12, h * 0.04);
    const dx = (w - padX * 2) / (rows + 0.5);
    const dy = (h - padTop - padBot) / rows;
    const x = (r, pos) => w / 2 + (pos - r / 2) * dx;
    const y = r => padTop + r * dy;
    const pegR = Math.max(3.2, Math.min(6, dx * 0.145));
    const ballR = Math.max(5.8, Math.min(10.5, dx * 0.255));

    // Fond ardoise obsidienne avec halo central chaud
    const bg = g.createRadialGradient(w / 2, h * 0.12, 10, w / 2, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, '#18202c');
    bg.addColorStop(0.55, '#0b0f17');
    bg.addColorStop(1, '#06080d');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    for (const [k, t] of flashes) if (now - t > 280) flashes.delete(k);
    for (const b of balls) {
      if (now < b.start || b.step === 14) break;
      const r = Math.min(rows - 1, Math.floor((now - b.start) / b.step));
      if (b.last === r) continue;
      b.last = r;
      const px = x(r, b.path[r]), py = y(r);
      flashes.set(r * 32 + b.path[r], now);
      // Mini étincelles d'or à l'impact
      if (sparks.length < 70) {
        for (let s = 0; s < 4; s++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 0.8 + Math.random() * 2.1;
          sparks.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.6, life: 1 });
        }
      }
      if (now - lastSfx > 55) { lastSfx = now; sfx('peg', r); }
    }

    // Rails latéraux biseautés dorés dessinant la pyramide
    g.save();
    g.strokeStyle = 'rgba(233, 196, 111, 0.18)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x(0, -1.6), y(0) - 8);
    g.lineTo(x(rows - 1, -1.45), y(rows - 1) + 12);
    g.moveTo(x(0, 1.6), y(0) - 8);
    g.lineTo(x(rows - 1, rows + 1.45), y(rows - 1) + 12);
    g.stroke();
    g.restore();

    // Picots usinés en laiton/platine avec onde de choc dorée
    for (let r = 0; r < rows; r++) {
      for (let i = -1; i <= r + 1; i++) {
        const px = x(r, i), py = y(r);
        const t = flashes.get(r * 32 + i);
        const glow = t == null ? 0 : Math.max(0, 1 - (now - t) / 280);
        if (glow > 0) {
          g.strokeStyle = `rgba(255, 220, 128, ${0.75 * glow})`;
          g.lineWidth = 1.6;
          g.beginPath();
          g.arc(px, py, pegR + 14 * (1 - glow), 0, Math.PI * 2);
          g.stroke();
        }
        g.fillStyle = 'rgba(0,0,0,0.45)';
        g.beginPath(); g.arc(px + 1, py + 2, pegR, 0, Math.PI * 2); g.fill();
        const pg = g.createRadialGradient(px - pegR * 0.3, py - pegR * 0.35, 0.4, px, py, pegR);
        if (glow > 0) {
          pg.addColorStop(0, '#fffef4'); pg.addColorStop(0.55, '#ffd77a'); pg.addColorStop(1, '#c88620');
        } else {
          pg.addColorStop(0, '#f5efe2'); pg.addColorStop(0.5, '#adb6c4'); pg.addColorStop(1, '#4b5260');
        }
        g.fillStyle = pg;
        g.beginPath(); g.arc(px, py, pegR, 0, Math.PI * 2); g.fill();
      }
    }

    // Étincelles
    sparks = sparks.filter(s => s.life > 0);
    for (const s of sparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.06;
      g.globalAlpha = Math.max(0, s.life);
      g.fillStyle = '#ffe296';
      g.beginPath(); g.arc(s.x, s.y, 1.8, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;

    // Billes dorées avec traînée comète fluide
    for (const b of balls) {
      if (now < b.start || b.step === 14) break;
      const progress = (now - b.start) / b.step;
      const r = Math.min(rows - 1, Math.floor(progress));
      const t = progress - r;
      const x0 = x(r, b.path[r]), x1 = x(r + 1, b.path[r + 1]);
      const bx = x0 + (x1 - x0) * t;
      const by = y(r) - ballR * 0.9 + dy * (1.68 * t * t - 0.68 * t);

      if (b === balls[0] && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        g.beginPath();
        g.strokeStyle = 'rgba(255, 210, 108, 0.72)';
        g.lineWidth = Math.max(2, ballR * 0.34);
        g.lineCap = 'round';
        for (let k = Math.max(0, r - 3); k <= r; k++) {
          const u = k === r ? t : 1;
          const sx = x(k, b.path[k]), ex = x(k + 1, b.path[k + 1]);
          if (k === Math.max(0, r - 3)) g.moveTo(sx, y(k) - ballR * 0.9);
          g.quadraticCurveTo(sx + (ex - sx) * u / 2, y(k) - ballR * 0.9 - 0.34 * u * dy, sx + (ex - sx) * u, y(k) - ballR * 0.9 + dy * (1.68 * u * u - 0.68 * u));
        }
        g.stroke();
      }

      g.save();
      g.shadowColor = 'rgba(255, 190, 75, 0.65)';
      g.shadowBlur = 12;
      const bgBall = g.createRadialGradient(bx - ballR * 0.32, by - ballR * 0.32, 0.6, bx, by, ballR);
      bgBall.addColorStop(0, '#fffef4');
      bgBall.addColorStop(0.38, '#ffd46e');
      bgBall.addColorStop(0.8, '#e37e14');
      bgBall.addColorStop(1, '#8c3406');
      g.fillStyle = bgBall;
      g.beginPath(); g.arc(bx, by, ballR, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }

  function settleRemaining() {
    cancelAnimationFrame(animId);
    animId = null;
    flashes.clear();
    sparks = [];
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
