// LE ROYAL GOLD — Machines & Jeux Modernes Calibrés sur les Probabilités Réelles de Casino (RTP 93,4 % – 96,0 %, Avantage Maison Réel)
// + Correction intégrale du mode Rafale ×10 de Plinko (file d'attente cadencée sans doublons async + limitation audio anti-saturation)
import { renderStackHTML, celebrateWin } from './chips3d.js?v=rg7';
import { SALONS, fmt, fmtShort } from './state.js?v=rg7';

const wait = ms => new Promise(r => setTimeout(r, ms));

// ============================================================================
// 1. SLOTS 5×3 — ROYAL PHOENIX (20 Lignes · Vraie table par ligne = Mise / 20 · RTP ~95,4 %)
// ============================================================================
// Les gains pays[] sont exprimés en multiples de la MISE PAR LIGNE (bet / 20), comme sur une vraie machine 20 lignes !
export const SLOT_SYMBOLS = [
  { id: 'wild',    name: 'Phénix Wild',     weight: 4,  pays: [0, 0, 25, 90, 400],  color: '#ff9d3b', svg: `<svg viewBox="0 0 64 64"><defs><linearGradient id="pw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4b0"/><stop offset=".5" stop-color="#ff9922"/><stop offset="1" stop-color="#e32909"/></linearGradient></defs><path fill="url(#pw)" d="M32 6c4 9 11 13 24 8-3 11-10 18-18 22 9 1 15-2 20-7-4 11-13 17-22 18l-4 11-4-11C19 46 10 40 6 29c5 5 11 8 20 7C18 32 11 25 8 14c13 5 20 1 24-8Z"/><text x="32" y="59" text-anchor="middle" fill="#fff7cc" font-size="11" font-weight="900">WILD</text></svg>` },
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

export function createSlotsController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, rand } = store;
  let betChips = [];
  let busy = false;
  let turbo = false;
  let autoCount = 0;
  let freeSpins = 0;
  let fsMult = 1;
  let grid = [
    [2, 5, 3, 6, 2],
    [0, 2, 1, 2, 4],
    [7, 4, 8, 5, 6]
  ];

  const totalWeight = SLOT_SYMBOLS.reduce((s, x) => s + x.weight, 0);
  function pickSymbol(isFreeSpin = false) {
    if (isFreeSpin && rand(100) < 5) return 0;
    let r = rand(totalWeight);
    for (let i = 0; i < SLOT_SYMBOLS.length; i++) {
      r -= SLOT_SYMBOLS[i].weight;
      if (r < 0) return i;
    }
    return SLOT_SYMBOLS.length - 1;
  }

  function salonMax() {
    return (SALONS.find(s => s.id === data.salon) || SALONS[0]).maxBet;
  }

  function currentBet() {
    const s = betChips.reduce((a, b) => a + b, 0);
    return Math.min(salonMax(), s > 0 ? s : getUnit());
  }

  function mount(host) {
    host.innerHTML = `
      <div class="slotsArena ${freeSpins > 0 ? 'fsActive' : ''}" id="slotsArena">
        <div class="jackpotTicker" id="jpTicker">
          <div class="jpBox mini"><small>JACKPOT MINI</small><strong id="jpMini"></strong></div>
          <div class="jpBox major"><small>JACKPOT MAJOR</small><strong id="jpMajor"></strong></div>
          <div class="jpBox grand"><small>GRAND ROYAL GOLD</small><strong id="jpGrand"></strong></div>
        </div>

        <div class="slotsHeaderBar">
          <div class="slotBrand">ROYAL <b>PHOENIX</b> <span class="badge">20 LIGNES · RTP 95,4%</span></div>
          <div class="fsBadge" id="fsBadge" hidden></div>
          <div class="slotCtrls">
            <button id="slotTurboBtn" class="pillBtn ${turbo ? 'on' : ''}">⚡ Turbo</button>
            <button id="slotAutoBtn" class="pillBtn">${autoCount > 0 ? `Auto (${autoCount})` : '↻ Auto 10'}</button>
            <button id="slotBuyBonus" class="pillBtn goldPill" title="Achat direct du Bonus Free Spins (100× la mise)">🔥 Achat Bonus (100×)</button>
          </div>
        </div>

        <div class="slotCabinet">
          <div class="reels5x3" id="reels5x3"></div>
          <svg class="paylineSvg" id="paylineSvg" viewBox="0 0 500 300" preserveAspectRatio="none"></svg>
        </div>

        <div class="slotBottomRow">
          <div class="slotBetStack" id="slotBetStack" title="Clic gauche : +jeton · Clic droit : retirer"></div>
          <div id="slotStatus" class="message">20 lignes actives · 3+ symboles de gauche à droite · 3 Œils Royaux = 8 Free Spins</div>
          <div class="quickMults">
            <button id="slotClearBet" class="qBtn">Reset</button>
            <button id="slotDoubleBet" class="qBtn">×2</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('slotTurboBtn').onclick = () => {
      turbo = !turbo;
      document.getElementById('slotTurboBtn').classList.toggle('on', turbo);
      sfx('chip');
    };
    document.getElementById('slotAutoBtn').onclick = () => {
      if (autoCount > 0) {
        autoCount = 0;
        document.getElementById('slotAutoBtn').textContent = '↻ Auto 10';
        document.getElementById('slotAutoBtn').classList.remove('on');
      } else {
        autoCount = 10;
        document.getElementById('slotAutoBtn').classList.add('on');
        if (!busy) spin(false);
      }
    };
    document.getElementById('slotBuyBonus').onclick = () => {
      if (busy || freeSpins > 0) return;
      const cost = currentBet() * 100;
      if (cost > salonMax()) return notify(`Dépasse le plafond de ce salon (${fmt(salonMax())} max).`);
      if (cost > data.balance) return notify(`Il faut ${fmt(cost)} jetons pour acheter le Bonus (100× mise).`);
      spin(true);
    };
    const stackEl = document.getElementById('slotBetStack');
    stackEl.onclick = () => {
      if (busy || freeSpins > 0) return;
      const u = getUnit();
      const base = betChips.length ? betChips.reduce((a, b) => a + b, 0) : 0;
      if (base + u > salonMax()) return notify(`Plafond du salon atteint (${fmt(salonMax())}).`);
      if (base + u > data.balance) return notify('Solde insuffisant.');
      betChips.push(u);
      sfx('chip', betChips.length);
      renderBetStack();
      onUpdate();
    };
    stackEl.oncontextmenu = e => {
      e.preventDefault();
      if (busy || freeSpins > 0) return;
      if (betChips.length) {
        betChips.pop();
        sfx('unbet');
        renderBetStack();
        onUpdate();
      }
    };
    document.getElementById('slotClearBet').onclick = () => {
      if (busy || freeSpins > 0) return;
      betChips = [];
      sfx('unbet');
      renderBetStack();
      onUpdate();
    };
    document.getElementById('slotDoubleBet').onclick = () => {
      if (busy || freeSpins > 0) return;
      const b = currentBet();
      if (b * 2 > salonMax()) return notify(`Plafond du salon : ${fmt(salonMax())}.`);
      if (b * 2 > data.balance) return notify('Solde insuffisant.');
      betChips = [b * 2];
      sfx('chip', 5);
      renderBetStack();
      onUpdate();
    };

    renderGrid();
    renderJackpots();
    renderBetStack();
  }

  function renderJackpots() {
    const m1 = document.getElementById('jpMini');
    if (!m1) return;
    m1.textContent = fmt(data.jackpots.mini);
    document.getElementById('jpMajor').textContent = fmt(data.jackpots.major);
    document.getElementById('jpGrand').textContent = fmt(data.jackpots.grand);
    const fsEl = document.getElementById('fsBadge');
    if (fsEl) {
      fsEl.hidden = freeSpins <= 0;
      if (freeSpins > 0) fsEl.innerHTML = `🔥 FREE SPINS : <b>${freeSpins}</b> · MULT <b>×${fsMult}</b>`;
    }
    const arena = document.getElementById('slotsArena');
    if (arena) arena.classList.toggle('fsActive', freeSpins > 0);
  }

  function renderBetStack() {
    const el = document.getElementById('slotBetStack');
    if (!el) return;
    const b = currentBet();
    el.innerHTML = `
      <div class="sStackPreview">${renderStackHTML(b, data.cosmetics.chipSkin, { compact: true })}</div>
      <div><small>Mise totale (20 lignes)</small><strong>${fmt(b)}</strong></div>
    `;
  }

  function renderGrid(winCells = new Set(), expandedCols = new Set()) {
    const host = document.getElementById('reels5x3');
    if (!host) return;
    let html = '';
    for (let c = 0; c < 5; c++) {
      const exp = expandedCols.has(c);
      html += `<div class="slotCol ${exp ? 'expandedWild' : ''}" data-col="${c}">`;
      for (let r = 0; r < 3; r++) {
        const symIdx = grid[r][c];
        const sym = SLOT_SYMBOLS[symIdx];
        const hit = winCells.has(`${r},${c}`);
        html += `<div class="slotCell ${hit ? 'winSym' : ''} sym-${sym.id}">${sym.svg}</div>`;
      }
      html += `</div>`;
    }
    host.innerHTML = html;
  }

  function drawPaylines(winningLines) {
    const svg = document.getElementById('paylineSvg');
    if (!svg) return;
    if (!winningLines.length) { svg.innerHTML = ''; return; }
    svg.innerHTML = winningLines.map((wl, idx) => {
      const pts = wl.line.slice(0, wl.count).map((row, col) => `${col * 100 + 50},${row * 100 + 50}`).join(' ');
      const color = idx % 2 === 0 ? '#ffe082' : '#6ce3ff';
      return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>`;
    }).join('');
  }

  async function spin(buyBonus = false) {
    if (busy) return;
    const isFS = freeSpins > 0;
    const bet = currentBet();
    const cost = buyBonus ? bet * 100 : (isFS ? 0 : bet);

    if (!isFS && cost > data.balance) {
      autoCount = 0;
      return notify('Solde insuffisant.');
    }

    busy = true;
    setBusyState(true);
    if (cost > 0) data.balance -= cost;
    if (isFS) freeSpins--;

    drawPaylines([]);
    renderJackpots();
    onUpdate();
    sfx('roll');

    const statusEl = document.getElementById('slotStatus');
    if (statusEl) statusEl.textContent = buyBonus ? '🔥 Ouverture du Portail Bonus…' : (isFS ? `🔥 Tour Gratuit (×${fsMult})…` : 'Rotation en cours…');

    const nextGrid = [[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]];
    for (let c = 0; c < 5; c++) {
      let hasScatterInCol = false;
      for (let r = 0; r < 3; r++) {
        let s = pickSymbol(isFS);
        if (s === 1 && hasScatterInCol) s = 5 + rand(4);
        if (s === 1) hasScatterInCol = true;
        nextGrid[r][c] = s;
      }
    }

    if (buyBonus) {
      const cols = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, 3);
      for (const c of cols) {
        for (let r = 0; r < 3; r++) if (nextGrid[r][c] === 1) nextGrid[r][c] = 6;
        nextGrid[rand(3)][c] = 1;
      }
    }

    const colsEls = [...document.querySelectorAll('#reels5x3 .slotCol')];
    colsEls.forEach(el => el.classList.add('spinningCol'));

    const delayBase = turbo ? 130 : 300;
    const delayStep = turbo ? 70 : 160;
    for (let c = 0; c < 5; c++) {
      await wait(c === 0 ? delayBase : delayStep);
      for (let r = 0; r < 3; r++) grid[r][c] = nextGrid[r][c];
      colsEls[c]?.classList.remove('spinningCol');
      sfx('reel', c);
    }

    // Wild Phénix Expansif (18 % en jeu normal, 32 % en Free Spins)
    const expandedCols = new Set();
    for (let c = 1; c < 4; c++) {
      const hasWild = [0, 1, 2].some(r => grid[r][c] === 0);
      const hasScatter = [0, 1, 2].some(r => grid[r][c] === 1);
      if (hasWild && !hasScatter && rand(100) < (isFS ? 32 : 18)) {
        grid[0][c] = grid[1][c] = grid[2][c] = 0;
        expandedCols.add(c);
      }
    }

    // Calcul exact par ligne : lineBet = bet / 20
    const lineBet = bet / 20;
    let rawWin = 0;
    const winCells = new Set();
    const winningLines = [];

    for (const line of PAYLINES) {
      let target = 0;
      for (let c = 0; c < 5; c++) {
        const s = grid[line[c]][c];
        if (s === 1) { target = -1; break; }
        if (s !== 0) { target = s; break; }
      }
      if (target < 0) continue;
      let count = 0;
      for (let c = 0; c < 5; c++) {
        const s = grid[line[c]][c];
        if (s === target || s === 0) count++;
        else break;
      }
      if (count >= 3) {
        const sym = SLOT_SYMBOLS[target];
        const linePay = lineBet * sym.pays[count - 1];
        if (linePay > 0) {
          rawWin += linePay;
          winningLines.push({ line, count, sym });
          for (let c = 0; c < count; c++) winCells.add(`${line[c]},${c}`);
        }
      }
    }

    let scatters = 0;
    const scatterCoords = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (grid[r][c] === 1) { scatters++; scatterCoords.push(`${r},${c}`); }
      }
    }
    if (scatters >= 3) {
      scatterCoords.forEach(k => winCells.add(k));
      // Le Scatter paie en multiple de la mise totale (2×, 10×, 40×)
      rawWin += bet * SLOT_SYMBOLS[1].pays[Math.min(4, scatters - 1)];
      sfx('scatter');
    }

    const activeMult = isFS ? fsMult : 1;
    let totalWin = Math.floor(rawWin * activeMult);
    if (isFS && totalWin > 0 && fsMult < 10) fsMult++;

    // Jackpots Progressifs rares (probabilité réelle de casino : 1/5000 à 1/50000)
    let jpLabel = '';
    const jpRoll = rand(50000);
    if (bet >= 50 && jpRoll < 10) {
      if (jpRoll === 0 && bet >= 500) {
        totalWin += data.jackpots.grand;
        jpLabel = ` 🌟 GRAND ROYAL GOLD (+${fmt(data.jackpots.grand)}) !`;
        data.jackpots.grand = 25000;
      } else if (jpRoll <= 3 && bet >= 100) {
        totalWin += data.jackpots.major;
        jpLabel = ` 💎 JACKPOT MAJOR (+${fmt(data.jackpots.major)}) !`;
        data.jackpots.major = 2500;
      } else {
        totalWin += data.jackpots.mini;
        jpLabel = ` ✨ JACKPOT MINI (+${fmt(data.jackpots.mini)}) !`;
        data.jackpots.mini = 500;
      }
      store.unlockAchievement('slot_jackpot');
    }

    let triggeredFS = 0;
    if (scatters >= 3) {
      triggeredFS = isFS ? 4 : (scatters === 3 ? 8 : scatters === 4 ? 10 : 12);
      freeSpins += triggeredFS;
      if (!isFS) fsMult = 2;
      store.unlockAchievement('slot_fs');
    }

    if (expandedCols.size > 0 && totalWin > 0) store.unlockAchievement('slot_wild');

    renderGrid(winCells, expandedCols);
    drawPaylines(winningLines);

    const summary = jpLabel
      ? jpLabel.trim()
      : triggeredFS > 0
      ? `BONUS +${triggeredFS} Free Spins`
      : winningLines.length
      ? `${winningLines.length} ligne(s)${activeMult > 1 ? ` ×${activeMult}` : ''}`
      : 'Rien';

    store.recordRound({ game: 'slots', bet: cost, win: totalWin, result: summary });
    renderJackpots();
    sfx(totalWin > cost ? 'win' : 'lose');

    if (statusEl) {
      statusEl.textContent = triggeredFS > 0
        ? `🔥 BONUS : +${triggeredFS} FREE SPINS ! ${totalWin ? `Gain +${fmt(totalWin)}` : ''}`
        : totalWin > 0
        ? `Gain : +${fmt(totalWin)} jetons (${winningLines.length} ligne${winningLines.length > 1 ? 's' : ''}${activeMult > 1 ? ` · ×${activeMult}` : ''})${jpLabel}`
        : (freeSpins > 0 ? `Free Spins restants : ${freeSpins} · Mult ×${fsMult}` : 'Aucune ligne gagnante');
    }

    busy = false;
    setBusyState(false);
    onUpdate();

    if (jpLabel || totalWin >= Math.max(bet * 15, 10000)) {
      celebrateWin({
        amount: totalWin,
        mult: bet > 0 ? totalWin / bet : 0,
        title: jpLabel ? 'JACKPOT PROGRESSIF !' : '',
        subtitle: summary,
        sfx
      });
    }

    if (freeSpins > 0) {
      await wait(turbo ? 550 : 1000);
      if (document.getElementById('reels5x3') && !busy) spin(false);
    } else if (autoCount > 0) {
      autoCount--;
      const ab = document.getElementById('slotAutoBtn');
      if (ab) {
        ab.textContent = autoCount > 0 ? `Auto (${autoCount})` : '↻ Auto 10';
        ab.classList.toggle('on', autoCount > 0);
      }
      if (autoCount > 0) {
        await wait(turbo ? 420 : 820);
        if (document.getElementById('reels5x3') && !busy) spin(false);
      }
    }
  }

  return {
    mount,
    spin: () => spin(false),
    stake: currentBet,
    isFreeSpins: () => freeSpins > 0,
    freeSpinsLeft: () => freeSpins,
    stop() { autoCount = 0; }
  };
}

// ============================================================================
// 2. ROYAL CRASH — RTP 95,5 % (Avantage Maison 4,5 %, paiements à l'entier inférieur)
// ============================================================================
export function createCrashController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, randFloat } = store;
  let panels = [
    { chips: [], auto: 2.0, autoOn: false, activeBet: 0, cashedAt: 0, wonAmount: 0 },
    { chips: [], auto: 5.0, autoOn: false, activeBet: 0, cashedAt: 0, wonAmount: 0 }
  ];
  let history = [1.31, 2.84, 1.00, 5.12, 1.18, 1.74, 11.60, 1.05];
  let state = 'idle';
  let mult = 1.0;
  let crashPoint = 1.0;
  let startTs = 0;
  let animId = null;
  let lastTickStep = 1;

  function salonMax() {
    return (SALONS.find(s => s.id === data.salon) || SALONS[0]).maxBet;
  }

  function sampleCrashPoint() {
    // 4.5 % d'avantage maison officiel (RTP 95,5 %)
    const u = randFloat();
    if (u < 0.045) return 1.00;
    return Math.min(1000, Math.max(1.01, Math.floor((0.955 / (1 - u)) * 100) / 100));
  }

  const panelBet = idx => panels[idx].chips.reduce((a, b) => a + b, 0);
  function totalStaged() {
    if (state === 'flying') return panels[0].activeBet + panels[1].activeBet;
    const s = panelBet(0) + panelBet(1);
    return s > 0 ? s : Math.min(salonMax(), getUnit());
  }

  function mount(host) {
    host.innerHTML = `
      <div class="crashArena">
        <div class="crashHist" id="crashHist"></div>
        <div class="crashStage">
          <canvas id="crashCanvas" width="900" height="360"></canvas>
          <div class="crashOverlay">
            <small id="crashSub">PRÊT AU DÉCOLLAGE</small>
            <strong id="crashReadout">1,00×</strong>
          </div>
        </div>
        <div class="crashPanels">
          ${[0, 1].map(i => `
            <div class="cPanel" data-cp="${i}">
              <div class="cpHead">
                <strong>MISE ${i === 0 ? 'A' : 'B'}</strong>
                <label class="autoToggle">
                  <input type="checkbox" data-auto-chk="${i}" ${panels[i].autoOn ? 'checked' : ''}>
                  Auto-Cashout
                  <input type="number" step="0.1" min="1.1" max="500" value="${panels[i].auto}" data-auto-val="${i}">×
                </label>
              </div>
              <div class="cpBody">
                <div class="cpStack" data-cp-stack="${i}" title="Clic gauche : +jeton · Clic droit : retirer"></div>
                <div class="cpBtns">
                  <button class="qBtn" data-cp-dbl="${i}">×2</button>
                  <button class="qBtn" data-cp-clr="${i}">Vider</button>
                  <button class="cpAction" id="cpAct${i}" data-cp-act="${i}">Prêt</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    host.querySelectorAll('[data-cp-stack]').forEach(el => {
      const i = +el.dataset.cpStack;
      el.onclick = () => {
        if (state === 'flying') return;
        const u = getUnit();
        if (panelBet(0) + panelBet(1) + u > salonMax()) return notify(`Plafond du salon : ${fmt(salonMax())}.`);
        if (panelBet(0) + panelBet(1) + u > data.balance) return notify('Solde insuffisant.');
        panels[i].chips.push(u);
        sfx('chip', panels[i].chips.length);
        renderPanels();
        onUpdate();
      };
      el.oncontextmenu = e => {
        e.preventDefault();
        if (state === 'flying') return;
        if (panels[i].chips.length) {
          panels[i].chips.pop();
          sfx('unbet');
          renderPanels();
          onUpdate();
        }
      };
    });

    host.querySelectorAll('[data-cp-dbl]').forEach(b => {
      const i = +b.dataset.cpDbl;
      b.onclick = () => {
        if (state === 'flying') return;
        const cur = panelBet(i);
        if (!cur) return;
        if (panelBet(0) + panelBet(1) + cur > salonMax()) return notify(`Plafond du salon : ${fmt(salonMax())}.`);
        if (panelBet(0) + panelBet(1) + cur > data.balance) return notify('Solde insuffisant.');
        panels[i].chips = [cur * 2];
        sfx('chip', 5);
        renderPanels();
        onUpdate();
      };
    });

    host.querySelectorAll('[data-cp-clr]').forEach(b => {
      const i = +b.dataset.cpClr;
      b.onclick = () => {
        if (state === 'flying') return;
        panels[i].chips = [];
        sfx('unbet');
        renderPanels();
        onUpdate();
      };
    });

    host.querySelectorAll('[data-auto-chk]').forEach(chk => {
      const i = +chk.dataset.autoChk;
      chk.onchange = () => { panels[i].autoOn = chk.checked; sfx('chip'); };
    });
    host.querySelectorAll('[data-auto-val]').forEach(inp => {
      const i = +inp.dataset.autoVal;
      inp.onchange = () => { panels[i].auto = Math.max(1.1, Math.min(500, parseFloat(inp.value) || 2.0)); inp.value = panels[i].auto; };
    });

    host.querySelectorAll('[data-cp-act]').forEach(b => {
      const i = +b.dataset.cpAct;
      b.onclick = () => {
        if (state === 'flying' && panels[i].activeBet > 0 && !panels[i].cashedAt) {
          cashoutPanel(i, mult);
        } else if (state !== 'flying') {
          if (!panelBet(i) && getUnit() <= data.balance && getUnit() <= salonMax()) {
            panels[i].chips = [getUnit()];
          }
          launch();
        }
      };
    });

    renderHist();
    renderPanels();
    drawGraph();
  }

  function renderHist() {
    const el = document.getElementById('crashHist');
    if (!el) return;
    el.innerHTML = '<small>Historique :</small>' + history.slice(0, 12).map(v => {
      const cls = v >= 10 ? 'epic' : v >= 2 ? 'good' : 'low';
      return `<b class="${cls}">${v.toFixed(2)}×</b>`;
    }).join('');
  }

  function renderPanels() {
    for (let i = 0; i < 2; i++) {
      const st = document.querySelector(`[data-cp-stack="${i}"]`);
      const act = document.getElementById(`cpAct${i}`);
      if (!st || !act) continue;
      const amt = state === 'flying' ? panels[i].activeBet : panelBet(i);
      // Ne reconstruit les sprites HTML que si la valeur a changé (évite d'annuler un clic pendant le vol à 60 FPS !)
      const stackKey = `${amt}:${data.cosmetics.chipSkin}:${state}`;
      if (st.dataset.skey !== stackKey) {
        st.dataset.skey = stackKey;
        st.innerHTML = amt > 0
          ? `${renderStackHTML(amt, data.cosmetics.chipSkin, { compact: true })}<span>Mise : <b>${fmt(amt)}</b></span>`
          : `<span class="tapHint">＋ Ajouter jeton (${fmt(getUnit())})</span>`;
      }

      if (state === 'flying') {
        if (panels[i].activeBet > 0 && !panels[i].cashedAt) {
          const liveWin = Math.floor(panels[i].activeBet * mult);
          act.className = 'cpAction cashNow';
          act.disabled = false;
          act.textContent = `ENCAISSER +${fmtShort(liveWin)}`;
        } else if (panels[i].cashedAt) {
          act.className = 'cpAction cashed';
          act.disabled = true;
          act.textContent = `✓ ${panels[i].cashedAt.toFixed(2)}× (+${fmtShort(panels[i].wonAmount)})`;
        } else {
          act.className = 'cpAction';
          act.disabled = true;
          act.textContent = 'En vol…';
        }
      } else {
        act.className = 'cpAction';
        act.disabled = false;
        act.textContent = amt > 0 ? 'Décoller 🚀' : '+ Miser';
      }
    }
  }

  function cashoutPanel(i, atMult) {
    const p = panels[i];
    if (!p.activeBet || p.cashedAt) return;
    p.cashedAt = atMult;
    p.wonAmount = Math.floor(p.activeBet * atMult);
    sfx('cashout');
    if (atMult >= 2) store.unlockAchievement('crash_2x');
    if (atMult >= 10) store.unlockAchievement('crash_10x');
    if (atMult >= 50) store.unlockAchievement('crash_50x');

    // Dès que toutes les mises actives du joueur sont encaissées, on arrête proprement la manche sans le faire attendre 40s !
    const anyStillActive = panels.some(x => x.activeBet > 0 && !x.cashedAt);
    if (!anyStillActive && state === 'flying') {
      cancelAnimationFrame(animId);
      finishCrash(true);
      return;
    }

    renderPanels();
    onUpdate();
  }

  function launch() {
    if (state === 'flying') {
      for (let i = 0; i < 2; i++) {
        if (panels[i].activeBet > 0 && !panels[i].cashedAt) cashoutPanel(i, mult);
      }
      return;
    }
    if (panelBet(0) === 0 && panelBet(1) === 0) {
      const u = Math.min(salonMax(), getUnit());
      if (u > data.balance) return notify('Solde insuffisant.');
      panels[0].chips = [u];
    }
    const totalCost = panelBet(0) + panelBet(1);
    if (totalCost > salonMax()) return notify(`Plafond du salon : ${fmt(salonMax())}.`);
    if (totalCost > data.balance) return notify('Solde insuffisant.');

    data.balance -= totalCost;
    for (let i = 0; i < 2; i++) {
      panels[i].activeBet = panelBet(i);
      panels[i].cashedAt = 0;
      panels[i].wonAmount = 0;
    }

    crashPoint = sampleCrashPoint();
    mult = 1.00;
    state = 'flying';
    lastTickStep = 1;
    startTs = performance.now();
    setBusyState(false);
    renderPanels();
    onUpdate();

    cancelAnimationFrame(animId);
    animId = requestAnimationFrame(stepLoop);
  }

  function stepLoop(now) {
    if (state !== 'flying') return;
    const elapsedSec = (now - startTs) / 1000;
    const nextMult = Math.pow(Math.E, 0.085 * elapsedSec * (1 + elapsedSec * 0.08));

    for (let i = 0; i < 2; i++) {
      const p = panels[i];
      if (p.activeBet > 0 && !p.cashedAt && p.autoOn && p.auto <= crashPoint && nextMult >= p.auto) {
        cashoutPanel(i, p.auto);
      }
    }

    if (nextMult >= crashPoint) {
      mult = crashPoint;
      finishCrash();
      return;
    }

    mult = nextMult;
    if (mult >= lastTickStep + 0.4) {
      lastTickStep = mult;
      sfx('crashTick', mult);
    }

    const rd = document.getElementById('crashReadout');
    const sb = document.getElementById('crashSub');
    if (rd) {
      rd.textContent = mult.toFixed(2).replace('.', ',') + '×';
      rd.className = mult >= 10 ? 'mega' : mult >= 2 ? 'high' : '';
    }
    if (sb) sb.textContent = 'EN VOL… ENCAISSE AVANT LE CRASH';

    renderPanels();
    drawGraph(elapsedSec);
    onUpdate();
    animId = requestAnimationFrame(stepLoop);
  }

  function finishCrash(cashedAllOut = false) {
    state = 'crashed';
    if (!cashedAllOut) sfx('boom');
    history.unshift(crashPoint);
    history = history.slice(0, 15);

    const totalBet = panels[0].activeBet + panels[1].activeBet;
    const totalWin = (panels[0].wonAmount || 0) + (panels[1].wonAmount || 0);

    const rd = document.getElementById('crashReadout');
    const sb = document.getElementById('crashSub');
    if (rd) {
      rd.textContent = cashedAllOut ? `✓ ${mult.toFixed(2).replace('.', ',')}×` : `CRASH ${crashPoint.toFixed(2).replace('.', ',')}×`;
      rd.className = cashedAllOut ? 'high' : 'crashedTxt';
    }
    if (sb) {
      sb.textContent = cashedAllOut
        ? `ENCAISSÉ : +${fmt(totalWin)} JETONS ! (La fusée aurait crashé à ${crashPoint.toFixed(2).replace('.', ',')}×)`
        : (totalWin > 0 ? `ENCAISSÉ : +${fmt(totalWin)} JETONS` : 'CRASHÉ AVANT ENCAISSEMENT');
    }

    store.recordRound({ game: 'crash', bet: totalBet, win: totalWin, result: cashedAllOut ? `Encaissé ${mult.toFixed(2)}×` : `Crash à ${crashPoint.toFixed(2)}×` });
    drawGraph();
    renderHist();
    renderPanels();
    onUpdate();
  }

  function drawGraph(elapsed = 0) {
    const c = document.getElementById('crashCanvas');
    if (!c) return;
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    g.clearRect(0, 0, w, h);

    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0d101b');
    bg.addColorStop(1, '#08080c');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const y = (h / 5) * i;
      g.beginPath(); g.moveTo(45, y); g.lineTo(w - 20, y); g.stroke();
    }

    if (state === 'idle') return;

    const prog = Math.min(1, Math.log(Math.max(1.01, mult)) / Math.log(Math.max(2.6, mult * 1.18)));
    const endX = 60 + Math.min(w - 125, Math.max(80, elapsed * 72, prog * (w - 140)));
    const endY = h - 42 - Math.min(h - 88, (Math.log(Math.max(1, mult)) / Math.log(Math.max(2.5, mult * 1.12))) * (h - 95));

    const fillG = g.createLinearGradient(0, endY, 0, h - 40);
    fillG.addColorStop(0, state === 'crashed' ? 'rgba(235,55,75,0.34)' : 'rgba(245,198,105,0.34)');
    fillG.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fillG;
    g.beginPath();
    g.moveTo(60, h - 42);
    g.quadraticCurveTo(60 + (endX - 60) * 0.62, h - 42, endX, endY);
    g.lineTo(endX, h - 42);
    g.closePath();
    g.fill();

    g.strokeStyle = state === 'crashed' ? '#ff425b' : '#ffd573';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(60, h - 42);
    g.quadraticCurveTo(60 + (endX - 60) * 0.62, h - 42, endX, endY);
    g.stroke();

    g.save();
    g.translate(endX, endY);
    g.fillStyle = state === 'crashed' ? '#ff3b56' : '#fff5cc';
    g.shadowColor = state === 'crashed' ? '#ff2040' : '#ffbb44';
    g.shadowBlur = 20;
    g.beginPath();
    g.arc(0, 0, state === 'crashed' ? 13 : 8, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  return {
    mount,
    primaryAction: launch,
    isFlying: () => state === 'flying',
    hasLiveCashout: () => state === 'flying' && panels.some(p => p.activeBet > 0 && !p.cashedAt),
    stake: totalStaged,
    stop() {
      cancelAnimationFrame(animId);
      if (state === 'flying') finishCrash(); // Comme en vrai casino, quitter sans encaisser = perdu !
    }
  };
}

// ============================================================================
// 3. PLINKO IMPÉRIAL — Tables RTP Exact 93,4 % – 96,0 % + File d'attente Rafale ×10 100 % Anti-Bug !
// ============================================================================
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
  let rows = 16;
  let risk = 'high';
  let betChips = [];
  let balls = [];
  let queuedDrops = 0; // File d'attente unique anti-spam (zéro boucles async concurrentes !)
  let lastSpawnTs = 0;
  let lastPegSfxTs = 0;
  let pegFlashes = new Map();
  let bucketPulse = new Map();
  let animId = null;

  function salonMax() {
    return (SALONS.find(s => s.id === data.salon) || SALONS[0]).maxBet;
  }

  function ballBet() {
    const s = betChips.reduce((a, b) => a + b, 0);
    return Math.min(salonMax(), s > 0 ? s : getUnit());
  }

  function mount(host) {
    host.innerHTML = `
      <div class="plinkoArena">
        <div class="plinkoToolbar">
          <div class="pGroup">
            <small>Rangées :</small>
            ${[8, 12, 16].map(r => `<button data-prows="${r}" class="${rows === r ? 'on' : ''}">${r}</button>`).join('')}
          </div>
          <div class="pGroup">
            <small>Risque :</small>
            ${[['low','Calme'],['med','Audacieux'],['high','Extrême ×1000']].map(([k, lbl]) => `<button data-prisk="${k}" class="${risk === k ? 'on' : ''}">${lbl}</button>`).join('')}
          </div>
          <div class="pGroup">
            <div class="plinkoBetBox" id="plinkoBetBox" title="Clic gauche : +jeton · Clic droit : retirer"></div>
            <button id="plinkoBurst10" class="pillBtn goldPill">⚡ Rafale ×10</button>
          </div>
        </div>
        <div class="plinkoCanvasWrap">
          <canvas id="plinkoCanvas" width="860" height="470"></canvas>
        </div>
      </div>
    `;

    host.querySelectorAll('[data-prows]').forEach(b => {
      b.onclick = () => {
        if (balls.length || queuedDrops > 0) return notify('Attends la fin des billes en cours.');
        rows = +b.dataset.prows;
        sfx('chip');
        mount(host);
      };
    });
    host.querySelectorAll('[data-prisk]').forEach(b => {
      b.onclick = () => {
        if (balls.length || queuedDrops > 0) return notify('Attends la fin des billes en cours.');
        risk = b.dataset.prisk;
        sfx('chip');
        mount(host);
      };
    });

    const betBox = document.getElementById('plinkoBetBox');
    betBox.onclick = () => {
      const u = getUnit();
      const base = betChips.reduce((a, b) => a + b, 0);
      if (base + u > salonMax()) return notify(`Plafond du salon : ${fmt(salonMax())}.`);
      if (base + u > data.balance) return notify('Solde insuffisant.');
      betChips.push(u);
      sfx('chip', betChips.length);
      renderBetBox();
      onUpdate();
    };
    betBox.oncontextmenu = e => {
      e.preventDefault();
      if (betChips.length) {
        betChips.pop();
        sfx('unbet');
        renderBetBox();
        onUpdate();
      }
    };

    document.getElementById('plinkoBurst10').onclick = () => enqueueBurst(10);

    renderBetBox();
    startLoop();
  }

  function renderBetBox() {
    const el = document.getElementById('plinkoBetBox');
    if (!el) return;
    const b = ballBet();
    const qTxt = queuedDrops > 0 ? ` · (${queuedDrops} en file)` : '';
    el.innerHTML = `${renderStackHTML(b, data.cosmetics.chipSkin, { compact: true })}<span><b>${fmt(b)}</b> / bille${qTxt}</span>`;
  }

  function spawnSingleBall(now = performance.now()) {
    if (balls.length >= 40) return false;
    const b = ballBet();
    if (b > data.balance || b <= 0) {
      queuedDrops = 0;
      renderBetBox();
      notify('Solde insuffisant pour lâcher une bille.');
      return false;
    }
    data.balance -= b;
    const choices = Array.from({ length: rows }, () => rand(2));
    // Capture rows & mults sur la bille elle-même pour qu'aucun changement d'UI ne puisse jamais la faire planter !
    balls.push({
      bet: b,
      rowsSnapshot: rows,
      multsSnapshot: PLINKO_MULTS[rows][risk],
      choices,
      start: now,
      rowDur: 130,
      lastRowHit: -1,
      jitter: (Math.random() - 0.5) * 0.15
    });
    if (now - lastPegSfxTs > 55) {
      lastPegSfxTs = now;
      sfx('chip', 2);
    }
    onUpdate();
    return true;
  }

  function enqueueBurst(n = 10) {
    const maxQueue = Math.max(0, 40 - balls.length - queuedDrops);
    const added = Math.min(n, maxQueue);
    if (added <= 0) return notify('Maximum de 40 billes simultanées atteint · Attends une seconde.');
    if (ballBet() > data.balance) return notify('Solde insuffisant.');
    queuedDrops += added;
    renderBetBox();
  }

  function startLoop() {
    cancelAnimationFrame(animId);
    const loop = now => {
      const c = document.getElementById('plinkoCanvas');
      if (!c) return;

      // Dépile proprement la file Rafale ×10 (1 bille toutes les 85 ms, zéro boucle async sauvage !)
      if (queuedDrops > 0 && now - lastSpawnTs >= 85 && balls.length < 40) {
        lastSpawnTs = now;
        queuedDrops--;
        spawnSingleBall(now);
        renderBetBox();
      }

      drawPyramid(c, now);
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
  }

  function drawPyramid(c, now) {
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    g.clearRect(0, 0, w, h);

    // Nettoyage mémoire périodique des flashes
    if (pegFlashes.size > 120) {
      for (const [k, ts] of pegFlashes) if (now - ts > 300) pegFlashes.delete(k);
    }

    const topY = 36;
    const botY = h - 54;
    const dy = (botY - topY) / rows;
    const dx = Math.min(44, (w - 130) / (rows + 2));
    const cx = w / 2;

    for (let r = 0; r < rows; r++) {
      const count = r + 3;
      const y = topY + (r + 0.5) * dy;
      const startX = cx - ((count - 1) * dx) / 2;
      for (let k = 0; k < count; k++) {
        const key = `${r}:${k}`;
        const flashTs = pegFlashes.get(key) || 0;
        const glow = Math.max(0, 1 - (now - flashTs) / 240);
        const x = startX + k * dx;
        if (glow > 0) {
          g.fillStyle = `rgba(255, 214, 102, ${0.42 * glow})`;
          g.beginPath(); g.arc(x, y, 9 * glow + 4, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = glow > 0 ? '#fff6cc' : '#d8ba7c';
        g.beginPath();
        g.arc(x, y, rows === 16 ? 3.8 : 4.6, 0, Math.PI * 2);
        g.fill();
      }
    }

    const mults = PLINKO_MULTS[rows][risk];
    const bCount = mults.length;
    const bStartX = cx - ((bCount - 1) * dx) / 2;
    for (let i = 0; i < bCount; i++) {
      const m = mults[i];
      const bx = bStartX + i * dx;
      const pulse = Math.max(0, 1 - (now - (bucketPulse.get(i) || 0)) / 300);
      const by = botY + 8 + pulse * 5;
      const bw = dx - 4, bh = 30;
      const dist = Math.abs(i - (bCount - 1) / 2) / ((bCount - 1) / 2);
      const bg = dist > 0.82 ? '#d92943' : dist > 0.52 ? '#e07b1a' : dist > 0.25 ? '#c49b27' : '#2a2d3a';

      g.fillStyle = bg;
      g.beginPath();
      g.roundRect(bx - bw / 2, by, bw, bh, 6);
      g.fill();
      g.fillStyle = '#fff';
      g.font = `800 ${m >= 100 ? 10 : 11}px Space, Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`${m}×`, bx, by + bh / 2 + 0.5);
    }

    const remaining = [];
    for (const ball of balls) {
      const bRows = ball.rowsSnapshot;
      const progress = (now - ball.start) / ball.rowDur;
      const rIdx = Math.floor(progress);
      const frac = progress - rIdx;

      if (rIdx >= bRows) {
        const bucketIdx = ball.choices.reduce((a, b) => a + b, 0);
        const mult = ball.multsSnapshot[bucketIdx] ?? 0.2;
        const win = Math.floor(ball.bet * mult);
        bucketPulse.set(bucketIdx, now);
        if (now - lastPegSfxTs > 45 || mult >= 10) {
          lastPegSfxTs = now;
          sfx('bucket', mult);
        }

        store.recordRound({ game: 'plinko', bet: ball.bet, win, result: `Panier ${mult}× (${bRows} rangs)` });
        if (mult >= 10) store.unlockAchievement('plinko_10');
        if (mult >= 100) store.unlockAchievement('plinko_100');
        onUpdate();

        if (mult >= 100 && win >= 10000) {
          celebrateWin({ amount: win, mult, title: `PLINKO ROYAL ×${mult} !`, subtitle: `Pyramide ${bRows} rangées`, sfx });
        }
        continue;
      }

      let rightSteps = 0;
      for (let k = 0; k < rIdx; k++) rightSteps += ball.choices[k];
      if (rIdx > ball.lastRowHit && rIdx >= 0) {
        ball.lastRowHit = rIdx;
        pegFlashes.set(`${rIdx}:${rightSteps + 1}`, now);
        // Limitation anti-saturation Web Audio quand 30 billes tombent en rafale !
        if (now - lastPegSfxTs > 52) {
          lastPegSfxTs = now;
          sfx('peg', rIdx);
        }
      }

      const nextRight = rightSteps + ball.choices[rIdx];
      const curSlotOffset = rightSteps - rIdx / 2;
      const nextSlotOffset = nextRight - (rIdx + 1) / 2;

      const x0 = cx + curSlotOffset * dx;
      const x1 = cx + nextSlotOffset * dx;
      const y0 = topY + rIdx * dy;
      const y1 = topY + (rIdx + 1) * dy;

      const bx = x0 + (x1 - x0) * frac + ball.jitter * 5;
      const hop = -Math.sin(frac * Math.PI) * (dy * 0.26);
      const by = y0 + (y1 - y0) * (frac * frac) + hop;

      const grad = g.createRadialGradient(bx - 2, by - 2, 1, bx, by, 7);
      grad.addColorStop(0, '#fffbe0');
      grad.addColorStop(0.5, '#ffd059');
      grad.addColorStop(1, '#c97b10');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(bx, by, bRows === 16 ? 6 : 7, 0, Math.PI * 2);
      g.fill();

      remaining.push(ball);
    }
    balls = remaining;
  }

  return {
    mount,
    primaryAction: () => spawnSingleBall(performance.now()),
    dropBurst: () => enqueueBurst(10),
    hasActiveBalls: () => balls.length > 0 || queuedDrops > 0,
    stake: ballBet,
    stop() { queuedDrops = 0; cancelAnimationFrame(animId); }
  };
}
