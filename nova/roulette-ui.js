import { renderStackHTML, celebrateWin } from './chips3d.js?v=rg11';
import { SALONS, fmt, WHEEL_SEQ } from './state.js?v=rg11';

export const REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
export const numColor = n => n === 0 ? 'emerald' : REDS.has(n) ? 'red' : 'black';

// Séquence de tirage identique sur les appareils dont l'horloge est à l'heure.
const CYCLE_MS = 22000;
const BET_MS   = 15500;
const SPIN_MS  = 6500;

function mix32(x) {
  let h = (x ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function universalRoundData(roundId) {

  const lim = 4294967296 - (4294967296 % 37);
  let salt = 0, h = 0;
  do {
    h = mix32((Math.imul(roundId, 2654435761) + salt * 1013904223) >>> 0);
    salt++;
  } while (h >= lim);
  const winner = h % 37;

  const lCount = 1 + (mix32(roundId ^ 0x517cc1b7) % 3);
  const multPool = [50, 50, 50, 100, 100, 150, 200, 500];
  const lightning = {};
  let k = 1;
  while (Object.keys(lightning).length < lCount && k < 20) {
    const num = mix32(Math.imul(roundId, 747796405) + k * 2891336453) % 37;
    if (!lightning[num]) {
      lightning[num] = multPool[mix32(roundId ^ (k * 0x27d4eb2d)) % multPool.length];
    }
    k++;
  }

  const angleOffset = ((mix32(roundId ^ 0xabcdef) % 1000) / 1000) * Math.PI * 2;
  return { roundId, winner, lightning, angleOffset };
}

export function createRouletteController({ store, sfx, notify, modal, getUnit, onUpdate }) {
  const { data, save } = store;
  const table = Object.create(null);
  let bets = [], previous = [];
  let neighborSpan = 2;
  let wheelRef = null;
  let currentRoundId = -1;
  let phase = 'betting';
  let activeView = false;
  let result = '';
  let clock = null;
  let focusedSpot = null;
  let nextGroup = 0;
  let lastWheelRound = -1;
  const byId = id => document.getElementById(id);
  const sum = list => list.reduce((s, b) => s + b.v, 0);
  const salon = () => SALONS.find(s => s.id === data.salon) || SALONS[0];
  const isLocked = () => phase !== 'betting';
  const colorName = n => !n ? 'vert' : REDS.has(n) ? 'rouge' : 'noir';
  function registerSpot(id, label, mult, nums) {
    const set = new Set(nums);
    table[id] = { id, label, mult, nums, hit: n => set.has(n) };
  }

  for (let n = 0; n <= 36; n++) registerSpot(String(n), `Plein ${n}`, 36, [n]);
  for (let i = 0; i < 3; i++) {
    const colNums = [];
    for (let n = 1; n <= 36; n++) if ((n - 1) % 3 === 2 - i) colNums.push(n);
    registerSpot('c' + i, `Colonne ${3 - i}`, 3, colNums);
    const dozNums = Array.from({ length: 12 }, (_, k) => i * 12 + k + 1);
    registerSpot('d' + i, `${i * 12 + 1}–${(i + 1) * 12}`, 3, dozNums);
  }
  const simpleDefs = [
    ['s0', 'Manque (1–18)', n => n >= 1 && n <= 18],
    ['s1', 'Pair',          n => n > 0 && n % 2 === 0],
    ['s2', 'Rouge',         n => REDS.has(n)],
    ['s3', 'Noir',          n => n > 0 && !REDS.has(n)],
    ['s4', 'Impair',        n => n > 0 && n % 2 === 1],
    ['s5', 'Passe (19–36)', n => n >= 19 && n <= 36]
  ];
  for (const [id, lbl, fn] of simpleDefs) {
    registerSpot(id, lbl, 2, Array.from({ length: 37 }, (_, n) => n).filter(fn));
  }

  const hotspots = [];
  const addHotspot = (nums, kind, mult, xCol, yRow, cls = 'spot') => {
    const sorted = [...nums].sort((a, b) => a - b);
    const id = 'sp_' + sorted.join('_');
    registerSpot(id, `${kind} ${sorted.join('·')}`, mult, sorted);
    hotspots.push({ id, xPct: (xCol / 13) * 100, yPct: (yRow / 3) * 100, cls });
  };

  addHotspot([0, 3], 'Cheval', 18, 1, 0.5);
  addHotspot([0, 2], 'Cheval', 18, 1, 1.5);
  addHotspot([0, 1], 'Cheval', 18, 1, 2.5);
  addHotspot([0, 2, 3], 'Trio', 12, 1, 1, 'spot corner');
  addHotspot([0, 1, 2], 'Trio', 12, 1, 2, 'spot corner');

  addHotspot([0, 1, 2, 3], 'Premiers Quatre', 9, 1, 2.94, 'spot corner');

  for (let c = 0; c < 12; c++) {
    const base = c * 3 + 1;
    const nBot = base, nMid = base + 1, nTop = base + 2;
    const colCenter = 1.5 + c;
    addHotspot([nMid, nTop], 'Cheval', 18, colCenter, 1);
    addHotspot([nBot, nMid], 'Cheval', 18, colCenter, 2);
    addHotspot([nBot, nMid, nTop], 'Transversale', 12, colCenter, 2.94, 'spot street');
    if (c < 11) {
      const nextBase = (c + 1) * 3 + 1;
      const borderX = 2 + c;
      addHotspot([nTop, nextBase + 2], 'Cheval', 18, borderX, 0.5);
      addHotspot([nMid, nextBase + 1], 'Cheval', 18, borderX, 1.5);
      addHotspot([nBot, nextBase],     'Cheval', 18, borderX, 2.5);
      addHotspot([nMid, nTop, nextBase + 1, nextBase + 2], 'Carré', 9, borderX, 1, 'spot corner');
      addHotspot([nBot, nMid, nextBase, nextBase + 1],     'Carré', 9, borderX, 2, 'spot corner');
      addHotspot([nBot, nMid, nTop, nextBase, nextBase + 1, nextBase + 2], 'Sixain', 6, borderX, 2.94, 'spot street');
    }
  }


  const calls = {
    voisins: ['Voisins du zéro', ['sp_0_2_3', 'sp_0_2_3', 'sp_4_7', 'sp_12_15', 'sp_18_21', 'sp_19_22', 'sp_25_26_28_29', 'sp_25_26_28_29', 'sp_32_35']],
    tiers: ['Tiers du cylindre', ['sp_5_8', 'sp_10_11', 'sp_13_16', 'sp_23_24', 'sp_27_30', 'sp_33_36']],
    orphelins: ['Orphelins', ['1', 'sp_6_9', 'sp_14_17', 'sp_17_20', 'sp_31_34']],
    jeuzero: ['Jeu zéro', ['sp_0_3', 'sp_12_15', '26', 'sp_32_35']]
  };

  function allowed() {
    tick();
    if (!activeView) return false;
    if (isLocked()) {
      notify('Le tirage est en cours. Les mises rouvrent dans quelques secondes.');
      return false;
    }
    return true;
  }

  function changeBets(list, sound = 'chip') {
    const cost = sum(list);
    if (cost > salon().maxBet) return notify(`Maximum de la table · ${fmt(salon().maxBet)} jetons`);
    if (cost > data.balance) return notify('Solde insuffisant.');
    bets = list;
    if (sound) sfx(sound, 3);
    renderFeltState();
    onUpdate();
  }

  function add(ids) {
    if (!allowed()) return;
    const group = ++nextGroup;
    const unit = getUnit();
    changeBets([...bets, ...ids.map(id => ({ id, v: unit, group }))]);
  }

  function neighbors(n) {
    const i = WHEEL_SEQ.indexOf(n);
    return Array.from({ length: 1 + 2 * neighborSpan }, (_, k) => String(WHEEL_SEQ[(i + 37 - neighborSpan + k) % 37]));
  }

  function highlight(spot) {
    focusedSpot = isLocked() ? null : spot;
    byId('grid').querySelectorAll('[data-num]').forEach(el => {
      el.classList.toggle('highlight', !!focusedSpot?.hit(+el.dataset.num));
    });
    renderOdds();
  }

  function renderOdds() {
    const spot = focusedSpot;
    const el = byId('odds');
    const text = spot && !isLocked()
      ? `${spot.label} · ${data.lightning && spot.nums.length === 1 ? '×30 à ×500' : '×' + spot.mult}`
      : isLocked() ? 'Mises fermées' : bets.length ? 'Mise enregistrée' : 'Choisis une case';
    if (el.textContent !== text) el.textContent = text;
  }

  function mount(gridHost, matHeadHost, wheelPromise) {
    matHeadHost.innerHTML = `
      <div class="rStatus">
        <strong id="livePhaseTxt" role="status">Mises ouvertes</strong>
        <div class="rProgress"><i id="liveProgressFill"></i></div>
        <b id="liveTimerNum" role="timer"></b>
      </div>`;
    const spotButton = (id, label, cls, attrs = '') =>
      `<button class="rCell ${cls}" data-spot="${id}" ${attrs}><span>${label}</span><span class="chipAnchor"></span>${table[id].nums.length === 1 ? '<em class="boltTag" hidden></em>' : ''}</button>`;
    gridHost.innerHTML = `
      <div class="rBoard">
        <div id="insideGrid">
          ${spotButton('0', '0', 'emerald zeroCell', 'data-num="0"')}
          ${Array.from({ length: 36 }, (_, i) => spotButton(i + 1, i + 1, numColor(i + 1),
            `data-num="${i + 1}" style="--column:${2 + Math.floor(i / 3)};--row:${3 - i % 3}"`)).join('')}
          <div class="hotspotsLayer">
            ${hotspots.map(h => `<button class="${h.cls}" tabindex="-1" data-spot="${h.id}" style="left:${h.xPct}%;top:${h.yPct}%"><span class="chipAnchor"></span></button>`).join('')}
          </div>
        </div>
        <div class="rColumns">
          ${[0, 1, 2].map(i => spotButton('c' + i, `<span class="rColName">Col. ${3 - i} </span>×3`, 'rOutside')).join('')}
        </div>
        <div class="rDozens">
          ${['1 – 12', '13 – 24', '25 – 36'].map((lbl, i) => spotButton('d' + i, lbl, 'rOutside')).join('')}
        </div>
        <div class="rSingles">
          ${['1 – 18','Pair','Rouge','Noir','Impair','19 – 36'].map((lbl, i) => spotButton('s' + i, lbl, i === 2 ? 'red' : i === 3 ? 'black' : 'rOutside')).join('')}
        </div>
      </div>
      <div id="rCombos" hidden></div>
      <div class="rBottom">
        <span id="odds"></span>
        <div class="rTools">
          <button id="halfBets" class="rControl" title="Diviser les mises par deux" aria-label="Diviser les mises par deux">÷2</button>
          <button id="doubleBets" class="rControl" title="Doubler les mises" aria-label="Doubler les mises">×2</button>
          <button id="toggleRace" title="Intersections, voisins, statistiques et mode Éclair" class="rControl" aria-expanded="false" aria-controls="racetrackWrap">Intersections</button>
        </div>
      </div>
      <div id="racetrackWrap" hidden>
        <div class="rOptionsRow">
          <button id="toggleLightning" class="rControl" aria-pressed="false">Éclair</button>
          <span>Plein ×30 ou ×50 à ×500</span>
          <button id="fairBtn" class="rControl">Statistiques</button>
        </div>
        <div class="rOptionsRow">
          <select id="rCombo" aria-label="Combinaison de numéros">
            ${hotspots.map(({ id }) => `<option value="${id}">${table[id].label} · ×${table[id].mult}</option>`).join('')}
          </select>
          <button class="rControl" id="rComboAdd">Ajouter</button>
        </div>
        <div class="rCalls">
          ${Object.entries(calls).map(([id, [label, ids]]) => `<button class="rControl" data-call="${id}">${label}<small>${ids.length} jetons</small></button>`).join('')}
        </div>
        <div class="rOptionsRow">
          <span>Voisins sur la roue</span>
          ${[1, 2, 3].map(k => `<button class="rControl" data-nei="${k}" aria-pressed="${k === neighborSpan}">±${k}</button>`).join('')}
        </div>
        <div class="rTrack">
          ${WHEEL_SEQ.map(n => `<button data-racenum="${n}" class="${numColor(n)}">${n}</button>`).join('')}
        </div>
      </div>`;

    gridHost.querySelectorAll('[data-spot]').forEach(btn => {
      const id = btn.dataset.spot;
      const spot = table[id];
      btn.onmouseenter = btn.onfocus = () => highlight(spot);
      btn.onmouseleave = btn.onblur = () => highlight(null);
      btn.onclick = () => add([id]);
      btn.oncontextmenu = e => {
        e.preventDefault();
        if (!allowed()) return;
        const i = bets.map(b => b.id).lastIndexOf(id);
        if (i >= 0) changeBets(bets.filter((_, j) => i !== j), 'unbet');
      };
    });
    gridHost.querySelectorAll('[data-call]').forEach(btn => {
      btn.onclick = () => add(calls[btn.dataset.call][1]);
    });
    gridHost.querySelectorAll('[data-nei]').forEach(btn => {
      btn.onclick = () => {
        neighborSpan = +btn.dataset.nei;
        gridHost.querySelectorAll('[data-nei]').forEach(b => b.setAttribute('aria-pressed', b === btn));
      };
    });
    gridHost.querySelectorAll('[data-racenum]').forEach(btn => {
      const num = +btn.dataset.racenum;
      btn.onclick = () => add(neighbors(num));
      btn.onmouseenter = btn.onfocus = () => {
        const ids = neighbors(num);
        highlight({ label: `${num} et ±${neighborSpan} voisins`, mult: 36, nums: ids, hit: n => ids.includes(String(n)) });
      };
      btn.onmouseleave = btn.onblur = () => highlight(null);
    });
    byId('rComboAdd').onclick = () => add([byId('rCombo').value]);
    byId('rCombo').onchange = e => highlight(table[e.target.value]);
    byId('rCombo').onblur = () => highlight(null);
    byId('toggleRace').onclick = () => {
      const box = byId('racetrackWrap');
      box.hidden = !box.hidden;
      byId('toggleRace').setAttribute('aria-expanded', !box.hidden);
      if (!box.hidden) byId('rCombo').focus();
      if (!box.hidden) byId('rCombo').focus();
    };
    byId('toggleLightning').onclick = () => {
      if (!allowed()) return;
      data.lightning = !data.lightning;
      save();
      wheelRef?.setLightning?.(data.lightning);
      renderFeltState();
    };
    byId('fairBtn').onclick = openLiveStatsModal;
    byId('halfBets').onclick = () => {
      if (!allowed() || !bets.length) return;
      changeBets(bets.map(b => ({ ...b, v: Math.max(1, Math.floor(b.v / 2)) })), 'unbet');
    };
    byId('doubleBets').onclick = () => {
      if (!allowed() || !bets.length) return;
      changeBets(bets.map(b => ({ ...b, v: b.v * 2 })));
    };

    wheelPromise?.then(w => {
      wheelRef = w;
      syncWheel();
    });
    if (data.pendingRoulette) {
      const { roundId, list } = data.pendingRoulette;
      if (Number.isSafeInteger(roundId) && roundId > 0 && Array.isArray(list) && list.length &&
          list.every(b => b && table[b.id] && Number.isSafeInteger(b.v) && b.v > 0) && sum(list) <= 5_000_000) {
        previous = list;
        queueMicrotask(tick);
      } else {
        delete data.pendingRoulette;
        save();
      }
    }
    document.addEventListener('visibilitychange', tick);
  }

  // Un tour est identifié par son horodatage, indépendamment de la cadence des
  // animations. Même après une mise en veille, sa mise n'est réglée qu'une fois.
  function lock(roundId) {
    if (!bets.length || data.pendingRoulette) return;
    const cost = sum(bets);
    if (cost >= salon().minBet && cost <= salon().maxBet && cost <= data.balance) {
      previous = bets;
      data.balance -= cost;
      data.pendingRoulette = { roundId, list: bets, lightning: !!data.lightning };
      save();
    } else notify('Mise annulée. Vérifie ton solde et les limites de la table.');
    bets = [];
  }

  function settle() {
    const { roundId, list, lightning } = data.pendingRoulette;
    const { winner: n, lightning: map } = universalRoundData(roundId);
    const paid = sum(list);
    const bonus = lightning ? map[n] || 0 : 0;
    let win = 0, straight = false;
    for (const { id, v } of list) {
      const spot = table[id];
      if (!spot.hit(n)) continue;
      if (spot.nums.length === 1) straight = true;
      win += v * (lightning && spot.nums.length === 1 ? bonus || 30 : spot.mult);
    }
    delete data.pendingRoulette;
    data.fair.roulStats[n] = (data.fair.roulStats[n] || 0) + 1;
    store.recordRound({
      game: 'roulette', bet: paid, win, result: `${n} ${colorName(n)}`,
      meta: { n, lmult: bonus || undefined }
    });
    if (straight) store.unlockAchievement('roul_straight');
    if (activeView) {
      sfx(win > paid ? 'win' : win === paid ? 'draw' : 'sweep');
      const net = win - paid;
      result = `${n} ${colorName(n)} · ${net > 0 ? '+' : net < 0 ? '−' : ''}${fmt(Math.abs(net))}`;
      if (win >= paid * 12 && win >= 5000) celebrateWin({
        amount: win, mult: win / paid, title: bonus >= 100 && straight ? `Éclair ×${bonus}` : '',
        subtitle: `${n} ${colorName(n)}`, sfx
      });
    }
  }

  function syncWheel() {
    if (!wheelRef || !activeView || currentRoundId < 0 || lastWheelRound === currentRoundId) return;
    wheelRef.setBallSkin?.(data.cosmetics.ballSkin);
    wheelRef.setLightning?.(data.lightning);
    if (isLocked()) {
      const info = universalRoundData(currentRoundId);
      wheelRef(info.winner, SPIN_MS - 120, Date.now() % CYCLE_MS - BET_MS, info.angleOffset);
    } else wheelRef.snapToNumber?.(universalRoundData(currentRoundId - 1).winner);
    lastWheelRound = currentRoundId;
  }

  function tick() {
    clearTimeout(clock);
    if (!activeView && !data.pendingRoulette) return;
    const now = Date.now();
    const id = Math.floor(now / CYCLE_MS);
    const ms = now % CYCLE_MS;
    const spinning = ms >= BET_MS;
    const changed = currentRoundId !== id || isLocked() !== spinning;
    let settled = false;
    if (currentRoundId >= 0 && currentRoundId < id && !isLocked()) lock(currentRoundId);
    if (data.pendingRoulette && data.pendingRoulette.roundId !== id) {
      settle();
      settled = true;
    }
    if (changed) {
      if (spinning) {
        lock(id);
        result = '';
        if (activeView) sfx('wheel');
      }
      phase = spinning ? 'spinning' : 'betting';
      currentRoundId = id;
      lastWheelRound = -1;
      highlight(null);
      syncWheel();
      if (activeView) renderFeltState();
    }
    if (changed || settled) onUpdate();
    const remaining = (spinning ? CYCLE_MS : BET_MS) - ms;
    if (activeView) {
      const n = universalRoundData(id - 1).winner;
      const text = spinning ? 'Tirage en cours' : result && ms < 5000 ? result : `Mises ouvertes · ${n} ${colorName(n)}`;
      const status = byId('livePhaseTxt');
      if (status.textContent !== text) status.textContent = text;
      byId('liveTimerNum').textContent = Math.ceil(remaining / 1000) + ' s';
      const progress = byId('liveProgressFill');
      progress.style.transform = `scaleX(${remaining / (spinning ? SPIN_MS : BET_MS)})`;
      progress.dataset.phase = phase;
    }
    if (activeView || data.pendingRoulette) clock = setTimeout(tick, activeView ? Math.min(125, remaining) : CYCLE_MS - ms);
  }

  function renderFeltState() {
    const grid = byId('grid');
    if (!grid || !byId('insideGrid') || currentRoundId < 0) return;
    const locked = isLocked();
    const list = locked ? data.pendingRoulette?.list || [] : bets;
    const totals = {};
    for (const { id, v } of list) totals[id] = (totals[id] || 0) + v;
    const previousWinner = universalRoundData(currentRoundId - 1).winner;
    const bolts = locked && data.lightning ? universalRoundData(currentRoundId).lightning : {};
    const skin = data.cosmetics.chipSkin;
    grid.querySelectorAll('[data-spot]').forEach(el => {
      const id = el.dataset.spot;
      const spot = table[id];
      const amt = totals[id] || 0;
      const num = +el.dataset.num;
      const bolt = bolts[num];
      const anchor = el.querySelector('.chipAnchor');
      const key = `${amt}:${skin}`;
      if (anchor.dataset.key !== key) {
        anchor.dataset.key = key;
        anchor.innerHTML = amt ? renderStackHTML(amt, skin, { compact: true }) : '';
      }
      el.classList.toggle('hasBet', amt > 0);
      el.classList.toggle('winCell', !locked && previousWinner === num);
      el.setAttribute('aria-disabled', locked);
      const label = `${spot.label} · ×${data.lightning && spot.nums.length === 1 ? bolt || 30 : spot.mult}`;
      el.setAttribute('aria-label', label + (amt ? `, ${fmt(amt)} jetons` : ''));
      if (el.dataset.num !== undefined) {
        const tag = el.querySelector('.boltTag');
        tag.hidden = !bolt;
        if (bolt) tag.textContent = '×' + bolt;
      }
    });
    const combos = Object.keys(totals).filter(id => id.startsWith('sp_'));
    byId('rCombos').hidden = !combos.length;
    byId('rCombos').textContent = combos.map(id => `${table[id].label} (${fmt(totals[id])})`).join(' · ');
    byId('doubleBets').disabled = locked || !bets.length;
    byId('halfBets').disabled = locked || !bets.some(b => b.v > 1);
    byId('toggleLightning').disabled = locked;
    byId('toggleLightning').setAttribute('aria-pressed', !!data.lightning);
    byId('toggleLightning').textContent = data.lightning ? 'Éclair activé' : 'Éclair';
    byId('toggleRace').textContent = data.lightning ? 'Intersections · Éclair' : 'Intersections';
    grid.querySelectorAll('[data-call], [data-racenum], #rComboAdd').forEach(el => el.disabled = locked);
    byId('recent').innerHTML = Array.from({ length: 7 }, (_, i) => {
      const d = universalRoundData(currentRoundId - i - 1);
      return `<b class="${numColor(d.winner)}" aria-label="${i === 0 ? 'Dernier numéro, ' : ''}${d.winner} ${colorName(d.winner)}">${d.winner}</b>`;
    }).join('');
    renderOdds();
  }

  function openLiveStatsModal() {
    const id = Math.floor(Date.now() / CYCLE_MS);
    const counts = Array(37).fill(0);
    for (let r = id - 1; r >= id - 200; r--) counts[universalRoundData(r).winner]++;
    const ranked = counts.map((c, n) => ({ n, c })).sort((a, b) => b.c - a.c);
    const reds = counts.reduce((sum, c, n) => sum + (REDS.has(n) ? c : 0), 0);
    const zeros = counts[0];
    const group = list => list.map(({ n, c }) => `<b class="${numColor(n)}">${n}<i>${c}</i></b>`).join('');
    modal('200 derniers tours', `
      <p>Un tirage simulé toutes les 22 secondes, synchronisé sur l’horloge de ton appareil.</p>
      <div class="statPills">
        ${[['Rouge', reds, 'red'], ['Noir', 200 - reds - zeros, 'black'], ['Zéro', zeros, 'emerald']].map(([label, amount, cls]) =>
          `<div class="sPill ${cls}"><b>${(amount / 2).toLocaleString('fr-FR')} %</b><small>${label} (${amount})</small></div>`).join('')}
      </div>
      <div class="hotColdGrid">
        <div><small>Plus fréquents</small><div class="hcRow">${group(ranked.slice(0, 5))}</div></div>
        <div><small>Plus rares</small><div class="hcRow">${group(ranked.slice(-5).reverse())}</div></div>
      </div>
      <p>Le petit chiffre indique le nombre de sorties. Ces fréquences ne prédisent pas le prochain résultat.</p>
    `);
  }

  return {
    mount, isLocked, renderFeltState,
    setActiveView(v) {
      if (activeView === v) return;
      if (activeView) tick();
      activeView = v;
      lastWheelRound = -1;
      if (!v) {
        bets = [];
        result = '';
      }
      tick();
      syncWheel();
    },
    phase: () => phase,
    total: () => sum(isLocked() ? data.pendingRoulette?.list || [] : bets),
    hasBets: () => bets.length > 0,
    hasPrevious: () => previous.length > 0,
    undo() {
      if (!allowed() || !bets.length) return;
      const group = bets[bets.length - 1].group;
      changeBets(bets.filter(b => b.group !== group), 'unbet');
    },
    clear(silent = false) {
      if (!allowed() || !bets.length) return;
      changeBets([], silent ? '' : 'sweep');
    },
    replay(mult = 1) {
      if (!allowed() || !previous.length || bets.length) return;
      const group = ++nextGroup;
      changeBets(previous.map(({ id, v }) => ({ id, v: v * mult, group })));
    }
  };
}
